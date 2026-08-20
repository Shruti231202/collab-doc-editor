import { NextResponse } from "next/server";
import { prisma, initializeDatabase } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { marked } from "marked";

function markdownToTiptapJson(markdown: string): object {
  const html = marked.parse(markdown, { async: false }) as string;
  const content = htmlToTiptapContent(html);
  return { type: "doc", content };
}

function htmlToTiptapContent(html: string): object[] {
  const blocks: object[] = [];
  const div = html;

  const blockRegex = /<(h[1-6]|p|ul|ol|li|blockquote)(?:\s[^>]*)?>[\s\S]*?<\/\1>/gi;
  const matches = div.match(blockRegex) || [];

  for (const match of matches) {
    const block = parseBlock(match);
    if (block) blocks.push(block);
  }

  if (blocks.length === 0 && div.trim().length > 0) {
    const textContent = div.replace(/<[^>]+>/g, "").trim();
    if (textContent) {
      blocks.push({
        type: "paragraph",
        content: [{ type: "text", text: textContent }],
      });
    }
  }

  return blocks;
}

function parseBlock(html: string): object | null {
  const tagMatch = html.match(/^<(\w+)(?:\s[^>]*)?>[\s\S]*?<\/\1>$/i);
  if (!tagMatch) return null;
  const tag = tagMatch[1].toLowerCase();

  if (tag.startsWith("h")) {
    const level = parseInt(tag[1]);
    const text = extractText(html);
    return {
      type: "heading",
      attrs: { level },
      content: text ? [{ type: "text", text }] : [],
    };
  }

  if (tag === "p") {
    const text = extractText(html);
    return {
      type: "paragraph",
      content: text ? [{ type: "text", text }] : [],
    };
  }

  if (tag === "ul" || tag === "ol") {
    const items = extractListItems(html);
    return {
      type: tag === "ul" ? "bulletList" : "orderedList",
      content: items,
    };
  }

  if (tag === "li") {
    const text = extractText(html);
    return {
      type: "listItem",
      content: [
        {
          type: "paragraph",
          content: text ? [{ type: "text", text }] : [],
        },
      ],
    };
  }

  if (tag === "blockquote") {
    const text = extractText(html);
    return {
      type: "blockquote",
      content: [
        {
          type: "paragraph",
          content: text ? [{ type: "text", text }] : [],
        },
      ],
    };
  }

  return null;
}

function extractText(html: string): string {
  return html.replace(/<[^>]+>/g, "").trim();
}

function extractListItems(html: string): object[] {
  const items: object[] = [];
  const itemRegex = /<li(?:\s[^>]*)?>[\s\S]*?<\/li>/gi;
  const matches = html.match(itemRegex) || [];

  for (const match of matches) {
    const parsed = parseBlock(match);
    if (parsed) items.push(parsed);
  }

  return items;
}

function textToTiptapJson(text: string): object {
  const lines = text.split("\n");
  const content: object[] = [];

  for (const line of lines) {
    if (line.trim() === "") {
      content.push({ type: "paragraph" });
    } else {
      content.push({
        type: "paragraph",
        content: [{ type: "text", text: line }],
      });
    }
  }

  return { type: "doc", content };
}

const ALLOWED_EXTENSIONS = [".txt", ".md"];
const MAX_SIZE = 5 * 1024 * 1024;

export async function POST(request: Request) {
  await initializeDatabase();
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return NextResponse.json(
        { error: `Unsupported file type: ${ext}. Only .txt and .md files are supported.` },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 5MB." },
        { status: 400 }
      );
    }

    const text = await file.text();
    const title = file.name.replace(/\.[^.]+$/, "");

    let content: object;
    if (ext === ".md") {
      content = markdownToTiptapJson(text);
    } else {
      content = textToTiptapJson(text);
    }

    const document = await prisma.document.create({
      data: {
        title,
        content: JSON.stringify(content),
        ownerId: session.userId,
      },
    });

    return NextResponse.json({ document }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

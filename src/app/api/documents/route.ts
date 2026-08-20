import { NextResponse } from "next/server";
import { prisma, initializeDatabase } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  await initializeDatabase();
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [ownedDocuments, sharedDocuments] = await Promise.all([
      prisma.document.findMany({
        where: { ownerId: session.userId },
        include: {
          owner: { select: { id: true, name: true, email: true } },
        },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.document.findMany({
        where: {
          shares: { some: { userId: session.userId } },
        },
        include: {
          owner: { select: { id: true, name: true, email: true } },
          shares: {
            where: { userId: session.userId },
            select: { permission: true },
          },
        },
        orderBy: { updatedAt: "desc" },
      }),
    ]);

    return NextResponse.json({
      ownedDocuments,
      sharedDocuments,
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  await initializeDatabase();
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { title } = await request.json();

    if (!title || title.trim().length === 0) {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    const document = await prisma.document.create({
      data: {
        title: title.trim(),
        content: JSON.stringify({
          type: "doc",
          content: [{ type: "paragraph" }],
        }),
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

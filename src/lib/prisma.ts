import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

let initialized = false;

export async function initializeDatabase() {
  if (initialized) return;
  try {
    await prisma.$queryRaw`SELECT 1 FROM User`;
    initialized = true;
    return;
  } catch {
    // Tables don't exist yet — create them
  }

  await prisma.$executeRaw`
    CREATE TABLE IF NOT EXISTS "User" (
      "id" TEXT PRIMARY KEY,
      "email" TEXT NOT NULL UNIQUE,
      "name" TEXT NOT NULL
    )
  `;
  await prisma.$executeRaw`
    CREATE TABLE IF NOT EXISTS "Document" (
      "id" TEXT PRIMARY KEY,
      "title" TEXT NOT NULL,
      "content" TEXT NOT NULL DEFAULT '[]',
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL,
      "ownerId" TEXT NOT NULL,
      FOREIGN KEY ("ownerId") REFERENCES "User"("id")
    )
  `;
  await prisma.$executeRaw`
    CREATE TABLE IF NOT EXISTS "Share" (
      "id" TEXT PRIMARY KEY,
      "permission" TEXT NOT NULL,
      "documentId" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE CASCADE,
      FOREIGN KEY ("userId") REFERENCES "User"("id"),
      UNIQUE("documentId", "userId")
    )
  `;

  const alice = await prisma.user.upsert({
    where: { email: "alice@demo.com" },
    update: {},
    create: { email: "alice@demo.com", name: "Alice" },
  });
  const bob = await prisma.user.upsert({
    where: { email: "bob@demo.com" },
    update: {},
    create: { email: "bob@demo.com", name: "Bob" },
  });
  await prisma.user.upsert({
    where: { email: "charlie@demo.com" },
    update: {},
    create: { email: "charlie@demo.com", name: "Charlie" },
  });

  const doc1 = await prisma.document.upsert({
    where: { id: "seed-doc-1" },
    update: {},
    create: {
      id: "seed-doc-1",
      title: "Welcome Document",
      content: JSON.stringify({
        type: "doc",
        content: [
          { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Welcome to Collab Editor" }] },
          { type: "paragraph", content: [{ type: "text", text: "This is a sample document created by Alice. You can edit this document or share it with others." }] },
          { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Features" }] },
          { type: "bulletList", content: [
            { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Rich text editing with Tiptap" }] }] },
            { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "File upload support (.txt and .md)" }] }] },
            { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Document sharing with permissions" }] }] },
          ] },
        ],
      }),
      ownerId: alice.id,
    },
  });

  const doc2 = await prisma.document.upsert({
    where: { id: "seed-doc-2" },
    update: {},
    create: {
      id: "seed-doc-2",
      title: "Meeting Notes",
      content: JSON.stringify({
        type: "doc",
        content: [
          { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Meeting Notes - Q4 Planning" }] },
          { type: "paragraph", content: [{ type: "text", text: "Attendees: Alice, Bob, Charlie" }] },
          { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Action Items" }] },
          { type: "orderedList", content: [
            { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Alice to prepare the budget proposal" }] }] },
            { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Bob to research competitor analysis" }] }] },
            { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Charlie to update project timeline" }] }] },
          ] },
        ],
      }),
      ownerId: bob.id,
    },
  });

  await prisma.share.upsert({
    where: { documentId_userId: { documentId: doc1.id, userId: bob.id } },
    update: {},
    create: { documentId: doc1.id, userId: bob.id, permission: "edit" },
  });
  await prisma.share.upsert({
    where: { documentId_userId: { documentId: doc2.id, userId: alice.id } },
    update: {},
    create: { documentId: doc2.id, userId: alice.id, permission: "view" },
  });

  initialized = true;
}

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PrismaClient } from "@prisma/client";
import { getDocumentAccess, canRead, canWrite } from "@/lib/access";

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: "file:./test.db",
    },
  },
});

let aliceId: string;
let bobId: string;
let docId: string;

beforeAll(async () => {
  await prisma.$executeRawUnsafe(
    "CREATE TABLE IF NOT EXISTS User (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL)"
  );
  await prisma.$executeRawUnsafe(
    "CREATE TABLE IF NOT EXISTS Document (id TEXT PRIMARY KEY, title TEXT NOT NULL, content TEXT DEFAULT '[]', createdAt DATETIME DEFAULT CURRENT_TIMESTAMP, updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP, ownerId TEXT NOT NULL, FOREIGN KEY (ownerId) REFERENCES User(id))"
  );
  await prisma.$executeRawUnsafe(
    "CREATE TABLE IF NOT EXISTS Share (id TEXT PRIMARY KEY, permission TEXT NOT NULL, documentId TEXT NOT NULL, userId TEXT NOT NULL, FOREIGN KEY (documentId) REFERENCES Document(id) ON DELETE CASCADE, FOREIGN KEY (userId) REFERENCES User(id), UNIQUE(documentId, userId))"
  );

  await prisma.$executeRawUnsafe("DELETE FROM Share");
  await prisma.$executeRawUnsafe("DELETE FROM Document");
  await prisma.$executeRawUnsafe("DELETE FROM User");

  const alice = await prisma.user.create({
    data: { email: "alice@test.com", name: "Alice" },
  });
  aliceId = alice.id;

  const bob = await prisma.user.create({
    data: { email: "bob@test.com", name: "Bob" },
  });
  bobId = bob.id;

  const doc = await prisma.document.create({
    data: {
      title: "Test Document",
      content: '{"type":"doc","content":[{"type":"paragraph"}]}',
      ownerId: aliceId,
    },
  });
  docId = doc.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("Document Access Control", () => {
  it("owner can read their own document", async () => {
    const permission = await getDocumentAccess(docId, aliceId, prisma);
    expect(permission).toBe("owner");
    expect(canRead(permission)).toBe(true);
  });

  it("owner can write to their own document", async () => {
    const permission = await getDocumentAccess(docId, aliceId, prisma);
    expect(canWrite(permission)).toBe(true);
  });

  it("user without share cannot read document", async () => {
    const permission = await getDocumentAccess(docId, bobId, prisma);
    expect(permission).toBeNull();
    expect(canRead(permission)).toBe(false);
  });

  it("user without share cannot write document", async () => {
    const permission = await getDocumentAccess(docId, bobId, prisma);
    expect(canWrite(permission)).toBe(false);
  });

  it("user with edit share can read document", async () => {
    await prisma.share.create({
      data: {
        documentId: docId,
        userId: bobId,
        permission: "edit",
      },
    });

    const permission = await getDocumentAccess(docId, bobId, prisma);
    expect(permission).toBe("edit");
    expect(canRead(permission)).toBe(true);
  });

  it("user with edit share can write document", async () => {
    const permission = await getDocumentAccess(docId, bobId, prisma);
    expect(canWrite(permission)).toBe(true);
  });

  it("user with view share can read but not write", async () => {
    await prisma.share.update({
      where: {
        documentId_userId: {
          documentId: docId,
          userId: bobId,
        },
      },
      data: { permission: "view" },
    });

    const permission = await getDocumentAccess(docId, bobId, prisma);
    expect(permission).toBe("view");
    expect(canRead(permission)).toBe(true);
    expect(canWrite(permission)).toBe(false);
  });

  it("returns null for non-existent document", async () => {
    const permission = await getDocumentAccess("non-existent-id", aliceId, prisma);
    expect(permission).toBeNull();
  });
});

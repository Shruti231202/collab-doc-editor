import { PrismaClient } from "@prisma/client";

export type Permission = "view" | "edit" | "owner" | null;

export async function getDocumentAccess(
  documentId: string,
  userId: string,
  prismaClient?: PrismaClient
): Promise<Permission> {
  const db = prismaClient || (await import("./prisma")).prisma;

  const document = await db.document.findUnique({
    where: { id: documentId },
    select: { ownerId: true },
  });

  if (!document) return null;
  if (document.ownerId === userId) return "owner";

  const share = await db.share.findUnique({
    where: {
      documentId_userId: { documentId, userId },
    },
    select: { permission: true },
  });

  return (share?.permission as Permission) ?? null;
}

export function canRead(permission: Permission): boolean {
  return permission !== null;
}

export function canWrite(permission: Permission): boolean {
  return permission === "owner" || permission === "edit";
}

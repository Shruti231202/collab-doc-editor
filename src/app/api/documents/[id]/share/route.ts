import { NextResponse } from "next/server";
import { prisma, initializeDatabase } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getDocumentAccess, canWrite } from "@/lib/access";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await initializeDatabase();
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const permission = await getDocumentAccess(id, session.userId);

  if (!canWrite(permission)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const shares = await prisma.share.findMany({
      where: { documentId: id },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json({ shares });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await initializeDatabase();
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const permission = await getDocumentAccess(id, session.userId);

  if (permission !== "owner") {
    return NextResponse.json(
      { error: "Only the owner can share this document" },
      { status: 403 }
    );
  }

  try {
    const { email, permission: sharePermission } = await request.json();

    if (!email || !sharePermission) {
      return NextResponse.json(
        { error: "Email and permission are required" },
        { status: 400 }
      );
    }

    if (!["view", "edit"].includes(sharePermission)) {
      return NextResponse.json(
        { error: "Permission must be 'view' or 'edit'" },
        { status: 400 }
      );
    }

    const userToShare = await prisma.user.findUnique({
      where: { email },
    });

    if (!userToShare) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (userToShare.id === session.userId) {
      return NextResponse.json(
        { error: "Cannot share with yourself" },
        { status: 400 }
      );
    }

    const share = await prisma.share.upsert({
      where: {
        documentId_userId: {
          documentId: id,
          userId: userToShare.id,
        },
      },
      update: { permission: sharePermission },
      create: {
        documentId: id,
        userId: userToShare.id,
        permission: sharePermission,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json({ share }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await initializeDatabase();
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const permission = await getDocumentAccess(id, session.userId);

  if (permission !== "owner") {
    return NextResponse.json(
      { error: "Only the owner can manage shares" },
      { status: 403 }
    );
  }

  try {
    const { userId } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    await prisma.share.delete({
      where: {
        documentId_userId: {
          documentId: id,
          userId,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

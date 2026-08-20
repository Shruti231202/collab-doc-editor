import { NextResponse } from "next/server";
import { prisma, initializeDatabase } from "@/lib/prisma";

export async function GET() {
  await initializeDatabase();
  try {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, name: true },
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ users });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { assertAdminSession } from "@/lib/assertAdminSession";
import prisma from "@/lib/prisma";

export async function GET() {
  const { error, status } = await assertAdminSession();
  if (error) {
    return NextResponse.json({ error }, { status: status! });
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      isAdmin: true,
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(users);
}

import { NextResponse } from "next/server";
import { assertAdminSession } from "@/lib/assertAdminSession";
import { notifyUserRoleUpdated } from "@/lib/notifyUserRole";
import prisma from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ userId: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const { error, status, session } = await assertAdminSession();
  if (error || !session) {
    return NextResponse.json({ error }, { status: status! });
  }

  const { userId } = await context.params;
  const body = await request.json();
  const isAdmin = Boolean(body?.isAdmin);

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, isAdmin: true },
  });

  if (!target) {
    return NextResponse.json(
      { error: "Usuário não encontrado" },
      { status: 404 }
    );
  }

  if (target.isAdmin && !isAdmin) {
    const adminCount = await prisma.user.count({ where: { isAdmin: true } });
    if (adminCount <= 1) {
      return NextResponse.json(
        { error: "Não é possível remover o último administrador" },
        { status: 400 }
      );
    }
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { isAdmin },
    select: { id: true, name: true, email: true, isAdmin: true },
  });

  await notifyUserRoleUpdated(userId, isAdmin);

  return NextResponse.json(updated);
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { error, status, session } = await assertAdminSession();
  if (error || !session) {
    return NextResponse.json({ error }, { status: status! });
  }

  const { userId } = await context.params;

  if (userId === session.user.id) {
    return NextResponse.json(
      { error: "Você não pode excluir a própria conta" },
      { status: 400 }
    );
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, isAdmin: true },
  });

  if (!target) {
    return NextResponse.json(
      { error: "Usuário não encontrado" },
      { status: 404 }
    );
  }

  if (target.isAdmin) {
    const adminCount = await prisma.user.count({ where: { isAdmin: true } });
    if (adminCount <= 1) {
      return NextResponse.json(
        { error: "Não é possível excluir o último administrador" },
        { status: 400 }
      );
    }
  }

  await prisma.queue.deleteMany({ where: { userId } });
  await prisma.user.delete({ where: { id: userId } });

  return NextResponse.json({ message: "Usuário excluído" });
}

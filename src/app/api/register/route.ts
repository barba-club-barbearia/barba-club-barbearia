import { hash } from "bcrypt";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { normalizeName } from "@/utils/normalizeName";

export async function POST(request: Request) {
  try {
    const { email, password, name } = await request.json();

    if (!email || !password || !name) {
      return NextResponse.json({ error: "Dados incompletos" }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email já cadastrado" },
        { status: 400 }
      );
    }

    let normalizedName: string;

    try {
      normalizedName = normalizeName(name);
    } catch (error: any) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    const hashedPassword = await hash(password, 12);

    // Single-barber mode: always attach the default barber.
    const defaultBarber = await prisma.barber.findFirst({
      orderBy: { id: "asc" },
      select: { id: true },
    });

    const user = await prisma.user.create({
      data: {
        email,
        name: normalizedName,
        password: hashedPassword,
        ...(defaultBarber?.id && { barberId: defaultBarber.id }),
      },
    });

    return NextResponse.json(
      { message: "Usuário criado com sucesso", userId: user.id },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Erro ao criar usuário" },
      { status: 500 }
    );
  }
}

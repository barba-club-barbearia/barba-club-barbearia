import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const barbershop = await prisma.barbershop.findFirst();

    if (!barbershop) {
      return NextResponse.json(
        {
          message: "barbearia nao encontrada",
        },
        {
          status: 404,
          headers: { "content-type": "application/json" },
        }
      );
    }

    return NextResponse.json(barbershop);
  } catch (error) {
    console.error("Error fetching barbershop:", error);
    return NextResponse.json(
      { error: "Failed to fetch barbershop" },
      { status: 500 }
    );
  }
}

export async function POST() {
  const barbershop = await prisma.barbershop.findFirst();

  if (!barbershop) {
    await prisma.barbershop.create({
      data: { is_open: true, opened_at: new Date() },
    });

    return NextResponse.json({ message: "Barbearia aberta!" });
  }

  if (barbershop.is_open) {
    await prisma.barbershop.update({
      where: { id: barbershop.id },
      data: { is_open: false, is_on_break: false, break_until: null },
    });

    return NextResponse.json({ message: "Barbearia fechada!" });
  }

  await prisma.barbershop.update({
    where: { id: barbershop.id },
    data: {
      is_open: true,
      opened_at: new Date(),
      is_on_break: false,
      break_until: null,
    },
  });

  return NextResponse.json({ message: "Barbearia aberta!" });
}

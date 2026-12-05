import prisma from "@/lib/prisma";

/** Single-barber mode: always use the first barber in the shop. */
export async function getDefaultBarberId(): Promise<string | null> {
  const barber = await prisma.barber.findFirst({
    orderBy: { id: "asc" },
    select: { id: true },
  });
  return barber?.id ?? null;
}

export async function ensureUserBarberId(
  userId: string
): Promise<string | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { barberId: true },
  });

  if (user?.barberId) {
    return user.barberId;
  }

  const barberId = await getDefaultBarberId();
  if (!barberId) {
    return null;
  }

  await prisma.user.update({
    where: { id: userId },
    data: { barberId },
  });

  return barberId;
}

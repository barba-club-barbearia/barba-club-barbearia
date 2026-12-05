import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import AppLayout from "@/components/AppLayout";
import { AppStart } from "@/components/AppStart";
import { QueryClientProviderComponent } from "@/components/QueryClientProvider";
import { SessionProviderComponent } from "@/components/SessionProvider";
import { BarbershopProvider } from "@/contexts/BarberShop";
import { ensureUserBarberId, getDefaultBarberId } from "@/lib/defaultBarber";
import { authOptions } from "@/settings/authOptions";

export const metadata: Metadata = {
  title: "Barba Club",
  description: "Fila para cortar o Cabelo no Barba Club.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.png",
  },
};

export const dynamic = "force-dynamic";

export default async function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Only session here — queue/status come from the socket so menu switches
  // don't wait on Mongo round-trips on every navigation.
  const session = await getServerSession(authOptions);

  let barberId = session?.user?.barberId;
  if (session?.user?.id && !barberId) {
    barberId =
      (await ensureUserBarberId(session.user.id)) ??
      (await getDefaultBarberId()) ??
      undefined;
  }

  const appUser = session?.user
    ? { ...session.user, barberId: barberId ?? session.user.barberId }
    : session?.user;

  return (
    <SessionProviderComponent>
      <QueryClientProviderComponent>
        <BarbershopProvider barberId={barberId} userId={session?.user?.id}>
          <AppStart user={appUser} />
          <AppLayout>{children}</AppLayout>
        </BarbershopProvider>
      </QueryClientProviderComponent>
    </SessionProviderComponent>
  );
}

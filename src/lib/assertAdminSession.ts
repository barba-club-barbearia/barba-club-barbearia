import { getServerSession } from "next-auth";
import { authOptions } from "@/settings/authOptions";

export async function assertAdminSession() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return {
      error: "Não autorizado" as const,
      status: 401 as const,
      session: null,
    };
  }

  if (!session.user.isAdmin) {
    return {
      error: "Acesso restrito a administradores" as const,
      status: 403 as const,
      session: null,
    };
  }

  return { error: null, status: null, session };
}

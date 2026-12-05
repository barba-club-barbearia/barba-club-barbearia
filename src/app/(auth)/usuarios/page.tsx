import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import UsersAdminPage from "@/components/UsersAdminPage";
import { authOptions } from "@/settings/authOptions";

export default async function UsuariosPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.isAdmin) {
    redirect("/configuracoes");
  }

  return <UsersAdminPage />;
}

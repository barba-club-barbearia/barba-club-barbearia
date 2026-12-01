import { getServerSession } from "next-auth";
import { authOptions } from "@/settings/authOptions";
import SettingsPage from "@/components/SettingPage";

export default async function Settings() {
  const session = await getServerSession(authOptions);

  return <SettingsPage session={session} />;
}

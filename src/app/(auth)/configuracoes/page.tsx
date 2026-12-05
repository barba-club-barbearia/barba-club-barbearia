import { getServerSession } from "next-auth";
import SettingsPage from "@/components/SettingPage";
import { authOptions } from "@/settings/authOptions";

export default async function Settings() {
  const session = await getServerSession(authOptions);

  return <SettingsPage session={session} />;
}

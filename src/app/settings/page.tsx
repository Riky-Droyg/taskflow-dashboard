import { getSettingsPageData } from "@/lib/data/taskflow";
import SettingsWorkspace from "./SettingsWorkspace";

export default async function SettingsPage() {
  const { sections, preferences, profile } = await getSettingsPageData();

  return (
    <SettingsWorkspace
      sections={sections}
      initialPreferences={preferences}
      initialProfile={profile}
    />
  );
}

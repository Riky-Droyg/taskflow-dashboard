import { getTeamPageData } from "@/lib/data/taskflow";
import TeamWorkspace from "./TeamWorkspace";

export default async function TeamPage() {
  const { metrics, members } = await getTeamPageData();

  return <TeamWorkspace initialMembers={members} metrics={metrics} />;
}

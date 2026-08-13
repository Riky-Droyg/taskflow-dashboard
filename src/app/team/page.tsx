import { getTeamPageData } from "@/lib/data/taskflow";
import TeamWorkspace from "./TeamWorkspace";

export default async function TeamPage() {
  const { metrics } = await getTeamPageData();

  return <TeamWorkspace metrics={metrics} />;
}

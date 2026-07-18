import DasboardHeader from "@/components/layout/Dasboard/DasboardHeader/DasboardHeader";
import { testDataAccount } from "../main.config";
import StatsGrid from "@/components/layout/Dasboard/StatsGrid/StatsGrid";


export default function Dashboard() {
  return (
    <main>
      <DasboardHeader name={
        testDataAccount.name} />
      <StatsGrid />
    </main>
  );
}
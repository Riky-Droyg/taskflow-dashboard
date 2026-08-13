import { LoadingState } from "@/components/ui/WorkspaceState/WorkspaceState";

export default function ProjectsLoading() {
  return (
    <main style={{ padding: 24 }}>
      <LoadingState label="Loading projects…" />
    </main>
  );
}

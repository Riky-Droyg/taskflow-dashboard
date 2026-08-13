"use client";

import { ErrorState } from "@/components/ui/WorkspaceState/WorkspaceState";

export default function ProjectsError({ reset }: { reset: () => void }) {
  return (
    <main style={{ padding: 24 }}>
      <ErrorState
        title="Projects could not be loaded"
        message="Check the database connection and try again."
      />
      <button type="button" onClick={reset}>
        Try again
      </button>
    </main>
  );
}

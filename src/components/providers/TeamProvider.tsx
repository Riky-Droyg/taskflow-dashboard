"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { TeamDraft, TeamRecord } from "@/types/taskflow";

const ACTIVE_TEAM_STORAGE_KEY = "taskflow.active-team";
const TEAMS_STORAGE_KEY = "taskflow.teams";

interface TeamContextValue {
  teams: TeamRecord[];
  activeTeam: TeamRecord;
  selectTeam: (id: number) => void;
  createTeam: (draft: TeamDraft) => TeamRecord;
  updateTeam: (id: number, changes: Partial<TeamDraft>) => void;
}

const TeamContext = createContext<TeamContextValue | null>(null);

export default function TeamProvider({
  teams: initialTeams,
  children,
}: {
  teams: TeamRecord[];
  children: React.ReactNode;
}) {
  const [teams, setTeams] = useState(initialTeams);
  const [activeId, setActiveId] = useState(initialTeams[0].id);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      let storedTeams = initialTeams;

      try {
        const parsed = JSON.parse(window.localStorage.getItem(TEAMS_STORAGE_KEY) ?? "null") as
          TeamRecord[] | null;
        if (Array.isArray(parsed) && parsed.length > 0) storedTeams = parsed;
      } catch {
        window.localStorage.removeItem(TEAMS_STORAGE_KEY);
      }

      const storedActiveId = Number(window.localStorage.getItem(ACTIVE_TEAM_STORAGE_KEY));
      setTeams(storedTeams);
      setActiveId(
        storedTeams.some((team) => team.id === storedActiveId) ? storedActiveId : storedTeams[0].id,
      );
    }, 0);

    return () => window.clearTimeout(timer);
  }, [initialTeams]);

  const activeTeam = teams.find((team) => team.id === activeId) ?? teams[0];

  function persistTeams(nextTeams: TeamRecord[]) {
    setTeams(nextTeams);
    window.localStorage.setItem(TEAMS_STORAGE_KEY, JSON.stringify(nextTeams));
  }

  function selectTeam(id: number) {
    if (!teams.some((team) => team.id === id)) return;
    setActiveId(id);
    window.localStorage.setItem(ACTIVE_TEAM_STORAGE_KEY, String(id));
  }

  function createTeam(draft: TeamDraft) {
    const team = { ...draft, id: Math.max(0, ...teams.map((item) => item.id)) + 1 };
    persistTeams([...teams, team]);
    return team;
  }

  function updateTeam(id: number, changes: Partial<TeamDraft>) {
    setTeams((currentTeams) => {
      const nextTeams = currentTeams.map((team) =>
        team.id === id ? { ...team, ...changes } : team,
      );
      window.localStorage.setItem(TEAMS_STORAGE_KEY, JSON.stringify(nextTeams));
      return nextTeams;
    });
  }

  return (
    <TeamContext.Provider value={{ teams, activeTeam, selectTeam, createTeam, updateTeam }}>
      {children}
    </TeamContext.Provider>
  );
}

export function useTeam() {
  const value = useContext(TeamContext);
  if (!value) throw new Error("useTeam must be used inside TeamProvider");
  return value;
}

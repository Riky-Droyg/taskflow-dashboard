import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/layout/Sidebar/Sidebar";
import s from "./layout.module.css";
import Header from "@/components/layout/Header/Header";
import AuthProvider from "@/components/providers/AuthProvider";
import { getCurrentUser } from "@/server/auth/session";
import { listProjectsForUser } from "@/server/repositories/project-repository";
import { resolveServerActiveProjectId } from "@/server/projects/active-project";

export const metadata: Metadata = {
  title: "TaskFlow Dashboard",
  description: "Task management dashboard built with Next.js and TypeScript",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();
  const projects = user ? await listProjectsForUser(user.id) : [];
  const projectColors: Record<string, string> = {
    purple: "#8b5cf6",
    orange: "#f59e0b",
    green: "#22c55e",
    blue: "#3b82f6",
    rose: "#f43f5e",
    cyan: "#06b6d4",
  };
  const projectOptions = projects.map(({ id, name, color }) => ({
    id,
    name,
    color: projectColors[color] ?? "#6366f1",
  }));
  const activeProjectId = user
    ? await resolveServerActiveProjectId(projectOptions.map(({ id }) => id))
    : "All";
  return (
    <html lang="en">
      <body>
        {user ? (
          <AuthProvider
            user={{ id: user.id, name: user.name, mail: user.email, url: user.image ?? undefined }}
          >
            <div className={s.layoutWrapper}>
              <Sidebar projects={projectOptions} activeProjectId={activeProjectId} />
              <div className={s.pageColumn}>
                <Header />
                {children}
              </div>
            </div>
          </AuthProvider>
        ) : (
          children
        )}
      </body>
    </html>
  );
}

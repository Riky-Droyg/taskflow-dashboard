import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/layout/Sidebar/Sidebar";
import s from "./layout.module.css";
import Header from "@/components/layout/Header/Header";
import TeamProvider from "@/components/providers/TeamProvider";
import AuthProvider from "@/components/providers/AuthProvider";
import { projectMemberships, projects, tasks, teamMembers, teams } from "@/app/main.config";
import { getCurrentUser } from "@/server/auth/session";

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
  return (
    <html lang="en">
      <body>
        {user ? (
          <AuthProvider
            user={{ id: user.id, name: user.name, mail: user.email, url: user.image ?? undefined }}
          >
            <TeamProvider
              teams={teams}
              projects={projects}
              members={teamMembers}
              projectMemberships={projectMemberships}
              tasks={tasks}
            >
              <div className={s.layoutWrapper}>
                <Sidebar />
                <div className={s.pageColumn}>
                  <Header />
                  {children}
                </div>
              </div>
            </TeamProvider>
          </AuthProvider>
        ) : (
          children
        )}
      </body>
    </html>
  );
}

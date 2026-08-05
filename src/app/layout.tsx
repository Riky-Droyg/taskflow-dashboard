import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/layout/Sidebar/Sidebar";
import s from "./layout.module.css";
import Header from "@/components/layout/Header/Header";

export const metadata: Metadata = {
  title: "TaskFlow Dashboard",
  description: "Task management dashboard built with Next.js and TypeScript",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className={s.layoutWrapper}>
          <Sidebar />
          <div className={s.pageColumn}>
            <Header />
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/layout/Sidebar/Sidebar";
import s from "./layout.module.css";
import { Inter } from "next/font/google";
import Dashboard from "@/components/layout/Header/Header";


const inter = Inter({
  subsets: ["latin"],
});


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
    <html
      lang="en"
      className={inter.className}
    >
      <body className="min-h-full flex flex-col">
        <div className={s.layoutWrapper}>
          <Sidebar />

          <div>
            <Dashboard />
            {children}
          </div>


        </div>
      </body>
    </html>
  );
}

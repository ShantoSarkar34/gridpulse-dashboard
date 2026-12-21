import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import { Suspense } from "react";
import { DashboardProvider } from "@/components/layout/DashboardProvider";
import { Header } from "@/components/layout/Header";
import "./globals.css";

const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex",
});

export const metadata: Metadata = {
  title: "GridPulse operations",
  description: "EV charging network health, performance and demand.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={plex.variable}>
      <body className="font-sans antialiased">
        <Suspense fallback={<p className="p-6">Loading dashboard…</p>}>
          <DashboardProvider>
            <Header />
            <main className="mx-auto max-w-7xl p-6">{children}</main>
          </DashboardProvider>
        </Suspense>
      </body>
    </html>
  );
}
import type { Metadata } from "next";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import TopBar from "@/components/TopBar";
import OnboardingTutorial from "@/components/OnboardingTutorial";

export const metadata: Metadata = {
  title: "Nyaya Setu - Speak Up Safely",
  description: "Trust-based grievance reporting platform for vulnerable communities.",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no",
  themeColor: "#2563eb",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <div className="app-shell">
          <TopBar />
          <main className="pb-20 min-h-[calc(100dvh-56px)]">
            {children}
          </main>
          <BottomNav />
          <OnboardingTutorial />
        </div>
      </body>
    </html>
  );
}

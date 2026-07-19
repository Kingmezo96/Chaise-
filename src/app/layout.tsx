import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ChaiseProvider } from "@/context/chaise-context";
import { AppShell } from "@/components/app-shell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Chaise | Contracts and workspaces, connected",
  description: "Create secure freelance contracts, manage milestones, and book verified workspaces from one connected Chaise account.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <ChaiseProvider>
          <AppShell>{children}</AppShell>
        </ChaiseProvider>
      </body>
    </html>
  );
}

// TypeScript// Aesthetic: sleek, calm, peaceful, welcoming – soft neutrals, generous whitespace, gentle transitions
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { ThemeProvider } from "next-themes";
import Link from "next/link";
import { Suspense } from "react";
import { Toaster } from "sonner";
import { AuthButton } from "@/components/auth-button";
import { EnvVarWarning } from "@/components/env-var-warning";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { hasEnvVars } from "@/lib/utils";
import { PageTransition } from "@/components/motion/page-transition";
import "./globals.css";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "HabitForge",
  description: "A serene, AI-powered habit tracker for mindful consistency.",
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  display: "swap",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.className} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="min-h-screen bg-background text-foreground">
            <div className="pointer-events-none fixed inset-0 -z-10 opacity-90 serene-ambient" />
            <header className="w-full border-b border-border/60">
              <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <Link
                  href="/"
                  className="text-xs font-semibold uppercase tracking-[0.28em] text-foreground/80"
                >
                  HabitForge
                </Link>
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                  <Link
                    href="/dashboard"
                    className="transition-colors hover:text-foreground"
                  >
                    Dashboard
                  </Link>
                  <ThemeSwitcher />
                  {!hasEnvVars ? (
                    <EnvVarWarning />
                  ) : (
                    <Suspense>
                      <AuthButton />
                    </Suspense>
                  )}
                </div>
              </div>
            </header>
            <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
              <PageTransition>{children}</PageTransition>
            </main>
          </div>
          <Toaster
            position="top-right"
            closeButton
            toastOptions={{
              className:
                "bg-card text-foreground border border-border/60 shadow-[0_12px_32px_rgba(15,23,42,0.08)]",
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}

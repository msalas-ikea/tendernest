import type { Metadata } from "next";
import Link from "next/link";

import "@/app/globals.css";
import { HamburgerMenu } from "@/components/hamburger-menu";

export const metadata: Metadata = {
  title: "TenderNest",
  description: "Gentle guidance for hard parenting moments.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
          <header className="mb-10 px-1 sm:px-0">
            <div className="flex items-start justify-between gap-6">
              <div>
                <Link href="/" className="text-3xl font-semibold tracking-tight text-[color:var(--accent-strong)] sm:text-4xl">
                  TenderNest
                </Link>
              </div>

              <HamburgerMenu />
            </div>
          </header>
          <main className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}
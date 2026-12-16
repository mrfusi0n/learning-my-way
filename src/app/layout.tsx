import type { Metadata } from "next";
import { Figtree, Gabarito } from "next/font/google";
import Link from "next/link";
import { VisitCount } from "@/components/visit-count";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const gabarito = Gabarito({ variable: "--font-gabarito", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Learning My Way", template: "%s | Learning My Way" },
  description:
    "Does reading directions aloud help this person? A short round, then every answer open to review. Made by Ezra Friedlander.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${figtree.variable} ${gabarito.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans text-[1.0625rem] leading-relaxed">
        <a href="#main" className="btn sr-only z-10 focus:not-sr-only focus:absolute focus:m-2">
          Skip to content
        </a>
        <header className="border-b border-line">
          <nav aria-label="Main" className="wrap flex flex-wrap items-center gap-x-6 gap-y-1 py-3">
            <Link href="/" className="mr-auto py-1 font-display text-lg font-bold">Learning My Way</Link>
          </nav>
        </header>
        <main id="main" className="flex-1">{children}</main>
        <footer className="border-t border-line py-6 text-soft">
          <div className="wrap flex flex-wrap gap-x-6">
            <span className="mr-auto">Made by Ezra Friedlander, Asheville, NC</span>
            <a className="link" href="https://github.com/mrfusi0n/learning-my-way">Code on GitHub</a>
            <a className="link" href="https://www.linkedin.com/in/ezra-friedlander">LinkedIn</a>
          </div>
        </footer>
        <VisitCount />
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Figtree, Gabarito } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const gabarito = Gabarito({ variable: "--font-gabarito", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Ezra Friedlander, full-stack developer", template: "%s | Ezra Friedlander" },
  description:
    "Full-stack developer and technical lead. Try Learning My Way, a small working assessment app, and see how it was built.",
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
            <Link href="/" className="mr-auto py-1 font-display text-lg font-bold">Ezra Friedlander</Link>
            <Link href="/rounds" className="py-1 hover:underline">Learning My Way</Link>
            <Link href="/how-it-was-built" className="py-1 hover:underline">How it was built</Link>
          </nav>
        </header>
        <main id="main" className="flex-1">{children}</main>
        <footer className="border-t border-line py-6 text-soft">
          <div className="wrap flex flex-wrap gap-x-6">
            <span className="mr-auto">Asheville, NC</span>
            <a className="link" href="https://www.linkedin.com/in/ezra-friedlander">LinkedIn</a>
          </div>
        </footer>
      </body>
    </html>
  );
}

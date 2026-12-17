import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "./site-content";
import "./site.css";

export const metadata: Metadata = { title: site.name, description: site.description, icons: { icon: site.icon } };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={site.style}>
        <header className="top">
          <Link className="wordmark" href="/">{site.name}</Link>
          <nav aria-label="Main navigation"><Link href="/#examples">Examples</Link><Link href="/account">Account</Link></nav>
        </header>
        {children}
        <footer className="bottom"><span>{site.domain}</span><Link href="/admin">Administration</Link></footer>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/site/logo";
import "./(site)/styles/base.css";
import "./(site)/styles/pages.css";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="nm">
      <main className="intro">
        <div className="intro-in">
          <Link href="/" className="lab" aria-label="NeuroMedica home">
            <Logo height={34} />
          </Link>
          <h1>That page isn&apos;t here</h1>
          <div className="sub">
            <p>The link may be old, or the address may have a typing mistake.</p>
            <Link className="btn k" href="/">
              Go to the home page
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

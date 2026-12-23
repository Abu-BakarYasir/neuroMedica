import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/site/logo";
import "../(site)/styles/base.css";
import "./auth.css";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="nm au">
      <div className="au-main">
        <Link href="/" className="au-logo" aria-label="NeuroMedica home">
          <Logo />
        </Link>
        <main>{children}</main>
        <p className="au-foot">
          For education and decision support. Not a medical device. <Link href="/privacy">Privacy</Link>{" "}
          <Link href="/terms">Terms</Link>
        </p>
      </div>
      <aside className="au-side">
        <Image src="/site/art-film.webp" alt="" fill sizes="50vw" priority />
        <p>Medicine, with the evidence attached</p>
      </aside>
    </div>
  );
}

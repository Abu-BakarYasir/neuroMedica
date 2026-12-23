import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Check your email" };

export default function Page() {
  return (
    <>
      <h1>Check your email</h1>
      <p className="au-lead">
        We&apos;ve sent you a link to confirm your address. Open it and you&apos;re ready to log in. If it hasn&apos;t
        arrived after a few minutes, look in your spam folder.
      </p>
      <div className="au-actions">
        <Link className="btn k" href="/auth/login">
          Go to log in
        </Link>
      </div>
    </>
  );
}

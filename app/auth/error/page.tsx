import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Something went wrong" };

type SearchParams = Promise<{ error?: string }>;

async function Reason({ searchParams }: { searchParams: SearchParams }) {
  const { error } = await searchParams;
  if (!error) return null;
  return <p className="au-error au-reason">{error}</p>;
}

export default function Page({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <h1>That didn&apos;t work</h1>
      <p className="au-lead">
        The link may have expired or already been used. Log in again, or ask for a new link.
      </p>
      <Suspense>
        <Reason searchParams={searchParams} />
      </Suspense>
      <div className="au-actions">
        <Link className="btn k" href="/auth/login">
          Go to log in
        </Link>
        <Link className="btn" href="/auth/forgot-password">
          Reset password
        </Link>
      </div>
    </>
  );
}

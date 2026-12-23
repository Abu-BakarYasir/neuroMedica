import { connection, NextResponse } from "next/server";

/**
 * Called daily by Vercel Cron (see vercel.json). Supabase pauses free projects
 * after a week without database activity, which takes sign-in down with it. The
 * anonymous key sees no rows here, but the query still counts as activity.
 */
export async function GET() {
  await connection();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/conversations?select=id&limit=1`,
    { headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: "no-store" },
  );
  return NextResponse.json({ ok: res.ok }, { status: res.ok ? 200 : 502 });
}

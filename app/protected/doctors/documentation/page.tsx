import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { TOOLS } from "@/lib/site/tools";

/** Where each tool lives inside the workspace, by its public page slug. */
const OPEN_AT: Record<string, string> = {
  "chest-x-ray": "/protected/chest-x-ray",
  ecg: "/protected/ecg-signal-analysis",
  "medical-qa": "/protected/medical-qa",
  "symptom-explorer": "/protected/symptom-explorer",
  "prescription-scan": "/protected/doctors#prescription-ocr",
  "report-generator": "/protected/report-generator",
};

async function Guides() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) redirect("/auth/login");

  return (
    <div className="max-w-4xl">
      <h1 className="font-serif text-3xl sm:text-4xl tracking-tight text-foreground">Guides</h1>
      <p className="mt-2 mb-8 text-muted-foreground">What each tool needs, what it returns and where it falls short.</p>
      <div className="grid gap-4">
        {TOOLS.map((tool) => (
          <section key={tool.slug} className="rounded-2xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-foreground">{tool.name}</h2>
              <Link href={OPEN_AT[tool.slug]} className="text-sm font-semibold text-neuro-primary hover:underline">
                Open the tool
              </Link>
            </div>
            <div className="mt-4 grid gap-6 text-sm leading-relaxed text-muted-foreground md:grid-cols-3">
              {(
                [
                  ["You give it", tool.give],
                  ["You get back", tool.get],
                  ["Its limits", tool.limits],
                ] as const
              ).map(([heading, items]) => (
                <div key={heading}>
                  <h3 className="mb-2 font-semibold text-foreground">{heading}</h3>
                  <ul className="space-y-1.5">
                    {items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export default function DocumentationPage() {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
      <Guides />
    </Suspense>
  );
}

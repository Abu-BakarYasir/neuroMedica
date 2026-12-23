import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CONTACT_EMAIL } from "@/lib/site/config";

const ANSWERS = [
  {
    question: "The first result is slow",
    answer: "The models load when they are first needed after a quiet spell. The next result is much faster.",
  },
  {
    question: "My ECG result says unverified",
    answer: "That happens with photographs, because the trace has to be redrawn first. Use the digital recording if you have it.",
  },
  {
    question: "An answer has no references",
    answer: "In the assistant, switch on evidence mode. Medical Q&A always searches for sources first.",
  },
  {
    question: "The scan missed something on a prescription",
    answer: "Retake the photograph flat and in good light, or type the missing fields in before you save.",
  },
];

async function Support() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) redirect("/auth/login");

  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-3xl sm:text-4xl tracking-tight text-foreground">Support</h1>
      <p className="mt-2 mb-8 text-muted-foreground">Quick answers to the usual problems.</p>
      <dl className="divide-y divide-border rounded-2xl border border-border bg-card px-6">
        {ANSWERS.map(({ question, answer }) => (
          <div key={question} className="py-5">
            <dt className="font-semibold text-foreground">{question}</dt>
            <dd className="mt-1.5 leading-relaxed text-muted-foreground">{answer}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 leading-relaxed text-muted-foreground">
        The{" "}
        <Link href="/protected/doctors/documentation" className="font-semibold text-neuro-primary hover:underline">
          guides
        </Link>{" "}
        cover each tool in more detail.
        {CONTACT_EMAIL && (
          <>
            {" "}
            Still stuck? Write to{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-neuro-primary hover:underline">
              {CONTACT_EMAIL}
            </a>
            .
          </>
        )}
      </p>
      <p className="mt-3 leading-relaxed text-muted-foreground">
        NeuroMedica supports clinical judgement and does not replace it. Check anything important against the original.
      </p>
    </div>
  );
}

export default function SupportPage() {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
      <Support />
    </Suspense>
  );
}

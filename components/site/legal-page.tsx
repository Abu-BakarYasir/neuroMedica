import type { ReactNode } from "react";
import { LEGAL_UPDATED } from "@/lib/site/config";
import { PageIntro } from "./page-intro";

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

export function LegalPage({ label, title, summary, sections }: {
  label: string;
  title: string;
  summary: string;
  sections: LegalSection[];
}) {
  return (
    <main id="main">
      <PageIntro label={label} title={title}>
        <p>{summary}</p>
        <p className="upd">Last updated {LEGAL_UPDATED}</p>
      </PageIntro>
      <div className="legal">
        <nav aria-label="On this page">
          <b>On this page</b>
          {sections.map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              {section.title}
            </a>
          ))}
        </nav>
        <div>
          {sections.map((section) => (
            <section key={section.id} id={section.id}>
              <h2>{section.title}</h2>
              {section.body}
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}

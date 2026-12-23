import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/site/closing";
import { PageIntro } from "@/components/site/page-intro";
import { toolHref } from "@/lib/site/tools";

export const metadata: Metadata = {
  title: "Evidence",
  description:
    "How NeuroMedica finds, ranks and grades sources before it writes an answer, and what it does when the evidence falls short.",
  alternates: { canonical: "/evidence" },
};

const STAGES = [
  {
    title: "Search two ways",
    text: "One search looks for passages with the same meaning as your question. The other looks for the exact words, which matters for drug names and codes. The two lists are merged.",
  },
  {
    title: "Rank the results",
    text: "A second model reads each passage against your question and puts the closest matches first.",
  },
  {
    title: "Grade what is left",
    text: "Before anything is written, the passages are graded for relevance. Weak ones are dropped.",
  },
  {
    title: "Search again if needed",
    text: "When the grade is low, NeuroMedica searches PubMed live for something better.",
  },
  {
    title: "Write, with references",
    text: "The answer is written from the passages that passed. Each statement carries the number of its source.",
  },
];

const GRADES = [
  { name: "High", text: "Several sources deal directly with the question." },
  {
    name: "Medium",
    text: "The sources cover part of the question. The answer says which part.",
  },
  {
    name: "Insufficient",
    text: "Nothing strong enough was found. You get a plain statement, not a guess.",
  },
];

const LIBRARY = [
  {
    name: "PubMed",
    holds: "Research articles, mainly abstracts",
    opens: "The PubMed record",
  },
  {
    name: "Clinical guidelines",
    holds: "Papers PubMed classes as practice guidelines",
    opens: "The PubMed record",
  },
  {
    name: "FDA drug labels",
    holds: "Official United States prescribing information",
    opens: "The label on DailyMed",
  },
  {
    name: "RxNorm",
    holds: "Standard names for medicines",
    opens: "The record in RxNav",
  },
];

export default function EvidencePage() {
  return (
    <main id="main">
      <PageIntro label="Evidence" title="The source comes before the sentence">
        <p>
          Most AI tools write first and look for support afterwards. NeuroMedica
          finds and grades its sources, then writes from what is left.
        </p>
      </PageIntro>

      <div className="pg">
        <i className="gd" />
        <i className="gd" />

        <section className="s">
          <div className="wrap">
            <h2 className="rev">
              From question to <em>referenced</em> answer
            </h2>
            <ol className="stages">
              {STAGES.map((stage) => (
                <li key={stage.title} className="rev">
                  <h3>{stage.title}</h3>
                  <p>{stage.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="s">
          <div className="wrap">
            <h2 className="rev">Three grades, stated every time</h2>
            <dl className="grades rev">
              {GRADES.map((grade) => (
                <div key={grade.name}>
                  <dt>{grade.name}</dt>
                  <dd>{grade.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="s">
          <div className="wrap">
            <h2 className="rev">What is in the library</h2>
            <div
              className="table rev"
              role="region"
              aria-label="Sources in the library"
              tabIndex={0}
            >
              <table>
                <thead>
                  <tr>
                    <th scope="col">Source</th>
                    <th scope="col">What it holds</th>
                    <th scope="col">What a reference opens</th>
                  </tr>
                </thead>
                <tbody>
                  {LIBRARY.map((source) => (
                    <tr key={source.name}>
                      <th scope="row">{source.name}</th>
                      <td>{source.holds}</td>
                      <td>{source.opens}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="s">
          <div className="wrap">
            <div className="limits rev">
              <h2>What a reference can&apos;t tell you</h2>
              <ul>
                <li>
                  It shows where a statement came from, not whether the study
                  behind it was sound.
                </li>
                <li>
                  The library is a selection, not all of PubMed. Newer or better
                  work may be missing.
                </li>
                <li>
                  Guidelines vary by country. Check that the one cited applies
                  where you practise.
                </li>
                <li>
                  In the assistant chat, references appear when evidence mode is
                  on.{" "}
                  <Link className="lk" href={toolHref("medical-qa")}>
                    Medical Q&amp;A
                  </Link>{" "}
                  always uses them.
                </li>
              </ul>
            </div>
          </div>
        </section>
      </div>
      <Closing />
    </main>
  );
}

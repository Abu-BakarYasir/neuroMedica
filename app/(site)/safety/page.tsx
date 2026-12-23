import type { Metadata } from "next";
import Link from "next/link";
import { Closing } from "@/components/site/closing";
import { Drawing } from "@/components/site/drawing";
import { Icon } from "@/components/site/icon";
import { PageIntro } from "@/components/site/page-intro";

export const metadata: Metadata = {
  title: "Safety",
  description:
    "What NeuroMedica is for, what it must not be used for, and how it is built to be questioned.",
  alternates: { canonical: "/safety" },
};

const GOOD = [
  "Learning to read films and traces, with something to compare against",
  "Preparing a teaching case or a presentation",
  "Finding the guideline or paper behind a question",
  "Drafting a report that you then check and finish",
];

const NEVER = [
  "Making a diagnosis or choosing treatment on its own",
  "Emergencies, triage or patient monitoring",
  "Patients interpreting their own results",
  "Checking doses, allergies or drug interactions",
];

const BUILT_IN = [
  {
    title: "It shows its working",
    text: "Scores, the region behind the leading X-ray finding, and a numbered source for each statement.",
  },
  {
    title: "It admits doubt",
    text: "Photographed ECGs are marked as unverified. Weak evidence is called insufficient.",
  },
  {
    title: "It waits for you",
    text: "Scanned prescriptions are saved only after you have checked them, and reports go out only when you export them.",
  },
  {
    title: "It keeps the line clear",
    text: "Every report says that AI was used and that a clinician must review the findings.",
  },
];

export default function SafetyPage() {
  return (
    <main id="main">
      <PageIntro label="Safety" title="Made to be questioned">
        <p>
          NeuroMedica is for education and decision support. It is not a medical
          device, and it has not been approved by any regulator.
        </p>
      </PageIntro>

      <div className="pg">
        <i className="gd" />
        <i className="gd" />

        <section className="s">
          <div className="wrap io rev">
            <div>
              <h2>Use it for</h2>
              <ul>
                {GOOD.map((item) => (
                  <li key={item}>
                    <Icon name="ok" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2>Never use it for</h2>
              <ul className="no-list">
                {NEVER.map((item) => (
                  <li key={item}>
                    <Icon name="x" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="s">
          <div className="wrap why2 rev">
            <Drawing name="judge" />
            <div>
              <h2>The clinician decides</h2>
              <p>
                A confident score can be wrong, and a fluent answer can miss the
                point. Read the film, the trace or the paper yourself before you
                act on anything you see here.
              </p>
              <p>
                If a result disagrees with you, take that as a reason to look
                again. It is not a reason to change your mind.
              </p>
            </div>
          </div>
        </section>

        <section className="s">
          <div className="wrap">
            <h2 className="rev">
              Safeguards <em>built in</em>
            </h2>
            <div className="four-up rev">
              {BUILT_IN.map((item) => (
                <div key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="s">
          <div className="wrap">
            <div className="limits rev">
              <h2>Before you upload</h2>
              <ul>
                <li>
                  Remove names, dates of birth and record numbers from films,
                  traces and photographs.
                </li>
                <li>
                  Don&apos;t enter real patient details unless your institution
                  has approved it.
                </li>
                <li>
                  Questions, symptoms and prescription photographs are processed
                  by outside AI services. The{" "}
                  <Link className="lk" href="/privacy">
                    privacy notice
                  </Link>{" "}
                  lists them.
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

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Closing } from "@/components/site/closing";
import { Drawing } from "@/components/site/drawing";
import { Board } from "@/components/site/home/board";
import { Hero } from "@/components/site/home/hero";
import { LitParagraph } from "@/components/site/home/lit-paragraph";
import { Story } from "@/components/site/home/story";
import { Icon } from "@/components/site/icon";
import type { DrawingName } from "@/lib/site/drawings";
import { TOOLS, toolHref } from "@/lib/site/tools";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const INTRO =
  "A clinical question rarely lives in one place. There is a film, a trace, a guideline and a paper that changed the guideline. NeuroMedica reads them together, shows the evidence behind each result, and leaves the decision with you.";

const SOURCES = [
  {
    art: "film",
    title: "The film",
    text: "Chest radiographs, screened for 14 findings.",
  },
  {
    art: "ecg",
    title: "The trace",
    text: "Digital 12-lead recordings, or a photograph of the paper.",
  },
  {
    art: "journal",
    title: "The literature",
    text: "PubMed, clinical guidelines and FDA drug labels.",
  },
  {
    art: "report",
    title: "The record",
    text: "Notes, prescriptions and reports, kept with the patient.",
  },
];

const REASONS: {
  drawing: DrawingName;
  title: string;
  text: string;
  wide?: boolean;
}[] = [
  {
    drawing: "layers",
    title: "Evidence you can see, not just a score.",
    text: "The leading X-ray finding comes with a map of the region behind it. Lay it over the film and decide whether you agree.",
    wide: true,
  },
  {
    drawing: "tools",
    title: "Purpose-built tools, not a generic chatbot.",
    text: "Films, traces, symptoms and questions each have their own model or method, and their own way of showing evidence.",
    wide: true,
  },
  {
    drawing: "flow",
    title: "From image to report.",
    text: "Each result moves into the report with one click, so nothing is copied out by hand.",
  },
  {
    drawing: "stack",
    title: "Grounded in the literature.",
    text: "Sources are graded before an answer is written. If they fall short, NeuroMedica says so.",
  },
  {
    drawing: "judge",
    title: "The decision stays yours.",
    text: "It gathers, reads and drafts. Interpretation and responsibility remain with the clinician.",
  },
];

export default function Home() {
  return (
    <>
      <div className="ban">
        <b>Sources</b>
        <Link href="/evidence">
          Answers drawn from PubMed, clinical guidelines and FDA drug labels
        </Link>
      </div>
      <main id="main">
        <Hero />
        <div className="pg">
          <i className="gd" />
          <i className="gd" />

          <section className="s">
            <div className="wrap">
              <h2 className="rev">
                One patient, <em>every</em> source
              </h2>
              <LitParagraph text={INTRO} />
              <div className="four rev">
                {SOURCES.map((source) => (
                  <article key={source.art} className="jc">
                    <Image
                      src={`/site/art-${source.art}.webp`}
                      alt=""
                      fill
                      sizes="(max-width: 620px) 100vw, (max-width: 960px) 50vw, 275px"
                    />
                    <div>
                      <h3>{source.title}</h3>
                      <p>{source.text}</p>
                    </div>
                  </article>
                ))}
              </div>
              <div className="pills rev">
                {TOOLS.map((tool) => (
                  <Link key={tool.slug} href={toolHref(tool.slug)}>
                    {tool.name}
                  </Link>
                ))}
              </div>
            </div>
          </section>

          <section className="s">
            <div className="sh">
              <span className="lab rev">The platform</span>
              <h2 className="rev">
                From the first film to the finished report
              </h2>
            </div>
            <Story />
          </section>

          <section className="s">
            <div className="wrap">
              <h2 className="rev">
                One workspace for <em>every case</em>
              </h2>
              <p className="sub rev brd-sub">
                Films, traces, answers and notes sit side by side, so the next
                step is never far. Try the cards.
              </p>
              <Board />
            </div>
          </section>

          <section className="s">
            <div className="wy">
              <span className="lab rev">Why NeuroMedica</span>
              <h2 className="rev">
                A second reading. <br />
                <em>Never the last word.</em>
              </h2>
              <p className="sub rev">
                Good clinical reasoning can be inspected and challenged.
                NeuroMedica is built so its own reasoning can be too.
              </p>
              <div className="wg">
                {REASONS.map((reason) => (
                  <article
                    key={reason.drawing}
                    className={reason.wide ? "wc w rev" : "wc rev"}
                  >
                    <Drawing name={reason.drawing} />
                    <div>
                      <h3>{reason.title}</h3>
                      <p>{reason.text}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="s">
            <div className="wrap row">
              <div className="rev">
                <span className="lab">Every source numbered</span>
                <h2>Check it in one click, not one evening</h2>
                <p className="sub">
                  Each statement points to the paper, guideline or drug label it
                  came from. Open it, read it, and quote the original.
                </p>
                <Link className="lk" href="/evidence">
                  How answers are sourced
                </Link>
              </div>
              <div className="tl rev">
                <Image
                  src="/site/art-journal.webp"
                  alt="Printed guideline pages on a desk"
                  fill
                  sizes="460px"
                />
                <div className="cf b">
                  <span className="ib">1</span>
                  <span>
                    Cited in your answer<b>Pneumonia guideline</b>
                  </span>
                </div>
                <a
                  className="cf a"
                  href="https://pubmed.ncbi.nlm.nih.gov/40679934/"
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="ib">
                    <Icon name="book" />
                  </span>
                  <span>
                    Am J Respir Crit Care Med, 2026
                    <b>Official ATS Clinical Practice Guideline</b>PMID 40679934
                  </span>
                </a>
              </div>
            </div>
          </section>

          <section className="s">
            <div className="wrap">
              <div className="fg rev">
                <b>0.926</b>
                <div>
                  <p>
                    The average AUC of the 12-lead ECG model across five
                    diagnostic groups, on 2,163 recordings it had never seen.
                  </p>
                  <small>
                    PTB-XL test set. AUC runs from 0.5, no better than chance,
                    to 1.0.{" "}
                    <Link className="lk" href="/model-results">
                      See every group
                    </Link>
                  </small>
                </div>
              </div>
              <div className="fg rev">
                <b>14</b>
                <div>
                  <p>
                    Findings scored on every chest X-ray. You see all of them,
                    including the ones that fall below the line.
                  </p>
                  <small>
                    Labels from NIH ChestX-ray14. Detection threshold 0.50.
                  </small>
                </div>
              </div>
            </div>
          </section>
        </div>
        <Closing />
      </main>
    </>
  );
}

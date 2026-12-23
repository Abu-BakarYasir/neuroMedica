"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/site/app-window";
import { fittedLead } from "@/lib/site/ecg";
import { SAMPLE_FINDINGS, score } from "@/lib/site/findings";
import { Icon } from "../icon";

const RANGES = {
  Highest: SAMPLE_FINDINGS.slice(0, 5),
  Middle: SAMPLE_FINDINGS.slice(5, 10),
  Lowest: SAMPLE_FINDINGS.slice(10),
};
type Range = keyof typeof RANGES;

const LEADS = ["II", "V1", "V2", "V5"];
const SECTIONS = ["Chest X-ray", "12-lead ECG", "Medical Q&A"];
const QUESTION = "What does the latest guideline on community-acquired pneumonia cover?";
const ANSWER =
  "Four questions: lung ultrasound, antibacterials with a positive viral test, antibiotic duration and corticosteroids. Two sources.";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const order = (n: number, offset?: number) =>
  ({ "--n": n, ...(offset === undefined ? {} : { "--o": `${offset}px` }) }) as React.CSSProperties;

function FindingsCard() {
  const [range, setRange] = useState<Range>("Highest");
  return (
    <article className="fc" style={order(0, 36)}>
      <h4>Chest X-ray, all findings</h4>
      <div className="seg">
        {(Object.keys(RANGES) as Range[]).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={range === name}
            data-demo={`range-${name}`}
            onClick={() => setRange(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="lst" key={range}>
        {RANGES[range].map(([name, p], i) => (
          <div key={name} className={p < 0.5 ? "lo" : undefined} style={{ animationDelay: `${i * 0.05}s` }}>
            <span>{name}</span>
            <span>{score(p)}</span>
          </div>
        ))}
      </div>
    </article>
  );
}

function EcgCard() {
  const [lead, setLead] = useState("II");
  return (
    <article className="fc" style={order(1)}>
      <h4>12-lead ECG</h4>
      <div className="seg">
        {LEADS.map((name) => (
          <button
            key={name}
            type="button"
            aria-label={`Lead ${name}`}
            aria-pressed={lead === name}
            data-demo={`lead-${name}`}
            onClick={() => setLead(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 300 90" aria-hidden="true">
        <path d={fittedLead(lead, 300, 90)} fill="none" stroke="#e2501c" strokeWidth={2} strokeLinejoin="round" />
      </svg>
      <div className="rw">
        <span>64 bpm, regular</span>
        <b>Normal ECG</b>
      </div>
    </article>
  );
}

function RegionCard() {
  const [on, setOn] = useState(false);
  return (
    <article className="fc" style={order(2, 52)}>
      <h4>Leading finding: pneumonia</h4>
      <div className={on ? "ff on" : "ff"}>
        <Image src="/site/flu2.jpg" alt="Chest radiograph" width={700} height={660} />
        <Image src="/site/flu2-pneumonia.webp" alt="" width={700} height={660} />
      </div>
      <div className="rw">
        <span>Probability 0.98</span>
        <button type="button" className="bx l" aria-pressed={on} data-demo="region" onClick={() => setOn(!on)}>
          {on ? "Hide region" : "Show region"}
        </button>
      </div>
    </article>
  );
}

function UploadCard() {
  const [added, setAdded] = useState(false);
  return (
    <article className="fc" style={order(3, 0)}>
      <h4>New case</h4>
      <div className={added ? "drp ok" : "drp"}>
        <span>
          {added ? "Film added" : "Drop a film, trace or prescription"}
          <small>{added ? "Ready to read" : "JPEG, PNG or a digital ECG"}</small>
        </span>
      </div>
      <div className={added ? "fl gone" : "fl"}>chest-film.jpg</div>
      <div className="rw">
        <span>{added ? "One film" : "Nothing added yet"}</span>
        <button type="button" className="bx l" data-demo="upload" onClick={() => setAdded(!added)}>
          {added ? "Start again" : "Add film"}
        </button>
      </div>
    </article>
  );
}

function ReportCard() {
  const [chosen, setChosen] = useState(["Chest X-ray", "12-lead ECG"]);
  const [exported, setExported] = useState(false);
  const toggle = (name: string) => {
    setExported(false);
    setChosen((now) => (now.includes(name) ? now.filter((n) => n !== name) : [...now, name]));
  };
  return (
    <article className="fc" style={order(4, -34)}>
      <h4>Report, teaching case</h4>
      <div>
        {SECTIONS.map((name) => (
          <button
            key={name}
            type="button"
            className="ck"
            role="checkbox"
            aria-checked={chosen.includes(name)}
            data-demo={`section-${name}`}
            onClick={() => toggle(name)}
          >
            <i>
              <Icon name="ok" />
            </i>
            {name}
          </button>
        ))}
      </div>
      <div className="rw">
        <span>{chosen.length} of 3 sections</span>
        <button
          type="button"
          className={exported ? "bx ok" : "bx"}
          disabled={!chosen.length}
          data-demo="export"
          onClick={() => setExported(true)}
        >
          {exported ? "PDF ready" : "Export PDF"}
        </button>
      </div>
    </article>
  );
}

function AskCard() {
  const [asked, setAsked] = useState(false);
  const [text, setText] = useState(QUESTION);

  useEffect(() => {
    if (!asked) {
      setText(QUESTION);
      return;
    }
    if (prefersReducedMotion()) {
      setText(ANSWER);
      return;
    }
    let length = 0;
    const timer = setInterval(() => {
      length += 3;
      setText(ANSWER.slice(0, length));
      if (length >= ANSWER.length) clearInterval(timer);
    }, 24);
    return () => clearInterval(timer);
  }, [asked]);

  return (
    <article className="fc" style={order(5, 16)}>
      <h4>Ask the literature</h4>
      <div className="typ">{text}</div>
      <div className="rw">
        <span>{asked ? "Two sources cited" : "PubMed and guidelines"}</span>
        <button type="button" className="bx" data-demo="ask" onClick={() => setAsked(!asked)}>
          {asked ? "Ask again" : "Ask"}
        </button>
      </div>
    </article>
  );
}

/** The order in which the demonstration cursor works through the cards. */
const DEMO = [
  "region",
  "upload",
  "range-Middle",
  "section-Medical Q&A",
  "export",
  "ask",
  "lead-V2",
  "range-Highest",
  "region",
  "upload",
  "lead-II",
  "section-Medical Q&A",
  "ask",
];

/** Six working cards. A cursor demonstrates them until the visitor joins in. */
export function Board() {
  const board = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || window.innerWidth <= 620) return;
    const el = board.current!;
    const pointer = cursor.current!;
    let visible = false;
    let stopped = false;

    const stop = () => {
      stopped = true;
      pointer.classList.remove("in");
    };
    el.addEventListener("pointerdown", stop);
    el.addEventListener("focusin", stop);
    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.3 });
    observer.observe(el);

    (async () => {
      for (let i = 0; !stopped; i = (i + 1) % DEMO.length) {
        while (!visible && !stopped) await sleep(300);
        await sleep(1500);
        if (stopped) return;
        const target = el.querySelector<HTMLElement>(`[data-demo="${DEMO[i]}"]`);
        if (!target) continue;
        const to = target.getBoundingClientRect();
        const from = el.getBoundingClientRect();
        pointer.style.transform = `translate(${to.left - from.left + to.width * 0.55}px, ${to.top - from.top + to.height * 0.5}px)`;
        pointer.classList.add("in");
        await sleep(800);
        if (stopped) return;
        pointer.classList.add("dn");
        target.click();
        await sleep(130);
        pointer.classList.remove("dn");
      }
    })();

    return () => {
      stop();
      observer.disconnect();
      el.removeEventListener("pointerdown", stop);
      el.removeEventListener("focusin", stop);
    };
  }, []);

  return (
    <div className="brd" ref={board}>
      <FindingsCard />
      <EcgCard />
      <RegionCard />
      <UploadCard />
      <ReportCard />
      <AskCard />
      <div className="gc" ref={cursor} aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M4 2l16 11-7.5 1.2L9 21z" fill="#10232b" stroke="#fff" strokeWidth={1.5} />
        </svg>
        <span>You</span>
      </div>
    </div>
  );
}

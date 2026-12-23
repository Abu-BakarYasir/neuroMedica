"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SceneName } from "@/lib/site/app-scenes";
import { createAppWindow } from "@/lib/site/app-window";
import type { IconName } from "@/lib/site/icons";
import { toolHref } from "@/lib/site/tools";
import { Icon } from "../icon";

const STEPS: { scene: SceneName; icon: IconName; label: string; title: string; text: string; tool: string }[] = [
  {
    scene: "xray",
    icon: "xray",
    label: "Read",
    title: "See what the model saw.",
    text: "Upload a chest X-ray and get all 14 scores, with the region behind the leading finding drawn on the film.",
    tool: "chest-x-ray",
  },
  {
    scene: "explore",
    icon: "find",
    label: "Think",
    title: "Test the first idea against the others.",
    text: "Enter a presentation and Symptom Explorer returns a ranked differential, with its reasoning, red flags and suggested workup.",
    tool: "symptom-explorer",
  },
  {
    scene: "ask",
    icon: "book",
    label: "Ask",
    title: "Put the question to the literature.",
    text: "Ask in plain English. Each statement in the answer carries a numbered source you can open.",
    tool: "medical-qa",
  },
  {
    scene: "report",
    icon: "doc",
    label: "Write",
    title: "Finish with the report, not a blank page.",
    text: "Results collect as you work. Put them in order, add your notes and export a PDF.",
    tool: "report-generator",
  },
];

/** Wide screens pin one window beside the steps; narrow ones give each step its own. */
export function Story() {
  const rail = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLElement>(null);
  const pinned = useRef<HTMLDivElement>(null);
  const steps = useRef<(HTMLElement | null)[]>([]);
  const minis = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const narrow = window.matchMedia("(max-width: 1100px)");
    const main = createAppWindow(pinned.current!, 820);
    main.finish("xray");

    const small = minis.current.map((box, i) => {
      const app = createAppWindow(box!, 820);
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting || !narrow.matches) return;
          observer.disconnect();
          app.play(STEPS[i].scene);
        },
        { threshold: 0.4 },
      );
      observer.observe(box!);
      return { app, observer };
    });

    let shown = -1;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (narrow.matches) return;
      const height = window.innerHeight;
      const middle = height * 0.52;
      const inset = height * 0.38;
      const rect = rail.current!.getBoundingClientRect();
      const progress = (middle - rect.top - inset) / (rect.height - 2 * inset);
      fill.current!.style.setProperty("--p", String(Math.max(0, Math.min(1, progress))));

      let next = 0;
      steps.current.forEach((step, i) => {
        if (step!.getBoundingClientRect().top <= middle) next = i;
      });
      const inView = rect.top < height * 0.8 && rect.bottom > 0;
      if (!inView || next === shown) return;
      shown = next;
      setActive(next);
      main.play(STEPS[next].scene);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
      main.destroy();
      small.forEach(({ app, observer }) => {
        observer.disconnect();
        app.destroy();
      });
    };
  }, []);

  return (
    <div className="sg">
      <div className="rl" ref={rail}>
        <i className="rf" ref={fill} />
        {STEPS.map((step, i) => (
          <article
            key={step.scene}
            className={i === active ? "sp on" : i < active ? "sp pa" : "sp"}
            ref={(node) => {
              steps.current[i] = node;
            }}
          >
            <span className="no">{i + 1}</span>
            <span className="lab">
              <Icon name={step.icon} />
              {step.label}
            </span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
            <Link className="lk" href={toolHref(step.tool)}>
              How it works
            </Link>
            <div
              className="mini"
              ref={(node) => {
                minis.current[i] = node;
              }}
            />
          </article>
        ))}
      </div>
      <div>
        <div className="pin">
          <div ref={pinned} />
        </div>
      </div>
    </div>
  );
}

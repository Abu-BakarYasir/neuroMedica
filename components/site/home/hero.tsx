"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createAppWindow, prefersReducedMotion } from "@/lib/site/app-window";
import type { SceneName } from "@/lib/site/app-scenes";
import type { IconName } from "@/lib/site/icons";
import { Icon } from "../icon";

interface Slide {
  scene: SceneName;
  tab: string;
  icon: IconName;
  caption: [string, string];
  art: string;
  /** Roughly how long the scene plays, for the progress line. */
  seconds: number;
}

const SLIDES: Slide[] = [
  { scene: "xray", tab: "X-ray", icon: "xray", caption: ["Chest X-ray", "14 findings"], art: "/site/art-film.webp", seconds: 7.2 },
  { scene: "ecg", tab: "ECG", icon: "ecg", caption: ["12-lead ECG", "Five diagnostic groups"], art: "/site/art-ecg.webp", seconds: 6.6 },
  { scene: "ask", tab: "Q&A", icon: "book", caption: ["Medical Q&A", "PubMed and guidelines"], art: "/site/art-journal.webp", seconds: 9.4 },
  { scene: "report", tab: "Report", icon: "doc", caption: ["Report Generator", "Editable, then PDF"], art: "/site/art-report.webp", seconds: 9.6 },
];

const HOLD_MS = 2600;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface Controls {
  show(index: number): void;
  step(by: number): void;
  toggle(): void;
}

export function Hero() {
  const stage = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const controls = useRef<Controls>(null);
  const [active, setActive] = useState(0);
  const [running, setRunning] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(true);
  const [canPlay, setCanPlay] = useState(true);

  useEffect(() => {
    const el = box.current!;
    const app = createAppWindow(el, 1000);
    const still = prefersReducedMotion();
    let run = 0;
    let index = 0;
    let isPlaying = !still;
    let inView = true;
    let started = false;

    const sync = () => app.pause(!isPlaying || !inView);
    const select = (i: number) => {
      index = i;
      setActive(i);
      setRunning(false);
    };

    async function hold(id: number) {
      for (let waited = 0; waited < HOLD_MS; waited += 100) {
        await sleep(100);
        while ((!isPlaying || !inView) && id === run) await sleep(150);
        if (id !== run) return false;
      }
      return true;
    }

    async function show(to: number) {
      const id = ++run;
      let i = (to + SLIDES.length) % SLIDES.length;
      app.stop();
      if (!isPlaying) {
        started = false;
        select(i);
        app.finish(SLIDES[i].scene);
        el.classList.add("up");
        return;
      }
      started = true;
      while (id === run) {
        el.classList.remove("up");
        select(i);
        await sleep(500);
        if (id !== run) return;
        const played = app.play(SLIDES[i].scene);
        setRunning(true);
        el.classList.add("up");
        if (!(await played) || !(await hold(id))) return;
        i = (i + 1) % SLIDES.length;
      }
    }

    controls.current = {
      show,
      step: (by) => show(index + by),
      toggle() {
        isPlaying = !isPlaying;
        setPlaying(isPlaying);
        sync();
        if (isPlaying && !started) show(index + 1);
      },
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        setVisible(inView);
        sync();
      },
      { threshold: 0.1 },
    );
    observer.observe(stage.current!);
    setPlaying(isPlaying);
    setCanPlay(!still);
    show(0);

    return () => {
      run++;
      observer.disconnect();
      app.destroy();
    };
  }, []);

  const onTabKey = (event: React.KeyboardEvent, i: number) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!by) return;
    event.preventDefault();
    const next = (i + by + SLIDES.length) % SLIDES.length;
    controls.current?.show(next);
    tabs.current[next]?.focus();
  };

  const slide = SLIDES[active];

  return (
    <section className="hero">
      <h1>
        <span>Hello,</span> <span>doctor.</span>
      </h1>
      <p className="sub">Whatever is on the film, the trace or your mind, start here.</p>
      <div className={playing && visible ? "stage" : "stage paused"} ref={stage}>
        <div className="card">
          {SLIDES.map((s, i) => (
            <div key={s.scene} className={i === active ? "sl on" : "sl"}>
              <Image src={s.art} alt="" fill sizes="(max-width: 1120px) 100vw, 1072px" priority={i === 0} />
            </div>
          ))}
          <div className="tabs" role="tablist" aria-label="What NeuroMedica does">
            {SLIDES.map((s, i) => (
              <button
                key={s.scene}
                ref={(node) => {
                  tabs.current[i] = node;
                }}
                type="button"
                role="tab"
                aria-selected={i === active}
                tabIndex={i === active ? 0 : -1}
                className={i === active && running ? "run" : undefined}
                style={{ "--t": `${s.seconds + HOLD_MS / 1000}s` } as React.CSSProperties}
                onClick={() => controls.current?.show(i)}
                onKeyDown={(event) => onTabKey(event, i)}
              >
                <Icon name={s.icon} />
                <span>{s.tab}</span>
                <i />
              </button>
            ))}
          </div>
          <div className="cap">
            <span>{slide.caption[0]}</span>
            <span>{slide.caption[1]}</span>
          </div>
          <div className="win" ref={box} />
        </div>
        <div className="ctl">
          <button type="button" aria-label="Previous example" onClick={() => controls.current?.step(-1)}>
            <Icon name="prev" />
          </button>
          <div className="dots" aria-hidden="true">
            {SLIDES.map((s, i) => (
              <i key={s.scene} className={i === active ? "on" : undefined} />
            ))}
          </div>
          {canPlay && (
            <button
              type="button"
              aria-label={playing ? "Pause the examples" : "Play the examples"}
              onClick={() => controls.current?.toggle()}
            >
              <Icon name={playing ? "pause" : "play"} />
            </button>
          )}
          <button type="button" aria-label="Next example" onClick={() => controls.current?.step(1)}>
            <Icon name="next" />
          </button>
        </div>
      </div>
    </section>
  );
}

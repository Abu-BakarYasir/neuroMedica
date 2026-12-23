"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { SceneName } from "@/lib/site/app-scenes";
import { createAppWindow, prefersReducedMotion } from "@/lib/site/app-window";
import { Icon } from "./icon";

const ART: Record<SceneName, string> = {
  xray: "film",
  ecg: "ecg",
  ask: "journal",
  explore: "journal",
  rx: "report",
  report: "report",
};

/** One product scene. Plays when it scrolls into view, then waits for a replay. */
export function ToolDemo({ scene, name }: { scene: SceneName; name: string }) {
  const box = useRef<HTMLDivElement>(null);
  const replay = useRef<() => void>(() => {});
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const app = createAppWindow(box.current!, 1000);
    let started = false;
    const run = async () => {
      setFinished(false);
      if (await app.play(scene)) setFinished(!prefersReducedMotion());
    };
    replay.current = run;
    const observer = new IntersectionObserver(
      ([entry]) => {
        app.pause(!entry.isIntersecting);
        if (entry.isIntersecting && !started) {
          started = true;
          run();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(box.current!);
    return () => {
      observer.disconnect();
      app.destroy();
    };
  }, [scene]);

  return (
    <div className="demo">
      <Image src={`/site/art-${ART[scene]}.webp`} alt="" fill sizes="(max-width: 1120px) 100vw, 1072px" priority />
      <div className="demo-win" ref={box} role="img" aria-label={`Example of ${name} in NeuroMedica`} />
      <button type="button" className="btn demo-re" hidden={!finished} onClick={() => replay.current()}>
        <Icon name="play" />
        Play again
      </button>
    </div>
  );
}

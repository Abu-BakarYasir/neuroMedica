"use client";

import { useEffect, useRef } from "react";

/** A paragraph whose words darken as it scrolls through the viewport. */
export function LitParagraph({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const paragraph = ref.current!;
    const words = Array.from(paragraph.children);
    let frame = 0;
    const update = () => {
      frame = 0;
      const height = window.innerHeight;
      const rect = paragraph.getBoundingClientRect();
      const progress = (height * 0.82 - rect.top) / (rect.height + height * 0.22);
      words.forEach((word, i) => word.classList.toggle("l", i / words.length < progress));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <p className="big" ref={ref}>
      {text.split(" ").map((word, i) => (
        <span key={i}>{word} </span>
      ))}
    </p>
  );
}

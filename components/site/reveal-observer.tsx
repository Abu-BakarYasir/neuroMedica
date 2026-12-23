"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Adds `in` to blocks as they scroll into view. Styles live in site.css. */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }),
      { threshold: 0.1 },
    );
    document.querySelectorAll(".nm .rev, .nm .brd, .nm .wmk").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}

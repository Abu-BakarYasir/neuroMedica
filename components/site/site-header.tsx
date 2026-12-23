"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LOG_IN, SIGN_UP } from "@/lib/site/config";
import { TOOLS, toolHref } from "@/lib/site/tools";
import { Icon } from "./icon";
import { Logo } from "./logo";

export const SITE_LINKS = [
  { href: "/evidence", label: "Evidence" },
  { href: "/model-results", label: "Model results" },
  { href: "/safety", label: "Safety" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [panelOpen, setPanelOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const platformButton = useRef<HTMLButtonElement>(null);
  const openMenuButton = useRef<HTMLButtonElement>(null);
  const closeMenuButton = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    setPanelOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  // Slide the bar away on the way down, bring it back on the way up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      const busy = header.current?.contains(document.activeElement);
      header.current?.classList.toggle("up", y > 300 && y > last && !panelOpen && !busy);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [panelOpen]);

  useEffect(() => {
    if (!panelOpen && !menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      (menuOpen ? openMenuButton : platformButton).current?.focus();
      setPanelOpen(false);
      setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panelOpen, menuOpen]);

  useEffect(() => {
    if (menuOpen) closeMenuButton.current?.focus();
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const hover = {
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      clearTimeout(closeTimer.current);
      setPanelOpen(true);
    },
    onPointerLeave: (event: React.PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      closeTimer.current = setTimeout(() => setPanelOpen(false), 160);
    },
  };

  const current = (href: string) => (pathname === href ? "page" : undefined);

  return (
    <>
      <header className="top" ref={header}>
        <div className="bar">
          <div className="wrap">
            <Link className="lg" href="/" aria-label="NeuroMedica home">
              <Logo />
            </Link>
            <nav className="nv" aria-label="Main">
              <button
                ref={platformButton}
                type="button"
                aria-expanded={panelOpen}
                aria-controls="platform-panel"
                className={pathname.startsWith("/platform") ? "cur" : undefined}
                onClick={(event) => {
                  const mouse = event.detail > 0 && window.matchMedia("(hover: hover)").matches;
                  setPanelOpen(mouse ? true : !panelOpen);
                }}
                {...hover}
              >
                Platform
                <Icon name="down" />
              </button>
              {SITE_LINKS.map((link) => (
                <Link key={link.href} href={link.href} aria-current={current(link.href)}>
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="rt">
              <Link className="lo" href={LOG_IN}>
                Log in
              </Link>
              <Link className="btn k" href={SIGN_UP}>
                Create account
              </Link>
              <button
                ref={openMenuButton}
                type="button"
                className="bg"
                aria-label="Open menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(true)}
              >
                <Icon name="menu" />
              </button>
            </div>
            <div className={panelOpen ? "panel on" : "panel"} id="platform-panel" {...hover}>
              {TOOLS.map((tool) => (
                <Link key={tool.slug} href={toolHref(tool.slug)} aria-current={current(toolHref(tool.slug))}>
                  <i>
                    <Icon name={tool.icon} />
                  </i>
                  <span>
                    <b>{tool.name}</b>
                    {tool.blurb}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="menu on" role="dialog" aria-modal="true" aria-label="Menu">
          <div>
            <Logo />
            <button
              ref={closeMenuButton}
              type="button"
              className="bg"
              aria-label="Close menu"
              onClick={() => {
                setMenuOpen(false);
                openMenuButton.current?.focus();
              }}
            >
              <Icon name="x" />
            </button>
          </div>
          <span className="mh">Platform</span>
          {TOOLS.map((tool) => (
            <Link key={tool.slug} href={toolHref(tool.slug)} onClick={() => setMenuOpen(false)}>
              {tool.name}
            </Link>
          ))}
          <span className="mh">Learn more</span>
          {SITE_LINKS.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>
              {link.label}
            </Link>
          ))}
          <Link className="btn k" href={SIGN_UP}>
            Create account
          </Link>
          <Link className="btn" href={LOG_IN}>
            Log in
          </Link>
        </div>
      )}
    </>
  );
}

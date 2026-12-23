import { RevealObserver } from "@/components/site/reveal-observer";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import "./styles/base.css";
import "./styles/app-window.css";
import "./styles/home.css";
import "./styles/sections.css";
import "./styles/pages.css";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="nm">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      {children}
      <SiteFooter />
      <RevealObserver />
    </div>
  );
}

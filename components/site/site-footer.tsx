import Link from "next/link";
import { CONTACT_EMAIL, LOG_IN, SIGN_UP } from "@/lib/site/config";
import { footerTrace } from "@/lib/site/ecg";
import { TOOLS, toolHref } from "@/lib/site/tools";
import wordmark from "@/lib/site/wordmark.json";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="ft">
      <div className="fi">
        <div className="f1">
          <div>
            <Logo height={31} />
            <p>Medicine, with the evidence attached</p>
          </div>
          <div className="fcx">
            <div>
              <b>Platform</b>
              {TOOLS.map((tool) => (
                <Link key={tool.slug} href={toolHref(tool.slug)}>
                  {tool.name}
                </Link>
              ))}
            </div>
            <div>
              <b>Trust</b>
              <Link href="/evidence">Evidence</Link>
              <Link href="/model-results">Model results</Link>
              <Link href="/safety">Safety</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms of use</Link>
            </div>
            <div>
              <b>Account</b>
              <Link href={LOG_IN}>Log in</Link>
              <Link href={SIGN_UP}>Create account</Link>
              {CONTACT_EMAIL && <a href={`mailto:${CONTACT_EMAIL}`}>Contact</a>}
            </div>
          </div>
        </div>
        <div className="lg2">
          <p>
            For education and decision support. NeuroMedica is not a medical device and must not be the sole basis for
            diagnosis or treatment. The cases and answers shown on this site are examples.
          </p>
          <p>
            Radiograph: Mikael Häggström, M.D., Wikimedia Commons, CC0. ECG: Wagner P, et al. PTB-XL, Sci Data, 2020, CC
            BY 4.0. The film and the ECG come from different people.
          </p>
        </div>
      </div>
      <div className="wmk" aria-hidden="true">
        <svg viewBox={`0 -150 ${wordmark.width} 362`}>
          <g>
            {wordmark.letters.map((d, i) => (
              <path key={i} className="lt" style={{ "--i": i } as React.CSSProperties} d={d} />
            ))}
          </g>
          <path className="ln" d={footerTrace(wordmark.width)} pathLength={1} />
        </svg>
      </div>
    </footer>
  );
}

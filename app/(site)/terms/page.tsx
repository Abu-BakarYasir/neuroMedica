import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/site/legal-page";
import { CONTACT_EMAIL } from "@/lib/site/config";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The terms that apply when you use NeuroMedica.",
  alternates: { canonical: "/terms" },
};

const SECTIONS: LegalSection[] = [
  {
    id: "agreement",
    title: "Agreeing to these terms",
    body: (
      <p>
        By creating an account or using NeuroMedica, you agree to these terms.
        If you don&apos;t agree with them, please don&apos;t use it.
      </p>
    ),
  },
  {
    id: "medical-use",
    title: "Not a medical device",
    body: (
      <>
        <p>
          <b>
            NeuroMedica is for education and decision support. It is not a
            medical device and does not give medical advice.
          </b>
        </p>
        <p>
          Its results can be wrong or incomplete. A qualified clinician must
          check them independently before any clinical action is taken.
          Don&apos;t use NeuroMedica in an emergency.
        </p>
      </>
    ),
  },
  {
    id: "who",
    title: "Who can use it",
    body: (
      <p>
        NeuroMedica is meant for clinicians, medical students, educators and
        researchers. It is not meant for patients who want to interpret their
        own results. Keep your password private, because you are responsible for
        what happens under your account.
      </p>
    ),
  },
  {
    id: "your-content",
    title: "What you add",
    body: (
      <>
        <p>
          Your files, notes and reports remain yours. You allow us to process
          them so that NeuroMedica can work, as described in the{" "}
          <Link className="lk" href="/privacy">
            privacy notice
          </Link>
          .
        </p>
        <p>
          Only add information you have the right to use. Don&apos;t enter
          details that identify a real patient unless your institution has
          approved it.
        </p>
      </>
    ),
  },
  {
    id: "fair-use",
    title: "Fair use",
    body: (
      <>
        <p>Please don&apos;t:</p>
        <ul>
          <li>try to reach another person&apos;s account or data</li>
          <li>overload the service or get around its limits</li>
          <li>
            present its output as reviewed by a clinician when it hasn&apos;t
            been
          </li>
          <li>use it for anything unlawful</li>
        </ul>
      </>
    ),
  },
  {
    id: "sources",
    title: "Other people's material",
    body: (
      <p>
        References lead to material owned by others, such as journals and public
        databases. Their own terms apply when you open or reuse it.
      </p>
    ),
  },
  {
    id: "availability",
    title: "Availability",
    body: (
      <p>
        NeuroMedica is provided as it is. It may change, slow down or stop, and
        we can&apos;t promise that it will always be available or free of
        errors. Keep your own copy of anything important.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Responsibility",
    body: (
      <p>
        As far as the law allows, we are not liable for loss that comes from
        relying on NeuroMedica&apos;s results. Nothing in these terms limits
        rights that the law says can&apos;t be limited.
      </p>
    ),
  },
  {
    id: "ending",
    title: "Ending your use",
    body: (
      <p>
        You can stop using NeuroMedica at any time. We may suspend an account
        that breaks these terms or puts others at risk.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        When these terms change, we update the date at the top of the page. If
        you keep using NeuroMedica after that, the new terms apply.
        {CONTACT_EMAIL && (
          <>
            {" "}
            Questions can be sent to{" "}
            <a className="lk" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
            .
          </>
        )}
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      label="Terms of use"
      title="The terms, in plain English"
      summary="What NeuroMedica is for, what we ask of you and what you can expect from us."
      sections={SECTIONS}
    />
  );
}

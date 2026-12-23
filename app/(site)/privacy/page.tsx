import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/site/legal-page";
import { CONTACT_EMAIL } from "@/lib/site/config";

export const metadata: Metadata = {
  title: "Privacy notice",
  description:
    "What NeuroMedica stores, which services process it and how to delete it.",
  alternates: { canonical: "/privacy" },
};

const SERVICES = [
  {
    name: "Supabase",
    does: "Sign-in and the database",
    gets: "Your account and everything you save",
  },
  {
    name: "Vercel",
    does: "Runs the website and the X-ray and ECG models",
    gets: "Everything you send, while it is being processed",
  },
  {
    name: "Groq",
    does: "Writes answers and reads prescription photographs",
    gets: "Questions, symptoms, recent messages in the conversation and prescription photographs",
  },
  {
    name: "Anthropic",
    does: "The same work as Groq, when it is switched on",
    gets: "The same information as Groq",
  },
  {
    name: "US National Library of Medicine",
    does: "Live PubMed and medical term searches",
    gets: "Search terms taken from your question",
  },
];

const SECTIONS: LegalSection[] = [
  {
    id: "patient-information",
    title: "Patient information",
    body: (
      <>
        <p>
          <b>
            Don&apos;t enter information that identifies a real patient unless
            your institution has approved the use of NeuroMedica.
          </b>{" "}
          Remove names, dates of birth and record numbers from images before you
          upload them.
        </p>
        <p>
          You are responsible for having the right to use any patient
          information that you add.
        </p>
      </>
    ),
  },
  {
    id: "what-we-store",
    title: "What we store",
    body: (
      <ul>
        <li>
          <b>Your account:</b> your name, email address and an encrypted form of
          your password.
        </li>
        <li>
          <b>Patients you add:</b> name, phone, address, date of birth, sex and
          notes, if you fill them in.
        </li>
        <li>
          <b>Prescriptions you save:</b> the patient name, date and medicines,
          but not the photograph.
        </li>
        <li>
          <b>Conversations:</b> your questions, the answers and their
          references.
        </li>
        <li>
          <b>Reports you save:</b> their sections and notes, including the X-ray
          image if you add an X-ray result.
        </li>
      </ul>
    ),
  },
  {
    id: "what-we-dont-store",
    title: "What we don't store",
    body: (
      <p>
        X-rays, ECG files and prescription photographs are used to produce a
        result and are not kept by NeuroMedica afterwards. The exception is an
        X-ray image that you add to a saved report.
      </p>
    ),
  },
  {
    id: "services",
    title: "Services that process your data",
    body: (
      <>
        <p>
          NeuroMedica relies on these services. Some of them may process data
          outside your country.
        </p>
        <div
          className="table"
          role="region"
          aria-label="Services that process your data"
          tabIndex={0}
        >
          <table>
            <thead>
              <tr>
                <th scope="col">Service</th>
                <th scope="col">What it does</th>
                <th scope="col">What it receives</th>
              </tr>
            </thead>
            <tbody>
              {SERVICES.map((service) => (
                <tr key={service.name}>
                  <th scope="row">{service.name}</th>
                  <td>{service.does}</td>
                  <td>{service.gets}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>We don&apos;t sell your data or use it for advertising.</p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and browser storage",
    body: (
      <p>
        We use cookies to keep you signed in. Your browser also remembers your
        choice of light or dark mode and, if you tick &ldquo;Remember me&rdquo;,
        your email address. There are no advertising or analytics cookies.
      </p>
    ),
  },
  {
    id: "access",
    title: "Who can see your work",
    body: (
      <p>
        Patients, conversations and reports are tied to your account, and the
        database is set to refuse requests for them from any other account. The
        people who run NeuroMedica can reach the database to maintain it.
      </p>
    ),
  },
  {
    id: "deleting",
    title: "Deleting your data",
    body: (
      <>
        <p>
          You can delete patients, prescriptions, conversations and reports in
          the app at any time. Deleting an item removes it from the live
          database. Everything else is kept for as long as you have an account.
        </p>
        {CONTACT_EMAIL ? (
          <p>
            To delete your account or ask for a copy of your data, write to{" "}
            <a className="lk" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        ) : (
          <p>You can&apos;t yet delete a whole account from inside the app.</p>
        )}
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to this notice",
    body: (
      <p>
        When this notice changes, we update the date at the top of the page.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      label="Privacy notice"
      title="What we keep, and what we don't"
      summary="A plain account of the information NeuroMedica holds, the services that handle it and how to remove it."
      sections={SECTIONS}
    />
  );
}

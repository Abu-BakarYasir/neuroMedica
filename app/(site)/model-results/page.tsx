import type { Metadata } from "next";
import { Closing } from "@/components/site/closing";
import { PageIntro } from "@/components/site/page-intro";

export const metadata: Metadata = {
  title: "Model results",
  description:
    "Test results for the NeuroMedica 12-lead ECG model, group by group, and what is and isn't known about the chest X-ray model.",
  alternates: { canonical: "/model-results" },
};

/** From backend/models/ptbxl_12lead.metrics.json. Update both together. */
const ECG_AUC = [
  { name: "Normal ECG", auc: 0.946 },
  { name: "ST/T change", auc: 0.933 },
  { name: "Myocardial infarction", auc: 0.93 },
  { name: "Conduction disturbance", auc: 0.922 },
  { name: "Hypertrophy", auc: 0.897 },
];

const SPLIT = [
  { n: "17,111", label: "recordings to train on" },
  { n: "2,156", label: "to tune the model" },
  { n: "2,163", label: "kept back for the test" },
];

const FINDINGS = [
  "Atelectasis",
  "Cardiomegaly",
  "Pleural effusion",
  "Infiltration",
  "Mass",
  "Nodule",
  "Pneumonia",
  "Pneumothorax",
  "Consolidation",
  "Oedema",
  "Emphysema",
  "Fibrosis",
  "Pleural thickening",
  "Hernia",
];

export default function ModelResultsPage() {
  return (
    <main id="main">
      <PageIntro
        label="Model results"
        title="The numbers, including the weak ones"
      >
        <p>
          A single headline figure hides more than it shows. Here is how the ECG
          model did in every group, and where the X-ray model has yet to be
          measured.
        </p>
      </PageIntro>

      <div className="pg">
        <i className="gd" />
        <i className="gd" />

        <section className="s">
          <div className="wrap">
            <h2 className="rev">
              12-lead ECG: an average AUC of <em>0.926</em>
            </h2>
            <p className="sub rev lead">
              AUC measures how well a model separates recordings that have a
              finding from those that don&apos;t. A score of 0.5 is no better
              than chance and 1.0 is perfect. The bars start at 0.5.
            </p>
            <table className="auc rev">
              <thead>
                <tr>
                  <th scope="col">Diagnostic group</th>
                  <th scope="col">AUC on the test set</th>
                </tr>
              </thead>
              <tbody>
                {ECG_AUC.map((group) => (
                  <tr key={group.name}>
                    <th scope="row">{group.name}</th>
                    <td>
                      <span className="auc-bar" aria-hidden="true">
                        <i style={{ width: `${(group.auc - 0.5) * 200}%` }} />
                      </span>
                      <b>{group.auc.toFixed(3)}</b>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="split rev">
              {SPLIT.map((part) => (
                <div key={part.label}>
                  <dt>{part.n}</dt>
                  <dd>{part.label}</dd>
                </div>
              ))}
            </dl>
            <p className="note rev">
              Data:{" "}
              <a
                className="lk"
                href="https://physionet.org/content/ptb-xl/1.0.3/"
                target="_blank"
                rel="noreferrer"
              >
                PTB-XL
              </a>
              , an open set of 10-second clinical recordings, using its
              recommended training and test split.
            </p>
          </div>
        </section>

        <section className="s">
          <div className="wrap">
            <h2 className="rev">Chest X-ray: 14 findings, not yet verified</h2>
            <p className="sub rev lead">
              The X-ray model was trained on the labels of NIH ChestX-ray14. We
              don&apos;t have a verified accuracy figure for it, so we
              don&apos;t publish one. Treat each score as a prompt to look
              again.
            </p>
            <ul className="chips rev">
              {FINDINGS.map((finding) => (
                <li key={finding}>{finding}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="s">
          <div className="wrap">
            <div className="limits rev">
              <h2>How to read these results</h2>
              <ul>
                <li>
                  The ECG test recordings come from the same collection as the
                  training data. Results elsewhere may be lower.
                </li>
                <li>
                  They apply to digital recordings. Photographs of a paper trace
                  were not part of the test.
                </li>
                <li>
                  The weakest ECG group is hypertrophy. Take extra care with it.
                </li>
                <li>
                  No model here has been tested in a clinical trial or approved
                  by a regulator.
                </li>
              </ul>
            </div>
          </div>
        </section>
      </div>
      <Closing />
    </main>
  );
}

import type { SceneName } from "./app-scenes";
import type { DrawingName } from "./drawings";
import type { IconName } from "./icons";

export interface Tool {
  slug: string;
  name: string;
  icon: IconName;
  scene: SceneName;
  drawing: DrawingName;
  /** One line for the navigation panel. */
  blurb: string;
  title: string;
  intro: string;
  give: string[];
  get: string[];
  detailTitle: string;
  detail: string[];
  steps: { title: string; text: string }[];
  limits: string[];
}

export const TOOLS: Tool[] = [
  {
    slug: "chest-x-ray",
    name: "Chest X-ray",
    icon: "xray",
    scene: "xray",
    drawing: "layers",
    blurb: "14 findings, with the region behind the leading one",
    title: "See what the model saw",
    intro:
      "Upload a frontal chest X-ray. NeuroMedica scores 14 findings and marks the region behind the leading one, so you can compare its reading with yours.",
    give: ["A frontal chest radiograph", "PNG or JPEG"],
    get: [
      "A normal or abnormal screening result",
      "A score for each of the 14 findings, not only the high ones",
      "A map of the region behind the leading finding",
      "A short note on what each finding can mean",
    ],
    detailTitle: "A score is a question, not an answer",
    detail: [
      "Findings at 0.50 or above are marked as detected. The rest stay on the page, because a finding just under the line is often the one worth a second look.",
      "The map shows where the model looked, not where the disease is. If it lights up a label, a line or the edge of the film, that is a good reason to doubt the score.",
    ],
    steps: [
      { title: "Read it yourself", text: "Make your own reading before you upload. The comparison is the useful part." },
      { title: "Compare the scores", text: "Look at the whole list, then lay the region map over the film." },
      { title: "Keep what you agree with", text: "Add the result to a report and write your own conclusion beside it." },
    ],
    limits: [
      "It reads one frontal film at a time. It does not compare with earlier films or read lateral views.",
      "The training labels were extracted from written reports by software, so some are wrong.",
      "The region map covers the leading finding only.",
    ],
  },
  {
    slug: "ecg",
    name: "12-lead ECG",
    icon: "ecg",
    scene: "ecg",
    drawing: "tools",
    blurb: "Five diagnostic groups, rate and rhythm",
    title: "Twelve leads, read together",
    intro:
      "Upload a 12-lead recording. NeuroMedica scores five diagnostic groups, measures the heart rate and says how far the result can be relied on.",
    give: [
      "A WFDB recording, with both the .hea and .dat files",
      "A CSV file with 12 columns, one for each lead",
      "A photograph or scan of the paper trace",
    ],
    get: [
      "Scores for normal, infarction, ST/T change, conduction disturbance and hypertrophy",
      "Heart rate and whether the rhythm is regular",
      "A written interpretation with a suggested next step",
      "A clear flag when a finding could be time-critical",
    ],
    detailTitle: "It tells you when not to trust it",
    detail: [
      "A digital recording gives the model the signal itself. A photograph has to be traced first, and that is an approximation, so NeuroMedica labels those results as unverified.",
      "The model was tested on 2,163 recordings it had never seen. The results for each group, including the weakest, are published on the model results page.",
    ],
    steps: [
      { title: "Upload the recording", text: "Use the digital file if you have it. No recording to hand? Load the built-in sample." },
      { title: "Check the reliability", text: "It sits beside the interpretation, before the scores." },
      { title: "Read the five groups", text: "One recording can belong to several groups at once." },
    ],
    limits: [
      "It sorts recordings into five broad groups. It does not name a specific arrhythmia.",
      "PDF and SVG files are not supported.",
      "Results from photographs are approximate and should not be relied on.",
    ],
  },
  {
    slug: "medical-qa",
    name: "Medical Q&A",
    icon: "book",
    scene: "ask",
    drawing: "stack",
    blurb: "Referenced answers from the literature",
    title: "Put the question to the literature",
    intro:
      "Ask a clinical question in plain English. NeuroMedica finds and grades the sources first, then writes an answer with a numbered reference beside each statement.",
    give: ["A clinical question, in your own words", "Follow-up questions in the same conversation"],
    get: [
      "An answer drawn from the sources it found",
      "Numbered references that open the original",
      "A confidence level for the evidence",
      "A plain statement when the evidence falls short",
    ],
    detailTitle: "No sources, no answer",
    detail: [
      "If the library has nothing strong enough, NeuroMedica searches PubMed live. If that also falls short, it says there isn't enough evidence and suggests where to look instead.",
      "The sources are PubMed articles, clinical practice guidelines, FDA drug labels and RxNorm drug records. Each reference says which kind it is.",
    ],
    steps: [
      { title: "Ask", text: "One clear question works better than three at once." },
      { title: "Open the references", text: "Read the paper or guideline behind any statement you plan to use." },
      { title: "Keep the answer", text: "Add it to a report with its references attached." },
    ],
    limits: [
      "It works mainly from abstracts and labels, not the full text of every paper.",
      "A reference shows where a statement came from. It does not prove the study was a good one.",
      "In the assistant chat, references appear only when evidence mode is switched on.",
    ],
  },
  {
    slug: "symptom-explorer",
    name: "Symptom Explorer",
    icon: "find",
    scene: "explore",
    drawing: "judge",
    blurb: "A ranked differential with red flags",
    title: "Test the first idea against the others",
    intro:
      "Describe a presentation. Symptom Explorer returns a ranked differential with the reasoning for each condition, the red flags to ask about and a suggested workup.",
    give: ["Symptoms, signs and how long they have lasted", "Free text, written as you would present the case"],
    get: [
      "Conditions ranked high, moderate or low",
      "The reasoning and references for each one",
      "Red flags to rule out",
      "A suggested workup, with ICD-10 and SNOMED CT codes where they fit",
    ],
    detailTitle: "Built to widen the list",
    detail: [
      "The first diagnosis that comes to mind tends to stick. A ranked list with reasons makes it easier to notice what doesn't fit.",
      "Codes are suggestions to save you a search. Check them against the official browser before they go into a record.",
    ],
    steps: [
      { title: "Commit first", text: "Write down your own top three before you run it." },
      { title: "Look for the gap", text: "Which condition did you leave out, and why?" },
      { title: "Plan the next test", text: "Use the workup to decide what would change your mind." },
    ],
    limits: [
      "It knows only what you type. It cannot examine the patient or see the notes.",
      "The ranking is a judgement from the literature, not a calculated risk.",
      "It is not for emergencies or for patients checking their own symptoms.",
    ],
  },
  {
    slug: "prescription-scan",
    name: "Prescription scan",
    icon: "rx",
    scene: "rx",
    drawing: "judge",
    blurb: "A photograph turned into fields to review",
    title: "From handwriting to a record you can check",
    intro:
      "Photograph a prescription, printed or handwritten. NeuroMedica reads the medicines, doses and frequencies into fields you check before anything is saved.",
    give: ["A clear photograph or scan of one prescription", "PNG or JPEG"],
    get: [
      "Patient name and date, when they can be read",
      "Each medicine with its dose and frequency",
      "Fields you can edit, add or remove",
      "A saved record in your patient list",
    ],
    detailTitle: "Nothing is saved until you say so",
    detail: [
      "Handwriting is easy to misread, and a misread dose is dangerous. The scan fills in a draft, you compare it with the paper, and only then does it become a record.",
      "When something can't be read, the field is left empty for you to complete.",
    ],
    steps: [
      { title: "Take the photograph", text: "Flat, well lit and with the whole page in frame." },
      { title: "Check every field", text: "Compare names, doses and frequencies with the original." },
      { title: "Save", text: "The record appears in your patient list." },
    ],
    limits: [
      "It copies what is written. It does not check doses, allergies or interactions.",
      "Poor handwriting and low light lead to mistakes.",
      "The photograph is sent to an outside AI service to be read. Remove identifying details first.",
    ],
  },
  {
    slug: "report-generator",
    name: "Report Generator",
    icon: "doc",
    scene: "report",
    drawing: "flow",
    blurb: "Every result in one editable report",
    title: "Finish with the report, not a blank page",
    intro:
      "Results collect as you work. Put them in order, add your own notes and export a PDF that shows what the model said and what you concluded.",
    give: [
      "Results from X-ray, ECG, Medical Q&A and Symptom Explorer",
      "Your own notes and impression",
      "A patient from your list, if there is one",
    ],
    get: [
      "One report with every result in its own section",
      "The film and the scores together",
      "References carried over from Medical Q&A",
      "A PDF you can export or print",
    ],
    detailTitle: "Your conclusion stays separate",
    detail: [
      "Model output and clinical impression sit in different sections, so a reader can always tell which is which.",
      "Reports are private to your account and can be edited or deleted whenever you like.",
    ],
    steps: [
      { title: "Add as you go", text: "Every result has an Add to report button." },
      { title: "Put it in order", text: "Move sections, remove what you don't need and write your impression." },
      { title: "Export", text: "Save the PDF, or come back and edit the report later." },
    ],
    limits: [
      "It arranges and formats. It does not check your conclusion.",
      "Every report carries a notice that AI was used and that a clinician must review it.",
      "Exported PDFs are your responsibility to store safely.",
    ],
  },
];

export const toolHref = (slug: string) => `/platform/${slug}`;
export const findTool = (slug: string) => TOOLS.find((tool) => tool.slug === slug);

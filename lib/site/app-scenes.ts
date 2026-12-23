import { drawSheet, leadPath, svgEl } from "./ecg";
import { SAMPLE_FINDINGS, score } from "./findings";
import { ICONS, type IconName } from "./icons";

export type SceneName = "xray" | "ecg" | "ask" | "explore" | "rx" | "report";

/** What a scene script can do to the window while it plays. */
export interface ScenePlayer {
  narrow: boolean;
  one(selector: string): HTMLElement;
  all(selector: string): HTMLElement[];
  wait(ms: number): Promise<void>;
  show(selector: string): void;
  showEach(selector: string, gapMs: number): Promise<void>;
  type(selector: string, text: string): Promise<void>;
  click(target: string | HTMLElement): Promise<void>;
  done(label: string): void;
}

export interface Scene {
  nav: number;
  title: string;
  action: string;
  html: string;
  setup?(w: Pick<ScenePlayer, "narrow" | "one">): void;
  play(w: ScenePlayer): Promise<void>;
}

export const icon = (name: IconName) =>
  `<svg class="ic" viewBox="0 0 18 18" aria-hidden="true">${ICONS[name]}</svg>`;

export const SCENE_NAV: [IconName, string][] = [
  ["home", "Dashboard"],
  ["xray", "Chest X-ray"],
  ["ecg", "ECG"],
  ["book", "Medical Q&amp;A"],
  ["find", "Symptom Explorer"],
  ["doc", "Report Generator"],
  ["users", "Patients"],
];

const row = ([name, p]: [string, number]) =>
  `<div class="fr r${p < 0.5 ? " lo" : ""}"><span>${name}</span><i style="--v:${p}"></i><span>${score(p)}</span></div>`;

const shown = SAMPLE_FINDINGS.filter(([n], i) => i < 5 || n === "Cardiomegaly");
const QUESTION = "What does the latest ATS guideline on community-acquired pneumonia cover?";
const NOTE = "Opacity agrees with the marked region. Compare both guidelines.";

async function addToReport(w: ScenePlayer) {
  await w.click(".ab");
  w.done("Added to report");
}

export const SCENES: Record<SceneName, Scene> = {
  xray: {
    nav: 1,
    title: "Chest X-ray",
    action: "Add to report",
    html: `<div class="bd x2">
      <div class="fm"><img class="r f" src="/site/flu2.jpg" alt=""><img class="r h" src="/site/flu2-pneumonia.webp" alt=""><i class="sc"></i></div>
      <div class="pd"><div class="r res"><span class="sm">Screening result</span><div class="bigr">Abnormal</div><span class="sm">Probability 0.81. Eight of 14 findings detected.</span></div>${shown.map(row).join("")}</div>
    </div>`,
    async play(w) {
      w.show(".f");
      w.one(".sc").classList.add("go");
      await w.wait(1300);
      w.show(".res");
      await w.wait(350);
      await w.showEach(".fr", 130);
      await w.wait(250);
      w.show(".h");
      await w.wait(1500);
      await addToReport(w);
    },
  },

  ecg: {
    nav: 2,
    title: "12-lead ECG",
    action: "Add to report",
    html: `<div class="bd eg"><svg class="tw" preserveAspectRatio="xMidYMid meet"></svg><div class="vt">
      <div class="r"><span class="sm">Reading</span><b>Normal ECG</b></div>
      <div class="r"><span class="sm">Probability</span><b>0.99</b></div>
      <div class="r"><span class="sm">Heart rate</span><b>64 bpm</b></div>
      <div class="r"><span class="sm">Rhythm</span><b>Regular</b></div>
    </div></div>`,
    setup(w) {
      if (w.narrow) {
        drawSheet(w.one(".tw"), [["I", "V1"], ["II", "V2"], ["III", "V3"], ["aVR", "V4"], ["aVL", "V5"], ["aVF", "V6"]], 2, 18);
      } else {
        drawSheet(w.one(".tw"), [["I", "aVR", "V1", "V4"], ["II", "aVL", "V2", "V5"], ["III", "aVF", "V3", "V6"]]);
      }
    },
    async play(w) {
      w.one(".tw").classList.add("go");
      await w.wait(2700);
      await w.showEach(".vt .r", 260);
      await w.wait(900);
      await addToReport(w);
    },
  },

  ask: {
    nav: 3,
    title: "Medical Q&amp;A",
    action: "Add to report",
    html: `<div class="bd qa"><div class="pd"><div class="uq">${QUESTION}</div>
      <div class="stp"><span class="r">${icon("ok")}Searched</span><span class="r">${icon("ok")}Ranked</span><span class="r">${icon("ok")}Sources graded</span></div>
      <p class="an r">It addresses four questions: lung ultrasound for diagnosis, empiric antibacterials when a respiratory virus test is positive, antibiotic duration, and systemic corticosteroids.<sup>1</sup></p>
      <p class="an r">The 2019 guideline was broader, with recommendations in 16 areas.<sup>2</sup></p></div>
      <div class="pd sr"><h4>Sources</h4>
      <div class="so r"><b>1. ATS guideline</b>Jones BE, et al. Am J Respir Crit Care Med. 2026. PMID 40679934</div>
      <div class="so r"><b>2. ATS and IDSA guideline</b>Metlay JP, et al. Am J Respir Crit Care Med. 2019. PMID 31573350</div></div></div>`,
    async play(w) {
      await w.type(".uq", QUESTION);
      await w.wait(300);
      await w.showEach(".stp .r", 480);
      await w.wait(250);
      const answers = w.all(".an");
      const sources = w.all(".so");
      for (let i = 0; i < answers.length; i++) {
        answers[i].classList.add("in");
        await w.wait(450);
        sources[i].classList.add("in");
        await w.wait(1000);
      }
      await addToReport(w);
    },
  },

  explore: {
    nav: 4,
    title: "Symptom Explorer",
    action: "Add to report",
    html: `<div class="bd dx"><div class="pd">
      <div class="chs"><span class="r">Fever</span><span class="r">Productive cough</span><span class="r">Pleuritic chest pain</span><span class="r">Three days</span></div>
      <div class="dc r"><b>Community-acquired pneumonia</b><em class="h">High</em><span class="sm">Fever, cough and pleuritic pain together. Suggested code J18.9</span></div>
      <div class="dc r"><b>Acute bronchitis</b><em>Moderate</em><span class="sm">Cough fits; pleuritic pain is less typical. Suggested code J20.9</span></div>
      <div class="dc r"><b>Pulmonary embolism</b><em>Moderate</em><span class="sm">Pleuritic pain; ask about risk factors. Suggested code I26.9</span></div></div>
      <div class="pd sr"><h4>Red flags</h4><div class="li r">New confusion</div><div class="li r">Breathing rate of 30 a minute or more</div>
      <h4 style="margin-top:16px">Suggested workup</h4><div class="li r">Chest X-ray</div><div class="li r">Oxygen saturation</div><div class="li r">Full blood count</div></div></div>`,
    async play(w) {
      await w.showEach(".chs .r", 230);
      await w.wait(500);
      await w.showEach(".dc", 420);
      await w.showEach(".li", 200);
      await w.wait(900);
      await addToReport(w);
    },
  },

  rx: {
    nav: 0,
    title: "Prescription scan",
    action: "Save changes",
    html: `<div class="bd rxs"><div class="rxp"><div class="r slip"><b>Rx</b><p>Amoxicillin 500 mg</p><p>three times a day</p><p>Paracetamol 1 g</p><p>four times a day</p><u></u></div><i class="sc"></i></div>
      <div class="pd"><span class="sm">Read from the photograph. Check every field before saving.</span>
      <div class="rxf"><div class="r fld"><span>Medicine</span><b>Amoxicillin</b></div><div class="r fld"><span>Dosage</span><b>500 mg</b></div><div class="r fld"><span>Frequency</span><b>Three times a day</b></div>
      <div class="r fld"><span>Medicine</span><b>Paracetamol</b></div><div class="r fld"><span>Dosage</span><b>1 g</b></div><div class="r fld"><span>Frequency</span><b>Four times a day</b></div></div>
      <div class="r fld miss"><span>Date</span><b>Not found. Add it by hand.</b></div></div></div>`,
    async play(w) {
      w.show(".slip");
      w.one(".sc").classList.add("go");
      await w.wait(1400);
      await w.showEach(".fld", 260);
      await w.wait(1200);
      await w.click(".ab");
      w.done("Saved");
    },
  },

  report: {
    nav: 5,
    title: "Report Generator",
    action: "Export PDF",
    html: `<div class="bd rp"><div class="pd"><h4>Captured results</h4><div class="cp">${icon("xray")}Chest X-ray</div><div class="cp">${icon("ecg")}12-lead ECG</div><div class="cp">${icon("book")}Medical Q&amp;A</div></div>
      <div class="pp"><header>Teaching case<img src="/site/logo.svg" alt=""></header>
      <div class="sec r"><img src="/site/flu2.jpg" alt=""><div><b>Chest X-ray</b>Abnormal, probability 0.81. Leading finding: pneumonia.</div></div>
      <div class="sec r"><svg class="mi" viewBox="0 40 150 96"></svg><div><b>12-lead ECG</b>Normal ECG. Heart rate 64 bpm, regular.</div></div>
      <div class="sec r"><svg viewBox="0 0 78 50"><path d="M0 6h78M0 18h68M0 30h74M0 42h40" stroke="#c8d3d7" stroke-width="5"/></svg><div><b>Medical Q&amp;A</b>Scope of the current pneumonia guideline. Two sources.</div></div>
      <div class="sec r nt" style="border:0"><span class="sm">Your note</span><div class="no2">${NOTE}</div></div></div></div>`,
    setup(w) {
      svgEl("path", { d: leadPath("II", 0, 1.5, 0, 104), fill: "none", stroke: "#10232b", "stroke-width": 3.5 }, w.one(".mi"));
    },
    async play(w) {
      const captured = w.all(".cp");
      const sections = w.all(".sec");
      await w.wait(300);
      for (let i = 0; i < captured.length; i++) {
        if (w.narrow) await w.wait(500);
        else await w.click(captured[i]);
        captured[i].classList.add("dim");
        sections[i].classList.add("in");
        await w.wait(350);
      }
      sections[3].classList.add("in");
      await w.type(".no2", NOTE);
      await w.wait(500);
      await w.click(".ab");
      w.done("PDF saved");
    },
  },
};

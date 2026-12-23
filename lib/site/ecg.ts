import sample from "./sample-ecg.json";

/** Real 12-lead recording (PTB-XL, CC BY 4.0) drawn at 25 mm/s and 10 mm/mV. */
const { fs, leads, mV } = sample;
const NS = "http://www.w3.org/2000/svg";
const MM = 4;

export function svgEl(name: string, attrs: Record<string, string | number>, parent?: Element) {
  const el = document.createElementNS(NS, name);
  for (const key in attrs) el.setAttribute(key, String(attrs[key]));
  parent?.appendChild(el);
  return el;
}

export function leadPath(lead: string, start: number, secs: number, x: number, y: number, mm = MM) {
  const samples = mV[leads.indexOf(lead)];
  const first = Math.round(start * fs);
  const count = Math.round(secs * fs);
  let d = "";
  for (let i = 0; i <= count; i++) {
    const v = samples[Math.min(first + i, samples.length - 1)];
    d += `${i ? "L" : "M"}${(x + (i / fs) * 25 * mm).toFixed(1)} ${(y - v * 10 * mm).toFixed(1)}`;
  }
  return d;
}

/** A single lead fitted to a small box, for the workspace card. */
export function fittedLead(lead: string, width: number, height: number) {
  const samples = mV[leads.indexOf(lead)].slice(0, 340);
  const hi = Math.max(...samples);
  const lo = Math.min(...samples);
  return samples
    .map((v, i) => {
      const x = ((i * width) / (samples.length - 1)).toFixed(1);
      const y = (8 + ((hi - v) / (hi - lo)) * (height - 16)).toFixed(1);
      return `${i ? "L" : "M"}${x} ${y}`;
    })
    .join("");
}

/** The trace that runs above the footer wordmark. */
export function footerTrace(width: number) {
  const samples = mV[leads.indexOf("II")];
  let d = "";
  for (let i = 0; i <= 700; i++) {
    d += `${i ? "L" : "M"}${((i * width) / 700).toFixed(1)} ${(-46 - samples[i] * 92).toFixed(1)}`;
  }
  return d;
}

/** Draws a full sheet: `rows` is the lead layout, `secs` the seconds per column. */
export function drawSheet(svg: Element, rows: string[][], secs = 2.5, rowMm = 24) {
  svg.innerHTML = "";
  const colWidth = secs * 25 * MM;
  const width = rows[0].length * colWidth;
  const rowHeight = rowMm * MM;
  const height = rowHeight * rows.length;
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

  let grid = "";
  for (let x = 0; x <= width; x += MM) grid += `M${x} 0V${height}`;
  for (let y = 0; y <= height; y += MM) grid += `M0 ${y}H${width}`;
  svgEl("path", { d: grid, class: "g1" }, svg);

  rows.forEach((row, r) =>
    row.forEach((lead, c) => {
      const x = c * colWidth;
      const y = rowHeight * (r + 0.58);
      svgEl("path", { d: leadPath(lead, (c * secs) % 10, secs, x, y), class: "tr", pathLength: 1 }, svg);
      svgEl("text", { x: x + 9, y: y - rowHeight * 0.36, class: "ld" }, svg).textContent = lead;
    }),
  );
}

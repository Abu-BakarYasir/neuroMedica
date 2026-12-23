/** The model's real output for the sample radiograph used across the site. */
export const SAMPLE_FINDINGS: [name: string, probability: number][] = [
  ["Pneumonia", 0.975],
  ["Consolidation", 0.92],
  ["Infiltration", 0.854],
  ["Nodule", 0.748],
  ["Emphysema", 0.717],
  ["Mass", 0.674],
  ["Fibrosis", 0.571],
  ["Oedema", 0.505],
  ["Cardiomegaly", 0.489],
  ["Pleural thickening", 0.47],
  ["Pleural effusion", 0.377],
  ["Pneumothorax", 0.319],
  ["Atelectasis", 0.168],
  ["Hernia", 0.001],
];

export const score = (p: number) => (Math.round(p * 100 + 1e-6) / 100).toFixed(2);

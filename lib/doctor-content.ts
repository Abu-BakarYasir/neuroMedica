// Text and links for the dashboard. Counts and records always come from the
// database: never put example patients, figures or notifications in this file.

export const clinicalToolsContent = {
  title: "Clinical tools",
  subtitle: "Add any result to a report as you go.",
  tools: [
    {
      id: "chest-xray",
      name: "Chest X-ray",
      description: "Score 14 findings and see the region behind the leading one.",
      icon: "Stethoscope",
      href: "/protected/chest-x-ray",
    },
    {
      id: "ecg-analysis",
      name: "12-lead ECG",
      description: "Read five diagnostic groups, heart rate and rhythm.",
      icon: "Activity",
      href: "/protected/ecg-signal-analysis",
    },
    {
      id: "rag-qa",
      name: "Medical Q&A",
      description: "Ask the literature and get a referenced answer.",
      icon: "BookOpen",
      href: "/protected/medical-qa",
    },
    {
      id: "symptom-explorer",
      name: "Symptom Explorer",
      description: "Turn a presentation into a ranked differential.",
      icon: "Search",
      href: "/protected/symptom-explorer",
    },
    {
      id: "medical-ocr",
      name: "Prescription scan",
      description: "Photograph a prescription, check the fields and save it.",
      icon: "FileText",
      href: "/protected/doctors#prescription-ocr",
    },
    {
      id: "report-generator",
      name: "Report Generator",
      description: "Bring results and notes together, then export a PDF.",
      icon: "FileCheck",
      href: "/protected/report-generator",
    },
  ],
};

export const medicalResourcesContent = {
  title: "Medical references",
  subtitle: "Official sources, opened in a new tab.",
  resources: [
    {
      id: "pubmed",
      name: "PubMed",
      description: "Biomedical literature",
      icon: "BookOpen",
      href: "https://pubmed.ncbi.nlm.nih.gov/",
    },
    {
      id: "icd-10",
      name: "ICD-10",
      description: "WHO classification of diseases",
      icon: "FileText",
      href: "https://icd.who.int/browse10/2019/en",
    },
    {
      id: "snomed-ct",
      name: "SNOMED CT",
      description: "Clinical terms browser",
      icon: "Database",
      href: "https://browser.ihtsdotools.org/",
    },
    {
      id: "guidelines",
      name: "Practice guidelines",
      description: "Latest guidelines listed in PubMed",
      icon: "FileCheck",
      href: "https://pubmed.ncbi.nlm.nih.gov/?term=practice+guideline%5Bpt%5D&sort=date",
    },
  ],
};

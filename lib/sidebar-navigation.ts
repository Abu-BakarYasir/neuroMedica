import {
  Activity,
  BookOpen,
  CircleHelp,
  FileCheck,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Search,
  Settings,
  Stethoscope,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavigationItem {
  id: string;
  name: string;
  href: string;
  icon: LucideIcon;
}

export const navigationGroups: { label: string; items: NavigationItem[] }[] = [
  {
    label: "Workspace",
    items: [
      { id: "dashboard", name: "Dashboard", href: "/protected/doctors", icon: LayoutDashboard },
      { id: "patients", name: "Patients", href: "/protected/doctors/patients", icon: Users },
      { id: "assistant", name: "Assistant", href: "/protected/chat", icon: MessageSquare },
    ],
  },
  {
    label: "Clinical tools",
    items: [
      { id: "chest-xray", name: "Chest X-ray", href: "/protected/chest-x-ray", icon: Stethoscope },
      { id: "ecg", name: "12-lead ECG", href: "/protected/ecg-signal-analysis", icon: Activity },
      { id: "medical-qa", name: "Medical Q&A", href: "/protected/medical-qa", icon: BookOpen },
      { id: "symptom-explorer", name: "Symptom Explorer", href: "/protected/symptom-explorer", icon: Search },
      { id: "report-generator", name: "Report Generator", href: "/protected/report-generator", icon: FileCheck },
    ],
  },
  {
    label: "Help and settings",
    items: [
      { id: "documentation", name: "Guides", href: "/protected/doctors/documentation", icon: FileText },
      { id: "support", name: "Support", href: "/protected/doctors/support", icon: CircleHelp },
      { id: "settings", name: "Settings", href: "/protected/doctors/settings", icon: Settings },
    ],
  },
];

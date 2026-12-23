"use client";

import { downscaleImage } from "@/lib/upload/shrink-image";
import { useState, useEffect, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, UploadCloud, Loader2, FileText, Search, User, Trash2, UserPlus, Check } from "lucide-react";

import { createClient } from "@/lib/supabase/client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PatientFormDialog } from "./patient-form-dialog";
import type { PatientRow } from "@/lib/patients/types";

type EditableMedication = {
  medicine_name: string;
  dosage: string;
  frequency: string;
};

type EditableScan = {
  id: string | null;
  patient_name: string;
  date: string;
  medications: EditableMedication[];
};

/** Friendly progress labels shown while the AI processes the upload. */
const SCAN_STAGES = [
  "Uploading prescription…",
  "Reading the document…",
  "Extracting patient details…",
  "Identifying medications…",
  "Finalizing results…",
];

export function PatientManagement() {
  const supabase = useMemo(() => createClient(), []);

  // --- State Management ---
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [scanStage, setScanStage] = useState(0);
  const [scanOpen, setScanOpen] = useState(false);
  const [editData, setEditData] = useState<EditableScan | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [savedPatients, setSavedPatients] = useState<any[]>([]);
  const [manualPatients, setManualPatients] = useState<PatientRow[]>([]);
  const [isFetching, setIsFetching] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<any | null>(null);
  const [selectedManual, setSelectedManual] = useState<PatientRow | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deletingManualId, setDeletingManualId] = useState<string | null>(null);
  const [addManualOpen, setAddManualOpen] = useState(false);
  
  // ✨ NEW: Track the currently logged-in doctor
  const [doctorId, setDoctorId] = useState<string | null>(null);

  // ✨ NEW: Fetch the authenticated user on mount
  useEffect(() => {
    const fetchUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user?.id) {
        setDoctorId(session.user.id);
      } else {
        // Fallback for development if auth isn't fully integrated yet
        console.warn("No authenticated user found. Ensure doctors are logged in.");
}
    };
    fetchUser();
  }, [supabase]);

  /** Wipe every scan-dialog field so a reopened dialog always starts blank. */
  const resetScanForm = useCallback(() => {
    setFile(null);
    setEditData(null);
    setError(null);
    setSaveSuccess(false);
    setScanStage(0);
  }, []);

  // Advance the friendly progress labels while a scan is in flight.
  useEffect(() => {
    if (!isLoading) return;
    setScanStage(0);
    const interval = setInterval(() => {
      // Hold on the last stage until the request actually resolves.
      setScanStage((s) => Math.min(s + 1, SCAN_STAGES.length - 1));
    }, 1500);
    return () => clearInterval(interval);
  }, [isLoading]);

  const fetchPatients = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!doctorId) return; // Don't fetch until we know who is asking

      if (!opts?.silent) setIsFetching(true);
      const [rxRes, manualRes] = await Promise.all([
        supabase
          .from("prescriptions")
          .select("*")
          .eq("doctor_id", doctorId)
          .order("created_at", { ascending: false }),
        supabase
          .from("patients")
          .select("*")
          .eq("doctor_id", doctorId)
          .order("created_at", { ascending: false }),
      ]);

      if (!rxRes.error && rxRes.data) setSavedPatients(rxRes.data);
      if (!manualRes.error && manualRes.data)
        setManualPatients(manualRes.data as PatientRow[]);
      if (!opts?.silent) setIsFetching(false);
    },
    [supabase, doctorId]
  );

  // Trigger fetch when doctorId is set
  useEffect(() => {
    if (doctorId) {
      fetchPatients();
    }
  }, [doctorId, fetchPatients]);

  useEffect(() => {
    if (!doctorId) return;

    const rxChannel = supabase
      .channel("prescriptions-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "prescriptions", filter: `doctor_id=eq.${doctorId}` },
        () => {
          fetchPatients({ silent: true });
        }
      )
      .subscribe();

    const patientsChannel = supabase
      .channel("patients-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "patients", filter: `doctor_id=eq.${doctorId}` },
        () => {
          fetchPatients({ silent: true });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(rxChannel);
      supabase.removeChannel(patientsChannel);
    };
  }, [supabase, fetchPatients, doctorId]);

  /** Distinct patient population, by lowercased name across both sources. */
  const totalPatientsCount = useMemo(() => {
    const names = new Set<string>();
    for (const m of manualPatients) names.add(m.name.trim().toLowerCase());
    for (const p of savedPatients) {
      const n = (p.patient_name ?? "").trim().toLowerCase();
      if (n) names.add(n);
    }
    return names.size;
  }, [manualPatients, savedPatients]);

  const newThisMonthCount = useMemo(() => {
    const now = new Date();
    const thisMonth = (iso: string) => {
      const d = new Date(iso);
      return (
        d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      );
    };
    return (
      savedPatients.filter((p) => thisMonth(p.created_at)).length +
      manualPatients.filter((p) => thisMonth(p.created_at)).length
    );
  }, [savedPatients, manualPatients]);

  const stats = [
    { label: "Patients", value: totalPatientsCount },
    { label: "Prescriptions scanned", value: savedPatients.length },
    { label: "Records added this month", value: newThisMonthCount },
  ];

  const handleDeletePatient = async (e: React.MouseEvent, patient: { id: string; patient_name?: string }) => {
    e.stopPropagation();
    const name = patient.patient_name || "this record";
    if (!confirm(`Delete patient record for ${name}? This cannot be undone.`)) return;

    setDeletingId(patient.id);
    const { error: deleteError } = await supabase.from("prescriptions").delete().eq("id", patient.id);
    setDeletingId(null);

    if (deleteError) {
      alert(deleteError.message || "Could not delete the record.");
      return;
    }

    if (selectedPatient?.id === patient.id) setSelectedPatient(null);
    fetchPatients({ silent: true });
  };

  /** Validate + accept a chosen file (shared by the picker and drag-and-drop). */
  const acceptFile = (incoming: File | null | undefined) => {
    setEditData(null);
    setSaveSuccess(false);
    if (!incoming) return;
    if (!incoming.type.startsWith("image/")) {
      setError("Please upload an image file (PNG or JPG of the prescription).");
      setFile(null);
      return;
    }
    setError(null);
    setFile(incoming);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    acceptFile(e.dataTransfer.files?.[0]);
  };

  /** A scan only counts as a prescription if it yielded a name or medications. */
  const looksLikePrescription = (data: any) => {
    if (!data || typeof data !== "object") return false;
    const hasName =
      typeof data.patient_name === "string" && data.patient_name.trim().length > 0;
    const hasMeds = Array.isArray(data.medications) && data.medications.length > 0;
    return hasName || hasMeds;
  };

  // --- Editable review form handlers ---
  const updateField = (field: "patient_name" | "date", value: string) => {
    setSaveSuccess(false);
    setEditData((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  const updateMedication = (
    idx: number,
    field: keyof EditableMedication,
    value: string
  ) => {
    setSaveSuccess(false);
    setEditData((prev) =>
      prev
        ? {
            ...prev,
            medications: prev.medications.map((m, i) =>
              i === idx ? { ...m, [field]: value } : m
            ),
          }
        : prev
    );
  };

  const addMedication = () => {
    setSaveSuccess(false);
    setEditData((prev) =>
      prev
        ? {
            ...prev,
            medications: [
              ...prev.medications,
              { medicine_name: "", dosage: "", frequency: "" },
            ],
          }
        : prev
    );
  };

  const removeMedication = (idx: number) => {
    setSaveSuccess(false);
    setEditData((prev) =>
      prev
        ? { ...prev, medications: prev.medications.filter((_, i) => i !== idx) }
        : prev
    );
  };

  const handleSaveRecord = async () => {
    if (!editData || !doctorId) return;

    // Drop fully-empty medication rows; keep anything the doctor typed.
    const meds = editData.medications.filter(
      (m) =>
        m.medicine_name.trim() || m.dosage.trim() || m.frequency.trim()
    );

    if (!editData.patient_name.trim() && meds.length === 0) {
      setError("Add at least a patient name or one medication before saving.");
      return;
    }

    setError(null);
    setIsSaving(true);

    const payload = {
      patient_name: editData.patient_name.trim() || null,
      prescription_date: editData.date.trim() || null,
      medications: meds,
    };

    // Colab already inserted the row and returned its id, so manual edits
    // UPDATE that same row — no duplicate records.
    const res = editData.id
      ? await supabase
          .from("prescriptions")
          .update(payload)
          .eq("id", editData.id)
          .eq("doctor_id", doctorId)
      : await supabase
          .from("prescriptions")
          .insert({ ...payload, doctor_id: doctorId });

    setIsSaving(false);

    if (res.error) {
      setError(res.error.message || "Could not save the record.");
      return;
    }

    setSaveSuccess(true);
    fetchPatients({ silent: true });

    // Briefly show "Saved ✓", then close the dialog and wipe the form so the
    // next time the doctor opens "Scan prescription" it starts completely blank.
    // (Radix's onOpenChange doesn't fire on a programmatic close, so reset here.)
    setTimeout(() => {
      setScanOpen(false);
      resetScanForm();
    }, 900);
  };

  const handleScan = async () => {
    if (!file) {
      setError("Please select a prescription image first.");
      return;
    }

    // ✨ NEW: Ensure we have a doctor ID before scanning
    if (!doctorId) {
      setError("Authentication error: Could not identify the logged-in doctor.");
      return;
    }

    setError(null);
    setIsLoading(true);
    setEditData(null);
    setSaveSuccess(false);

    try {
      // Scanning runs through our own server route (/api/prescription/scan),
      // which calls Groq's vision model directly — no Colab, no ngrok. Shrink
      // the photo first so the image stays under the model's size limit.
      const image = await downscaleImage(file);
      const formData = new FormData();
      formData.append("file", image, "prescription.jpg");
      formData.append("doctor_id", doctorId);

      const response = await fetch("/api/prescription/scan", {
        method: "POST",
        body: formData,
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          result?.error || "AI server failed to process the document."
        );
      }

      const data = result?.data;

      if (!looksLikePrescription(data)) {
        // A non-prescription image (or an unreadable one) comes back with no
        // patient name and no medications — don't present it as a success.
        throw new Error(
          "We couldn't read a prescription from that image. Please upload a clear photo or scan of a prescription with the patient name and medications visible."
        );
      }

      setSaveSuccess(false);
      setEditData({
        id: typeof data.id === "string" ? data.id : null,
        patient_name: data.patient_name ?? "",
        date: data.date ?? "",
        medications: Array.isArray(data.medications)
          ? data.medications.map((m: any) => ({
              medicine_name: m?.medicine_name ?? "",
              dosage: m?.dosage ?? "",
              frequency: m?.frequency ?? "",
            }))
          : [],
      });

      fetchPatients();

    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred during scanning.");
    } finally {
      setIsLoading(false);
    }
  };

  /** Unified row for the dashboard table — prescriptions + manual patients. */
  type RxRow = {
    kind: "rx";
    id: string;
    name: string;
    createdAt: string;
    prescriptionDate: string | null;
    medications: any[];
    raw: any;
  };
  type ManualRow = {
    kind: "manual";
    id: string;
    name: string;
    createdAt: string;
    phone: string | null;
    raw: PatientRow;
  };
  type DashboardRow = RxRow | ManualRow;

  const mergedRows: DashboardRow[] = useMemo(() => {
    const rx: RxRow[] = savedPatients.map((p) => ({
      kind: "rx",
      id: p.id,
      name: p.patient_name || "Unknown",
      createdAt: p.created_at,
      prescriptionDate: p.prescription_date ?? null,
      medications: Array.isArray(p.medications) ? p.medications : [],
      raw: p,
    }));
    const manual: ManualRow[] = manualPatients.map((m) => ({
      kind: "manual",
      id: m.id,
      name: m.name,
      createdAt: m.created_at,
      phone: m.phone,
      raw: m,
    }));
    return [...rx, ...manual].sort((a, b) =>
      a.createdAt < b.createdAt ? 1 : -1
    );
  }, [savedPatients, manualPatients]);

  const filteredPatients = mergedRows.filter((row) =>
    row.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDeleteManualPatient = async (
    e: React.MouseEvent,
    row: ManualRow
  ) => {
    e.stopPropagation();
    if (!confirm(`Delete patient "${row.name}"? This cannot be undone.`)) return;
    setDeletingManualId(row.id);
    const { error: delErr } = await supabase
      .from("patients")
      .delete()
      .eq("id", row.id);
    setDeletingManualId(null);
    if (delErr) {
      alert(delErr.message || "Could not delete the patient.");
      return;
    }
    fetchPatients({ silent: true });
  };

  return (
    <section id="prescription-ocr" className="mb-6 scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-x-4 mb-4">
        <div>
          <h2 className="text-[18px] font-medium text-[#10232b] dark:text-neutral-100 mb-2">
            Patients
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">

          <PatientFormDialog
            open={addManualOpen}
            onOpenChange={setAddManualOpen}
            onSaved={() => fetchPatients({ silent: true })}
            trigger={
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-3 text-sm border border-[#dfe6e9] dark:border-white/10 text-[#10232b] dark:text-neutral-200 bg-white dark:bg-[hsl(var(--surface-elevated))] hover:bg-gray-50 dark:hover:bg-white/10 rounded-[10px] flex items-center gap-2 shadow-sm"
              >
                <UserPlus className="h-4 w-4" />
                <span className="font-normal">Add manually</span>
              </Button>
            }
          />

          <Dialog
            open={scanOpen}
            onOpenChange={(open) => {
              setScanOpen(open);
              // Always start fresh — clear any data from the previous scan
              // whenever the dialog opens or closes.
              resetScanForm();
            }}
          >
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="h-8 px-3 text-sm border border-[#dfe6e9] dark:border-white/10 text-[#10232b] dark:text-neutral-200 bg-white dark:bg-[hsl(var(--surface-elevated))] hover:bg-gray-50 dark:hover:bg-white/10 rounded-[10px] flex items-center gap-2 shadow-sm">
                <Plus className="h-4 w-4"/>
                <span className="font-normal">Scan prescription</span>
              </Button>
            </DialogTrigger>
            
            <DialogContent className="sm:max-w-[600px] bg-white dark:bg-[hsl(var(--surface-card))] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Patient</DialogTitle>
              </DialogHeader>

              <div className="grid gap-4 py-4">
                <div className="bg-neuro-primary/10 dark:bg-white/10 p-4 rounded-lg border border-neuro-primary/20 dark:border-white/10 mb-2">
                  <h4 className="text-sm font-semibold text-neuro-primary dark:text-neutral-200 mb-1">
                    Prescription scan
                  </h4>
                  <p className="text-xs text-neuro-primary dark:text-neutral-200 mb-4">
                    Upload a photograph of a printed or handwritten prescription, then check every field before you save it.
                  </p>
                  
                  <div className="grid gap-3">
                    <div className="grid gap-1.5">
                      <Label htmlFor="file" className="text-xs font-medium">Prescription Image</Label>
                      <label
                        htmlFor="file"
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 text-center cursor-pointer transition-colors ${
                          isDragging
                            ? "border-neuro-primary bg-neuro-primary/10 dark:bg-white/10"
                            : "border-neuro-primary/30 dark:border-white/10 bg-white dark:bg-[hsl(var(--surface-elevated))] hover:border-neuro-primary/60 dark:hover:border-white/10"
                        }`}
                      >
                        <UploadCloud className="h-6 w-6 text-neuro-primary dark:text-neutral-200" />
                        {file ? (
                          <span className="text-xs font-medium text-neuro-primary dark:text-neutral-200 break-all">
                            {file.name}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-500 dark:text-neutral-400">
                            <span className="font-medium text-neuro-primary dark:text-neutral-200">Click to upload</span> or drag &amp; drop a prescription image
                          </span>
                        )}
                        <Input
                          id="file"
                          type="file"
                          accept="image/*"
                          onChange={(e) => acceptFile(e.target.files?.[0])}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <Button
                      onClick={handleScan}
                      disabled={isLoading || !doctorId}
                      className="w-full mt-2 bg-neuro-primary hover:bg-neuro-primary-dark text-white h-9"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                          {SCAN_STAGES[scanStage]}
                        </>
                      ) : (
                        <>
                          <UploadCloud className="mr-2 h-4 w-4"/>
                          Scan Prescription
                        </>
                      )}
                    </Button>

                    {isLoading && (
                      <div className="mt-2 space-y-1.5">
                        {SCAN_STAGES.map((label, i) => (
                          <div
                            key={label}
                            className={`flex items-center gap-2 text-xs transition-colors ${
                              i < scanStage
                                ? "text-emerald-600 dark:text-emerald-400"
                                : i === scanStage
                                ? "text-neuro-primary dark:text-neutral-200 font-medium"
                                : "text-gray-400 dark:text-neutral-500"
                            }`}
                          >
                            {i < scanStage ? (
                              <Check className="h-3.5 w-3.5 shrink-0" />
                            ) : i === scanStage ? (
                              <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                            ) : (
                              <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-current opacity-40" />
                            )}
                            {label}
                          </div>
                        ))}
                      </div>
                    )}

                    {error && <p className="text-xs text-red-500 dark:text-red-400 mt-1">{error}</p>}
                  </div>
                </div>

                {editData && (
                  <div className="mt-2 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {(!editData.patient_name.trim() ||
                      !editData.date.trim() ||
                      editData.medications.length === 0) && (
                      <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 rounded-md px-3 py-2">
                        Some details couldn&apos;t be read from the image. Review the fields below and fill in anything missing before saving.
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-4 p-3 bg-green-50 dark:bg-emerald-900/30 rounded-md border border-green-200 dark:border-emerald-800/40">
                      <div className="grid gap-1">
                        <Label htmlFor="rx-name" className="text-[10px] uppercase text-green-700 dark:text-emerald-300">Patient Name</Label>
                        <Input
                          id="rx-name"
                          value={editData.patient_name}
                          onChange={(e) => updateField("patient_name", e.target.value)}
                          placeholder="Enter patient name"
                          className="h-8 text-sm bg-white dark:bg-[hsl(var(--surface-elevated))] dark:text-neutral-100 dark:border-white/10"
                        />
                      </div>
                      <div className="grid gap-1">
                        <Label htmlFor="rx-date" className="text-[10px] uppercase text-green-700 dark:text-emerald-300">Date</Label>
                        <Input
                          id="rx-date"
                          value={editData.date}
                          onChange={(e) => updateField("date", e.target.value)}
                          placeholder="e.g. 2026-06-21"
                          className="h-8 text-sm bg-white dark:bg-[hsl(var(--surface-elevated))] dark:text-neutral-100 dark:border-white/10"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <Label className="text-sm font-semibold block dark:text-neutral-100">Medications</Label>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={addMedication}
                          className="h-7 px-2 text-xs border border-[#dfe6e9] dark:border-white/10 dark:text-neutral-200 dark:bg-[hsl(var(--surface-elevated))] flex items-center gap-1"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add medication
                        </Button>
                      </div>

                      {editData.medications.length === 0 ? (
                        <p className="text-xs text-gray-500 dark:text-neutral-400 border border-dashed dark:border-white/10 rounded-md px-3 py-4 text-center">
                          No medications detected. Click &quot;Add medication&quot; to enter them manually.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {editData.medications.map((med, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <Input
                                value={med.medicine_name}
                                onChange={(e) => updateMedication(idx, "medicine_name", e.target.value)}
                                placeholder="Medicine"
                                className="h-8 text-sm flex-1 bg-white dark:bg-[hsl(var(--surface-elevated))] dark:text-neutral-100 dark:border-white/10"
                              />
                              <Input
                                value={med.dosage}
                                onChange={(e) => updateMedication(idx, "dosage", e.target.value)}
                                placeholder="Dosage"
                                className="h-8 text-sm w-24 bg-white dark:bg-[hsl(var(--surface-elevated))] dark:text-neutral-100 dark:border-white/10"
                              />
                              <Input
                                value={med.frequency}
                                onChange={(e) => updateMedication(idx, "frequency", e.target.value)}
                                placeholder="Freq"
                                className="h-8 text-sm w-24 bg-white dark:bg-[hsl(var(--surface-elevated))] dark:text-neutral-100 dark:border-white/10"
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeMedication(idx)}
                                aria-label="Remove medication"
                                className="h-8 w-8 p-0 text-red-600 dark:text-red-400 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30 shrink-0"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <Button
                        type="button"
                        onClick={handleSaveRecord}
                        disabled={isSaving}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white h-9"
                      >
                        {isSaving ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          "Save changes"
                        )}
                      </Button>
                      {saveSuccess && (
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                          Saved ✓
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[#dfe6e9] dark:border-white/10 bg-white dark:bg-[hsl(var(--surface-card))] p-5"
          >
            <div className="text-sm text-[#3b4d55] dark:text-neutral-300">{stat.label}</div>
            <div className="mt-3 font-serif text-4xl leading-none text-[#10232b] dark:text-neutral-100 tabular-nums">
              {isFetching ? "–" : stat.value}
            </div>
          </div>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="bg-white dark:bg-[hsl(var(--surface-card))] rounded-xl border border-[#dfe6e9] dark:border-white/10 overflow-hidden shadow-sm dark:shadow-none"
      >
        <div className="px-5 py-4 border-b border-[#dfe6e9] dark:border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-50/50 dark:bg-white/5">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-[#10232b] dark:text-neutral-100">Recent Patient Records</h3>
            {isFetching && <Loader2 className="h-4 w-4 animate-spin text-gray-400 dark:text-neutral-500"/>}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400 dark:text-neutral-500"/>
            <Input
              type="text"
              placeholder="Search by patient name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-sm bg-white dark:bg-[hsl(var(--surface-elevated))] dark:text-neutral-100 dark:placeholder:text-neutral-500 dark:border-white/10"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white dark:bg-[hsl(var(--surface-card))] text-gray-500 dark:text-neutral-400 text-xs border-b border-[#dfe6e9] dark:border-white/10">
              <tr>
                <th className="px-5 py-3 font-medium">Patient Name</th>
                <th className="px-5 py-3 font-medium">Source</th>
                <th className="px-5 py-3 font-medium">Added</th>
                <th className="px-5 py-3 font-medium">Details</th>
                <th className="px-5 py-3 font-medium w-[100px] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dfe6e9] dark:divide-white/10">
              {filteredPatients.length > 0 ? (
                filteredPatients.map((row) => {
                  return (
                    <tr
                      key={`${row.kind}:${row.id}`}
                      onClick={() =>
                        row.kind === "rx"
                          ? setSelectedPatient(row.raw)
                          : setSelectedManual(row.raw)
                      }
                      className="transition-colors group hover:bg-neuro-primary/10 dark:hover:bg-white/5 cursor-pointer"
                    >
                      <td className="px-5 py-3 font-medium text-gray-900 dark:text-neutral-100">
                        <div className="flex items-center gap-2">
                          <div
                            className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                              row.kind === "rx"
                                ? "bg-neuro-primary/10 dark:bg-white/10 text-neuro-primary dark:text-neutral-200 group-hover:bg-neuro-primary/10 dark:group-hover:bg-white/10"
                                : "bg-neuro-primary/10 text-neuro-primary group-hover:bg-neuro-primary/20"
                            }`}
                          >
                            {row.name.charAt(0).toUpperCase() || "?"}
                          </div>
                          {row.name}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wide ${
                            row.kind === "manual"
                              ? "bg-neuro-primary/10 text-neuro-primary"
                              : "bg-neuro-primary/10 dark:bg-white/10 text-neuro-primary dark:text-neutral-200"
                          }`}
                        >
                          {row.kind === "manual" ? "Manual" : "Prescription"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-gray-500 dark:text-neutral-400">
                        {new Date(row.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3">
                        {row.kind === "rx" ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-neutral-200">
                            <FileText className="h-3 w-3 mr-1 text-neuro-primary dark:text-neutral-200" />
                            {row.medications.length} prescribed
                          </span>
                        ) : (
                          <span className="text-xs text-gray-500 dark:text-neutral-400">
                            {row.phone || "—"}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right">
                        {row.kind === "rx" ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-red-600 dark:text-red-400 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30"
                            disabled={deletingId === row.id}
                            aria-label="Delete patient record"
                            onClick={(e) => handleDeletePatient(e, row.raw)}
                          >
                            {deletingId === row.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-red-600 dark:text-red-400 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30"
                            disabled={deletingManualId === row.id}
                            aria-label="Delete manual patient"
                            onClick={(e) => handleDeleteManualPatient(e, row)}
                          >
                            {deletingManualId === row.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-gray-500 dark:text-neutral-400"
                  >
                    {searchQuery
                      ? "No patients match your search."
                      : "No patient records yet. Add a patient manually or scan a prescription to get started."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      
      <Dialog
        open={!!selectedPatient}
        onOpenChange={(open) => !open && setSelectedPatient(null)}
      >
        <DialogContent className="sm:max-w-[600px] bg-white dark:bg-[hsl(var(--surface-card))]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 dark:text-neutral-100">
              <User className="h-5 w-5 text-neuro-primary dark:text-neutral-200"/>
              Patient Record
            </DialogTitle>
          </DialogHeader>

          {selectedPatient && (
            <div className="grid gap-4 py-2">
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-white/5 rounded-lg border border-gray-200 dark:border-white/10">
                <div>
                  <Label className="text-[10px] uppercase text-gray-500 dark:text-neutral-400">Full Name</Label>
                  <p className="font-semibold text-base text-gray-900 dark:text-neutral-100">{selectedPatient.patient_name || "Unknown"}</p>
                </div>
                <div>
                  <Label className="text-[10px] uppercase text-gray-500 dark:text-neutral-400">Prescription Date</Label>
                  <p className="font-semibold text-base text-gray-900 dark:text-neutral-100">{selectedPatient.prescription_date || "Unknown"}</p>
                </div>
                <div className="col-span-2 pt-2 border-t border-gray-200 dark:border-white/10 mt-1">
                  <Label className="text-[10px] uppercase text-gray-500 dark:text-neutral-400">Record Digitized On</Label>
                  <p className="font-medium text-sm text-gray-600 dark:text-neutral-300">{new Date(selectedPatient.created_at).toLocaleString()}</p>
                </div>
              </div>

              <div>
                <Label className="text-sm font-semibold mb-3 flex items-center gap-2 dark:text-neutral-200">
                  <FileText className="h-4 w-4 text-gray-500 dark:text-neutral-400"/>
                  Prescribed Medications
                </Label>
                <div className="border dark:border-white/10 rounded-md overflow-hidden">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-neutral-300 text-xs uppercase">
                      <tr>
                        <th className="px-4 py-3 font-medium">Medicine</th>
                        <th className="px-4 py-3 font-medium">Dosage</th>
                        <th className="px-4 py-3 font-medium">Freq</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y dark:divide-white/10">
                      {selectedPatient.medications && Array.isArray(selectedPatient.medications) && selectedPatient.medications.length > 0 ? (
                        selectedPatient.medications.map((med: any, idx: number) => (
                          <tr key={idx} className="bg-white dark:bg-[hsl(var(--surface-card))] hover:bg-gray-50 dark:hover:bg-white/5">
                            <td className="px-4 py-3 font-medium text-neuro-primary dark:text-neutral-200">{med.medicine_name || "-"}</td>
                            <td className="px-4 py-3 dark:text-neutral-300">{med.dosage || "-"}</td>
                            <td className="px-4 py-3 dark:text-neutral-300">{med.frequency || "-"}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={3} className="px-4 py-6 text-center text-gray-500 dark:text-neutral-400 bg-gray-50 dark:bg-white/5">
                            No medications listed in this record.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Manual patient detail dialog */}
      <Dialog
        open={!!selectedManual}
        onOpenChange={(open) => !open && setSelectedManual(null)}
      >
        <DialogContent className="sm:max-w-[560px] bg-white dark:bg-[hsl(var(--surface-card))]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 dark:text-neutral-100">
              <User className="h-5 w-5 text-neuro-primary" />
              Patient Details
            </DialogTitle>
          </DialogHeader>

          {selectedManual && (
            <div className="grid gap-4 py-2">
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-white/5 rounded-lg border border-gray-200 dark:border-white/10">
                <div>
                  <Label className="text-[10px] uppercase text-gray-500 dark:text-neutral-400">Full Name</Label>
                  <p className="font-semibold text-base text-gray-900 dark:text-neutral-100">{selectedManual.name}</p>
                </div>
                <div>
                  <Label className="text-[10px] uppercase text-gray-500 dark:text-neutral-400">Phone</Label>
                  <p className="font-medium text-sm text-gray-900 dark:text-neutral-100">{selectedManual.phone || "—"}</p>
                </div>
                <div>
                  <Label className="text-[10px] uppercase text-gray-500 dark:text-neutral-400">Date of Birth</Label>
                  <p className="font-medium text-sm text-gray-900 dark:text-neutral-100">{selectedManual.date_of_birth || "—"}</p>
                </div>
                <div>
                  <Label className="text-[10px] uppercase text-gray-500 dark:text-neutral-400">Sex</Label>
                  <p className="font-medium text-sm text-gray-900 dark:text-neutral-100 capitalize">
                    {selectedManual.sex && selectedManual.sex !== "unknown" ? selectedManual.sex : "—"}
                  </p>
                </div>
                <div className="col-span-2">
                  <Label className="text-[10px] uppercase text-gray-500 dark:text-neutral-400">Address</Label>
                  <p className="font-medium text-sm text-gray-900 dark:text-neutral-100">{selectedManual.address || "—"}</p>
                </div>
              </div>

              {selectedManual.notes && (
                <div>
                  <Label className="text-sm font-semibold mb-2 flex items-center gap-2 dark:text-neutral-200">
                    <FileText className="h-4 w-4 text-gray-500 dark:text-neutral-400" />
                    Notes
                  </Label>
                  <p className="text-sm text-gray-600 dark:text-neutral-300 whitespace-pre-wrap">
                    {selectedManual.notes}
                  </p>
                </div>
              )}

              <p className="text-[11px] text-gray-400 dark:text-neutral-500">
                Added {new Date(selectedManual.created_at).toLocaleString()}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
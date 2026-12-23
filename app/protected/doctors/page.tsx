import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SearchBar } from "@/components/doctors/search-bar";
import { PatientManagement } from "@/components/doctors/patient-management";
import { ClinicalTools } from "@/components/doctors/clinical-tools";
import { MedicalResources } from "@/components/doctors/medical-resources";
import { buildDoctorName } from "@/lib/auth/user-display";
import { Suspense } from "react";

async function DoctorWelcome() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data?.user) {
    redirect("/auth/login");
  }

  // Prefer the doctor's chosen name; fall back to email only as a last resort.
  const userName = buildDoctorName(data.user);

  return (
    <div className="mb-8">
      <h1 className="font-serif text-3xl sm:text-4xl tracking-tight text-[#10232b] dark:text-neutral-100 mb-2">
        Hello, {userName}
      </h1>
      <p className="text-sm text-[#5d6f77] dark:text-neutral-400" style={{ lineHeight: "1.15em" }}>
        Your patients and tools, in one place.
      </p>
    </div>
  );
}

export default function DoctorsPage() {
  return (
    <div className="flex flex-col">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-6">
        <Suspense fallback={<div className="h-16" />}>
          <DoctorWelcome />
        </Suspense>
        <div className="hidden md:block">
          <SearchBar />
        </div>
      </div>

      {/* Patient Management Section */}
      <Suspense fallback={<div className="h-32" />}>
        <PatientManagement />
      </Suspense>

      {/* Clinical Tools Section */}
      <ClinicalTools />

      {/* Medical Resources Section */}
      <MedicalResources />
    </div>
  );
}


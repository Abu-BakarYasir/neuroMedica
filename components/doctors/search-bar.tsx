"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { buildPatientsSearchHref } from "@/lib/search/patient-search";

interface SearchBarProps {
  placeholder?: string;
  onSearch?: (query: string) => void;
}

export function SearchBar({
  placeholder = "Search patients",
  onSearch,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(query);
      return;
    }
    // Default behaviour: take the doctor to the Patients page with the query
    // applied so the search actually returns results.
    router.push(buildPatientsSearchHref(query));
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-2 rounded-[10px] border border-[#dfe6e9] dark:border-white/10 bg-white dark:bg-[hsl(var(--surface-card))] px-3 h-[40px]"
    >
      <Search className="h-4 w-4 text-[#10232b] dark:text-neutral-300" />
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="flex-1 bg-transparent border-none outline-none text-sm font-medium text-[#10232b] dark:text-neutral-100 placeholder:text-[#5d6f77] dark:placeholder:text-neutral-500"
      />
    </form>
  );
}







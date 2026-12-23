"use client";

import { MessageSquare } from "lucide-react";

export function ChatbotPreviewWidget({ onExpand }: { onExpand: () => void }) {
  return (
    <button
      type="button"
      onClick={onExpand}
      className="flex h-12 items-center gap-2.5 rounded-full bg-[#10232b] pl-4 pr-5 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-[#29424d] dark:border dark:border-white/15"
    >
      <MessageSquare className="h-4 w-4" />
      Ask the assistant
    </button>
  );
}

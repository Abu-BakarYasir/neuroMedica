import type { ReactNode } from "react";

export function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="h-full overflow-y-auto overflow-x-hidden rounded-[20px]">
      {/* The bottom padding keeps the floating assistant clear of the last control. */}
      <div className="p-2 pb-28 sm:p-6 sm:pb-28">{children}</div>
    </div>
  );
}

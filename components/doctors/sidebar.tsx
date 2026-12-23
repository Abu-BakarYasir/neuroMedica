"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, PanelLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { buildDisplayName, buildDoctorName, initials } from "@/lib/auth/user-display";
import { NeuroMedicaLogo, NeuroMedicaMark } from "@/components/neuromedica-logo";
import { navigationGroups, type NavigationItem } from "@/lib/sidebar-navigation";

/** Below this width the sidebar shows icons only. */
const COLLAPSE_BELOW = 1080;

export function Sidebar({ className }: { className?: string }) {
  const [collapsed, setCollapsed] = useState(false);
  const [account, setAccount] = useState({ name: "", email: "", initials: "" });
  const pathname = usePathname();
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    const onResize = () => setCollapsed(window.innerWidth < COLLAPSE_BELOW);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      setAccount({
        name: buildDoctorName(user),
        email: user.email ?? "",
        initials: initials(buildDisplayName(user)),
      });
    });
  }, [supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/auth/login");
  };

  const isActive = (href: string) =>
    href === "/protected/doctors" ? pathname === href : pathname.startsWith(href);

  const renderItem = ({ id, name, href, icon: Icon }: NavigationItem) => {
    const active = isActive(href);
    return (
      <Link
        key={id}
        href={href}
        title={collapsed ? name : undefined}
        aria-label={collapsed ? name : undefined}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors",
          collapsed && "justify-center px-0",
          active
            ? "bg-neuro-primary/10 text-foreground"
            : "text-muted-foreground hover:bg-black/5 hover:text-foreground dark:hover:bg-white/5",
        )}
      >
        <Icon className={cn("h-4 w-4 shrink-0", active && "text-neuro-primary")} />
        {!collapsed && name}
      </Link>
    );
  };

  return (
    <aside
      className={cn(
        "flex h-full shrink-0 flex-col rounded-[20px] border border-border bg-[hsl(var(--surface-panel))] px-3 py-4 transition-[width] duration-300",
        collapsed ? "w-[68px]" : "w-[252px]",
        className,
      )}
    >
      <div className={cn("mb-6 flex items-center justify-between gap-2 px-1", collapsed && "flex-col px-0")}>
        <Link href="/protected/doctors" aria-label="NeuroMedica dashboard">
          {collapsed ? <NeuroMedicaMark size={28} className="text-foreground" /> : <NeuroMedicaLogo size={26} />}
        </Link>
        <div className={cn("flex items-center gap-0.5", collapsed && "flex-col")}>
          <ThemeToggle className="h-7 w-7" size={15} />
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10"
            aria-label={collapsed ? "Expand the sidebar" : "Collapse the sidebar"}
          >
            <PanelLeft className="h-4 w-4" />
          </button>
        </div>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto" aria-label="Workspace">
        {navigationGroups.map((group) => (
          <div key={group.label} className="mb-5">
            {!collapsed && <p className="mb-1.5 px-2.5 text-xs text-muted-foreground">{group.label}</p>}
            <div className="space-y-0.5">{group.items.map(renderItem)}</div>
          </div>
        ))}
      </nav>

      <div className={cn("flex items-center gap-2.5 border-t border-border pt-4", collapsed && "flex-col")}>
        <span
          aria-hidden="true"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#10232b] text-xs font-semibold text-white dark:bg-white/15"
        >
          {account.initials}
        </span>
        {!collapsed && (
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-semibold text-foreground" title={account.name}>
              {account.name}
            </p>
            <p className="truncate text-xs text-muted-foreground" title={account.email}>
              {account.email}
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          aria-label="Log out"
          title="Log out"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}

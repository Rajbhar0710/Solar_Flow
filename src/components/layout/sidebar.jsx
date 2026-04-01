"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, X, ChevronDown, ChevronRight, ChevronLeft,
  GitBranch, Building2, PlusCircle, Settings, Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { B2C_STAGES, B2B_STAGES } from "@/lib/pipeline-config";
import { useAuth } from "@/lib/auth-context";

/* ── Section label ─────────────────────────────────────────────── */
function SectionLabel({ children, collapsed }) {
  return (
    <div className={cn(
      "transition-all duration-300 overflow-hidden",
      collapsed ? "px-0 pt-4 pb-1.5" : "px-4 pt-5 pb-1.5"
    )}>
      {collapsed
        ? <div className="mx-auto h-px w-5 bg-border/50" />
        : (
          <p className="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-[0.16em] whitespace-nowrap">
            {children}
          </p>
        )
      }
    </div>
  );
}

/* ── Nav link ──────────────────────────────────────────────────── */
function NavLink({ href, icon: Icon, label, active, onClick, collapsed }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={cn(
        "flex items-center text-sm font-medium transition-all duration-150 group",
        collapsed
          ? "justify-center h-10 w-10 mx-auto rounded-xl"
          : "gap-3 px-4 py-[9px] w-full rounded-none",
        active
          ? "bg-muted text-foreground"
          : "text-foreground/60 hover:text-foreground/80 hover:bg-muted/50"
      )}
    >
      <Icon className={cn(
        "shrink-0 transition-colors",
        collapsed ? "h-[17px] w-[17px]" : "h-4 w-4",
        active ? "text-foreground/80" : "text-muted-foreground/60 group-hover:text-foreground/60"
      )} />
      {!collapsed && <span className="flex-1 truncate text-[13.5px]">{label}</span>}
    </Link>
  );
}

/* ── Pipeline section ──────────────────────────────────────────── */
function PipelineSection({ title, icon: Icon, baseHref, stages, pathname, onClose, defaultOpen, collapsed }) {
  const isBaseActive = pathname === baseHref;
  const isAnyStageActive = pathname.startsWith(baseHref + "/");
  const isActive = isBaseActive || isAnyStageActive;
  const [open, setOpen] = useState(defaultOpen || isAnyStageActive || isBaseActive);

  return (
    <div>
      <div className={cn("flex items-center overflow-hidden", collapsed && "justify-center")}>
        <Link
          href={baseHref}
          onClick={onClose}
          title={collapsed ? title : undefined}
          className={cn(
            "flex items-center text-sm font-medium transition-all duration-150",
            collapsed
              ? "justify-center h-10 w-10 shrink-0 rounded-xl"
              : "gap-3 flex-1 px-4 py-[9px] rounded-none",
            isActive
              ? "bg-muted text-foreground"
              : "text-foreground/60 hover:text-foreground/80 hover:bg-muted/50"
          )}
        >
          <Icon className={cn(
            "shrink-0",
            collapsed ? "h-[17px] w-[17px]" : "h-4 w-4",
            isActive ? "text-foreground/80" : "text-muted-foreground/60"
          )} />
          {!collapsed && <span className="flex-1 text-[13.5px]">{title}</span>}
          {!collapsed && (
            <span className={cn(
              "text-[10px] font-semibold rounded px-1.5 py-0.5 shrink-0 tabular-nums",
              isActive ? "bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300" : "bg-muted text-muted-foreground"
            )}>
              {stages.length}
            </span>
          )}
        </Link>
        {!collapsed && (
          <button
            onClick={() => setOpen(v => !v)}
            className="p-2.5 text-muted-foreground/40 hover:text-muted-foreground transition-colors shrink-0"
          >
            <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-200", open && "rotate-180")} />
          </button>
        )}
      </div>

      {!collapsed && open && (
        <div className="mt-0.5 ml-[15px] pl-3 border-l border-border/50 space-y-px py-0.5">
          {stages.map(stage => {
            const stageHref = `${baseHref}/${stage.id}`;
            const isStageActive = pathname === stageHref;
            return (
              <Link
                key={stage.id}
                href={stageHref}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-2.5 px-2.5 py-[7px] rounded-lg text-xs font-medium transition-all duration-150 group",
                  isStageActive
                    ? "bg-muted text-foreground"
                    : "text-foreground/50 hover:text-foreground/70 hover:bg-muted/40"
                )}
              >
                <span className={cn(
                  "h-5 w-5 rounded-md flex items-center justify-center text-[9px] font-bold shrink-0 tabular-nums",
                  isStageActive
                    ? "bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300"
                    : "bg-muted/60 text-muted-foreground/50 group-hover:bg-muted"
                )}>
                  {stage.id}
                </span>
                <span className="flex-1 truncate leading-tight">{stage.name}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── Sidebar ───────────────────────────────────────────────────── */
export function Sidebar({ open, onClose, collapsed, onToggleCollapse }) {
  const pathname = usePathname();
  const { user } = useAuth();

  const getUserInitials = () => {
    if (!user) return "U";
    if (user.userDoc?.firstName) {
      const { firstName, lastName } = user.userDoc;
      return ((firstName?.[0] || "") + (lastName?.[0] || "")).toUpperCase();
    }
    if (user.displayName) return user.displayName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
    return (user.email || "U").substring(0, 2).toUpperCase();
  };

  const getDisplayName = () => {
    if (!user) return "User";
    if (user.userDoc?.firstName) {
      const { firstName, lastName } = user.userDoc;
      return lastName ? `${firstName} ${lastName}` : firstName;
    }
    return user.displayName || "User";
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-20 lg:hidden" onClick={onClose} />
      )}

      <aside className={cn(
        "fixed inset-y-0 left-0 z-30 flex flex-col overflow-hidden",
        "bg-sidebar border-r border-sidebar-border",
        "transition-[width,transform] duration-300 ease-in-out",
        collapsed ? "w-[60px]" : "w-[220px]",
        "lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full"
      )}>

        {/* Logo row */}
        <div className={cn(
          "h-[60px] border-b border-sidebar-border flex items-center shrink-0",
          collapsed ? "justify-center px-0" : "justify-between px-4"
        )}>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-[0_2px_8px_rgba(13,148,120,0.30)] shrink-0">
              <Zap className="text-white" style={{ height: 14, width: 14 }} strokeWidth={2.5} />
            </div>
            <div className={cn(
              "overflow-hidden transition-[opacity,max-width] duration-300 ease-in-out min-w-0",
              collapsed ? "max-w-0 opacity-0" : "max-w-[140px] opacity-100"
            )}>
              <p className="text-[14px] font-bold text-foreground leading-none tracking-tight whitespace-nowrap">SolarFlow</p>
              <p className="text-[9px] text-muted-foreground/55 font-semibold tracking-[0.18em] uppercase whitespace-nowrap mt-0.5">CRM Platform</p>
            </div>
          </div>
          {!collapsed && (
            <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 shrink-0">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Nav */}
        <nav className={cn(
          "flex-1 overflow-y-auto overflow-x-hidden py-1 space-y-px",
          collapsed ? "px-1.5" : "px-0"
        )}>
          <SectionLabel collapsed={collapsed}>Main</SectionLabel>

          <NavLink
            href="/dashboard" icon={LayoutDashboard} label="Dashboard"
            active={pathname === "/dashboard"} onClick={onClose} collapsed={collapsed}
          />
          <NavLink
            href="/dashboard/add-orders" icon={PlusCircle} label="Add Orders"
            active={pathname === "/dashboard/add-orders"} onClick={onClose} collapsed={collapsed}
          />

          <SectionLabel collapsed={collapsed}>Pipelines</SectionLabel>

          <PipelineSection
            title="B2C Pipeline" icon={GitBranch} baseHref="/dashboard/b2c"
            stages={B2C_STAGES} pathname={pathname} onClose={onClose}
            defaultOpen={pathname.startsWith("/dashboard/b2c")} collapsed={collapsed}
          />
          <PipelineSection
            title="B2B Pipeline" icon={Building2} baseHref="/dashboard/b2b"
            stages={B2B_STAGES} pathname={pathname} onClose={onClose}
            defaultOpen={pathname.startsWith("/dashboard/b2b")} collapsed={collapsed}
          />

          <SectionLabel collapsed={collapsed}>Others</SectionLabel>

          <NavLink
            href="/dashboard/settings" icon={Settings} label="Settings"
            active={pathname.startsWith("/dashboard/settings")} onClick={onClose} collapsed={collapsed}
          />
        </nav>

        {/* Footer */}
        <div className={cn(
          "border-t border-sidebar-border shrink-0",
          collapsed ? "p-2" : "p-3"
        )}>
          {/* Collapse toggle */}
          <button
            onClick={onToggleCollapse}
            className={cn(
              "hidden lg:flex items-center rounded-lg transition-all duration-150 text-muted-foreground/50 hover:text-foreground/60 hover:bg-muted/50 mb-2 overflow-hidden",
              collapsed ? "justify-center h-9 w-9 mx-auto" : "gap-2.5 w-full px-3 py-2"
            )}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <ChevronLeft className={cn(
              "h-3.5 w-3.5 shrink-0 transition-transform duration-300",
              collapsed && "rotate-180"
            )} />
            {!collapsed && <span className="text-[12.5px] font-medium">Collapse</span>}
          </button>

          {/* User card */}
          <div
            title={collapsed ? getDisplayName() : undefined}
            className={cn(
              "flex items-center rounded-xl bg-muted/50 border border-border/40 overflow-hidden",
              collapsed ? "justify-center p-2" : "gap-2.5 p-2.5"
            )}
          >
            <div className="h-7 w-7 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-[11px] font-bold shrink-0">
              {getUserInitials()}
            </div>
            <div className={cn(
              "overflow-hidden transition-[opacity,max-width] duration-300 ease-in-out min-w-0",
              collapsed ? "max-w-0 opacity-0" : "max-w-[140px] opacity-100 flex-1"
            )}>
              <p className="text-[12.5px] font-semibold text-foreground truncate leading-tight whitespace-nowrap">{getDisplayName()}</p>
              <p className="text-[9.5px] text-muted-foreground/60 font-medium whitespace-nowrap tracking-wide">All Access</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

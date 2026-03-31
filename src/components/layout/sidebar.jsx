"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, X, ChevronDown, ChevronRight as ChevronRightIcon,
  GitBranch, Building2, Circle, PlusCircle, Settings, Users, UserPlus, Database,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { B2C_STAGES, B2B_STAGES, ROLES } from "@/lib/pipeline-config";

const ROLE_DOT = {
  SALES:     "bg-orange-400",
  DOCS:      "bg-blue-400",
  ACCOUNTS:  "bg-amber-400",
  WAREHOUSE: "bg-green-500",
  INSTALL:   "bg-purple-400",
};

const ROLE_TEXT = {
  SALES:     "text-orange-600",
  DOCS:      "text-blue-600",
  ACCOUNTS:  "text-amber-600",
  WAREHOUSE: "text-green-600",
  INSTALL:   "text-purple-600",
};

function NavLink({ href, icon: Icon, label, badge, active, onClick, indent = false }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-2.5 rounded-lg text-sm font-medium transition-colors group",
        indent ? "px-2 py-2" : "px-3 py-2.5",
        active
          ? "bg-primary-50 text-primary-700"
          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
      )}
    >
      {Icon && (
        <Icon className={cn("h-4 w-4 shrink-0", active ? "text-primary-600" : "text-gray-400 group-hover:text-gray-600")} />
      )}
      <span className="flex-1 truncate">{label}</span>
      {badge && (
        <span className={cn(
          "text-[10px] font-semibold rounded-full px-1.5 py-0.5 shrink-0",
          active ? "bg-primary-100 text-primary-700" : "bg-gray-100 text-gray-500"
        )}>
          {badge}
        </span>
      )}
    </Link>
  );
}

function PipelineSection({ title, icon: Icon, baseHref, stages, pipelineType, pathname, onClose, defaultOpen }) {
  const isBaseActive = pathname === baseHref;
  const isAnyStageActive = pathname.startsWith(baseHref + "/");
  const [open, setOpen] = useState(defaultOpen || isAnyStageActive || isBaseActive);

  return (
    <div>
      {/* Pipeline header — clickable to expand + link to overview */}
      <div className="flex items-center gap-1 rounded-lg overflow-hidden">
        <Link
          href={baseHref}
          onClick={onClose}
          className={cn(
            "flex-1 flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold transition-colors rounded-lg",
            isBaseActive || isAnyStageActive
              ? "text-primary-700"
              : "text-gray-700 hover:bg-gray-100"
          )}
        >
          <Icon className={cn("h-4 w-4 shrink-0", (isBaseActive || isAnyStageActive) ? "text-primary-600" : "text-gray-500")} />
          <span className="flex-1">{title}</span>
          <span className={cn(
            "text-[10px] font-bold rounded-full px-1.5 py-0.5",
            (isBaseActive || isAnyStageActive) ? "bg-primary-100 text-primary-700" : "bg-gray-100 text-gray-500"
          )}>
            {stages.length}
          </span>
        </Link>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setOpen(v => !v);
          }}
          className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors shrink-0"
        >
          <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-200", open && "rotate-180")} />
        </button>
      </div>

      {/* Nested stages */}
      {open && (
        <div className="mt-0.5 ml-3 pl-3 border-l-2 border-gray-100 space-y-0.5">
          {stages.map(stage => {
            const stageHref = `${baseHref}/${stage.id}`;
            const isActive = pathname === stageHref;
            const role = ROLES[stage.role];

            return (
              <Link
                key={stage.id}
                href={stageHref}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors group overflow-hidden",
                  isActive
                    ? "bg-primary-50 text-primary-700"
                    : "text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                )}
              >
                {/* Stage number */}
                <span className={cn(
                  "h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0",
                  isActive ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-500 group-hover:bg-gray-200"
                )}>
                  {stage.id}
                </span>

                {/* Stage name */}
                <span className="flex-1 truncate leading-tight">{stage.name}</span>

                {/* Role dot */}
                <span
                  className={cn("h-1.5 w-1.5 rounded-full shrink-0", ROLE_DOT[stage.role])}
                  title={stage.role}
                />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Sidebar({ open, onClose }) {
  const pathname = usePathname();

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={onClose} />
      )}

      <aside className={cn(
        "fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 flex flex-col transition-transform duration-300",
        "lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Logo */}
        <div className="h-16 border-b border-gray-200 flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-primary-600 rounded-lg p-2">
              <GitBranch className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold text-gray-900 leading-none block">SolarFlow</span>
              <span className="text-[10px] text-gray-400 font-medium tracking-widest uppercase">CRM</span>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden p-1 rounded-md text-gray-500 hover:bg-gray-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5">

          {/* Dashboard */}
          <NavLink
            href="/dashboard"
            icon={LayoutDashboard}
            label="Dashboard"
            active={pathname === "/dashboard"}
            onClick={onClose}
          />

          {/* Add Orders */}
          <NavLink
            href="/dashboard/add-orders"
            icon={PlusCircle}
            label="Add Orders"
            active={pathname === "/dashboard/add-orders"}
            onClick={onClose}
          />

          {/* Spacer */}
          <div className="pt-2 pb-1">
            <p className="px-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Pipelines</p>
          </div>

          {/* B2C Pipeline */}
          <PipelineSection
            title="B2C Pipeline"
            icon={GitBranch}
            baseHref="/dashboard/b2c"
            stages={B2C_STAGES}
            pipelineType="b2c"
            pathname={pathname}
            onClose={onClose}
            defaultOpen={pathname.startsWith("/dashboard/b2c")}
          />

          {/* B2B Pipeline */}
          <PipelineSection
            title="B2B Pipeline"
            icon={Building2}
            baseHref="/dashboard/b2b"
            stages={B2B_STAGES}
            pipelineType="b2b"
            pathname={pathname}
            onClose={onClose}
            defaultOpen={pathname.startsWith("/dashboard/b2b")}
          />

          {/* Spacer */}
          <div className="pt-2 pb-1">
            <p className="px-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Settings</p>
          </div>

          {/* Settings Link */}
          <Link
            href="/dashboard/settings"
            onClick={onClose}
            className={cn(
              "flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold transition-colors rounded-lg",
              pathname.startsWith("/dashboard/settings")
                ? "text-primary-700"
                : "text-gray-700 hover:bg-gray-100"
            )}
          >
            <Settings className={cn("h-4 w-4 shrink-0", pathname.startsWith("/dashboard/settings") ? "text-primary-600" : "text-gray-500")} />
            <span>Settings</span>
          </Link>

        </nav>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 shrink-0">
          {/* Role legend */}
          <div className="mb-3 space-y-1">
            {Object.entries(ROLES).map(([key, role]) => (
              <div key={key} className="flex items-center gap-2">
                <span className={cn("h-1.5 w-1.5 rounded-full", ROLE_DOT[key])} />
                <span className="text-[10px] text-gray-400 font-medium">{role.label}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
            <div className="h-8 w-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
              AD
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">Admin User</p>
              <p className="text-[11px] text-gray-400">All Access</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

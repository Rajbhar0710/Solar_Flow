"use client";

import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

const ROLE_OPTIONS = ["All Roles", "SALES", "DOCS", "ACCOUNTS", "WAREHOUSE", "INSTALL"];
const STATUS_OPTIONS = ["All", "Active", "Stuck", "Closed"];

const STATUS_ACTIVE = {
  All:    "bg-muted text-foreground border-border",
  Active: "bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 border-primary-200 dark:border-primary-800/40",
  Stuck:  "bg-danger-50 dark:bg-danger-900/20 text-danger-700 dark:text-danger-400 border-danger-200 dark:border-danger-800/40",
  Closed: "bg-success-50 dark:bg-success-900/20 text-success-700 dark:text-success-400 border-success-200 dark:border-success-800/40",
};

export function PipelineFilters({ search, onSearchChange, roleFilter, onRoleChange, statusFilter, onStatusChange }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Search */}
      <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-2.5 min-w-[200px] flex-1 max-w-sm focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/15 transition-all">
        <Search className="h-4 w-4 text-muted-foreground shrink-0" />
        <input
          type="text"
          placeholder="Search by name, ID or location..."
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none w-full"
        />
        {search && (
          <button onClick={() => onSearchChange("")} className="text-muted-foreground hover:text-foreground transition-colors shrink-0">
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Role filter */}
      <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-2.5">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Role</span>
        <select
          value={roleFilter}
          onChange={e => onRoleChange(e.target.value)}
          className="text-xs font-semibold text-foreground bg-transparent outline-none cursor-pointer"
        >
          {ROLE_OPTIONS.map(r => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>

      {/* Status pills */}
      <div className="flex items-center gap-1.5">
        {STATUS_OPTIONS.map(s => (
          <button
            key={s}
            onClick={() => onStatusChange(s)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-150",
              statusFilter === s
                ? STATUS_ACTIVE[s]
                : "bg-card text-muted-foreground border-border hover:text-foreground hover:border-border/80"
            )}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

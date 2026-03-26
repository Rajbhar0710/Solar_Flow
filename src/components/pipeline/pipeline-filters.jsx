"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";

const ROLE_OPTIONS = ["All Roles", "SALES", "DOCS", "ACCOUNTS", "WAREHOUSE", "INSTALL"];
const STATUS_OPTIONS = ["All", "Active", "Stuck", "Closed"];

const STATUS_STYLE = {
  All: "bg-gray-100 text-gray-700 border-gray-200",
  Active: "bg-primary-50 text-primary-700 border-primary-200",
  Stuck: "bg-red-50 text-red-700 border-red-200",
  Closed: "bg-green-50 text-green-700 border-green-200",
};

export function PipelineFilters({ search, onSearchChange, roleFilter, onRoleChange, statusFilter, onStatusChange }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Search */}
      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 min-w-[220px] flex-1 max-w-xs shadow-sm">
        <Search className="h-4 w-4 text-gray-400 shrink-0" />
        <input
          type="text"
          placeholder="Search by name or ID..."
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          className="bg-transparent text-sm text-gray-700 placeholder:text-gray-400 outline-none w-full"
        />
        {search && (
          <button onClick={() => onSearchChange("")} className="text-gray-400 hover:text-gray-600">
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Role filter */}
      <div className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-lg px-2 py-1.5 shadow-sm">
        <SlidersHorizontal className="h-3.5 w-3.5 text-gray-400" />
        <select
          value={roleFilter}
          onChange={e => onRoleChange(e.target.value)}
          className="text-xs font-medium text-gray-700 bg-transparent outline-none cursor-pointer pr-1"
        >
          {ROLE_OPTIONS.map(r => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>

      {/* Status filter pills */}
      <div className="flex items-center gap-1.5">
        {STATUS_OPTIONS.map(s => (
          <button
            key={s}
            onClick={() => onStatusChange(s)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-semibold transition-all",
              statusFilter === s
                ? STATUS_STYLE[s] + " shadow-sm"
                : "bg-white text-gray-500 border-gray-200 hover:border-gray-300"
            )}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

"use client";

import { Clock, AlertTriangle, MapPin, Zap, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROLES, getDaysInStage, isStuck } from "@/lib/pipeline-config";

const ROLE_LEFT_BORDER = {
  SALES: "border-l-orange-400",
  DOCS: "border-l-blue-400",
  ACCOUNTS: "border-l-amber-400",
  WAREHOUSE: "border-l-green-500",
  INSTALL: "border-l-purple-400",
};

const ROLE_BADGE_STYLE = {
  SALES: "bg-orange-50 text-orange-700 ring-1 ring-orange-200",
  DOCS: "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
  ACCOUNTS: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  WAREHOUSE: "bg-green-50 text-green-700 ring-1 ring-green-200",
  INSTALL: "bg-purple-50 text-purple-700 ring-1 ring-purple-200",
};

export function ProjectCard({ project, stageConfig, pipelineType = "b2c", onClick }) {
  const role = stageConfig.role;
  const days = getDaysInStage(project.stageEnteredAt);
  const stuck = isStuck(project.stageEnteredAt, stageConfig.stuckAfterDays);
  const isFinal = stageConfig.isFinal;

  const name = pipelineType === "b2c" ? project.data.name : project.companyName;
  const subtitle =
    pipelineType === "b2c"
      ? `${project.data.location} · ${project.data.kw}`
      : project.data.items;
  const tag = pipelineType === "b2c" ? project.data.source : null;

  return (
    <div
      onClick={() => onClick(project)}
      className={cn(
        "bg-white rounded-lg border border-gray-200 border-l-4 p-3.5 cursor-pointer",
        "shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-150",
        ROLE_LEFT_BORDER[role],
        stuck && !isFinal && "bg-red-50/40 border-gray-200"
      )}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate leading-tight">{name}</p>
          <p className="text-xs text-gray-400 font-mono mt-0.5">{project.id}</p>
        </div>
        {stuck && !isFinal && (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-600 ring-1 ring-red-200 shrink-0 animate-pulse">
            <AlertTriangle className="h-2.5 w-2.5" />
            STUCK
          </span>
        )}
        {isFinal && (
          <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-700 ring-1 ring-green-200 shrink-0">
            ✓ CLOSED
          </span>
        )}
      </div>

      {/* Subtitle */}
      <div className="flex items-start gap-1 mb-2.5">
        {pipelineType === "b2c" ? (
          <MapPin className="h-3 w-3 text-gray-400 shrink-0 mt-0.5" />
        ) : (
          <Building2 className="h-3 w-3 text-gray-400 shrink-0 mt-0.5" />
        )}
        <p className="text-xs text-gray-500 leading-snug line-clamp-2">{subtitle}</p>
      </div>

      {/* B2B order value */}
      {pipelineType === "b2b" && project.orderValue && (
        <div className="flex items-center gap-1 mb-2">
          <span className="text-sm font-bold text-gray-800">
            ₹{(project.orderValue / 100000).toFixed(1)}L
          </span>
          <span className="text-xs text-gray-400">order value</span>
        </div>
      )}

      {/* Footer row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", ROLE_BADGE_STYLE[role])}>
            {ROLES[role].label.toUpperCase()}
          </span>
          {tag && (
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-500 font-medium">
              {tag}
            </span>
          )}
        </div>
        <div className={cn(
          "flex items-center gap-1 text-[11px] font-medium",
          stuck && !isFinal ? "text-red-500" : "text-gray-400"
        )}>
          <Clock className="h-3 w-3" />
          <span>{days}d</span>
        </div>
      </div>
    </div>
  );
}

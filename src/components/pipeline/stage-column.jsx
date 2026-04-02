"use client";

import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROLES } from "@/lib/pipeline-config";
import { ProjectCard } from "./project-card";

const ROLE_TOP_BORDER = {
  SALES: "border-t-orange-400",
  DOCS: "border-t-blue-400",
  ACCOUNTS: "border-t-amber-400",
  WAREHOUSE: "border-t-green-500",
  INSTALL: "border-t-purple-400",
};

const ROLE_COUNT_BADGE = {
  SALES: "bg-orange-100 text-orange-700",
  DOCS: "bg-blue-100 text-blue-700",
  ACCOUNTS: "bg-amber-100 text-amber-700",
  WAREHOUSE: "bg-green-100 text-green-700",
  INSTALL: "bg-purple-100 text-purple-700",
};

export function StageColumn({ stage, projects, pipelineType, onCardClick }) {
  const role = ROLES[stage.role];
  const stuckCount = projects.filter(p => {
    const days = Math.floor((new Date("2026-03-26") - new Date(p.stageEnteredAt)) / 86400000);
    return days >= stage.stuckAfterDays && !stage.isFinal;
  }).length;

  return (
    <div className="flex flex-col min-w-[272px] max-w-[272px] bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
      {/* Column Header */}
      <div className={cn(
        "border-t-[3px] bg-white px-3.5 py-3 border-b border-gray-100 shrink-0",
        ROLE_TOP_BORDER[stage.role]
      )}>
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className={cn(
              "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide",
              ROLE_COUNT_BADGE[stage.role]
            )}>
              {role.label.toUpperCase()}
            </span>
            {stuckCount > 0 && (
              <span className="inline-flex items-center rounded-full bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-600 animate-pulse">
                {stuckCount} stuck
              </span>
            )}
          </div>
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gray-200 text-[11px] font-bold text-gray-600">
            {projects.length}
          </span>
        </div>
        <div>
          <p className="text-xs font-bold text-gray-800 leading-tight">{stage.name}</p>
          <p className="text-[10px] text-gray-400 mt-0.5 truncate">{stage.description}</p>
        </div>
      </div>

      {/* Cards */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5 min-h-[120px]">
        {projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center mb-2">
              <span className="text-lg">—</span>
            </div>
            <p className="text-xs text-gray-400">No projects here</p>
          </div>
        ) : (
          projects.map(project => (
            <ProjectCard
              key={project.id}
              project={project}
              stageConfig={stage}
              pipelineType={pipelineType}
              onClick={onCardClick}
            />
          ))
        )}
      </div>
    </div>
  );
}

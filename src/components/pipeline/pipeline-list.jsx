"use client";

import { cn } from "@/lib/utils";
import { getDaysInStage, isStuck } from "@/lib/pipeline-config";
import { AlertTriangle, Clock, MapPin, Zap, ChevronRight, Users, Package } from "lucide-react";

/* Role accent colors — left border + badge */
const ROLE_BORDER = {
  SALES:     "border-l-orange-400",
  DOCS:      "border-l-blue-400",
  ACCOUNTS:  "border-l-amber-400",
  WAREHOUSE: "border-l-green-500",
  INSTALL:   "border-l-purple-400",
};

const ROLE_BADGE = {
  SALES:     "bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800/40",
  DOCS:      "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800/40",
  ACCOUNTS:  "bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/40",
  WAREHOUSE: "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800/40",
  INSTALL:   "bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800/40",
};

const ROLE_DOT = {
  SALES:     "bg-orange-400",
  DOCS:      "bg-blue-400",
  ACCOUNTS:  "bg-amber-400",
  WAREHOUSE: "bg-green-500",
  INSTALL:   "bg-purple-400",
};

function StatusBadge({ stage, stageEnteredAt }) {
  if (stage.isFinal) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-success-50 dark:bg-success-900/20 text-success-700 dark:text-success-400 border border-success-200 dark:border-success-800/40 px-2.5 py-0.5 text-[10px] font-bold">
        <span className="h-1 w-1 rounded-full bg-success-500 shrink-0" />
        Closed
      </span>
    );
  }
  const stuck = isStuck(stageEnteredAt, stage.stuckAfterDays);
  if (stuck) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-danger-50 dark:bg-danger-900/20 text-danger-600 dark:text-danger-400 border border-danger-200 dark:border-danger-800/40 px-2.5 py-0.5 text-[10px] font-bold">
        <AlertTriangle className="h-2.5 w-2.5 shrink-0" />
        Stuck
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 border border-primary-200 dark:border-primary-800/40 px-2.5 py-0.5 text-[10px] font-bold">
      <span className="h-1 w-1 rounded-full bg-primary-500 shrink-0" />
      Active
    </span>
  );
}

function DaysBadge({ stageEnteredAt, stage }) {
  const days = getDaysInStage(stageEnteredAt);
  const stuck = !stage.isFinal && isStuck(stageEnteredAt, stage.stuckAfterDays);
  return (
    <span className={cn(
      "inline-flex items-center gap-1 text-xs font-medium",
      stuck ? "text-danger-500 dark:text-danger-400" : "text-muted-foreground"
    )}>
      <Clock className="h-3 w-3 shrink-0" />
      {days}d
    </span>
  );
}

export function PipelineList({ projects, stages, pipelineType, onRowClick }) {
  const isB2C = pipelineType === "b2c";

  if (projects.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl py-20 text-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          {isB2C
            ? <Users className="h-10 w-10 opacity-20" />
            : <Package className="h-10 w-10 opacity-20" />
          }
          <p className="text-sm font-medium">No orders match your filters</p>
          <p className="text-xs opacity-70">Try adjusting the search or filter criteria</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      {/* Table header */}
      <div className="hidden md:grid border-b border-border bg-muted/40 px-5 py-3"
        style={{ gridTemplateColumns: "2fr 1.5fr 2fr 1fr 60px 80px 20px" }}
      >
        {[
          isB2C ? "Customer" : "Company",
          isB2C ? "Location · kW" : "Order Value",
          "Stage",
          "Owner",
          "Days",
          "Status",
          "",
        ].map((col, i) => (
          <span key={i} className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{col}</span>
        ))}
      </div>

      {/* Rows */}
      <div className="divide-y divide-border/60">
        {projects.map((project, idx) => {
          const stage = stages.find(s => s.id === project.currentStage);
          if (!stage) return null;
          const stuck = !stage.isFinal && isStuck(project.stageEnteredAt, stage.stuckAfterDays);
          const name = isB2C ? project.data?.name : project.companyName;

          return (
            <div
              key={project.id}
              onClick={() => onRowClick(project)}
              className={cn(
                "group flex flex-col md:grid items-start md:items-center gap-3 md:gap-0 px-5 py-4",
                "border-l-[3px] cursor-pointer transition-colors hover:bg-muted/30",
                ROLE_BORDER[stage.role],
                stuck && "bg-danger-50/30 dark:bg-danger-900/10"
              )}
              style={{ gridTemplateColumns: "2fr 1.5fr 2fr 1fr 60px 80px 20px" }}
            >
              {/* Name + ID */}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate leading-tight">{name}</p>
                <p className="text-[11px] font-mono text-muted-foreground mt-0.5">{project.id}</p>
              </div>

              {/* Location / Order Value */}
              <div className="hidden md:flex flex-col gap-0.5 min-w-0">
                {isB2C ? (
                  <>
                    {project.data?.location && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground truncate">
                        <MapPin className="h-3 w-3 shrink-0 opacity-60" />
                        {project.data.location}
                      </span>
                    )}
                    {project.data?.kw && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Zap className="h-3 w-3 shrink-0 opacity-60" />
                        {project.data.kw}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-sm font-bold text-foreground">
                    ₹{project.orderValue?.toLocaleString("en-IN") || "—"}
                  </span>
                )}
              </div>

              {/* Stage */}
              <div className="flex items-center gap-2">
                <span
                  className="h-5 w-5 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                  style={{ backgroundColor: stage.role === "SALES" ? "#f97316" : stage.role === "DOCS" ? "#3b82f6" : stage.role === "ACCOUNTS" ? "#f59e0b" : stage.role === "WAREHOUSE" ? "#22c55e" : "#a855f7" }}
                >
                  {stage.id}
                </span>
                <span className="text-xs font-medium text-foreground truncate">{stage.name}</span>
              </div>

              {/* Role badge */}
              <div className="hidden md:block">
                <span className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold",
                  ROLE_BADGE[stage.role]
                )}>
                  <span className={cn("h-1 w-1 rounded-full shrink-0", ROLE_DOT[stage.role])} />
                  {stage.role}
                </span>
              </div>

              {/* Days */}
              <div className="hidden md:block">
                <DaysBadge stageEnteredAt={project.stageEnteredAt} stage={stage} />
              </div>

              {/* Status */}
              <div className="hidden md:block">
                <StatusBadge stage={stage} stageEnteredAt={project.stageEnteredAt} />
              </div>

              {/* Mobile: second row */}
              <div className="flex md:hidden items-center gap-2 flex-wrap">
                {isB2C && project.data?.location && (
                  <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <MapPin className="h-3 w-3 opacity-60" />
                    {project.data.location}
                  </span>
                )}
                <StatusBadge stage={stage} stageEnteredAt={project.stageEnteredAt} />
                <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold", ROLE_BADGE[stage.role])}>
                  {stage.role}
                </span>
              </div>

              {/* Arrow */}
              <div className="hidden md:flex justify-end">
                <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

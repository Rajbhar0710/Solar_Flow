"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  MapPin, Phone, Zap, User, Calendar, Clock,
  CheckCircle2, Circle, ArrowRight, ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ROLES, getDaysInStage } from "@/lib/pipeline-config";

const ROLE_COLORS = {
  SALES:     { dot: "bg-orange-400", text: "text-orange-700 dark:text-orange-400", badge: "bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800/40", hex: "#f97316" },
  DOCS:      { dot: "bg-blue-400",   text: "text-blue-700 dark:text-blue-400",     badge: "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800/40",         hex: "#3b82f6" },
  ACCOUNTS:  { dot: "bg-amber-400",  text: "text-amber-700 dark:text-amber-400",   badge: "bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/40",     hex: "#f59e0b" },
  WAREHOUSE: { dot: "bg-green-500",  text: "text-green-700 dark:text-green-400",   badge: "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800/40",     hex: "#22c55e" },
  INSTALL:   { dot: "bg-purple-400", text: "text-purple-700 dark:text-purple-400", badge: "bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800/40", hex: "#a855f7" },
};

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function StageTimeline({ history, allStages }) {
  return (
    <div className="space-y-0">
      {allStages.map((stage, idx) => {
        const entry = history.find(h => h.stage === stage.id);
        const isCompleted = entry?.completedAt;
        const isActive = entry && !entry.completedAt;
        const isPending = !entry;
        const rc = ROLE_COLORS[stage.role];
        const isLast = idx === allStages.length - 1;

        return (
          <div key={stage.id} className="flex gap-3">
            {/* Spine */}
            <div className="flex flex-col items-center shrink-0">
              <div className={cn(
                "h-5 w-5 rounded-full flex items-center justify-center border-2 z-10 transition-colors",
                isCompleted && "bg-success-500 border-success-500",
                isActive && "border-transparent",
                isPending && "bg-card border-border"
              )}
              style={isActive ? { backgroundColor: rc.hex + "30", borderColor: rc.hex } : undefined}
              >
                {isCompleted && <CheckCircle2 className="h-3 w-3 text-white" />}
                {isActive && <span className="h-2 w-2 rounded-full animate-pulse" style={{ backgroundColor: rc.hex }} />}
                {isPending && <span className="h-1.5 w-1.5 rounded-full bg-border" />}
              </div>
              {!isLast && (
                <div className={cn("w-px flex-1 my-1", isCompleted ? "bg-success-200 dark:bg-success-800/40" : "bg-border")}
                  style={{ minHeight: "16px" }} />
              )}
            </div>

            {/* Content */}
            <div className={cn("pb-3 flex-1 min-w-0", isLast && "pb-0")}>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={cn(
                    "text-xs font-semibold truncate",
                    isCompleted && "text-foreground",
                    isActive && rc.text,
                    isPending && "text-muted-foreground/50"
                  )}>
                    {stage.name}
                  </span>
                  <span className={cn("inline-flex shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] font-bold", rc.badge)}>
                    {stage.role}
                  </span>
                </div>
                {isActive && (
                  <span className="text-[10px] font-bold text-warning-600 dark:text-warning-400 bg-warning-50 dark:bg-warning-900/20 px-2 py-0.5 rounded-full border border-warning-200 dark:border-warning-800/40 shrink-0">
                    IN PROGRESS
                  </span>
                )}
              </div>
              {entry && (
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <User className="h-3 w-3 opacity-60" />
                    {entry.handledBy}
                  </span>
                  {entry.completedAt && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3 opacity-60" />
                      {formatDate(entry.completedAt)}
                    </span>
                  )}
                  {!entry.completedAt && (
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3 opacity-60" />
                      Since {formatDate(entry.enteredAt)}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DataFields({ data, fieldLabels }) {
  const entries = Object.entries(fieldLabels).filter(([key]) => data?.[key]);
  if (entries.length === 0) {
    return <p className="text-xs text-muted-foreground italic">No data recorded for this stage yet.</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-4">
      {entries.map(([key, label]) => (
        <div key={key}>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
          <p className="text-sm text-foreground font-medium break-words">{data[key]}</p>
        </div>
      ))}
    </div>
  );
}

export function ProjectDetailSheet({ project, allStages, pipelineType, open, onClose, onMoveNext, onMoveBack }) {
  if (!project) return null;

  const currentStageConfig = allStages.find(s => s.id === project.currentStage);
  if (!currentStageConfig) return null;

  const rc = ROLE_COLORS[currentStageConfig.role];
  const days = getDaysInStage(project.stageEnteredAt);
  const isLast = currentStageConfig.isFinal;
  const isFirst = project.currentStage === 1;
  const nextStage = allStages.find(s => s.id === project.currentStage + 1);
  const prevStage = allStages.find(s => s.id === project.currentStage - 1);
  const name = pipelineType === "b2c" ? project.data?.name : project.companyName;
  const isStuck = days > currentStageConfig.stuckAfterDays;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl w-full p-0 gap-0 overflow-hidden max-h-[90vh] flex flex-col bg-card border-border">
        {/* Accent bar */}
        <div className="h-1 w-full shrink-0 rounded-t-lg" style={{ backgroundColor: rc.hex }} />

        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-border shrink-0">
          <DialogHeader>
            <div className="flex items-start gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-mono text-muted-foreground mb-1 tracking-wide">{project.id}</p>
                <DialogTitle className="text-xl font-bold text-foreground leading-tight">{name}</DialogTitle>
                <DialogDescription className="sr-only">Project details for {name} - {project.id}</DialogDescription>

                {pipelineType === "b2c" && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
                    {project.data?.location && (
                      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 opacity-60" /> {project.data.location}
                      </span>
                    )}
                    {project.data?.kw && (
                      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Zap className="h-3.5 w-3.5 opacity-60" /> {project.data.kw}
                      </span>
                    )}
                    {project.data?.phone && (
                      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Phone className="h-3.5 w-3.5 opacity-60" /> {project.data.phone}
                      </span>
                    )}
                  </div>
                )}

                {pipelineType === "b2b" && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
                    {project.contactPerson && (
                      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <User className="h-3.5 w-3.5 opacity-60" /> {project.contactPerson}
                      </span>
                    )}
                    {project.phone && (
                      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Phone className="h-3.5 w-3.5 opacity-60" /> {project.phone}
                      </span>
                    )}
                    {project.orderValue && (
                      <span className="text-sm font-bold text-foreground">
                        ₹{project.orderValue.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </DialogHeader>

          {/* Stage + days */}
          <div className="flex items-center gap-2.5 mt-4 flex-wrap">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border"
              style={{ backgroundColor: rc.hex + "18", color: rc.hex, borderColor: rc.hex + "40" }}
            >
              <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ backgroundColor: rc.hex }} />
              Stage {project.currentStage}: {currentStageConfig.name}
            </span>
            <span className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold border",
              isStuck
                ? "bg-danger-50 dark:bg-danger-900/20 text-danger-600 dark:text-danger-400 border-danger-200 dark:border-danger-800/40"
                : "bg-muted text-muted-foreground border-border"
            )}>
              <Clock className="h-3 w-3" />
              {days} day{days !== 1 ? "s" : ""} here
              {isStuck && " · Stuck"}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
            {/* Left: stage data */}
            <div className="px-6 py-5">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4">
                Stage Data
              </p>
              <DataFields data={project.data} fieldLabels={currentStageConfig.fieldLabels} />
            </div>

            {/* Right: timeline */}
            <div className="px-6 py-5">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-4">
                Project Journey
              </p>
              <StageTimeline
                history={project.history || []}
                allStages={allStages}
                currentStage={project.currentStage}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border bg-muted/30 shrink-0 flex items-center gap-3">
          {/* Move back */}
          {!isFirst && prevStage ? (
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => onMoveBack(project)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card hover:bg-muted text-sm font-medium text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Move Back
              </button>
              <div className="hidden sm:block text-left min-w-0">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Previous</p>
                <p className="text-xs font-bold text-foreground truncate max-w-[110px]">{prevStage.name}</p>
              </div>
            </div>
          ) : (
            <div className="shrink-0 w-px" />
          )}

          <div className="flex-1" />

          {isLast ? (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-success-500" />
              <p className="text-sm font-semibold text-success-600 dark:text-success-400">Order Closed</p>
            </div>
          ) : nextStage ? (
            <div className="flex items-center gap-3">
              <div className="text-right min-w-0 hidden sm:block">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Next</p>
                <p className="text-xs font-bold text-foreground truncate max-w-[110px]">{nextStage.name}</p>
              </div>
              <button
                onClick={() => onMoveNext(project)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors shadow-sm shadow-primary-600/20"
              >
                Move Forward
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}

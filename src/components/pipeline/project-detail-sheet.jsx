"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  MapPin, Phone, Zap, User, Calendar, Clock,
  CheckCircle2, Circle, ArrowRight, ArrowLeft, X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ROLES, getDaysInStage } from "@/lib/pipeline-config";

const ROLE_COLORS = {
  SALES:     { dot: "bg-orange-400", text: "text-orange-700", badge: "bg-orange-50 text-orange-700 border-orange-200" },
  DOCS:      { dot: "bg-blue-400",   text: "text-blue-700",   badge: "bg-blue-50 text-blue-700 border-blue-200" },
  ACCOUNTS:  { dot: "bg-amber-400",  text: "text-amber-700",  badge: "bg-amber-50 text-amber-700 border-amber-200" },
  WAREHOUSE: { dot: "bg-green-500",  text: "text-green-700",  badge: "bg-green-50 text-green-700 border-green-200" },
  INSTALL:   { dot: "bg-purple-400", text: "text-purple-700", badge: "bg-purple-50 text-purple-700 border-purple-200" },
};

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function StageTimeline({ history, allStages, currentStage }) {
  return (
    <div className="space-y-0">
      {allStages.map((stage, idx) => {
        const historyEntry = history.find(h => h.stage === stage.id);
        const isCompleted = historyEntry && historyEntry.completedAt;
        const isActive = historyEntry && !historyEntry.completedAt;
        const isPending = !historyEntry;
        const roleColor = ROLE_COLORS[stage.role];
        const isLast = idx === allStages.length - 1;

        return (
          <div key={stage.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className={cn(
                "h-6 w-6 rounded-full flex items-center justify-center shrink-0 border-2 z-10",
                isCompleted && "bg-green-500 border-green-500",
                isActive && `${roleColor.dot} border-transparent`,
                isPending && "bg-white border-gray-200"
              )}>
                {isCompleted && <CheckCircle2 className="h-3.5 w-3.5 text-white" />}
                {isActive && <Circle className="h-3 w-3 text-white fill-white animate-pulse" />}
                {isPending && <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />}
              </div>
              {!isLast && (
                <div className={cn("w-0.5 flex-1 my-0.5", isCompleted ? "bg-green-200" : "bg-gray-100")}
                  style={{ minHeight: "18px" }} />
              )}
            </div>

            <div className={cn("pb-3 flex-1 min-w-0", isLast && "pb-0")}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "text-xs font-semibold",
                    isCompleted && "text-gray-700",
                    isActive && roleColor.text,
                    isPending && "text-gray-400"
                  )}>
                    {stage.name}
                  </span>
                  <span className={cn("inline-flex rounded-full border px-1.5 py-0.5 text-[10px] font-semibold", roleColor.badge)}>
                    {stage.role}
                  </span>
                </div>
                {isActive && (
                  <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 shrink-0">
                    IN PROGRESS
                  </span>
                )}
              </div>
              {historyEntry && (
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-gray-400">
                  <span className="flex items-center gap-1"><User className="h-3 w-3" />{historyEntry.handledBy}</span>
                  {historyEntry.completedAt && (
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{formatDate(historyEntry.completedAt)}</span>
                  )}
                  {!historyEntry.completedAt && (
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />Since {formatDate(historyEntry.enteredAt)}</span>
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
  const entries = Object.entries(fieldLabels).filter(([key]) => data[key]);
  if (entries.length === 0) return <p className="text-xs text-gray-400 italic">No data recorded yet.</p>;
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-3">
      {entries.map(([key, label]) => (
        <div key={key}>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">{label}</p>
          <p className="text-sm text-gray-800 font-medium break-words">{data[key]}</p>
        </div>
      ))}
    </div>
  );
}

export function ProjectDetailSheet({ project, allStages, pipelineType, open, onClose, onMoveNext, onMoveBack }) {
  if (!project) return null;

  const currentStageConfig = allStages.find(s => s.id === project.currentStage);
  if (!currentStageConfig) return null;

  const role = ROLES[currentStageConfig.role];
  const days = getDaysInStage(project.stageEnteredAt);
  const isLast = currentStageConfig.isFinal;
  const isFirst = project.currentStage === 1;
  const nextStage = allStages.find(s => s.id === project.currentStage + 1);
  const prevStage = allStages.find(s => s.id === project.currentStage - 1);
  const name = pipelineType === "b2c" ? project.data.name : project.companyName;
  const isStuck = days > currentStageConfig.stuckAfterDays;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl w-full p-0 gap-0 overflow-hidden max-h-[90vh] flex flex-col">

        {/* Colored top bar */}
        <div className="h-1.5 w-full shrink-0" style={{ backgroundColor: role.hex }} />

        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-gray-100 shrink-0">
          <DialogHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-mono text-gray-400 mb-1">{project.id}</p>
                <DialogTitle className="text-xl font-bold text-gray-900 leading-tight">{name}</DialogTitle>

                {/* B2C contact info */}
                {pipelineType === "b2c" && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
                    {project.data.location && (
                      <span className="flex items-center gap-1 text-sm text-gray-500">
                        <MapPin className="h-3.5 w-3.5 text-gray-400" /> {project.data.location}
                      </span>
                    )}
                    {project.data.kw && (
                      <span className="flex items-center gap-1 text-sm text-gray-500">
                        <Zap className="h-3.5 w-3.5 text-gray-400" /> {project.data.kw}
                      </span>
                    )}
                    {project.data.phone && (
                      <span className="flex items-center gap-1 text-sm text-gray-500">
                        <Phone className="h-3.5 w-3.5 text-gray-400" /> {project.data.phone}
                      </span>
                    )}
                  </div>
                )}

                {/* B2B contact info */}
                {pipelineType === "b2b" && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
                    {project.contactPerson && (
                      <span className="flex items-center gap-1 text-sm text-gray-500">
                        <User className="h-3.5 w-3.5 text-gray-400" /> {project.contactPerson}
                      </span>
                    )}
                    {project.phone && (
                      <span className="flex items-center gap-1 text-sm text-gray-500">
                        <Phone className="h-3.5 w-3.5 text-gray-400" /> {project.phone}
                      </span>
                    )}
                    {project.orderValue && (
                      <span className="text-sm font-bold text-gray-900">
                        ₹{project.orderValue.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </DialogHeader>

          {/* Stage + days badges */}
          <div className="flex items-center gap-2.5 mt-4">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border"
              style={{ backgroundColor: role.hex + "15", color: role.hex, borderColor: role.hex + "40" }}
            >
              <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ backgroundColor: role.hex }} />
              Stage {project.currentStage}: {currentStageConfig.name}
            </span>
            <span className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
              isStuck ? "bg-red-50 text-red-500 border border-red-200" : "bg-gray-100 text-gray-500"
            )}>
              <Clock className="h-3 w-3" />
              {days} day{days !== 1 ? "s" : ""} here
              {isStuck && " · Stuck"}
            </span>
          </div>
        </div>

        {/* Scrollable body — two columns */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-100">

            {/* Left: Stage data */}
            <div className="px-6 py-5">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">
                Current Stage Data
              </p>
              <DataFields data={project.data} fieldLabels={currentStageConfig.fieldLabels} />
            </div>

            {/* Right: Timeline */}
            <div className="px-6 py-5">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">
                Project Journey
              </p>
              <StageTimeline
                history={project.history}
                allStages={allStages}
                currentStage={project.currentStage}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 shrink-0 flex items-center gap-3">
          {/* Move Backward */}
          {!isFirst && prevStage ? (
            <div className="flex items-center gap-3 shrink-0">
              <Button
                variant="outline"
                onClick={() => onMoveBack(project)}
                className="gap-2 text-gray-600 shrink-0"
              >
                <ArrowLeft className="h-4 w-4" />
                Move Back
              </Button>
              <div className="hidden sm:block text-left min-w-0">
                <p className="text-[10px] text-gray-400 uppercase tracking-widest">Previous</p>
                <p className="text-xs font-bold text-gray-700 truncate max-w-[120px]">{prevStage.name}</p>
              </div>
            </div>
          ) : (
            <div className="shrink-0 w-[1px]" />
          )}

          <div className="flex-1" />

          {isLast ? (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <p className="text-sm font-semibold text-green-700">Closed</p>
            </div>
          ) : nextStage ? (
            <div className="flex items-center gap-3">
              <div className="text-right min-w-0 hidden sm:block">
                <p className="text-[10px] text-gray-400 uppercase tracking-widest">Next</p>
                <p className="text-xs font-bold text-gray-700 truncate max-w-[120px]">{nextStage.name}</p>
              </div>
              <Button
                onClick={() => onMoveNext(project)}
                className="gap-2 bg-primary-600 hover:bg-primary-700 text-white shrink-0"
              >
                Move Forward
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}

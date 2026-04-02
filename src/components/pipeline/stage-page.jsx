"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, Clock, AlertTriangle, CheckCircle2,
  ChevronRight, MapPin, Phone, Zap, FileText, Package,
  CreditCard, Wrench, BadgeCheck, Users, Search, X,
  TrendingUp, Calendar,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ROLES, getDaysInStage, isStuck } from "@/lib/pipeline-config";
import { ProjectDetailSheet } from "./project-detail-sheet";
import { updateProject, validateProjectStage } from "@/lib/project-store";

/* ── Role palette ─────────────────────────────────────────────── */
const RC = {
  SALES:     { hex: "#f97316", light: "bg-orange-50 dark:bg-orange-900/15", text: "text-orange-700 dark:text-orange-400", border: "border-orange-200 dark:border-orange-800/40", dot: "bg-orange-400", bar: "bg-orange-400" },
  DOCS:      { hex: "#3b82f6", light: "bg-blue-50 dark:bg-blue-900/15",     text: "text-blue-700 dark:text-blue-400",     border: "border-blue-200 dark:border-blue-800/40",     dot: "bg-blue-400",   bar: "bg-blue-400" },
  ACCOUNTS:  { hex: "#f59e0b", light: "bg-amber-50 dark:bg-amber-900/15",   text: "text-amber-700 dark:text-amber-400",   border: "border-amber-200 dark:border-amber-800/40",   dot: "bg-amber-400",  bar: "bg-amber-400" },
  WAREHOUSE: { hex: "#22c55e", light: "bg-green-50 dark:bg-green-900/15",   text: "text-green-700 dark:text-green-400",   border: "border-green-200 dark:border-green-800/40",   dot: "bg-green-500",  bar: "bg-green-500" },
  INSTALL:   { hex: "#a855f7", light: "bg-purple-50 dark:bg-purple-900/15", text: "text-purple-700 dark:text-purple-400", border: "border-purple-200 dark:border-purple-800/40", dot: "bg-purple-400", bar: "bg-purple-400" },
};

const ROLE_ICON = { SALES: FileText, DOCS: BadgeCheck, ACCOUNTS: CreditCard, WAREHOUSE: Package, INSTALL: Wrench };

/* ── Pipeline progress strip ──────────────────────────────────── */
function PipelineProgress({ stages, currentStageId, basePath }) {
  return (
    <div className="overflow-x-auto">
      <div className="flex items-center min-w-max">
        {stages.map((stage, idx) => {
          const isActive = stage.id === currentStageId;
          const isPast   = stage.id < currentStageId;
          const rc = RC[stage.role];
          const isLast = idx === stages.length - 1;

          return (
            <div key={stage.id} className="flex items-center">
              <Link
                href={`${basePath}/${stage.id}`}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-150",
                  isActive
                    ? cn(rc.light, rc.text, "ring-1", rc.border, "shadow-sm")
                    : isPast
                    ? "text-success-600 dark:text-success-500 hover:bg-muted/50"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                )}
              >
                {isPast ? (
                  <CheckCircle2 className="h-3 w-3 shrink-0 text-success-500" />
                ) : (
                  <span className={cn("h-2 w-2 rounded-full shrink-0", isActive ? rc.dot : "bg-border")} />
                )}
                <span className="hidden sm:inline whitespace-nowrap">{stage.shortName}</span>
                <span className="sm:hidden font-bold">{stage.id}</span>
              </Link>
              {!isLast && <ChevronRight className="h-3 w-3 text-border shrink-0 mx-0.5" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Project list row ─────────────────────────────────────────── */
function ProjectRow({ project, stage, pipelineType, onClick }) {
  const rc = RC[stage.role];
  const days = getDaysInStage(project.stageEnteredAt);
  const stuck = isStuck(project.stageEnteredAt, stage.stuckAfterDays);
  const name = pipelineType === "b2c" ? project.data?.name : project.companyName;

  /* Pick up to 3 key data fields with values */
  const dataFields = Object.entries(stage.fieldLabels)
    .map(([k, label]) => ({ key: k, label, value: project.data?.[k] }))
    .filter(f => f.value)
    .slice(0, 3);

  return (
    <div
      onClick={() => onClick(project)}
      className={cn(
        "group relative flex items-center gap-0 cursor-pointer transition-all duration-150",
        "hover:bg-muted/30",
        stuck && !stage.isFinal && "bg-danger-50/20 dark:bg-danger-900/10"
      )}
    >
      {/* Role accent bar */}
      <div className="w-[3px] self-stretch shrink-0 rounded-l-sm" style={{ backgroundColor: rc.hex }} />

      <div className="flex-1 flex items-center gap-4 px-5 py-4 min-w-0">
        {/* Identity */}
        <div className="min-w-0" style={{ flex: "0 0 200px" }}>
          <p className="text-sm font-bold text-foreground truncate leading-tight">{name}</p>
          <p className="text-[11px] font-mono text-muted-foreground mt-0.5">{project.id}</p>
        </div>

        {/* B2C meta chips */}
        {pipelineType === "b2c" && (
          <div className="hidden sm:flex items-center gap-3 flex-1 min-w-0 flex-wrap">
            {project.data?.location && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3 opacity-60 shrink-0" />
                {project.data.location}
              </span>
            )}
            {project.data?.kw && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Zap className="h-3 w-3 opacity-60 shrink-0" />
                {project.data.kw}
              </span>
            )}
            {project.data?.phone && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Phone className="h-3 w-3 opacity-60 shrink-0" />
                {project.data.phone}
              </span>
            )}
            {/* Stage-specific data */}
            {dataFields.filter(f => !["name","phone","location","kw","source"].includes(f.key)).map(f => (
              <span key={f.key} className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <span className="opacity-60">{f.label}:</span>
                <span className="font-medium text-foreground/80 truncate max-w-[100px]">{f.value}</span>
              </span>
            ))}
          </div>
        )}

        {/* B2B meta */}
        {pipelineType === "b2b" && project.orderValue && (
          <div className="hidden sm:block flex-1">
            <span className="text-sm font-bold text-foreground">₹{project.orderValue.toLocaleString("en-IN")}</span>
          </div>
        )}
      </div>

      {/* Right side: days + status + assigned + arrow */}
      <div className="flex items-center gap-3 px-4 shrink-0">
        {/* Assigned */}
        {project.assignedTo && (
          <span className="hidden lg:block text-xs text-muted-foreground truncate max-w-[80px]">
            {project.assignedTo}
          </span>
        )}

        {/* Days badge */}
        <span className={cn(
          "inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full",
          stuck && !stage.isFinal
            ? "bg-danger-50 dark:bg-danger-900/20 text-danger-600 dark:text-danger-400"
            : "bg-muted text-muted-foreground"
        )}>
          <Clock className="h-3 w-3" />
          {days}d
        </span>

        {/* Status */}
        {stage.isFinal ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold rounded-full px-2 py-0.5 bg-success-50 dark:bg-success-900/20 text-success-700 dark:text-success-400 border border-success-200 dark:border-success-800/40">
            <CheckCircle2 className="h-3 w-3" /> Closed
          </span>
        ) : stuck ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold rounded-full px-2 py-0.5 bg-danger-50 dark:bg-danger-900/20 text-danger-600 dark:text-danger-400 border border-danger-200 dark:border-danger-800/40 animate-pulse">
            <AlertTriangle className="h-2.5 w-2.5" /> Stuck
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold rounded-full px-2 py-0.5 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 border border-primary-200 dark:border-primary-800/40">
            <span className="h-1 w-1 rounded-full bg-primary-500" /> Active
          </span>
        )}

        <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-muted-foreground transition-colors" />
      </div>
    </div>
  );
}

/* ── Stage stat card ──────────────────────────────────────────── */
function StatCard({ label, value, sub, color }) {
  return (
    <div className="bg-card border border-border rounded-xl px-5 py-4">
      <p className={cn("text-3xl font-bold tracking-tight leading-none", color)}>{value}</p>
      <p className="text-sm font-semibold text-foreground mt-1">{label}</p>
      {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
    </div>
  );
}

/* ── Main StagePage ───────────────────────────────────────────── */
export function StagePage({ stageId, stages, projects, pipelineType, basePath, pipelineTitle }) {
  const stage = stages.find(s => s.id === stageId);
  const [selectedProject, setSelectedProject] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [localProjects, setLocalProjects] = useState(projects);
  const [search, setSearch] = useState("");

  useEffect(() => { setLocalProjects(projects); }, [projects]);

  if (!stage) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Stage not found.</p>
      </div>
    );
  }

  const rc = RC[stage.role];
  const RoleIcon = ROLE_ICON[stage.role];

  const stageProjects = localProjects.filter(p => p.currentStage === stageId);
  const stuckCount    = stageProjects.filter(p => isStuck(p.stageEnteredAt, stage.stuckAfterDays)).length;
  const prevStage     = stages.find(s => s.id === stageId - 1);
  const nextStage     = stages.find(s => s.id === stageId + 1);

  const filtered = search
    ? stageProjects.filter(p => {
        const q = search.toLowerCase();
        const name = pipelineType === "b2c" ? p.data?.name : p.companyName;
        return name?.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
      })
    : stageProjects;

  const handleCardClick = (project) => { setSelectedProject(project); setSheetOpen(true); };

  const moveProject = async (project, direction) => {
    const target = project.currentStage + direction;
    if (target < 1 || target > stages.length) return;
    const today = "2026-03-26";

    const updated = direction > 0
      ? {
          ...project, currentStage: target, stageEnteredAt: today,
          history: project.history
            .map(h => h.stage === project.currentStage ? { ...h, completedAt: today } : h)
            .concat([{ stage: target, stageName: stages.find(s => s.id === target)?.name || "", enteredAt: today, completedAt: null, handledBy: "Admin", data: {} }]),
        }
      : {
          ...project, currentStage: target, stageEnteredAt: today,
          history: project.history
            .filter(h => h.stage !== project.currentStage)
            .map(h => h.stage === target ? { ...h, completedAt: null, enteredAt: today } : h),
        };

    try {
      setLocalProjects(prev => prev.map(p => p.id === project.id ? updated : p));
      setSelectedProject(prev => prev?.id === project.id ? updated : prev);
      await updateProject(pipelineType, project.id, updated);
      
      // Only validate in development or when troubleshooting
      if (process.env.NODE_ENV === 'development') {
        setTimeout(async () => {
          const v = await validateProjectStage(pipelineType, project.id, updated.currentStage);
          if (!v.matches) {
            console.warn(`Stage validation: Expected ${updated.currentStage}, Firebase has ${v.actual}. If this persists, the document may be stuck.`);
          }
        }, 1000);
      }
    } catch (err) {
      console.error("Error moving project:", err);
      alert("Failed to move order. Please try again.");
      setLocalProjects(prev => prev.map(p => p.id === project.id ? project : p));
      setSelectedProject(prev => prev?.id === project.id ? project : prev);
    }
  };

  return (
    <div className="flex flex-col gap-5 max-w-[1400px]">

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <Link href={basePath} className="text-muted-foreground hover:text-primary-600 dark:hover:text-primary-400 font-medium transition-colors">
          {pipelineTitle}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
        <span className="text-foreground font-semibold">{stage.name}</span>
      </div>

      {/* Stage header */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        {/* Colored top accent */}
        <div className="h-1 w-full" style={{ backgroundColor: rc.hex }} />

        <div className="px-6 pt-5 pb-4">
          {/* Top row: icon + title + stats */}
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center shrink-0", rc.light)}>
                <RoleIcon className={cn("h-5 w-5", rc.text)} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-xs font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                    Stage {stage.id} / {stages.length}
                  </span>
                  <span className={cn("text-xs font-bold px-2 py-0.5 rounded-full border", rc.light, rc.text, rc.border)}>
                    {stage.role}
                  </span>
                  {stuckCount > 0 && (
                    <span className="text-xs font-bold text-danger-600 dark:text-danger-400 bg-danger-50 dark:bg-danger-900/20 border border-danger-200 dark:border-danger-800/40 px-2 py-0.5 rounded-full animate-pulse">
                      {stuckCount} stuck
                    </span>
                  )}
                </div>
                <h1 className="text-xl font-bold text-foreground tracking-tight">{stage.name}</h1>
                <p className="text-sm text-muted-foreground mt-0.5">{stage.description}</p>
              </div>
            </div>

            {/* Stat pills */}
            <div className="flex items-center gap-3">
              <div className="text-center px-4 py-2 bg-muted/50 rounded-xl border border-border">
                <p className="text-2xl font-bold text-foreground leading-none">{stageProjects.length}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5 font-medium uppercase tracking-wider">Here</p>
              </div>
              <div className="text-center px-4 py-2 bg-danger-50 dark:bg-danger-900/20 rounded-xl border border-danger-200 dark:border-danger-800/40">
                <p className="text-2xl font-bold text-danger-600 dark:text-danger-400 leading-none">{stuckCount}</p>
                <p className="text-[10px] text-danger-500/70 mt-0.5 font-medium uppercase tracking-wider">Stuck</p>
              </div>
              <div className="text-center px-4 py-2 bg-muted/50 rounded-xl border border-border">
                <p className="text-sm font-bold text-foreground leading-none">&gt;{stage.stuckAfterDays}d</p>
                <p className="text-[10px] text-muted-foreground mt-0.5 font-medium uppercase tracking-wider">Deadline</p>
              </div>
            </div>
          </div>

          {/* Fields this stage collects */}
          <div className="mt-4 pt-4 border-t border-border/60">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">
              Data collected at this stage
            </p>
            <div className="flex flex-wrap gap-2">
              {Object.values(stage.fieldLabels).map(label => (
                <span key={label} className={cn(
                  "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
                  rc.light, rc.text, rc.border
                )}>
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Pipeline progress navigator */}
      <div className="bg-card border border-border rounded-xl px-4 py-3">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2.5">All Stages</p>
        <PipelineProgress stages={stages} currentStageId={stageId} basePath={basePath} />
      </div>

      {/* Prev / Next stage navigation */}
      <div className="flex items-center gap-3">
        {prevStage ? (
          <Link
            href={`${basePath}/${prevStage.id}`}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-card text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{prevStage.name}</span>
            <span className="sm:hidden">Prev</span>
          </Link>
        ) : <div />}
        <div className="flex-1 text-center">
          <span className="text-xs text-muted-foreground">
            {stageProjects.length} order{stageProjects.length !== 1 ? "s" : ""} at this stage
          </span>
        </div>
        {nextStage ? (
          <Link
            href={`${basePath}/${nextStage.id}`}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-card text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
          >
            <span className="hidden sm:inline">{nextStage.name}</span>
            <span className="sm:hidden">Next</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : <div />}
      </div>

      {/* Orders list */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        {/* List header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
          {/* Search */}
          <div className="flex items-center gap-2 flex-1 max-w-xs bg-background border border-border rounded-lg px-3 py-2 focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/15 transition-all">
            <Search className="h-4 w-4 text-muted-foreground shrink-0" />
            <input
              type="text"
              placeholder={`Search ${pipelineType === "b2c" ? "customers" : "companies"}…`}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none w-full"
            />
            {search && (
              <button onClick={() => setSearch("")} className="text-muted-foreground hover:text-foreground shrink-0">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <p className="text-xs text-muted-foreground ml-auto shrink-0">
            {filtered.length} of {stageProjects.length}
          </p>
        </div>

        {/* Column header — desktop */}
        <div className="hidden md:flex items-center border-b border-border/60 bg-muted/40">
          <div className="w-[3px] self-stretch shrink-0" />
          <div className="flex items-center gap-4 px-5 py-2.5 flex-1">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider" style={{ flex: "0 0 200px" }}>
              {pipelineType === "b2c" ? "Customer" : "Company"}
            </span>
            <span className="hidden sm:block text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex-1">
              Details
            </span>
          </div>
          <div className="flex items-center gap-3 px-4 shrink-0">
            <span className="hidden lg:block text-[10px] font-bold text-muted-foreground uppercase tracking-wider w-[80px]">Assigned</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider w-[52px] text-center">Days</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider w-[64px] text-center">Status</span>
            <span className="w-4" />
          </div>
        </div>

        {/* Empty state */}
        {stageProjects.length === 0 ? (
          <div className="py-20 text-center">
            <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
              <Users className="h-6 w-6 text-muted-foreground/30" />
            </div>
            <p className="text-sm font-semibold text-muted-foreground">No orders at this stage</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Orders will appear here when they reach <strong>{stage.name}</strong></p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm font-medium text-muted-foreground">No results for "{search}"</p>
            <button onClick={() => setSearch("")} className="text-xs text-primary-600 dark:text-primary-400 mt-2 hover:underline">Clear search</button>
          </div>
        ) : (
          <div className="divide-y divide-border/50">
            {filtered.map(project => (
              <ProjectRow
                key={project.id}
                project={project}
                stage={stage}
                pipelineType={pipelineType}
                onClick={handleCardClick}
              />
            ))}
          </div>
        )}
      </div>

      {/* Detail popup */}
      <ProjectDetailSheet
        project={selectedProject}
        allStages={stages}
        pipelineType={pipelineType}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onMoveNext={p => moveProject(p, 1)}
        onMoveBack={p => moveProject(p, -1)}
      />
    </div>
  );
}

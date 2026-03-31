"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, Clock, AlertTriangle, CheckCircle2,
  ChevronRight, User, Calendar, MapPin, Building2, Phone,
  Zap, FileText, Package, CreditCard, Truck, Wrench, BadgeCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ROLES, getDaysInStage, isStuck } from "@/lib/pipeline-config";
import { ProjectDetailSheet } from "./project-detail-sheet";
import { updateProject, validateProjectStage } from "@/lib/project-store";

const ROLE_COLORS = {
  SALES:     { bg: "bg-orange-500", light: "bg-orange-50", text: "text-orange-700", border: "border-orange-200", dot: "bg-orange-400", headerBg: "bg-orange-50", topBorder: "border-t-orange-400" },
  DOCS:      { bg: "bg-blue-500",   light: "bg-blue-50",   text: "text-blue-700",   border: "border-blue-200",   dot: "bg-blue-400",   headerBg: "bg-blue-50",   topBorder: "border-t-blue-400" },
  ACCOUNTS:  { bg: "bg-amber-500",  light: "bg-amber-50",  text: "text-amber-700",  border: "border-amber-200",  dot: "bg-amber-400",  headerBg: "bg-amber-50",  topBorder: "border-t-amber-400" },
  WAREHOUSE: { bg: "bg-green-500",  light: "bg-green-50",  text: "text-green-700",  border: "border-green-200",  dot: "bg-green-500",  headerBg: "bg-green-50",  topBorder: "border-t-green-500" },
  INSTALL:   { bg: "bg-purple-500", light: "bg-purple-50", text: "text-purple-700", border: "border-purple-200", dot: "bg-purple-400", headerBg: "bg-purple-50", topBorder: "border-t-purple-400" },
};

const ROLE_ICON = {
  SALES: FileText,
  DOCS: BadgeCheck,
  ACCOUNTS: CreditCard,
  WAREHOUSE: Package,
  INSTALL: Wrench,
};

// Mini pipeline progress strip
function PipelineProgress({ stages, currentStageId, basePath }) {
  return (
    <div className="flex items-center gap-0 overflow-x-auto pb-1">
      {stages.map((stage, idx) => {
        const isActive = stage.id === currentStageId;
        const isPast = stage.id < currentStageId;
        const rc = ROLE_COLORS[stage.role];

        return (
          <div key={stage.id} className="flex items-center shrink-0">
            <Link
              href={`${basePath}/${stage.id}`}
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all",
                isActive
                  ? `${rc.light} ${rc.text} ring-1 ${rc.border} shadow-sm`
                  : isPast
                  ? "text-gray-400 hover:bg-gray-100"
                  : "text-gray-400 hover:bg-gray-100"
              )}
            >
              {isPast ? (
                <CheckCircle2 className="h-3 w-3 text-green-500 shrink-0" />
              ) : (
                <span className={cn(
                  "h-2 w-2 rounded-full shrink-0",
                  isActive ? rc.dot : "bg-gray-200"
                )} />
              )}
              <span className="hidden sm:inline whitespace-nowrap">{stage.shortName}</span>
              <span className="sm:hidden font-bold">{stage.id}</span>
            </Link>
            {idx < stages.length - 1 && (
              <ChevronRight className="h-3 w-3 text-gray-200 shrink-0" />
            )}
          </div>
        );
      })}
    </div>
  );
}

// Project row card for stage view
function StageProjectCard({ project, stage, pipelineType, onClick }) {
  const rc = ROLE_COLORS[stage.role];
  const days = getDaysInStage(project.stageEnteredAt);
  const stuck = isStuck(project.stageEnteredAt, stage.stuckAfterDays);
  const name = pipelineType === "b2c" ? project.data.name : project.companyName;

  return (
    <div
      onClick={() => onClick(project)}
      className={cn(
        "bg-white rounded-xl border border-gray-200 border-l-4 p-4 cursor-pointer",
        "hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 group",
        rc.topBorder.replace("border-t-", "border-l-"),
        stuck && !stage.isFinal && "bg-red-50/30"
      )}
      style={{ borderLeftColor: ROLES[stage.role].hex }}
    >
      <div className="flex items-start justify-between gap-4">
        {/* Left: identity */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="font-bold text-gray-900 text-base truncate">{name}</p>
            {stuck && !stage.isFinal && (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-600 ring-1 ring-red-200 animate-pulse shrink-0">
                <AlertTriangle className="h-2.5 w-2.5" /> STUCK
              </span>
            )}
            {stage.isFinal && (
              <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-700 shrink-0">
                <CheckCircle2 className="h-3 w-3" /> CLOSED
              </span>
            )}
          </div>
          <p className="text-xs font-mono text-gray-400 mb-2">{project.id}</p>

          {/* Stage-specific fields preview */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-1.5">
            {Object.entries(stage.fieldLabels).slice(0, 6).map(([key, label]) => {
              const value = project.data[key];
              if (!value) return null;
              return (
                <div key={key}>
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{label}</p>
                  <p className="text-sm text-gray-700 font-medium truncate">{value}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: meta */}
        <div className="flex flex-col items-end gap-2 shrink-0">
          {pipelineType === "b2b" && project.orderValue && (
            <div className="text-right">
              <p className="text-lg font-bold text-gray-900">₹{(project.orderValue / 100000).toFixed(1)}L</p>
              <p className="text-[10px] text-gray-400">order value</p>
            </div>
          )}
          <div className={cn(
            "flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full",
            stuck && !stage.isFinal ? "bg-red-50 text-red-500" : "bg-gray-100 text-gray-500"
          )}>
            <Clock className="h-3 w-3" />
            {days} day{days !== 1 ? "s" : ""}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-gray-400">{project.assignedTo}</span>
          </div>
          <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-gray-500 transition-colors mt-1" />
        </div>
      </div>
    </div>
  );
}

export function StagePage({ stageId, stages, projects, pipelineType, basePath, pipelineTitle }) {
  const stage = stages.find(s => s.id === stageId);
  const [selectedProject, setSelectedProject] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [localProjects, setLocalProjects] = useState(projects);

  useEffect(() => {
    setLocalProjects(projects);
  }, [projects]);

  if (!stage) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">Stage not found.</p>
      </div>
    );
  }

  const rc = ROLE_COLORS[stage.role];
  const role = ROLES[stage.role];
  const RoleIcon = ROLE_ICON[stage.role];
  const stageProjects = localProjects.filter(p => p.currentStage === stageId);

  const prevStage = stages.find(s => s.id === stageId - 1);
  const nextStage = stages.find(s => s.id === stageId + 1);

  const stuckCount = stageProjects.filter(p => isStuck(p.stageEnteredAt, stage.stuckAfterDays)).length;

  const handleCardClick = (project) => {
    setSelectedProject(project);
    setSheetOpen(true);
  };

  const moveProject = async (project, direction) => {
    const update = (p) => {
      const target = p.currentStage + direction;
      if (target < 1 || target > stages.length) return p;
      const today = "2026-03-26";
      if (direction > 0) {
        return {
          ...p,
          currentStage: target,
          stageEnteredAt: today,
          history: p.history.map(h =>
            h.stage === p.currentStage ? { ...h, completedAt: today } : h
          ).concat([{
            stage: target,
            stageName: stages.find(s => s.id === target)?.name || "",
            enteredAt: today,
            completedAt: null,
            handledBy: "Admin",
            data: {},
          }]),
        };
      } else {
        return {
          ...p,
          currentStage: target,
          stageEnteredAt: today,
          history: p.history
            .filter(h => h.stage !== p.currentStage)
            .map(h => h.stage === target ? { ...h, completedAt: null, enteredAt: today } : h),
        };
      }
    };
    
    const updatedProject = update(project);
    
    try {
      setLocalProjects(prev => prev.map(p => p.id !== project.id ? p : updatedProject));
      setSelectedProject(prev => prev?.id !== project.id ? prev : updatedProject);
      
      // Update Firebase
      await updateProject(pipelineType, project.id, updatedProject);
      
      // Validate stage was updated correctly
      const validation = await validateProjectStage(pipelineType, project.id, updatedProject.currentStage);
      
      if (!validation.matches) {
        console.error(`Stage mismatch: Expected ${updatedProject.currentStage}, Firebase has ${validation.actual}`);
        alert(`Warning: Stage update may not have saved correctly. Expected Stage ${updatedProject.currentStage}, but Firebase shows Stage ${validation.actual}`);
      } else {
        console.log(`✅ Stage update validated: Order ${project.id} is now at Stage ${updatedProject.currentStage}`);
      }
    } catch (error) {
      console.error("Error moving project:", error);
      alert("Failed to move order. Please try again.");
      setLocalProjects(prev => prev.map(p => p.id !== project.id ? p : project));
      setSelectedProject(prev => prev?.id !== project.id ? prev : project);
    }
  };

  const handleMoveNext = (project) => moveProject(project, 1);
  const handleMoveBack = (project) => moveProject(project, -1);

  return (
    <div className="flex flex-col gap-5">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400">
        <Link href={basePath} className="hover:text-primary-600 font-medium transition-colors">
          {pipelineTitle}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-gray-700 font-semibold">{stage.name}</span>
      </div>

      {/* Stage header card */}
      <div className={cn(
        "rounded-2xl border-t-4 bg-white border border-gray-200 shadow-sm overflow-hidden",
        rc.topBorder
      )}>
        <div className="px-6 py-5">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center shrink-0", rc.light)}>
                <RoleIcon className={cn("h-6 w-6", rc.text)} />
              </div>
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                    Stage {stage.id} of {stages.length}
                  </span>
                  <span className={cn(
                    "text-xs font-bold px-2 py-0.5 rounded-full border",
                    rc.light, rc.text, rc.border
                  )}>
                    {stage.role}
                  </span>
                  {stuckCount > 0 && (
                    <span className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full animate-pulse">
                      {stuckCount} stuck
                    </span>
                  )}
                </div>
                <h1 className="text-2xl font-bold text-gray-900">{stage.name}</h1>
                <p className="text-sm text-gray-500 mt-0.5">{stage.description}</p>
              </div>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-gray-900">{stageProjects.length}</p>
                <p className="text-xs text-gray-400 font-medium">Projects here</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-red-500">{stuckCount}</p>
                <p className="text-xs text-gray-400 font-medium">Stuck</p>
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-gray-600">&gt;{stage.stuckAfterDays}d</p>
                <p className="text-xs text-gray-400 font-medium">Stuck after</p>
              </div>
            </div>
          </div>

          {/* Fields this stage collects */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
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
      <div className="bg-white rounded-xl border border-gray-200 px-4 py-3 shadow-sm">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Pipeline Progress</p>
        <PipelineProgress stages={stages} currentStageId={stageId} basePath={basePath} />
      </div>

      {/* Prev / Next navigation */}
      <div className="flex items-center gap-3">
        {prevStage ? (
          <Link
            href={`${basePath}/${prevStage.id}`}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{prevStage.name}</span>
            <span className="sm:hidden">Prev</span>
          </Link>
        ) : <div />}
        <div className="flex-1" />
        {nextStage && (
          <Link
            href={`${basePath}/${nextStage.id}`}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm"
          >
            <span className="hidden sm:inline">{nextStage.name}</span>
            <span className="sm:hidden">Next</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {/* Projects at this stage */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-gray-700">
            {stageProjects.length} project{stageProjects.length !== 1 ? "s" : ""} at this stage
          </p>
          <Link
            href={basePath}
            className="text-xs text-primary-600 hover:text-primary-700 font-medium"
          >
            View full pipeline →
          </Link>
        </div>

        {stageProjects.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 py-16 text-center">
            <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="h-6 w-6 text-gray-300" />
            </div>
            <p className="text-sm font-semibold text-gray-400">No projects at this stage</p>
            <p className="text-xs text-gray-300 mt-1">All clear here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {stageProjects.map(project => (
              <StageProjectCard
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

      {/* Detail sheet */}
      <ProjectDetailSheet
        project={selectedProject}
        allStages={stages}
        pipelineType={pipelineType}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onMoveNext={handleMoveNext}
        onMoveBack={handleMoveBack}
      />
    </div>
  );
}

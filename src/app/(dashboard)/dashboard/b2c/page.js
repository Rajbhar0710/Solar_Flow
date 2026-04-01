"use client";

import { useState, useEffect, useMemo } from "react";
import { Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { B2C_STAGES, ROLES, isStuck } from "@/lib/pipeline-config";
import { getStoredProjects, updateProject, validateProjectStage } from "@/lib/project-store";
import { PipelineList } from "@/components/pipeline/pipeline-list";
import { PipelineFilters } from "@/components/pipeline/pipeline-filters";
import { ProjectDetailSheet } from "@/components/pipeline/project-detail-sheet";


/* ── Page ─────────────────────────────────────────────────────── */
export default function B2CPipelinePage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedProject, setSelectedProject] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await getStoredProjects("b2c");
        if (mounted) setProjects(data);
      } catch (err) {
        console.error("Error loading B2C projects:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  const filteredProjects = useMemo(() => {
    return projects.filter(p => {
      const stage = B2C_STAGES.find(s => s.id === p.currentStage);
      if (!stage) return false;

      if (search) {
        const q = search.toLowerCase();
        if (
          !p.data?.name?.toLowerCase().includes(q) &&
          !p.id.toLowerCase().includes(q) &&
          !p.data?.location?.toLowerCase().includes(q)
        ) return false;
      }

      if (roleFilter !== "All Roles" && stage.role !== roleFilter) return false;

      const stuck = isStuck(p.stageEnteredAt, stage.stuckAfterDays);
      if (statusFilter === "Active" && (stuck || stage.isFinal)) return false;
      if (statusFilter === "Stuck" && (!stuck || stage.isFinal)) return false;
      if (statusFilter === "Closed" && !stage.isFinal) return false;

      return true;
    });
  }, [projects, search, roleFilter, statusFilter]);

  const handleCardClick = (project) => {
    setSelectedProject(project);
    setSheetOpen(true);
  };

  const moveProject = async (project, direction) => {
    const targetStage = project.currentStage + direction;
    if (targetStage < 1 || targetStage > B2C_STAGES.length) return;
    const today = "2026-03-26";

    const updated = direction > 0
      ? {
          ...project,
          currentStage: targetStage,
          stageEnteredAt: today,
          history: project.history
            .map(h => h.stage === project.currentStage ? { ...h, completedAt: today } : h)
            .concat([{
              stage: targetStage,
              stageName: B2C_STAGES.find(s => s.id === targetStage)?.name || "",
              enteredAt: today,
              completedAt: null,
              handledBy: "Admin",
              data: {},
            }]),
        }
      : {
          ...project,
          currentStage: targetStage,
          stageEnteredAt: today,
          history: project.history
            .filter(h => h.stage !== project.currentStage)
            .map(h => h.stage === targetStage ? { ...h, completedAt: null, enteredAt: today } : h),
        };

    try {
      setProjects(prev => prev.map(p => p.id === project.id ? updated : p));
      setSelectedProject(prev => prev?.id === project.id ? updated : prev);
      await updateProject("b2c", project.id, updated);
      const validation = await validateProjectStage("b2c", project.id, updated.currentStage);
      if (!validation.matches) {
        console.error(`Stage mismatch: Expected ${updated.currentStage}, Firebase has ${validation.actual}`);
      }
    } catch (err) {
      console.error("Error moving project:", err);
      alert("Failed to move order. Please try again.");
      setProjects(prev => prev.map(p => p.id === project.id ? project : p));
      setSelectedProject(prev => prev?.id === project.id ? project : prev);
    }
  };

  return (
    <div className="flex flex-col gap-5 max-w-[1400px]">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-8 w-8 rounded-lg bg-primary-600 flex items-center justify-center shrink-0">
              <Users className="h-4 w-4 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">B2C Pipeline</h1>
            <span className="rounded-full bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800/40 px-2.5 py-0.5 text-xs font-bold text-primary-700 dark:text-primary-400">
              11 Stages
            </span>
          </div>
          <p className="text-sm text-muted-foreground ml-11">Residential solar installations · Lead Received → Subsidy Credited</p>
        </div>

        {/* Total count */}
        {!loading && (
          <div className="shrink-0 text-right">
            <p className="text-2xl font-bold text-foreground">{projects.length}</p>
            <p className="text-xs text-muted-foreground">total orders</p>
          </div>
        )}
      </div>

      {/* Filters */}
      <PipelineFilters
        search={search}
        onSearchChange={setSearch}
        roleFilter={roleFilter}
        onRoleChange={setRoleFilter}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
      />

      {/* Loading skeleton */}
      {loading ? (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          {[...Array(5)].map((_, i) => (
            <div key={i} className={cn("flex items-center gap-4 px-5 py-4 border-l-4 border-l-border", i > 0 && "border-t border-border/60")}>
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-muted rounded w-40 animate-pulse" />
                <div className="h-2 bg-muted rounded w-24 animate-pulse" />
              </div>
              <div className="hidden md:flex gap-3">
                <div className="h-5 bg-muted rounded-full w-16 animate-pulse" />
                <div className="h-5 bg-muted rounded-full w-16 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Results count */}
          <div className="flex items-center justify-between -mb-2">
            <p className="text-xs text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{filteredProjects.length}</span> of{" "}
              <span className="font-semibold text-foreground">{projects.length}</span> orders
            </p>
          </div>

          <PipelineList
            projects={filteredProjects}
            stages={B2C_STAGES}
            pipelineType="b2c"
            onRowClick={handleCardClick}
          />
        </>
      )}

      {/* Detail sheet */}
      <ProjectDetailSheet
        project={selectedProject}
        allStages={B2C_STAGES}
        pipelineType="b2c"
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onMoveNext={(p) => moveProject(p, 1)}
        onMoveBack={(p) => moveProject(p, -1)}
      />
    </div>
  );
}

"use client";

import { useState, useEffect, useMemo } from "react";
import { Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { B2B_STAGES, isStuck } from "@/lib/pipeline-config";
import { getStoredProjects, updateProject, validateProjectStage } from "@/lib/project-store";
import { PipelineList } from "@/components/pipeline/pipeline-list";
import { PipelineFilters } from "@/components/pipeline/pipeline-filters";
import { ProjectDetailSheet } from "@/components/pipeline/project-detail-sheet";


/* ── Page ─────────────────────────────────────────────────────── */
export default function B2BPipelinePage() {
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
        const data = await getStoredProjects("b2b");
        if (mounted) setProjects(data);
      } catch (err) {
        console.error("Error loading B2B projects:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  const filteredProjects = useMemo(() => {
    return projects.filter(p => {
      const stage = B2B_STAGES.find(s => s.id === p.currentStage);
      if (!stage) return false;

      if (search) {
        const q = search.toLowerCase();
        const company = (p.companyName || p.data?.company || "").toLowerCase();
        const id = p.id.toLowerCase();
        const contact = (p.contactPerson || p.data?.contactPerson || "").toLowerCase();
        if (!company.includes(q) && !id.includes(q) && !contact.includes(q)) return false;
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
    if (targetStage < 1 || targetStage > B2B_STAGES.length) return;
    const today = "2026-04-01";

    const updated = direction > 0
      ? {
          ...project,
          currentStage: targetStage,
          stageEnteredAt: today,
          history: project.history
            .map(h => h.stage === project.currentStage ? { ...h, completedAt: today } : h)
            .concat([{
              stage: targetStage,
              stageName: B2B_STAGES.find(s => s.id === targetStage)?.name || "",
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
      await updateProject("b2b", project.id, updated);
      const validation = await validateProjectStage("b2b", project.id, updated.currentStage);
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

  // Total order value
  const totalValue = projects.reduce((sum, p) => sum + (p.orderValue || p.data?.orderValue || 0), 0);

  return (
    <div className="flex flex-col gap-5 max-w-[1400px]">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-8 w-8 rounded-lg bg-primary-600 flex items-center justify-center shrink-0">
              <Building2 className="h-4 w-4 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">B2B Pipeline</h1>
            <span className="rounded-full bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800/40 px-2.5 py-0.5 text-xs font-bold text-primary-700 dark:text-primary-400">
              6 Stages
            </span>
          </div>
          <p className="text-sm text-muted-foreground ml-11">
            Bulk orders to businesses · Order Received → Dispatched
            {totalValue > 0 && (
              <span className="ml-3 font-semibold text-foreground">
                ₹{(totalValue / 100000).toFixed(1)}L pipeline
              </span>
            )}
          </p>
        </div>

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
                <div className="h-5 bg-muted rounded-full w-20 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between -mb-2">
            <p className="text-xs text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{filteredProjects.length}</span> of{" "}
              <span className="font-semibold text-foreground">{projects.length}</span> orders
            </p>
          </div>

          <PipelineList
            projects={filteredProjects}
            stages={B2B_STAGES}
            pipelineType="b2b"
            onRowClick={handleCardClick}
          />
        </>
      )}

      {/* Detail sheet */}
      <ProjectDetailSheet
        project={selectedProject}
        allStages={B2B_STAGES}
        pipelineType="b2b"
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onMoveNext={(p) => moveProject(p, 1)}
        onMoveBack={(p) => moveProject(p, -1)}
      />
    </div>
  );
}

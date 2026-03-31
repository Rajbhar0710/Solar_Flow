"use client";

import { useState, useEffect, useMemo } from "react";
import { LayoutGrid, List, Users, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { B2C_STAGES, ROLES, isStuck } from "@/lib/pipeline-config";
import { getStoredProjects, updateProject, validateProjectStage } from "@/lib/project-store";
import { PipelineBoard } from "@/components/pipeline/pipeline-board";
import { PipelineList } from "@/components/pipeline/pipeline-list";
import { PipelineFilters } from "@/components/pipeline/pipeline-filters";
import { PipelineStats } from "@/components/pipeline/pipeline-stats";
import { ProjectDetailSheet } from "@/components/pipeline/project-detail-sheet";

// Stage progress header component
function StageProgressBar({ stages, projects }) {
  return (
    <div className="hidden lg:flex items-center gap-0 overflow-x-auto">
      {stages.map((stage, idx) => {
        const count = projects.filter(p => p.currentStage === stage.id).length;
        const role = ROLES[stage.role];
        const isLast = idx === stages.length - 1;

        return (
          <div key={stage.id} className="flex items-center shrink-0">
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md hover:bg-gray-100 transition-colors cursor-default">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: role.hex }}
              />
              <span className="text-[11px] font-medium text-gray-500 whitespace-nowrap">{stage.shortName}</span>
              {count > 0 && (
                <span
                  className="text-[10px] font-bold rounded-full px-1.5 py-0"
                  style={{ backgroundColor: role.hex + "20", color: role.hex }}
                >
                  {count}
                </span>
              )}
            </div>
            {!isLast && <span className="text-gray-200 text-xs mx-0.5">›</span>}
          </div>
        );
      })}
    </div>
  );
}

export default function B2CPipelinePage() {
  const [view, setView] = useState("board"); // "board" | "list"
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedProject, setSelectedProject] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    
    const loadProjects = async () => {
      try {
        setLoading(true);
        const storedProjects = await getStoredProjects("b2c");
        if (mounted) {
          setProjects(storedProjects);
        }
      } catch (error) {
        console.error("Error loading B2C projects:", error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };
    
    loadProjects();
    
    return () => {
      mounted = false;
    };
  }, []);

  const filteredProjects = useMemo(() => {
    return projects.filter(p => {
      const stage = B2C_STAGES.find(s => s.id === p.currentStage);
      if (!stage) return false;

      // Search
      if (search) {
        const q = search.toLowerCase();
        const name = p.data.name?.toLowerCase() || "";
        const id = p.id.toLowerCase();
        const loc = p.data.location?.toLowerCase() || "";
        if (!name.includes(q) && !id.includes(q) && !loc.includes(q)) return false;
      }

      // Role filter
      if (roleFilter !== "All Roles" && stage.role !== roleFilter) return false;

      // Status filter
      if (statusFilter === "Active") {
        const stuck = isStuck(p.stageEnteredAt, stage.stuckAfterDays);
        if (stuck || stage.isFinal) return false;
      }
      if (statusFilter === "Stuck") {
        const stuck = isStuck(p.stageEnteredAt, stage.stuckAfterDays);
        if (!stuck || stage.isFinal) return false;
      }
      if (statusFilter === "Closed") {
        if (!stage.isFinal) return false;
      }

      return true;
    });
  }, [projects, search, roleFilter, statusFilter]);

  const handleCardClick = (project) => {
    setSelectedProject(project);
    setSheetOpen(true);
  };

  const moveProject = async (project, direction) => {
    const update = (p) => {
      const targetStage = p.currentStage + direction;
      if (targetStage < 1 || targetStage > B2C_STAGES.length) return p;
      const today = "2026-03-26";
      if (direction > 0) {
        return {
          ...p,
          currentStage: targetStage,
          stageEnteredAt: today,
          history: p.history.map(h =>
            h.stage === p.currentStage ? { ...h, completedAt: today } : h
          ).concat([{
            stage: targetStage,
            stageName: B2C_STAGES.find(s => s.id === targetStage)?.name || "",
            enteredAt: today,
            completedAt: null,
            handledBy: "Admin",
            data: {},
          }]),
        };
      } else {
        // Move backward: remove the current stage from history and reopen previous
        return {
          ...p,
          currentStage: targetStage,
          stageEnteredAt: today,
          history: p.history
            .filter(h => h.stage !== p.currentStage)
            .map(h => h.stage === targetStage ? { ...h, completedAt: null, enteredAt: today } : h),
        };
      }
    };
    
    const updatedProject = update(project);
    
    try {
      setProjects(prev => prev.map(p => p.id !== project.id ? p : updatedProject));
      setSelectedProject(prev => prev?.id !== project.id ? prev : updatedProject);
      
      // Update Firebase
      await updateProject("b2c", project.id, updatedProject);
      
      // Validate stage was updated correctly
      const validation = await validateProjectStage("b2c", project.id, updatedProject.currentStage);
      
      if (!validation.matches) {
        console.error(`Stage mismatch: Expected ${updatedProject.currentStage}, Firebase has ${validation.actual}`);
        alert(`Warning: Stage update may not have saved correctly. Expected Stage ${updatedProject.currentStage}, but Firebase shows Stage ${validation.actual}`);
      } else {
        console.log(`✅ Stage update validated: Order ${project.id} is now at Stage ${updatedProject.currentStage}`);
      }
    } catch (error) {
      console.error("Error moving project:", error);
      alert("Failed to move order. Please try again.");
      // Revert the change if Firestore update fails
      setProjects(prev => prev.map(p => p.id !== project.id ? p : project));
      setSelectedProject(prev => prev?.id !== project.id ? prev : project);
    }
  };

  const handleMoveNext = (project) => moveProject(project, 1);
  const handleMoveBack = (project) => moveProject(project, -1);

  return (
    <div className="flex flex-col gap-5 -mt-2">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="h-8 w-8 rounded-lg bg-primary-600 flex items-center justify-center">
              <Users className="h-4 w-4 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">B2C Pipeline</h1>
            <span className="rounded-full bg-primary-50 border border-primary-200 px-2.5 py-0.5 text-xs font-bold text-primary-700">
              11 Stages
            </span>
          </div>
          <p className="text-sm text-gray-500 ml-[42px]">Residential solar installations · Lead to Subsidy</p>
        </div>

        {/* View toggle */}
        <div className="flex items-center bg-white border border-gray-200 rounded-lg p-1 shadow-sm h-fit">
          <button
            onClick={() => setView("board")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all",
              view === "board"
                ? "bg-primary-600 text-white shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Board
          </button>
          <button
            onClick={() => setView("list")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all",
              view === "list"
                ? "bg-primary-600 text-white shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            )}
          >
            <List className="h-3.5 w-3.5" />
            List
          </button>
        </div>
      </div>

      {/* Stage progress strip */}
      <div className="bg-white rounded-xl border border-gray-200 px-4 py-2.5 shadow-sm">
        <StageProgressBar stages={B2C_STAGES} projects={projects} />
        <div className="lg:hidden flex items-center gap-2 text-xs text-gray-500">
          <span className="font-medium">{B2C_STAGES.length} stages</span>
          <span>·</span>
          <span>Lead Received → Subsidy Credited</span>
        </div>
      </div>

      {/* Stats */}
      <PipelineStats projects={projects} stages={B2C_STAGES} pipelineType="b2c" />

      {/* Filters */}
      <PipelineFilters
        search={search}
        onSearchChange={setSearch}
        roleFilter={roleFilter}
        onRoleChange={setRoleFilter}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
      />

      {/* Board / List */}
      {view === "board" ? (
        <PipelineBoard
          stages={B2C_STAGES}
          projects={filteredProjects}
          pipelineType="b2c"
          onCardClick={handleCardClick}
        />
      ) : (
        <PipelineList
          projects={filteredProjects}
          stages={B2C_STAGES}
          pipelineType="b2c"
          onRowClick={handleCardClick}
        />
      )}

      {/* Detail sheet */}
      <ProjectDetailSheet
        project={selectedProject}
        allStages={B2C_STAGES}
        pipelineType="b2c"
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onMoveNext={handleMoveNext}
        onMoveBack={handleMoveBack}
      />
    </div>
  );
}

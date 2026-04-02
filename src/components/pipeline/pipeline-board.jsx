"use client";

import { cn } from "@/lib/utils";
import { StageColumn } from "./stage-column";

export function PipelineBoard({ stages, projects, pipelineType, onCardClick }) {
  return (
    <div
      className={cn(
        "flex gap-5 pb-4 overflow-x-auto px-1",
        pipelineType === "b2b" && "bg-gradient-to-r from-blue-500/[0.02] to-transparent",
        pipelineType === "b2c" && "bg-gradient-to-r from-orange-500/[0.02] to-transparent"
      )}
      style={{ minHeight: "calc(100vh - 280px)" }}
    >
      {stages.map(stage => {
        const stageProjects = projects.filter(p => p.currentStage === stage.id);
        return (
          <div key={stage.id} className="flex-shrink-0">
            <StageColumn
              stage={stage}
              projects={stageProjects}
              pipelineType={pipelineType}
              onCardClick={onCardClick}
              isB2B={pipelineType === "b2b"}
              isB2C={pipelineType === "b2c"}
            />
          </div>
        );
      })}
    </div>
  );
}

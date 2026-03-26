"use client";

import { StageColumn } from "./stage-column";

export function PipelineBoard({ stages, projects, pipelineType, onCardClick }) {
  return (
    <div
      className="flex gap-3 pb-4 overflow-x-auto"
      style={{ minHeight: "calc(100vh - 280px)" }}
    >
      {stages.map(stage => {
        const stageProjects = projects.filter(p => p.currentStage === stage.id);
        return (
          <StageColumn
            key={stage.id}
            stage={stage}
            projects={stageProjects}
            pipelineType={pipelineType}
            onCardClick={onCardClick}
          />
        );
      })}
    </div>
  );
}

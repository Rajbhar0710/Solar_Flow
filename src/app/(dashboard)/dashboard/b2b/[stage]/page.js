"use client";

import { use } from "react";
import { B2B_STAGES } from "@/lib/pipeline-config";
import { B2B_PROJECTS } from "@/lib/mock-pipeline-data";
import { StagePage } from "@/components/pipeline/stage-page";

export default function B2BStagePageWrapper({ params }) {
  const { stage } = use(params);
  const stageId = parseInt(stage, 10);

  return (
    <StagePage
      stageId={stageId}
      stages={B2B_STAGES}
      projects={B2B_PROJECTS}
      pipelineType="b2b"
      basePath="/dashboard/b2b"
      pipelineTitle="B2B Pipeline"
    />
  );
}

"use client";

import { use } from "react";
import { B2C_STAGES } from "@/lib/pipeline-config";
import { B2C_PROJECTS } from "@/lib/mock-pipeline-data";
import { StagePage } from "@/components/pipeline/stage-page";

export default function B2CStagePageWrapper({ params }) {
  const { stage } = use(params);
  const stageId = parseInt(stage, 10);

  return (
    <StagePage
      stageId={stageId}
      stages={B2C_STAGES}
      projects={B2C_PROJECTS}
      pipelineType="b2c"
      basePath="/dashboard/b2c"
      pipelineTitle="B2C Pipeline"
    />
  );
}

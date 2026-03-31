"use client";

import { use, useEffect, useState } from "react";
import { B2C_STAGES } from "@/lib/pipeline-config";
import { getStoredProjects } from "@/lib/project-store";
import { StagePage } from "@/components/pipeline/stage-page";

export default function B2CStagePageWrapper({ params }) {
  const { stage } = use(params);
  const stageId = parseInt(stage, 10);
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

  return (
    <StagePage
      stageId={stageId}
      stages={B2C_STAGES}
      projects={projects}
      pipelineType="b2c"
      basePath="/dashboard/b2c"
      pipelineTitle="B2C Pipeline"
    />
  );
}

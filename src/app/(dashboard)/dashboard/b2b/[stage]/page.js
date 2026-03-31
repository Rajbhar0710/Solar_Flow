"use client";

import { use, useEffect, useState } from "react";
import { B2B_STAGES } from "@/lib/pipeline-config";
import { getStoredProjects } from "@/lib/project-store";
import { StagePage } from "@/components/pipeline/stage-page";

export default function B2BStagePageWrapper({ params }) {
  const { stage } = use(params);
  const stageId = parseInt(stage, 10);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    
    const loadProjects = async () => {
      try {
        setLoading(true);
        const storedProjects = await getStoredProjects("b2b");
        if (mounted) {
          setProjects(storedProjects);
        }
      } catch (error) {
        console.error("Error loading B2B projects:", error);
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
      stages={B2B_STAGES}
      projects={projects}
      pipelineType="b2b"
      basePath="/dashboard/b2b"
      pipelineTitle="B2B Pipeline"
    />
  );
}

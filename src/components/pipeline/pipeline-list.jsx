"use client";

import { cn } from "@/lib/utils";
import { ROLES, getDaysInStage, isStuck } from "@/lib/pipeline-config";
import { AlertTriangle, Clock, MapPin, ChevronRight } from "lucide-react";

const ROLE_BADGE = {
  SALES: "bg-orange-50 text-orange-700 border-orange-200",
  DOCS: "bg-blue-50 text-blue-700 border-blue-200",
  ACCOUNTS: "bg-amber-50 text-amber-700 border-amber-200",
  WAREHOUSE: "bg-green-50 text-green-700 border-green-200",
  INSTALL: "bg-purple-50 text-purple-700 border-purple-200",
};

const ROLE_LEFT = {
  SALES: "border-l-orange-400",
  DOCS: "border-l-blue-400",
  ACCOUNTS: "border-l-amber-400",
  WAREHOUSE: "border-l-green-500",
  INSTALL: "border-l-purple-400",
};

export function PipelineList({ projects, stages, pipelineType, onRowClick }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100">
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              {pipelineType === "b2c" ? "Customer" : "Company"}
            </th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">
              {pipelineType === "b2c" ? "Location / kW" : "Order Value"}
            </th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Stage</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Owner</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Days</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {projects.map(project => {
            const stage = stages.find(s => s.id === project.currentStage);
            if (!stage) return null;
            const days = getDaysInStage(project.stageEnteredAt);
            const stuck = isStuck(project.stageEnteredAt, stage.stuckAfterDays);
            const name = pipelineType === "b2c" ? project.data.name : project.companyName;

            return (
              <tr
                key={project.id}
                onClick={() => onRowClick(project)}
                className={cn(
                  "hover:bg-gray-50 cursor-pointer transition-colors border-l-4",
                  ROLE_LEFT[stage.role],
                  stuck && !stage.isFinal && "bg-red-50/30"
                )}
              >
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-gray-900">{name}</p>
                  <p className="text-xs font-mono text-gray-400">{project.id}</p>
                </td>
                <td className="px-4 py-3.5 hidden sm:table-cell">
                  {pipelineType === "b2c" ? (
                    <span className="text-gray-500 text-xs">
                      {project.data.location} · {project.data.kw}
                    </span>
                  ) : (
                    <span className="font-semibold text-gray-800">
                      ₹{project.orderValue?.toLocaleString("en-IN")}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3.5">
                  <span className="text-xs font-medium text-gray-700">
                    {stage.id}. {stage.name}
                  </span>
                </td>
                <td className="px-4 py-3.5 hidden md:table-cell">
                  <span className={cn(
                    "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold",
                    ROLE_BADGE[stage.role]
                  )}>
                    {stage.role}
                  </span>
                </td>
                <td className="px-4 py-3.5 hidden md:table-cell">
                  <span className={cn(
                    "flex items-center gap-1 text-xs font-medium",
                    stuck && !stage.isFinal ? "text-red-500" : "text-gray-400"
                  )}>
                    <Clock className="h-3 w-3" />{days}d
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  {stage.isFinal ? (
                    <span className="inline-flex rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-700">
                      CLOSED
                    </span>
                  ) : stuck ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-600 animate-pulse">
                      <AlertTriangle className="h-2.5 w-2.5" /> STUCK
                    </span>
                  ) : (
                    <span className="inline-flex rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-bold text-primary-700">
                      ACTIVE
                    </span>
                  )}
                </td>
                <td className="px-4 py-3.5">
                  <ChevronRight className="h-4 w-4 text-gray-300" />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {projects.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-sm text-gray-400">No projects match your filters.</p>
        </div>
      )}
    </div>
  );
}

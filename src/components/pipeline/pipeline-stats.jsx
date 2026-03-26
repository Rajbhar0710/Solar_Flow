"use client";

import { Layers, Activity, AlertTriangle, CheckCircle2, TrendingUp } from "lucide-react";

export function PipelineStats({ projects, stages, pipelineType }) {
  const total = projects.length;

  const closed = projects.filter(p => {
    const stage = stages.find(s => s.id === p.currentStage);
    return stage?.isFinal;
  }).length;

  const stuck = projects.filter(p => {
    const stage = stages.find(s => s.id === p.currentStage);
    if (!stage || stage.isFinal) return false;
    const days = Math.floor((new Date("2026-03-26") - new Date(p.stageEnteredAt)) / 86400000);
    return days >= stage.stuckAfterDays;
  }).length;

  const active = total - closed - stuck;

  const stats = [
    {
      label: "Total",
      value: total,
      icon: Layers,
      iconBg: "bg-gray-100",
      iconColor: "text-gray-600",
      valueColor: "text-gray-900",
    },
    {
      label: "Active",
      value: active,
      icon: Activity,
      iconBg: "bg-primary-50",
      iconColor: "text-primary-600",
      valueColor: "text-primary-700",
    },
    {
      label: "Stuck",
      value: stuck,
      icon: AlertTriangle,
      iconBg: "bg-red-50",
      iconColor: "text-red-500",
      valueColor: "text-red-600",
    },
    {
      label: "Closed",
      value: closed,
      icon: CheckCircle2,
      iconBg: "bg-green-50",
      iconColor: "text-green-600",
      valueColor: "text-green-700",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {stats.map(stat => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="bg-white rounded-xl border border-gray-200 px-4 py-3.5 flex items-center gap-3 shadow-sm"
          >
            <div className={`h-9 w-9 rounded-lg ${stat.iconBg} flex items-center justify-center shrink-0`}>
              <Icon className={`h-4.5 w-4.5 ${stat.iconColor}`} />
            </div>
            <div>
              <p className={`text-2xl font-bold leading-none ${stat.valueColor}`}>{stat.value}</p>
              <p className="text-xs text-gray-400 mt-0.5 font-medium">{stat.label}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

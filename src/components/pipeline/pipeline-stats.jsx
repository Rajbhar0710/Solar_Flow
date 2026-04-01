"use client";

import { Layers, Activity, AlertTriangle, CheckCircle2 } from "lucide-react";

export function PipelineStats({ projects, stages }) {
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
      label: "Total Orders",
      value: total,
      icon: Layers,
      bg: "bg-muted/60",
      iconColor: "text-muted-foreground",
      valueColor: "text-foreground",
    },
    {
      label: "Active",
      value: active,
      icon: Activity,
      bg: "bg-primary-50 dark:bg-primary-900/20",
      iconColor: "text-primary-600 dark:text-primary-400",
      valueColor: "text-primary-700 dark:text-primary-400",
    },
    {
      label: "Stuck",
      value: stuck,
      icon: AlertTriangle,
      bg: "bg-danger-50 dark:bg-danger-900/20",
      iconColor: "text-danger-500 dark:text-danger-400",
      valueColor: "text-danger-600 dark:text-danger-400",
    },
    {
      label: "Closed",
      value: closed,
      icon: CheckCircle2,
      bg: "bg-success-50 dark:bg-success-800/20",
      iconColor: "text-success-600 dark:text-success-500",
      valueColor: "text-success-700 dark:text-success-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {stats.map(stat => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="bg-card border border-border rounded-xl px-4 py-3.5 flex items-center gap-3"
          >
            <div className={`h-9 w-9 rounded-lg ${stat.bg} flex items-center justify-center shrink-0`}>
              <Icon className={`h-[18px] w-[18px] ${stat.iconColor}`} />
            </div>
            <div>
              <p className={`text-2xl font-bold leading-none ${stat.valueColor}`}>{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5 font-medium">{stat.label}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

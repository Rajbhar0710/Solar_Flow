"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  GitBranch, Building2, TrendingUp, AlertTriangle,
  CheckCircle2, Clock, ArrowRight, Plus, RefreshCw,
  Activity, Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getStoredProjects } from "@/lib/project-store";
import { B2C_STAGES, B2B_STAGES, isStuck } from "@/lib/pipeline-config";

const TODAY = "2026-03-26";

/* ── Helpers ─────────────────────────────────────────────────────── */
function computeStats(projects, stages) {
  const total  = projects.length;
  const closed = projects.filter(p => stages.find(s => s.id === p.currentStage)?.isFinal).length;
  const stuck  = projects.filter(p => {
    const stage = stages.find(s => s.id === p.currentStage);
    return stage && !stage.isFinal && isStuck(p.stageEnteredAt, stage.stuckAfterDays);
  }).length;
  const active = total - closed - stuck;
  return { total, active, stuck, closed };
}

const STAGE_ROLE_HEX = {
  SALES: "#f97316", DOCS: "#3b82f6", ACCOUNTS: "#f59e0b",
  WAREHOUSE: "#22c55e", INSTALL: "#a855f7",
};

/* ── Metric card ────────────────────────────────────────────────── */
function MetricCard({ label, value, sub, icon: Icon, accent, loading }) {
  return (
    <div className="bg-card border border-border rounded-xl px-5 py-4 flex items-center gap-4">
      <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center shrink-0", accent.bg)}>
        <Icon className={cn("h-[17px] w-[17px]", accent.icon)} />
      </div>
      <div className="min-w-0">
        {loading ? (
          <>
            <div className="h-5 w-12 bg-muted rounded animate-pulse mb-1" />
            <div className="h-3 w-20 bg-muted rounded animate-pulse" />
          </>
        ) : (
          <>
            <p className={cn("text-xl font-bold leading-none tabular-nums", accent.value)}>{value}</p>
            <p className="text-[11.5px] text-muted-foreground/70 mt-1 font-medium">{label}</p>
            {sub && <p className="text-[10.5px] text-muted-foreground/50 mt-0.5">{sub}</p>}
          </>
        )}
      </div>
    </div>
  );
}

/* ── Recent order row ───────────────────────────────────────────── */
function OrderRow({ project, stages, type, onClick }) {
  const stage    = stages.find(s => s.id === project.currentStage);
  const hex      = STAGE_ROLE_HEX[stage?.role] || "#888";
  const stuck    = stage && !stage.isFinal && isStuck(project.stageEnteredAt, stage.stuckAfterDays);
  const isClosed = stage?.isFinal;

  const name = type === "b2c"
    ? (project.data?.name || "—")
    : (project.companyName || project.data?.company || "—");

  const sub = type === "b2c"
    ? project.data?.location || project.data?.kw || ""
    : project.data?.order_value || "";

  return (
    <button
      onClick={() => onClick(project)}
      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors border-b border-border/40 last:border-0 text-left group"
    >
      {/* Stage dot */}
      <span
        className="h-2 w-2 rounded-full shrink-0"
        style={{ backgroundColor: isClosed ? "#22c55e" : stuck ? "#ef4444" : hex }}
      />

      {/* Name + sub */}
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-foreground truncate">{name}</p>
        {sub && <p className="text-[11px] text-muted-foreground/60 truncate mt-0.5">{sub}</p>}
      </div>

      {/* Stage badge */}
      <div className="shrink-0 flex items-center gap-2">
        <span
          className="text-[10.5px] font-semibold px-2 py-0.5 rounded-md"
          style={{ backgroundColor: hex + "18", color: hex }}
        >
          {stage?.shortName || `S${project.currentStage}`}
        </span>
        {stuck && !isClosed && (
          <span className="text-[10px] font-bold text-danger-500 bg-danger-50 dark:bg-danger-900/20 px-1.5 py-0.5 rounded-md">
            Stuck
          </span>
        )}
        {isClosed && (
          <CheckCircle2 className="h-3.5 w-3.5 text-success-500" />
        )}
      </div>

      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-muted-foreground/60 transition-colors shrink-0" />
    </button>
  );
}

/* ── Pipeline panel ─────────────────────────────────────────────── */
function PipelinePanel({ title, icon: Icon, type, projects, stages, loading, router }) {
  const stats = useMemo(() => computeStats(projects, stages), [projects, stages]);
  const recent = useMemo(() =>
    [...projects]
      .sort((a, b) => (b.stageEnteredAt > a.stageEnteredAt ? 1 : -1))
      .slice(0, 8),
    [projects]
  );

  return (
    <div className="bg-card border border-border rounded-xl flex flex-col overflow-hidden">
      {/* Panel header */}
      <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center">
            <Icon className="h-[15px] w-[15px] text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <p className="text-[13.5px] font-bold text-foreground leading-tight">{title}</p>
            <p className="text-[11px] text-muted-foreground/60 leading-tight">
              {stages.length} stages · {loading ? "—" : stats.total} orders
            </p>
          </div>
        </div>

        {/* Mini stats */}
        {!loading && (
          <div className="flex items-center gap-3 shrink-0">
            <div className="text-center">
              <p className="text-[13px] font-bold text-primary-600 dark:text-primary-400 tabular-nums leading-none">{stats.active}</p>
              <p className="text-[9.5px] text-muted-foreground/50 font-medium mt-0.5">Active</p>
            </div>
            <div className="h-6 w-px bg-border" />
            <div className="text-center">
              <p className="text-[13px] font-bold text-danger-500 tabular-nums leading-none">{stats.stuck}</p>
              <p className="text-[9.5px] text-muted-foreground/50 font-medium mt-0.5">Stuck</p>
            </div>
            <div className="h-6 w-px bg-border" />
            <div className="text-center">
              <p className="text-[13px] font-bold text-success-600 tabular-nums leading-none">{stats.closed}</p>
              <p className="text-[9.5px] text-muted-foreground/50 font-medium mt-0.5">Closed</p>
            </div>
          </div>
        )}
      </div>

      {/* Stage distribution bar */}
      {!loading && projects.length > 0 && (
        <div className="px-5 py-3 border-b border-border/60">
          <div className="flex h-1.5 rounded-full overflow-hidden gap-px">
            {stages.map(stage => {
              const count = projects.filter(p => p.currentStage === stage.id).length;
              if (count === 0) return null;
              const pct = (count / projects.length) * 100;
              const hex = STAGE_ROLE_HEX[stage.role];
              return (
                <div
                  key={stage.id}
                  className="h-full rounded-none first:rounded-l-full last:rounded-r-full transition-all"
                  style={{ width: `${pct}%`, backgroundColor: hex }}
                  title={`${stage.shortName}: ${count}`}
                />
              );
            })}
          </div>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            {Object.entries(
              projects.reduce((acc, p) => {
                const stage = stages.find(s => s.id === p.currentStage);
                if (stage) acc[stage.role] = (acc[stage.role] || 0) + 1;
                return acc;
              }, {})
            ).map(([role, count]) => (
              <span key={role} className="flex items-center gap-1 text-[10.5px] text-muted-foreground/60">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: STAGE_ROLE_HEX[role] }} />
                {role} · {count}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Order list */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-4 space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-1">
                <div className="h-2 w-2 rounded-full bg-muted animate-pulse shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 bg-muted rounded animate-pulse w-2/3" />
                  <div className="h-2 bg-muted rounded animate-pulse w-1/3" />
                </div>
                <div className="h-5 w-16 bg-muted rounded animate-pulse" />
              </div>
            ))}
          </div>
        ) : recent.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center px-6">
            <div className="h-10 w-10 rounded-xl bg-muted/60 flex items-center justify-center mb-3">
              <Icon className="h-5 w-5 text-muted-foreground/40" />
            </div>
            <p className="text-[13px] font-semibold text-muted-foreground/60">No orders yet</p>
            <p className="text-[11.5px] text-muted-foreground/40 mt-1">Add an order to get started</p>
          </div>
        ) : (
          recent.map(p => (
            <OrderRow
              key={p.id || p.firestoreDocId}
              project={p}
              stages={stages}
              type={type}
              onClick={() => router.push(`/dashboard/${type}`)}
            />
          ))
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-border/60 bg-muted/20 flex items-center justify-between">
        <p className="text-[11.5px] text-muted-foreground/50">
          {loading ? "Loading…" : `Showing ${recent.length} of ${projects.length}`}
        </p>
        <button
          onClick={() => router.push(`/dashboard/${type}`)}
          className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
        >
          View all <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ── Page ───────────────────────────────────────────────────────── */
export default function DashboardPage() {
  const router  = useRouter();
  const [b2c, setB2c]         = useState([]);
  const [b2b, setB2b]         = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [b2cData, b2bData] = await Promise.all([
        getStoredProjects("b2c"),
        getStoredProjects("b2b"),
      ]);
      setB2c(b2cData);
      setB2b(b2bData);
      setLastRefresh(new Date());
    } catch (err) {
      console.error("Dashboard load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const b2cStats = useMemo(() => computeStats(b2c, B2C_STAGES), [b2c]);
  const b2bStats = useMemo(() => computeStats(b2b, B2B_STAGES), [b2b]);

  const totalOrders  = b2cStats.total + b2bStats.total;
  const totalStuck   = b2cStats.stuck + b2bStats.stuck;
  const totalClosed  = b2cStats.closed + b2bStats.closed;
  const totalActive  = b2cStats.active + b2bStats.active;

  const metrics = [
    {
      label: "Total Orders",
      value: totalOrders,
      icon: Layers,
      accent: { bg: "bg-muted/60", icon: "text-muted-foreground", value: "text-foreground" },
    },
    {
      label: "Active",
      value: totalActive,
      sub: "In progress",
      icon: Activity,
      accent: { bg: "bg-primary-50 dark:bg-primary-900/20", icon: "text-primary-600 dark:text-primary-400", value: "text-primary-700 dark:text-primary-400" },
    },
    {
      label: "Stuck",
      value: totalStuck,
      sub: "Need attention",
      icon: AlertTriangle,
      accent: { bg: "bg-danger-50 dark:bg-danger-900/20", icon: "text-danger-500", value: "text-danger-600 dark:text-danger-400" },
    },
    {
      label: "Closed",
      value: totalClosed,
      sub: "Completed",
      icon: CheckCircle2,
      accent: { bg: "bg-success-50 dark:bg-success-800/20", icon: "text-success-600", value: "text-success-700 dark:text-success-400" },
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-foreground tracking-tight">Dashboard</h1>
          <p className="text-[13px] text-muted-foreground/70 mt-0.5">Live pipeline overview across B2C and B2B.</p>
        </div>
        <div className="flex items-center gap-3">
          {lastRefresh && (
            <p className="text-[11.5px] text-muted-foreground/50 hidden sm:block">
              Updated {lastRefresh.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </p>
          )}
          <button
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-card hover:bg-muted/50 text-[12.5px] font-medium text-foreground/70 transition-all disabled:opacity-50"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            Refresh
          </button>
          <button
            onClick={() => router.push("/dashboard/add-orders")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-[12.5px] font-semibold transition-all shadow-[0_2px_8px_rgba(13,148,120,0.25)]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
            Add Order
          </button>
        </div>
      </div>

      {/* Metrics row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {metrics.map(m => (
          <MetricCard key={m.label} {...m} loading={loading} />
        ))}
      </div>

      {/* Pipeline panels */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <PipelinePanel
          title="B2C Pipeline"
          icon={GitBranch}
          type="b2c"
          projects={b2c}
          stages={B2C_STAGES}
          loading={loading}
          router={router}
        />
        <PipelinePanel
          title="B2B Pipeline"
          icon={Building2}
          type="b2b"
          projects={b2b}
          stages={B2B_STAGES}
          loading={loading}
          router={router}
        />
      </div>
    </div>
  );
}

"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon, Monitor, Check, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const THEMES = [
  { id: "light",  label: "Light",  description: "Clean white canvas", icon: Sun },
  { id: "dark",   label: "Dark",   description: "Easy on the eyes",   icon: Moon },
  { id: "system", label: "System", description: "Follows your OS",    icon: Monitor },
];

/* ── Mini preview card ────────────────────────────────────────── */
function ThemePreview({ id }) {
  const isLight = id === "light";
  const isDark  = id === "dark";
  const isSys   = id === "system";

  return (
    <div className={cn(
      "w-full h-14 rounded-lg overflow-hidden border flex",
      isLight && "bg-white border-gray-200",
      isDark  && "bg-[#0c0e14] border-[#1e2535]",
      isSys   && "border-border",
    )}>
      {/* Mini sidebar */}
      <div className={cn(
        "w-6 h-full flex flex-col gap-0.5 p-1",
        isLight ? "bg-gray-50" : isDark ? "bg-[#141821]" : "bg-muted/60"
      )}>
        {[1,2,3].map(i => (
          <div key={i} className={cn(
            "w-full rounded-sm",
            i === 1 ? "h-1.5 bg-primary-500/80" : "h-1 bg-current opacity-10"
          )} />
        ))}
      </div>
      {/* Mini content */}
      <div className="flex-1 p-1.5 flex flex-col gap-1">
        <div className={cn("h-1 rounded-full w-3/4", isLight ? "bg-gray-200" : isDark ? "bg-[#2a3142]" : "bg-muted")} />
        <div className={cn("h-1 rounded-full w-1/2", isLight ? "bg-gray-100" : isDark ? "bg-[#1e2535]" : "bg-muted/60")} />
        <div className="flex gap-1 mt-0.5">
          {[1,2,3].map(i => (
            <div key={i} className={cn("flex-1 h-3 rounded", isLight ? "bg-gray-100" : isDark ? "bg-[#1e2535]" : "bg-muted/50")} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Page ─────────────────────────────────────────────────────── */
export default function AppearancePage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [iface, setIface] = useState({ compact: false, motion: true, roleColor: true });
  const toggleIface = (key) => setIface(p => ({ ...p, [key]: !p[key] }));

  useEffect(() => { setMounted(true); }, []);

  if (!mounted) {
    return (
      <div className="space-y-5 max-w-2xl">
        <div>
          <h2 className="text-base font-bold text-foreground">Appearance</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Customize how SolarFlow looks on your device.</p>
        </div>
        <div className="h-48 rounded-2xl border border-border bg-card animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-2xl">
      {/* Header */}
      <div>
        <h2 className="text-base font-bold text-foreground">Appearance</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Customize how SolarFlow looks on your device.</p>
      </div>

      {/* Theme */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-sm font-bold text-foreground">Color Theme</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Select your preferred color scheme across the app.</p>
        </div>
        <div className="px-6 py-5">
          <div className="grid grid-cols-3 gap-3">
            {THEMES.map(({ id, label, description, icon: Icon }) => {
              const isActive = theme === id;
              return (
                <button
                  key={id}
                  onClick={() => setTheme(id)}
                  className={cn(
                    "relative flex flex-col gap-3 p-3.5 rounded-xl border-2 text-left transition-all duration-150",
                    isActive
                      ? "border-primary-500 bg-primary-50/50 dark:bg-primary-900/15"
                      : "border-border bg-background hover:bg-muted/40 hover:border-border/80"
                  )}
                >
                  {isActive && (
                    <span className="absolute top-2.5 right-2.5 h-4 w-4 rounded-full bg-primary-600 flex items-center justify-center shadow-sm">
                      <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                    </span>
                  )}
                  <ThemePreview id={id} />
                  <div className="flex items-center gap-2">
                    <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-primary-600 dark:text-primary-400" : "text-muted-foreground")} />
                    <div>
                      <p className={cn("text-xs font-bold leading-none", isActive ? "text-primary-700 dark:text-primary-400" : "text-foreground")}>
                        {label}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{description}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Current theme pill */}
          <div className="mt-4 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-muted/50 border border-border/60">
            <div className="h-7 w-7 rounded-lg bg-primary-600 flex items-center justify-center shrink-0">
              {(() => { const Icon = THEMES.find(t => t.id === theme)?.icon || Monitor; return <Icon className="h-3.5 w-3.5 text-white" />; })()}
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground capitalize">{theme} mode active</p>
              <p className="text-[11px] text-muted-foreground">{THEMES.find(t => t.id === theme)?.description}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar & Layout */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-sm font-bold text-foreground">Interface</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Layout and density preferences.</p>
        </div>
        <div className="divide-y divide-border/60">
          {[
            { label: "Compact Tables",       description: "Reduce row height in list views for more density",  key: "compact"   },
            { label: "Animated Transitions", description: "Smooth page and component transitions",             key: "motion"    },
            { label: "Show Role Colors",     description: "Color-code pipeline items by team role assignment", key: "roleColor" },
          ].map(({ label, description, key }) => (
            <div key={key} className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-muted/20 transition-colors">
              <div>
                <p className="text-sm font-semibold text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleIface(key)}
                className={cn(
                  "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent",
                  "transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-background",
                  iface[key] ? "bg-primary-600" : "bg-muted"
                )}
              >
                <span className={cn(
                  "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200",
                  iface[key] ? "translate-x-5" : "translate-x-0"
                )} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* About */}
      <div className="bg-card border border-border rounded-2xl px-6 py-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-primary-600 flex items-center justify-center shrink-0">
              <Zap className="h-4.5 w-4.5 text-white" style={{ height: 18, width: 18 }} />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">SolarFlow CRM</p>
              <p className="text-xs text-muted-foreground">Version 1.0.0 · Built for solar operations</p>
            </div>
          </div>
          <span className="text-[11px] font-bold bg-success-50 dark:bg-success-900/20 text-success-700 dark:text-success-400 border border-success-200 dark:border-success-800/40 rounded-full px-3 py-1">
            Up to date
          </span>
        </div>
      </div>
    </div>
  );
}

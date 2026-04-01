"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { cn } from "@/lib/utils";

export function DashboardShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);   // mobile drawer
  const [collapsed, setCollapsed] = useState(false);        // desktop collapsed

  // Persist collapsed preference
  useEffect(() => {
    const stored = localStorage.getItem("sf-sidebar-collapsed");
    if (stored !== null) setCollapsed(stored === "true");
  }, []);

  const toggleCollapsed = () => {
    setCollapsed(v => {
      localStorage.setItem("sf-sidebar-collapsed", String(!v));
      return !v;
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={collapsed}
        onToggleCollapse={toggleCollapsed}
      />
      <div className={cn(
        "flex flex-col min-h-screen transition-[margin-left] duration-300 ease-in-out",
        collapsed ? "lg:ml-[60px]" : "lg:ml-64"
      )}>
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 flex flex-col p-5 lg:p-7">{children}</main>
      </div>
    </div>
  );
}

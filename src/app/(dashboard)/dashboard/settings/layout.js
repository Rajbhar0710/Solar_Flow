"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Users, Bell, Palette, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

const sections = [
  { id: "manage-users",  label: "Manage Users",  icon: Users,   href: "/dashboard/settings/manage-users" },
  { id: "notifications", label: "Notifications", icon: Bell,    href: "/dashboard/settings/notifications" },
  { id: "appearance",    label: "Appearance",    icon: Palette, href: "/dashboard/settings/appearance" },
  { id: "security",      label: "Security",      icon: Shield,  href: "/dashboard/settings/security" },
];

export default function SettingsLayout({ children }) {
  const pathname = usePathname();

  return (
    <div className="max-w-5xl mx-auto">
      {/* Page heading */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your workspace preferences and team.</p>
      </div>

      {/* Tab nav */}
      <div className="flex items-center gap-1 border-b border-border mb-8">
        {sections.map(({ id, label, icon: Icon, href }) => {
          const isActive = pathname.startsWith(href);
          return (
            <Link
              key={id}
              href={href}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors",
                isActive
                  ? "border-primary-500 text-primary-600 dark:text-primary-400"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </div>

      {children}
    </div>
  );
}

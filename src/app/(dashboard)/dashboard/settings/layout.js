"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Settings, 
  Users, 
  Bell, 
  Palette, 
  Shield
} from "lucide-react";
import { cn } from "@/lib/utils";

const sections = [
  {
    id: "manage-users",
    label: "Manage Users",
    icon: Users,
    href: "/dashboard/settings/manage-users"
  },
  {
    id: "notifications",
    label: "Notifications",
    icon: Bell,
    href: "/dashboard/settings/notifications"
  },
  {
    id: "appearance",
    label: "Appearance",
    icon: Palette,
    href: "/dashboard/settings/appearance"
  },
  {
    id: "security",
    label: "Security",
    icon: Shield,
    href: "/dashboard/settings/security"
  }
];

function getSectionTitle(pathname) {
  const item = sections.find(item => pathname.startsWith(item.href));
  return item ? item.label : "Settings";
}

function getSectionIcon(pathname) {
  const item = sections.find(item => pathname.startsWith(item.href));
  return item ? item.icon : Settings;
}

export default function SettingsLayout({ children }) {
  const pathname = usePathname();
  const SectionIcon = getSectionIcon(pathname);
  const sectionTitle = getSectionTitle(pathname);

  return (
    <div className="flex h-full">
      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-8 py-6">
            <nav className="flex items-center text-sm text-gray-500 mb-4">
              <Link href="/dashboard" className="hover:text-gray-700">Dashboard</Link>
              <span className="mx-2 text-gray-400">/</span>
              <span className="text-gray-900">Settings</span>
            </nav>
            <div className="flex items-center gap-3 mb-6">
              <div className="rounded-lg bg-primary-100 p-2 text-primary-600">
                <SectionIcon className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{sectionTitle}</h1>
                <p className="text-sm text-gray-500 mt-1">Configure your application preferences and manage users</p>
              </div>
            </div>
            
            {/* Section Tabs */}
            <div className="flex gap-1 border-b border-gray-200 -mb-px">
              {sections.map((section) => {
                const Icon = section.icon;
                const isActive = pathname.startsWith(section.href);
                
                return (
                  <Link
                    key={section.id}
                    href={section.href}
                    className={cn(
                      "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors",
                      isActive
                        ? "text-primary-700 border-primary-500"
                        : "text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {section.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
        
        <div className="max-w-6xl mx-auto px-8 py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
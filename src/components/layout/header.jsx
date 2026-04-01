"use client";

import { Menu, Bell, LogOut, User, Settings, Search, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const notifications = [
  { id: 1, message: "New invoice #INV-042 created", dot: "bg-warning-500", time: "2m ago" },
  { id: 2, message: "Payment received from Tata Solar", dot: "bg-success-500", time: "15m ago" },
  { id: 3, message: "Low stock: Solar Panel 400W", dot: "bg-danger-500", time: "1h ago" },
  { id: 4, message: "New customer registered", dot: "bg-primary-500", time: "3h ago" },
];

export function Header({ onMenuClick }) {
  const router = useRouter();
  const { user } = useAuth();

  const getDisplayName = () => {
    if (!user) return "User";
    if (user.userDoc?.firstName) {
      const { firstName, lastName } = user.userDoc;
      return lastName ? `${firstName} ${lastName}` : firstName;
    }
    return user.displayName || "User";
  };

  const getEmail = () => user?.email || "";

  const getInitials = () => {
    if (!user) return "U";
    if (user.userDoc?.firstName) {
      const { firstName, lastName } = user.userDoc;
      return ((firstName?.[0] || "") + (lastName?.[0] || "")).toUpperCase();
    }
    if (user.displayName) return user.displayName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
    return (user.email || "U").substring(0, 2).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-10 h-[60px] bg-card border-b border-border px-4 lg:px-6 flex items-center gap-4">

      {/* LEFT — mobile menu + welcome */}
      <div className="flex items-center gap-3 min-w-0 shrink-0">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors shrink-0"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden sm:block min-w-0">
          <p className="text-[13.5px] font-bold text-foreground leading-tight truncate">
            Welcome Back, {getDisplayName()}!
          </p>
          <p className="text-[11px] text-muted-foreground/70 leading-tight">SolarFlow CRM Manager</p>
        </div>
      </div>

      {/* CENTER — search */}
      <div className="flex-1 flex justify-center px-4 max-w-lg mx-auto w-full">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-[15px] w-[15px] text-muted-foreground/40 pointer-events-none" />
          <input
            type="text"
            placeholder="Search for any information"
            className={cn(
              "w-full h-9 pl-9 pr-4 rounded-lg text-[13px]",
              "bg-muted/50 border border-border/60",
              "text-foreground placeholder:text-muted-foreground/50",
              "focus:outline-none focus:ring-2 focus:ring-primary-500/25 focus:border-primary-400/60 focus:bg-background",
              "transition-all duration-150"
            )}
          />
        </div>
      </div>

      {/* RIGHT — actions */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Primary CTA — Add Order */}
        <button
          onClick={() => router.push("/dashboard/add-orders")}
          className={cn(
            "hidden sm:flex items-center gap-1.5 h-9 px-4 rounded-lg text-[13px] font-semibold",
            "bg-primary-600 hover:bg-primary-700 text-white",
            "shadow-[0_2px_8px_rgba(13,148,120,0.28)] hover:shadow-[0_2px_12px_rgba(13,148,120,0.38)]",
            "transition-all duration-150"
          )}
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
          Add Order
        </button>

        {/* Settings */}
        <button
          onClick={() => router.push("/dashboard/settings")}
          className="p-2 rounded-lg text-muted-foreground/60 hover:text-foreground hover:bg-muted/60 transition-colors"
          title="Settings"
        >
          <Settings className="h-[18px] w-[18px]" />
        </button>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="relative p-2 rounded-lg text-muted-foreground/60 hover:text-foreground hover:bg-muted/60 transition-colors">
              <Bell className="h-[18px] w-[18px]" />
              <span className="absolute top-[7px] right-[7px] h-[7px] w-[7px] bg-danger-500 rounded-full ring-2 ring-card" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <div className="flex items-center justify-between px-3 py-2.5 border-b border-border">
              <p className="text-sm font-semibold text-foreground">Notifications</p>
              <span className="text-xs font-bold bg-danger-100 dark:bg-danger-800/30 text-danger-600 dark:text-danger-400 px-1.5 py-0.5 rounded-full">
                {notifications.length}
              </span>
            </div>
            {notifications.map((n) => (
              <DropdownMenuItem key={n.id} className="px-3 py-3 gap-3 cursor-pointer">
                <span className={cn("h-2 w-2 rounded-full shrink-0 mt-0.5", n.dot)} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground leading-snug">{n.message}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{n.time}</p>
                </div>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User avatar */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="h-8 w-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-[12px] font-bold hover:ring-2 hover:ring-primary-400/50 hover:ring-offset-1 hover:ring-offset-card transition-all">
              {getInitials()}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-3 py-3 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-sm font-bold shrink-0">
                  {getInitials()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-foreground truncate">{getDisplayName()}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{getEmail()}</p>
                </div>
              </div>
            </div>
            <div className="py-1">
              <DropdownMenuItem onClick={() => router.push("/dashboard/profile")} className="gap-2.5 px-3 py-2 cursor-pointer">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/dashboard/settings")} className="gap-2.5 px-3 py-2 cursor-pointer">
                <Settings className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Settings</span>
              </DropdownMenuItem>
            </div>
            <DropdownMenuSeparator />
            <div className="py-1">
              <DropdownMenuItem
                onClick={() => router.push("/login")}
                className="gap-2.5 px-3 py-2 cursor-pointer text-danger-600 focus:text-danger-600 focus:bg-danger-50 dark:focus:bg-danger-900/20"
              >
                <LogOut className="h-4 w-4" />
                <span className="text-sm font-medium">Logout</span>
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

"use client";

import { Menu, Search, Bell, LogOut, User, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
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

  return (
    <header className="sticky top-0 z-10 h-16 bg-white border-b border-gray-200 px-4 lg:px-8 flex items-center justify-between">
      {/* Left */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-md text-gray-500 hover:bg-gray-100"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden sm:flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-md px-3 py-2 w-64">
          <Search className="h-4 w-4 text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent text-sm text-gray-700 placeholder:text-gray-400 outline-none w-full"
          />
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="relative p-2 rounded-md text-gray-500 hover:bg-gray-100">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-4 w-4 bg-danger-500 rounded-full text-white text-[10px] flex items-center justify-center font-semibold">
                {notifications.length}
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="text-sm font-semibold text-gray-900 px-3 py-2">
              Notifications
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notifications.map((n) => (
              <DropdownMenuItem key={n.id} className="px-3 py-2.5 gap-3">
                <span className={cn("h-2 w-2 rounded-full shrink-0 mt-0.5", n.dot)} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700">{n.message}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{n.time}</p>
                </div>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="h-8 w-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                AD
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-semibold text-gray-800 leading-none">Admin User</p>
                <p className="text-[11px] text-gray-400 mt-0.5">All Access</p>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            {/* Account info header */}
            <div className="px-3 py-3 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                  AD
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-gray-900 truncate">Admin User</p>
                  <p className="text-[11px] text-gray-400">admin@solarflow.in</p>
                </div>
              </div>
            </div>

            <div className="py-1">
              <DropdownMenuItem
                onClick={() => router.push("/dashboard/profile")}
                className="gap-2.5 px-3 py-2 cursor-pointer"
              >
                <User className="h-4 w-4 text-gray-400" />
                <span className="text-sm">Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push("/dashboard/settings")}
                className="gap-2.5 px-3 py-2 cursor-pointer"
              >
                <Settings className="h-4 w-4 text-gray-400" />
                <span className="text-sm">Settings</span>
              </DropdownMenuItem>
            </div>

            <div className="border-t border-gray-100 py-1">
              <DropdownMenuItem
                onClick={() => router.push("/login")}
                className="gap-2.5 px-3 py-2 cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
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

"use client";

import { useState } from "react";
import { Bell, Shield, Palette, Globe, CheckCircle2, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-primary-400",
        checked ? "bg-primary-600" : "bg-gray-200"
      )}
    >
      <span className={cn(
        "pointer-events-none block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200",
        checked ? "translate-x-5" : "translate-x-0"
      )} />
    </button>
  );
}

function Section({ title, icon: Icon, children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2.5">
        <Icon className="h-4 w-4 text-gray-400" />
        <h2 className="text-sm font-bold text-gray-800">{title}</h2>
      </div>
      <div className="divide-y divide-gray-50">{children}</div>
    </div>
  );
}

function SettingRow({ label, description, children }) {
  return (
    <div className="px-6 py-4 flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-gray-800">{label}</p>
        {description && <p className="text-xs text-gray-400 mt-0.5">{description}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    emailNotifications: true,
    stuckAlerts: true,
    stageUpdates: false,
    darkMode: false,
    compactView: false,
    language: "en-IN",
    twoFactor: false,
    sessionTimeout: "60",
  });

  const set = (k, v) => setSettings(prev => ({ ...prev, [k]: v }));

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your application preferences</p>
      </div>

      <div className="space-y-4">
        {/* Notifications */}
        <Section title="Notifications" icon={Bell}>
          <SettingRow
            label="Email Notifications"
            description="Receive pipeline updates via email"
          >
            <Toggle checked={settings.emailNotifications} onChange={v => set("emailNotifications", v)} />
          </SettingRow>
          <SettingRow
            label="Stuck Project Alerts"
            description="Alert when a project is stuck beyond threshold"
          >
            <Toggle checked={settings.stuckAlerts} onChange={v => set("stuckAlerts", v)} />
          </SettingRow>
          <SettingRow
            label="Stage Move Notifications"
            description="Notify on every stage transition"
          >
            <Toggle checked={settings.stageUpdates} onChange={v => set("stageUpdates", v)} />
          </SettingRow>
        </Section>

        {/* Appearance */}
        <Section title="Appearance" icon={Palette}>
          <SettingRow
            label="Dark Mode"
            description="Switch to dark theme"
          >
            <div className="flex items-center gap-2">
              <Sun className="h-3.5 w-3.5 text-gray-400" />
              <Toggle checked={settings.darkMode} onChange={v => set("darkMode", v)} />
              <Moon className="h-3.5 w-3.5 text-gray-400" />
            </div>
          </SettingRow>
          <SettingRow
            label="Compact Pipeline View"
            description="Show smaller cards in kanban board"
          >
            <Toggle checked={settings.compactView} onChange={v => set("compactView", v)} />
          </SettingRow>
        </Section>

        {/* Regional */}
        <Section title="Regional" icon={Globe}>
          <SettingRow label="Language & Region" description="Date format and currency locale">
            <select
              value={settings.language}
              onChange={e => set("language", e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-primary-200 bg-white"
            >
              <option value="en-IN">English (India)</option>
              <option value="hi-IN">Hindi (India)</option>
              <option value="en-US">English (US)</option>
            </select>
          </SettingRow>
        </Section>

        {/* Security */}
        <Section title="Security" icon={Shield}>
          <SettingRow
            label="Two-Factor Authentication"
            description="Add an extra layer of account security"
          >
            <Toggle checked={settings.twoFactor} onChange={v => set("twoFactor", v)} />
          </SettingRow>
          <SettingRow
            label="Session Timeout"
            description="Auto-logout after inactivity"
          >
            <select
              value={settings.sessionTimeout}
              onChange={e => set("sessionTimeout", e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-primary-200 bg-white"
            >
              <option value="30">30 minutes</option>
              <option value="60">1 hour</option>
              <option value="240">4 hours</option>
              <option value="0">Never</option>
            </select>
          </SettingRow>
        </Section>
      </div>

      {/* Save bar */}
      <div className="mt-6 flex items-center justify-between">
        {saved && (
          <span className="flex items-center gap-1.5 text-sm text-green-600 font-medium">
            <CheckCircle2 className="h-4 w-4" /> Settings saved
          </span>
        )}
        <div className="ml-auto">
          <Button onClick={handleSave} className="bg-primary-600 hover:bg-primary-700 text-white px-6">
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  );
}

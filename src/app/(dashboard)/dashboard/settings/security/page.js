"use client";

import { useState } from "react";
import {
  Shield, Lock, Clock, KeyRound, Eye, EyeOff,
  ShieldCheck, LogOut, AlertTriangle, CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ── Toggle ───────────────────────────────────────────────────── */
function Toggle({ enabled, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent",
        "transition-colors duration-200 ease-in-out",
        "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-background",
        enabled ? "bg-primary-600" : "bg-muted"
      )}
    >
      <span className={cn(
        "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm ring-0",
        "transition-transform duration-200 ease-in-out",
        enabled ? "translate-x-5" : "translate-x-0"
      )} />
    </button>
  );
}

/* ── Section ──────────────────────────────────────────────────── */
function Section({ title, description, children }) {
  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-border">
        <h3 className="text-sm font-bold text-foreground">{title}</h3>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
      <div className="divide-y divide-border/60">{children}</div>
    </div>
  );
}

/* ── Toggle row ───────────────────────────────────────────────── */
function ToggleRow({ icon: Icon, iconBg, iconColor, label, description, enabled, onChange, badge }) {
  return (
    <div className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-muted/20 transition-colors">
      <div className="flex items-center gap-4 min-w-0">
        <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center shrink-0", iconBg)}>
          <Icon className={cn("h-[18px] w-[18px]", iconColor)} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-foreground leading-tight">{label}</p>
            {badge && (
              <span className="text-[10px] font-bold bg-warning-50 dark:bg-warning-900/20 text-warning-700 dark:text-warning-400 border border-warning-200 dark:border-warning-800/40 rounded-full px-2 py-0.5">
                {badge}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{description}</p>
        </div>
      </div>
      <Toggle enabled={enabled} onChange={onChange} />
    </div>
  );
}

/* ── Select row ───────────────────────────────────────────────── */
function SelectRow({ icon: Icon, iconBg, iconColor, label, description, value, onChange, options }) {
  return (
    <div className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-muted/20 transition-colors">
      <div className="flex items-center gap-4 min-w-0 flex-1">
        <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center shrink-0", iconBg)}>
          <Icon className={cn("h-[18px] w-[18px]", iconColor)} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground leading-tight">{label}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
        </div>
      </div>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="text-xs font-semibold text-foreground bg-muted border border-border rounded-lg px-3 py-1.5 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15 transition-all cursor-pointer shrink-0"
      >
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

/* ── Change Password form ─────────────────────────────────────── */
function ChangePasswordForm() {
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [show, setShow] = useState({ current: false, next: false, confirm: false });
  const [status, setStatus] = useState(null); // "success" | "error" | null
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const toggleShow = (k) => setShow(p => ({ ...p, [k]: !p[k] }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.next !== form.confirm) { setStatus("error"); return; }
    setStatus("success");
    setForm({ current: "", next: "", confirm: "" });
    setTimeout(() => setStatus(null), 3000);
  };

  const inputCls = "w-full px-3.5 py-2.5 pr-10 text-sm rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground/60 outline-none transition-all focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15";

  return (
    <div className="px-6 py-5">
      {status === "success" && (
        <div className="flex items-center gap-2.5 mb-4 px-4 py-3 rounded-xl bg-success-50 dark:bg-success-900/20 border border-success-200 dark:border-success-800/40">
          <CheckCircle2 className="h-4 w-4 text-success-600 dark:text-success-400 shrink-0" />
          <p className="text-sm text-success-700 dark:text-success-400">Password updated successfully.</p>
        </div>
      )}
      {status === "error" && (
        <div className="flex items-center gap-2.5 mb-4 px-4 py-3 rounded-xl bg-danger-50 dark:bg-danger-900/20 border border-danger-200 dark:border-danger-800/40">
          <AlertTriangle className="h-4 w-4 text-danger-500 shrink-0" />
          <p className="text-sm text-danger-700 dark:text-danger-400">New passwords don't match. Please try again.</p>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4 max-w-sm">
        {[
          { key: "current", label: "Current Password", placeholder: "Enter current password" },
          { key: "next",    label: "New Password",     placeholder: "Min. 8 characters" },
          { key: "confirm", label: "Confirm Password", placeholder: "Re-enter new password" },
        ].map(({ key, label, placeholder }) => (
          <div key={key}>
            <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-2">{label}</label>
            <div className="relative">
              <input
                type={show[key] ? "text" : "password"}
                value={form[key]}
                onChange={e => set(key, e.target.value)}
                placeholder={placeholder}
                required
                className={inputCls}
              />
              <button
                type="button"
                onClick={() => toggleShow(key)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {show[key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        ))}
        <div className="pt-1">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors shadow-sm shadow-primary-600/20"
          >
            <KeyRound className="h-4 w-4" />
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}

/* ── Active sessions ──────────────────────────────────────────── */
const SESSIONS = [
  { id: 1, device: "Chrome on Windows",   location: "Raipur, IN",  time: "Active now",    current: true },
  { id: 2, device: "Safari on iPhone",     location: "Raipur, IN",  time: "2 hours ago",   current: false },
  { id: 3, device: "Firefox on MacBook",   location: "Mumbai, IN",  time: "3 days ago",    current: false },
];

function SessionRow({ session }) {
  return (
    <div className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-muted/20 transition-colors">
      <div className="flex items-center gap-3 min-w-0">
        <div className="h-9 w-9 rounded-xl bg-muted flex items-center justify-center shrink-0">
          <Shield className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-foreground truncate">{session.device}</p>
            {session.current && (
              <span className="text-[10px] font-bold bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 border border-primary-200 dark:border-primary-800/40 rounded-full px-2 py-0.5 shrink-0">
                This device
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{session.location} · {session.time}</p>
        </div>
      </div>
      {!session.current && (
        <button className="text-xs font-semibold text-danger-600 dark:text-danger-400 hover:text-danger-700 transition-colors shrink-0">
          Revoke
        </button>
      )}
    </div>
  );
}

/* ── Page ─────────────────────────────────────────────────────── */
export default function SecurityPage() {
  const [twoFA, setTwoFA] = useState(false);
  const [loginAlerts, setLoginAlerts] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState("60");

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h2 className="text-base font-bold text-foreground">Security</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Protect your account and manage access.</p>
      </div>

      {/* Account security */}
      <Section title="Account Security" description="Authentication and login protection.">
        <ToggleRow
          icon={ShieldCheck}
          iconBg="bg-primary-50 dark:bg-primary-900/20"
          iconColor="text-primary-600 dark:text-primary-400"
          label="Two-Factor Authentication"
          description="Require a verification code on every sign-in"
          badge="Recommended"
          enabled={twoFA}
          onChange={setTwoFA}
        />
        <ToggleRow
          icon={AlertTriangle}
          iconBg="bg-warning-50 dark:bg-warning-900/20"
          iconColor="text-warning-600 dark:text-warning-400"
          label="Login Alerts"
          description="Email me when a new device signs into my account"
          enabled={loginAlerts}
          onChange={setLoginAlerts}
        />
        <SelectRow
          icon={Clock}
          iconBg="bg-muted"
          iconColor="text-muted-foreground"
          label="Session Timeout"
          description="Automatically sign out after a period of inactivity"
          value={sessionTimeout}
          onChange={setSessionTimeout}
          options={[
            { value: "30",  label: "30 minutes" },
            { value: "60",  label: "1 hour" },
            { value: "240", label: "4 hours" },
            { value: "480", label: "8 hours" },
            { value: "0",   label: "Never" },
          ]}
        />
      </Section>

      {/* Change password */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-sm font-bold text-foreground">Change Password</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Use a strong, unique password for your account.</p>
        </div>
        <ChangePasswordForm />
      </div>

      {/* Active sessions */}
      <Section title="Active Sessions" description="Devices currently signed in to your account.">
        {SESSIONS.map(s => <SessionRow key={s.id} session={s} />)}
        <div className="px-6 py-4">
          <button className="inline-flex items-center gap-2 text-sm font-semibold text-danger-600 dark:text-danger-400 hover:text-danger-700 transition-colors">
            <LogOut className="h-4 w-4" />
            Sign out all other sessions
          </button>
        </div>
      </Section>
    </div>
  );
}

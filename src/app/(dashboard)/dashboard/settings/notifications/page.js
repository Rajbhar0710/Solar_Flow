"use client";

import { useState } from "react";
import {
  Bell, Mail, AlertTriangle,
  Package, CheckCircle2, TrendingUp, Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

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

function NotifRow({ icon: Icon, iconBg, iconColor, label, description, enabled, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-muted/20 transition-colors">
      <div className="flex items-center gap-4 min-w-0">
        <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center shrink-0", iconBg)}>
          <Icon className={cn("h-[18px] w-[18px]", iconColor)} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground leading-tight">{label}</p>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{description}</p>
        </div>
      </div>
      <Toggle enabled={enabled} onChange={onChange} />
    </div>
  );
}

export default function NotificationsPage() {
  const [s, setS] = useState({
    emailPipeline: true,
    emailDigest:   false,
    pushRealtime:  true,
    pushStuck:     true,
    alertStock:    true,
    alertOrder:    true,
    alertPayment:  false,
    teamFeed:      false,
  });
  const t = (k) => setS(p => ({ ...p, [k]: !p[k] }));

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h2 className="text-base font-bold text-foreground">Notifications</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Choose what you want to be notified about.</p>
      </div>

      <Section title="Email" description="Delivered to your registered email address.">
        <NotifRow icon={Mail}        iconBg="bg-primary-50 dark:bg-primary-900/20" iconColor="text-primary-600 dark:text-primary-400"  label="Pipeline Updates"  description="Stage changes and order movements across B2C & B2B" enabled={s.emailPipeline} onChange={() => t("emailPipeline")} />
        <NotifRow icon={TrendingUp}  iconBg="bg-muted"                             iconColor="text-muted-foreground"                    label="Daily Digest"      description="Morning summary of all activity from the previous day"   enabled={s.emailDigest}   onChange={() => t("emailDigest")} />
      </Section>

      <Section title="Push Notifications" description="Real-time browser alerts while you're signed in.">
        <NotifRow icon={Bell}          iconBg="bg-primary-50 dark:bg-primary-900/20"  iconColor="text-primary-600 dark:text-primary-400" label="Real-time Updates" description="Instant alerts for all pipeline activity"                    enabled={s.pushRealtime} onChange={() => t("pushRealtime")} />
        <NotifRow icon={AlertTriangle} iconBg="bg-danger-50 dark:bg-danger-900/20"    iconColor="text-danger-500 dark:text-danger-400"   label="Stuck Orders"      description="Alert when an order hasn't progressed past its deadline"   enabled={s.pushStuck}    onChange={() => t("pushStuck")} />
      </Section>

      <Section title="Business Alerts" description="Important operational events that need your attention.">
        <NotifRow icon={Package}      iconBg="bg-warning-50 dark:bg-warning-900/20" iconColor="text-warning-600 dark:text-warning-400"  label="Low Stock Warning"    description="Notify when inventory falls below the minimum threshold"  enabled={s.alertStock}   onChange={() => t("alertStock")} />
        <NotifRow icon={CheckCircle2} iconBg="bg-success-50 dark:bg-success-800/20" iconColor="text-success-600 dark:text-success-500"  label="New Order Received"   description="Alert when a B2C or B2B order enters the pipeline"        enabled={s.alertOrder}   onChange={() => t("alertOrder")} />
        <NotifRow icon={TrendingUp}   iconBg="bg-success-50 dark:bg-success-800/20" iconColor="text-success-600 dark:text-success-500"  label="Payment Confirmed"    description="Notify when a customer payment is received and cleared"   enabled={s.alertPayment} onChange={() => t("alertPayment")} />
      </Section>

      <Section title="Team Activity" description="Stay informed about your colleagues' actions.">
        <NotifRow icon={Users} iconBg="bg-muted" iconColor="text-muted-foreground" label="Activity Feed" description="See when teammates move orders or update pipeline stages" enabled={s.teamFeed} onChange={() => t("teamFeed")} />
      </Section>

      <div className="flex items-center justify-between pt-1">
        <p className="text-xs text-muted-foreground">Preferences are saved automatically when toggled.</p>
        <button className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors shadow-sm shadow-primary-600/20">
          Save Preferences
        </button>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect, useMemo } from "react";
import { collection, query, getDocs, where, doc, setDoc } from "firebase/firestore";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { db, auth } from "@/lib/firebase";
import {
  Users, UserPlus, Search, X, Eye, EyeOff,
  CheckCircle2, Clock, Mail, Calendar, Shield,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ── Role config ──────────────────────────────────────────────── */
const ROLES = {
  SALES:     { label: "Sales",     color: "#f97316", badge: "bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800/40", avatar: "bg-orange-500" },
  DOCS:      { label: "Docs",      color: "#3b82f6", badge: "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800/40",             avatar: "bg-blue-500" },
  ACCOUNTS:  { label: "Accounts",  color: "#f59e0b", badge: "bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/40",       avatar: "bg-amber-500" },
  WAREHOUSE: { label: "Warehouse", color: "#22c55e", badge: "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800/40",       avatar: "bg-green-600" },
  INSTALL:   { label: "Install",   color: "#a855f7", badge: "bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800/40", avatar: "bg-purple-500" },
  ADMIN:     { label: "Admin",     color: "#0d9488", badge: "bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 border-primary-200 dark:border-primary-800/40", avatar: "bg-primary-600" },
};

const ROLE_OPTIONS = Object.entries(ROLES).map(([k, v]) => ({ key: k, ...v }));

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function getInitials(u) {
  return ((u.firstName?.[0] || "") + (u.lastName?.[0] || "")).toUpperCase() || u.email?.[0]?.toUpperCase() || "U";
}

/* ── Avatar ───────────────────────────────────────────────────── */
function Avatar({ user, size = "md" }) {
  const role = ROLES[user.role] || ROLES.ADMIN;
  const sz = size === "lg" ? "h-11 w-11 text-sm" : "h-9 w-9 text-xs";
  return (
    <div className={cn("rounded-xl flex items-center justify-center text-white font-bold shrink-0", sz, role.avatar)}>
      {getInitials(user)}
    </div>
  );
}

/* ── Role badge ───────────────────────────────────────────────── */
function RoleBadge({ role }) {
  const cfg = ROLES[role];
  if (!cfg) return null;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold", cfg.badge)}>
      <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: cfg.color }} />
      {cfg.label}
    </span>
  );
}

/* ── Status badge ─────────────────────────────────────────────── */
function StatusBadge({ verified }) {
  return verified ? (
    <span className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold bg-success-50 dark:bg-success-900/20 text-success-700 dark:text-success-400 border-success-200 dark:border-success-800/40">
      <CheckCircle2 className="h-3 w-3" /> Verified
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold bg-warning-50 dark:bg-warning-900/20 text-warning-700 dark:text-warning-400 border-warning-200 dark:border-warning-800/40">
      <Clock className="h-3 w-3" /> Pending
    </span>
  );
}

/* ── Form field ───────────────────────────────────────────────── */
function Field({ label, children, required }) {
  return (
    <div>
      <label className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-2">
        {label}{required && <span className="text-danger-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls = "w-full px-3.5 py-2.5 text-sm rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground/60 outline-none transition-all focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15";

/* ── Create User Modal ────────────────────────────────────────── */
function CreateUserModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "", role: "SALES" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const snap = await getDocs(query(collection(db, "users"), where("email", "==", form.email)));
      if (!snap.empty) throw new Error("A user with this email already exists.");

      const cred = await createUserWithEmailAndPassword(auth, form.email, form.password);
      await setDoc(doc(db, "users", cred.user.uid), {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        role: form.role,
        createdAt: new Date().toISOString(),
        createdBy: auth.currentUser?.uid || "system",
        emailVerified: false,
      });
      onSuccess();
    } catch (err) {
      setError(err.message || "Failed to create user. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-card border border-border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <div>
            <h2 className="text-base font-bold text-foreground">Add New User</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Create an account and assign a role.</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Error */}
          {error && (
            <div className="flex items-start gap-2.5 px-4 py-3 rounded-lg bg-danger-50 dark:bg-danger-900/20 border border-danger-200 dark:border-danger-800/40">
              <X className="h-4 w-4 text-danger-500 shrink-0 mt-0.5" />
              <p className="text-sm text-danger-700 dark:text-danger-400">{error}</p>
            </div>
          )}

          {/* Name row */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="First Name" required>
              <input className={inputCls} value={form.firstName} onChange={e => set("firstName", e.target.value)}
                placeholder="Ravi" required />
            </Field>
            <Field label="Last Name" required>
              <input className={inputCls} value={form.lastName} onChange={e => set("lastName", e.target.value)}
                placeholder="Sharma" required />
            </Field>
          </div>

          {/* Email */}
          <Field label="Email Address" required>
            <input className={inputCls} type="email" value={form.email}
              onChange={e => set("email", e.target.value)} placeholder="ravi@company.com" required />
          </Field>

          {/* Password */}
          <Field label="Password" required>
            <div className="relative">
              <input
                className={cn(inputCls, "pr-10")}
                type={showPw ? "text" : "password"}
                value={form.password}
                onChange={e => set("password", e.target.value)}
                placeholder="Min. 8 characters"
                minLength={8}
                required
              />
              <button
                type="button"
                onClick={() => setShowPw(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>

          {/* Role */}
          <Field label="Assign Role" required>
            <div className="grid grid-cols-3 gap-2">
              {ROLE_OPTIONS.filter(r => r.key !== "ADMIN").map(r => (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => set("role", r.key)}
                  className={cn(
                    "flex flex-col items-start gap-1 px-3 py-2.5 rounded-xl border-2 text-left transition-all duration-150",
                    form.role === r.key
                      ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
                      : "border-border bg-background hover:border-border/60 hover:bg-muted/50"
                  )}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: r.color }} />
                  <span className={cn(
                    "text-xs font-semibold leading-none",
                    form.role === r.key ? "text-primary-700 dark:text-primary-400" : "text-foreground"
                  )}>
                    {r.label}
                  </span>
                </button>
              ))}
            </div>
          </Field>

          {/* Footer */}
          <div className="flex items-center gap-3 pt-2 border-t border-border">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors shadow-sm shadow-primary-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <><span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />Creating...</>
              ) : (
                <><UserPlus className="h-4 w-4" />Create User</>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-border bg-background hover:bg-muted text-sm font-medium text-foreground transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Page ─────────────────────────────────────────────────────── */
export default function ManageUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [successMsg, setSuccessMsg] = useState(false);

  const fetchUsers = async () => {
    try {
      const snap = await getDocs(query(collection(db, "users")));
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleSuccess = () => {
    setShowModal(false);
    setSuccessMsg(true);
    fetchUsers();
    setTimeout(() => setSuccessMsg(false), 4000);
  };

  const filtered = useMemo(() => {
    return users.filter(u => {
      if (roleFilter !== "All" && u.role !== roleFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        const name = `${u.firstName} ${u.lastName}`.toLowerCase();
        if (!name.includes(q) && !u.email?.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [users, search, roleFilter]);

  /* Role distribution */
  const roleCounts = useMemo(() =>
    Object.keys(ROLES).reduce((acc, r) => {
      acc[r] = users.filter(u => u.role === r).length;
      return acc;
    }, {}),
    [users]
  );

  const verified = users.filter(u => u.emailVerified).length;

  return (
    <>
      {/* Success toast */}
      {successMsg && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-3 bg-card border border-success-200 dark:border-success-800/40 shadow-lg rounded-xl px-4 py-3">
          <CheckCircle2 className="h-5 w-5 text-success-500 shrink-0" />
          <p className="text-sm font-medium text-foreground">User created successfully.</p>
        </div>
      )}

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-foreground">Team Members</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              {loading ? "Loading..." : `${users.length} user${users.length !== 1 ? "s" : ""} in your workspace`}
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold transition-colors shadow-sm shadow-primary-600/20"
          >
            <UserPlus className="h-4 w-4" />
            Add User
          </button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total Users",    value: users.length,  icon: Users,         bg: "bg-muted/60",                                  ic: "text-muted-foreground" },
            { label: "Verified",       value: verified,      icon: CheckCircle2,  bg: "bg-success-50 dark:bg-success-900/20",         ic: "text-success-600 dark:text-success-400" },
            { label: "Pending",        value: users.length - verified, icon: Clock, bg: "bg-warning-50 dark:bg-warning-900/20",       ic: "text-warning-600 dark:text-warning-400" },
            { label: "Roles Active",   value: Object.values(roleCounts).filter(c => c > 0).length, icon: Shield, bg: "bg-primary-50 dark:bg-primary-900/20", ic: "text-primary-600 dark:text-primary-400" },
          ].map(s => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="bg-card border border-border rounded-xl px-4 py-3.5 flex items-center gap-3">
                <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center shrink-0", s.bg)}>
                  <Icon className={cn("h-[18px] w-[18px]", s.ic)} />
                </div>
                <div>
                  <p className="text-xl font-bold text-foreground leading-none">{loading ? "—" : s.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-medium">{s.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Role distribution chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mr-1">By Role</span>
          {ROLE_OPTIONS.map(r => {
            const count = roleCounts[r.key] || 0;
            if (count === 0) return null;
            return (
              <button
                key={r.key}
                onClick={() => setRoleFilter(roleFilter === r.key ? "All" : r.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-all",
                  roleFilter === r.key ? r.badge + " shadow-sm" : "bg-card border-border text-muted-foreground hover:text-foreground"
                )}
              >
                <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: r.color }} />
                {r.label}
                <span className={cn("font-bold", roleFilter === r.key ? "" : "opacity-60")}>{count}</span>
              </button>
            );
          })}
          {roleFilter !== "All" && (
            <button onClick={() => setRoleFilter("All")} className="text-xs text-muted-foreground hover:text-foreground underline">
              Clear
            </button>
          )}
        </div>

        {/* Search + table */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          {/* Search bar */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
            <div className="flex items-center gap-2 flex-1 max-w-sm bg-background border border-border rounded-lg px-3 py-2 focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/15 transition-all">
              <Search className="h-4 w-4 text-muted-foreground shrink-0" />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none w-full"
              />
              {search && (
                <button onClick={() => setSearch("")} className="text-muted-foreground hover:text-foreground shrink-0">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <p className="text-xs text-muted-foreground ml-auto shrink-0">
              {loading ? "" : `${filtered.length} of ${users.length}`}
            </p>
          </div>

          {/* Loading skeleton */}
          {loading ? (
            <div className="divide-y divide-border/60">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4">
                  <div className="h-9 w-9 rounded-xl bg-muted animate-pulse shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-muted rounded w-32 animate-pulse" />
                    <div className="h-2.5 bg-muted rounded w-48 animate-pulse" />
                  </div>
                  <div className="hidden sm:flex gap-2">
                    <div className="h-5 bg-muted rounded-full w-16 animate-pulse" />
                    <div className="h-5 bg-muted rounded-full w-16 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-20 text-center">
              <Users className="h-10 w-10 text-muted-foreground/20 mx-auto mb-3" />
              <p className="text-sm font-medium text-muted-foreground">No users found</p>
              <p className="text-xs text-muted-foreground/70 mt-1">
                {search || roleFilter !== "All" ? "Try adjusting your filters." : "Add your first team member."}
              </p>
            </div>
          ) : (
            <>
              {/* Table header — desktop */}
              <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 bg-muted/40 border-b border-border">
                {["Member", "Email", "Role", "Status", "Joined"].map((h, i) => (
                  <span key={h} className={cn("text-[10px] font-bold text-muted-foreground uppercase tracking-wider",
                    i === 0 ? "col-span-3" : i === 1 ? "col-span-3" : i === 2 ? "col-span-2" : i === 3 ? "col-span-2" : "col-span-2"
                  )}>{h}</span>
                ))}
              </div>

              {/* Rows */}
              <div className="divide-y divide-border/60">
                {filtered.map(user => (
                  <div
                    key={user.id}
                    className="group flex flex-col sm:grid sm:grid-cols-12 sm:items-center gap-3 sm:gap-4 px-5 py-4 hover:bg-muted/20 transition-colors"
                  >
                    {/* Member */}
                    <div className="col-span-3 flex items-center gap-3 min-w-0">
                      <Avatar user={user} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate leading-tight">
                          {user.firstName} {user.lastName}
                        </p>
                        <p className="text-[11px] font-mono text-muted-foreground truncate sm:hidden mt-0.5">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    {/* Email — desktop only */}
                    <div className="col-span-3 hidden sm:flex items-center gap-1.5 min-w-0">
                      <Mail className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
                      <span className="text-sm text-muted-foreground truncate">{user.email}</span>
                    </div>

                    {/* Role */}
                    <div className="col-span-2 flex sm:block items-center gap-2">
                      <RoleBadge role={user.role} />
                    </div>

                    {/* Status */}
                    <div className="col-span-2 hidden sm:block">
                      <StatusBadge verified={user.emailVerified} />
                    </div>

                    {/* Joined */}
                    <div className="col-span-2 hidden md:flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5 opacity-50 shrink-0" />
                      {formatDate(user.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {showModal && (
        <CreateUserModal
          onClose={() => setShowModal(false)}
          onSuccess={handleSuccess}
        />
      )}
    </>
  );
}

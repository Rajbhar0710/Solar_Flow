"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  GitBranch, Building2, Plus, Trash2, CheckCircle2,
  User, Phone, MapPin, Factory, CreditCard, FileText,
  UserCog, Calculator, ArrowRight, Zap, IndianRupee,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { saveProject, generateB2CId, generateB2BId } from "@/lib/project-store";

const TODAY = "2026-03-26";
const SOURCES = ["Referral", "Walk-in", "Online", "Cold Call", "Exhibition", "Other"];
const KW_OPTIONS = ["1kW", "2kW", "3kW", "5kW", "7.5kW", "10kW", "Custom"];
const PAYMENT_MODES = ["Cash", "Loan – Bank", "Loan – NBFC", "Government Scheme"];

/* ── Primitives ───────────────────────────────────────────────── */
const inputBase = cn(
  "w-full px-3.5 py-2.5 text-[13.5px] rounded-xl border bg-background text-foreground",
  "placeholder:text-muted-foreground/40 outline-none transition-all duration-150",
  "focus:ring-2 focus:ring-primary-500/15 focus:border-primary-500",
  "hover:border-primary-300/70 dark:hover:border-primary-700/70"
);
const inputWithIcon = "pl-9";
const inputError = "border-danger-400 bg-danger-50/20 dark:bg-danger-900/10 focus:ring-danger-400/20 focus:border-danger-400";

function FieldIcon({ icon: Icon }) {
  return <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-[15px] w-[15px] text-muted-foreground/40 pointer-events-none" />;
}

function FormInput({ value, onChange, onBlur, placeholder, type = "text", error, icon: Icon, className, ...rest }) {
  return (
    <div className="relative">
      {Icon && <FieldIcon icon={Icon} />}
      <input
        type={type} value={value} onChange={onChange} onBlur={onBlur} placeholder={placeholder}
        className={cn(inputBase, Icon ? inputWithIcon : "", error ? inputError : "border-border", className)}
        {...rest}
      />
    </div>
  );
}

function FormSelect({ value, onChange, onBlur, error, icon: Icon, children, className }) {
  return (
    <div className="relative">
      {Icon && <FieldIcon icon={Icon} />}
      <select
        value={value} onChange={onChange} onBlur={onBlur}
        className={cn(inputBase, Icon ? inputWithIcon : "", error ? inputError : "border-border", "cursor-pointer appearance-none", className)}
      >
        {children}
      </select>
    </div>
  );
}

function FormTextarea({ value, onChange, placeholder, rows = 3, icon: Icon }) {
  return (
    <div className="relative">
      {Icon && <Icon className="absolute left-3 top-3 h-[15px] w-[15px] text-muted-foreground/40 pointer-events-none" />}
      <textarea
        value={value} onChange={onChange} placeholder={placeholder} rows={rows}
        className={cn(
          "w-full py-2.5 pr-3.5 text-[13.5px] rounded-xl border border-border bg-background text-foreground",
          "placeholder:text-muted-foreground/40 outline-none resize-none transition-all duration-150",
          "hover:border-primary-300/70 dark:hover:border-primary-700/70",
          "focus:border-primary-500 focus:ring-2 focus:ring-primary-500/15",
          Icon ? "pl-9" : "pl-3.5"
        )}
      />
    </div>
  );
}

function Field({ label, required, error, hint, children }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="block text-[11.5px] font-semibold text-foreground/65 uppercase tracking-[0.08em]">
          {label}{required && <span className="text-danger-500 ml-0.5">*</span>}
        </label>
        {hint && <span className="text-[11px] text-muted-foreground/50">{hint}</span>}
      </div>
      {children}
      {error && (
        <p className="flex items-center gap-1.5 text-[11px] text-danger-500">
          <span className="h-1 w-1 rounded-full bg-danger-500 shrink-0" />{error}
        </p>
      )}
    </div>
  );
}

function Divider({ label }) {
  return (
    <div className="flex items-center gap-3 py-1">
      <div className="flex-1 h-px bg-border" />
      <span className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest shrink-0">{label}</span>
      <div className="flex-1 h-px bg-border" />
    </div>
  );
}

/* ── B2C Form ─────────────────────────────────────────────────── */
function B2CForm({ onSuccess }) {
  const [form, setForm] = useState({
    name: "", phone: "", location: "",
    kw: "", kwCustom: "", source: "",
    payment_mode: "", notes: "", assignedTo: "",
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const touch = (k) => setTouched(p => ({ ...p, [k]: true }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Customer name is required";
    if (!form.phone.trim()) e.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(form.phone.trim())) e.phone = "Must be exactly 10 digits";
    if (!form.location.trim()) e.location = "Location is required";
    if (!form.kw) e.kw = "kW capacity is required";
    if (!form.source) e.source = "Select a lead source";
    return e;
  };

  const handleBlur = (field) => { touch(field); setErrors(validate()); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, phone: true, location: true, kw: true, source: true });
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setSubmitting(true);
    try {
      const id = await generateB2CId();
      const kwValue = form.kw === "Custom" ? form.kwCustom : form.kw;
      await saveProject("b2c", {
        id, currentStage: 1, stageEnteredAt: TODAY,
        assignedTo: form.assignedTo || "Admin",
        data: {
          name: form.name.trim(), phone: form.phone.trim(),
          location: form.location.trim(), kw: kwValue,
          source: form.source, payment_mode: form.payment_mode, notes: form.notes.trim(),
        },
        history: [{ stage: 1, stageName: "Lead Received", enteredAt: TODAY, completedAt: null, handledBy: form.assignedTo || "Admin", data: {} }],
      });
      onSuccess("b2c", id);
    } catch { alert("Failed to save order. Please try again."); }
    finally { setSubmitting(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Customer Name" required error={touched.name && errors.name}>
          <FormInput icon={User} value={form.name} onChange={e => set("name", e.target.value)}
            onBlur={() => handleBlur("name")} placeholder="e.g. Suresh Kumar"
            error={touched.name && errors.name} />
        </Field>
        <Field label="Phone Number" required error={touched.phone && errors.phone} hint="10 digits">
          <FormInput icon={Phone} type="tel" value={form.phone}
            onChange={e => set("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
            onBlur={() => handleBlur("phone")} placeholder="98XXXXXXXX"
            error={touched.phone && errors.phone} />
        </Field>
        <Field label="Location" required error={touched.location && errors.location}>
          <FormInput icon={MapPin} value={form.location} onChange={e => set("location", e.target.value)}
            onBlur={() => handleBlur("location")} placeholder="e.g. Raipur, Bilaspur"
            error={touched.location && errors.location} />
        </Field>
        <Field label="kW Capacity" required error={touched.kw && errors.kw}>
          <FormSelect icon={Calculator} value={form.kw}
            onChange={e => set("kw", e.target.value)} onBlur={() => handleBlur("kw")}
            error={touched.kw && errors.kw}>
            <option value="">Select capacity</option>
            {KW_OPTIONS.map(k => <option key={k} value={k}>{k}</option>)}
          </FormSelect>
          {form.kw === "Custom" && (
            <FormInput icon={Calculator} value={form.kwCustom}
              onChange={e => set("kwCustom", e.target.value)}
              placeholder="e.g. 4.5kW" className="mt-2" />
          )}
        </Field>
      </div>

      <Divider label="Order Details" />

      <Field label="Lead Source" required error={touched.source && errors.source}>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {SOURCES.map(s => (
            <button key={s} type="button" onClick={() => { set("source", s); touch("source"); }}
              className={cn(
                "px-3 py-2.5 text-[12px] font-semibold rounded-xl border transition-all duration-150 text-center",
                form.source === s
                  ? "bg-primary-600 text-white border-primary-600 shadow-sm shadow-primary-600/20"
                  : "bg-background text-muted-foreground/70 border-border hover:border-primary-400/50 hover:text-foreground hover:bg-primary-50/60 dark:hover:bg-primary-900/10"
              )}
            >{s}</button>
          ))}
        </div>
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Payment Mode">
          <FormSelect icon={CreditCard} value={form.payment_mode} onChange={e => set("payment_mode", e.target.value)}>
            <option value="">Select mode (optional)</option>
            {PAYMENT_MODES.map(m => <option key={m} value={m}>{m}</option>)}
          </FormSelect>
        </Field>
        <Field label="Assigned To">
          <FormInput icon={UserCog} value={form.assignedTo} onChange={e => set("assignedTo", e.target.value)} placeholder="e.g. Ravi Sharma" />
        </Field>
      </div>

      <Field label="Notes">
        <FormTextarea icon={FileText} value={form.notes} onChange={e => set("notes", e.target.value)}
          placeholder="Additional details, follow-up instructions..." />
      </Field>

      <div className="flex items-center justify-between pt-2">
        <p className="text-[12px] text-muted-foreground/50"><span className="text-danger-500">*</span> Required fields</p>
        <button type="submit" disabled={submitting}
          className={cn(
            "inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all duration-150",
            "bg-primary-600 hover:bg-primary-700 text-white",
            "shadow-[0_2px_10px_rgba(13,148,120,0.28)] hover:shadow-[0_4px_14px_rgba(13,148,120,0.38)]",
            "disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none"
          )}
        >
          {submitting
            ? <><span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />Saving...</>
            : <><GitBranch className="h-4 w-4" />Add to B2C Pipeline</>}
        </button>
      </div>
    </form>
  );
}

/* ── B2B Form ─────────────────────────────────────────────────── */
const EMPTY_ITEM = { product: "", qty: "", price: "" };

function B2BForm({ onSuccess }) {
  const [form, setForm] = useState({ companyName: "", contactPerson: "", phone: "", assignedTo: "", notes: "" });
  const [items, setItems] = useState([{ ...EMPTY_ITEM }]);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const touch = (k) => setTouched(p => ({ ...p, [k]: true }));
  const setItem = (idx, field, val) => setItems(p => p.map((it, i) => i === idx ? { ...it, [field]: val } : it));
  const addItem = () => setItems(p => [...p, { ...EMPTY_ITEM }]);
  const removeItem = (idx) => { if (items.length > 1) setItems(p => p.filter((_, i) => i !== idx)); };

  const orderValue = useMemo(() =>
    items.reduce((s, it) => s + (parseFloat(it.qty) || 0) * (parseFloat(it.price) || 0), 0), [items]);

  const validate = () => {
    const e = {};
    if (!form.companyName.trim()) e.companyName = "Company name is required";
    if (!form.phone.trim()) e.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(form.phone.trim())) e.phone = "Must be exactly 10 digits";
    if (!items.some(it => it.product.trim())) e.items = "Add at least one item";
    return e;
  };

  const handleBlur = (field) => { touch(field); setErrors(validate()); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ companyName: true, phone: true, items: true });
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setSubmitting(true);
    try {
      const id = await generateB2BId();
      const filledItems = items.filter(it => it.product.trim());
      await saveProject("b2b", {
        id, currentStage: 1, stageEnteredAt: TODAY,
        companyName: form.companyName.trim(), contactPerson: form.contactPerson.trim(),
        phone: form.phone.trim(), orderValue,
        assignedTo: form.assignedTo || "Admin", items: filledItems,
        data: {
          company: form.companyName.trim(),
          items: filledItems.map(it => `${it.product} x${it.qty}`).join(", "),
          quantity: filledItems.reduce((s, it) => s + (parseFloat(it.qty) || 0), 0),
          order_value: `₹${orderValue.toLocaleString("en-IN")}`, notes: form.notes.trim(),
        },
        history: [{ stage: 1, stageName: "Order Received", enteredAt: TODAY, completedAt: null, handledBy: form.assignedTo || "Admin", data: {} }],
      });
      onSuccess("b2b", id);
    } catch { alert("Failed to save order. Please try again."); }
    finally { setSubmitting(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Company Name" required error={touched.companyName && errors.companyName}>
          <FormInput icon={Factory} value={form.companyName} onChange={e => set("companyName", e.target.value)}
            onBlur={() => handleBlur("companyName")} placeholder="e.g. Chhattisgarh Solar Traders"
            error={touched.companyName && errors.companyName} />
        </Field>
        <Field label="Contact Person">
          <FormInput icon={User} value={form.contactPerson} onChange={e => set("contactPerson", e.target.value)} placeholder="e.g. Ramesh Gupta" />
        </Field>
        <Field label="Phone Number" required error={touched.phone && errors.phone} hint="10 digits">
          <FormInput icon={Phone} type="tel" value={form.phone}
            onChange={e => set("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
            onBlur={() => handleBlur("phone")} placeholder="98XXXXXXXX"
            error={touched.phone && errors.phone} />
        </Field>
        <Field label="Assigned To">
          <FormInput icon={UserCog} value={form.assignedTo} onChange={e => set("assignedTo", e.target.value)} placeholder="e.g. Sales Team" />
        </Field>
      </div>

      <Divider label="Order Items" />

      <div>
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="grid grid-cols-12 bg-muted/40 border-b border-border px-4 py-2.5">
            <span className="col-span-5 text-[10.5px] font-bold text-muted-foreground/60 uppercase tracking-[0.1em]">Product / Item</span>
            <span className="col-span-2 text-[10.5px] font-bold text-muted-foreground/60 uppercase tracking-[0.1em] text-center">Qty</span>
            <span className="col-span-4 text-[10.5px] font-bold text-muted-foreground/60 uppercase tracking-[0.1em] text-right pr-2">Unit Price (₹)</span>
            <span className="col-span-1" />
          </div>
          {items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 px-4 py-2.5 border-b border-border/40 last:border-0 items-center hover:bg-muted/15 transition-colors group">
              <input
                className="col-span-5 px-3 py-2 text-[13px] rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground/35 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all"
                placeholder="Product name" value={item.product}
                onChange={e => setItem(idx, "product", e.target.value)} />
              <input
                className="col-span-2 px-2 py-2 text-[13px] rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground/35 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all text-center"
                placeholder="0" type="number" min="1" value={item.qty}
                onChange={e => setItem(idx, "qty", e.target.value)} />
              <input
                className="col-span-4 px-3 py-2 text-[13px] rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground/35 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all text-right"
                placeholder="0.00" type="number" min="0" step="0.01" value={item.price}
                onChange={e => setItem(idx, "price", e.target.value)} />
              <button type="button" onClick={() => removeItem(idx)} disabled={items.length === 1}
                className={cn("col-span-1 flex justify-center p-1.5 rounded-lg transition-colors",
                  items.length === 1
                    ? "text-muted-foreground/20 cursor-not-allowed"
                    : "text-muted-foreground/40 hover:text-danger-500 hover:bg-danger-50 dark:hover:bg-danger-900/20 opacity-0 group-hover:opacity-100"
                )}>
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          <div className="flex items-center justify-between px-4 py-3 bg-muted/20 border-t border-border/40">
            <button type="button" onClick={addItem}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors">
              <Plus className="h-3.5 w-3.5" /> Add item
            </button>
            {orderValue > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-50 dark:bg-primary-900/20 border border-primary-200/60 dark:border-primary-800/30">
                <span className="text-[11px] text-primary-600/70 dark:text-primary-400/70 font-medium">Total</span>
                <span className="text-[13px] font-bold text-primary-700 dark:text-primary-400">₹{orderValue.toLocaleString("en-IN")}</span>
              </div>
            )}
          </div>
        </div>
        {touched.items && errors.items && (
          <p className="mt-1.5 text-[11px] text-danger-500 flex items-center gap-1.5">
            <span className="h-1 w-1 rounded-full bg-danger-500 shrink-0" />{errors.items}
          </p>
        )}
      </div>

      <Divider label="Additional Info" />

      <Field label="Notes">
        <FormTextarea icon={FileText} value={form.notes} onChange={e => set("notes", e.target.value)}
          placeholder="Delivery instructions, special requirements..." />
      </Field>

      <div className="flex items-center justify-between pt-2">
        <p className="text-[12px] text-muted-foreground/50"><span className="text-danger-500">*</span> Required fields</p>
        <button type="submit" disabled={submitting}
          className={cn(
            "inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all duration-150",
            "bg-primary-600 hover:bg-primary-700 text-white",
            "shadow-[0_2px_10px_rgba(13,148,120,0.28)] hover:shadow-[0_4px_14px_rgba(13,148,120,0.38)]",
            "disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none"
          )}
        >
          {submitting
            ? <><span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />Saving...</>
            : <><Building2 className="h-4 w-4" />Add to B2B Pipeline</>}
        </button>
      </div>
    </form>
  );
}

/* ── Success State ────────────────────────────────────────────── */
function SuccessState({ success, onReset, router }) {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="bg-card border border-border rounded-2xl p-12 text-center shadow-sm max-w-md w-full">
        <div className="h-16 w-16 bg-primary-50 dark:bg-primary-900/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="h-8 w-8 text-primary-600 dark:text-primary-400" />
        </div>
        <h2 className="text-xl font-bold text-foreground mb-2">Order added successfully</h2>
        <p className="text-sm text-muted-foreground mb-1">
          Order <span className="font-mono font-semibold text-foreground text-xs bg-muted px-1.5 py-0.5 rounded">{success.id}</span> is now in the pipeline.
        </p>
        <p className="text-[12px] text-muted-foreground/70 mb-8">
          {success.type === "b2c" ? "B2C · Stage 1 — Lead Received" : "B2B · Stage 1 — Order Received"}
        </p>
        <div className="flex gap-3 justify-center">
          <button onClick={onReset}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-background hover:bg-muted text-[13.5px] font-medium text-foreground transition-colors">
            <Plus className="h-3.5 w-3.5" /> Add another
          </button>
          <button onClick={() => router.push(`/dashboard/${success.type}`)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-[13.5px] font-semibold transition-colors shadow-sm shadow-primary-600/20">
            View pipeline <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Page ─────────────────────────────────────────────────────── */
export default function AddOrderPage() {
  const router = useRouter();
  const [pipeline, setPipeline] = useState("b2c");
  const [success, setSuccess] = useState(null);

  if (success) {
    return <SuccessState success={success} onReset={() => setSuccess(null)} router={router} />;
  }

  return (
    <div className="flex flex-col flex-1">
      {/* Page header */}
      <div className="mb-7">
        <h1 className="text-[22px] font-bold text-foreground tracking-tight">Add New Order</h1>
        <p className="text-[13px] text-muted-foreground/70 mt-1">Enter details to create an order at Stage 1 of the selected pipeline.</p>
      </div>

      {/* Pipeline switcher */}
      <div className="flex items-center gap-1 p-1 bg-muted/60 rounded-xl mb-8 w-fit border border-border/50">
        {[
          { id: "b2c", icon: GitBranch, label: "B2C Pipeline", sub: "Residential" },
          { id: "b2b", icon: Building2, label: "B2B Pipeline", sub: "Business" },
        ].map(({ id, icon: Icon, label, sub }) => (
          <button key={id} onClick={() => setPipeline(id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-[10px] text-[13px] font-semibold transition-all duration-200",
              pipeline === id
                ? "bg-card text-foreground shadow-sm border border-border/60"
                : "text-muted-foreground/60 hover:text-foreground/70"
            )}
          >
            <Icon className={cn("h-4 w-4 shrink-0 transition-colors", pipeline === id ? "text-primary-600 dark:text-primary-400" : "opacity-40")} />
            {label}
            {pipeline === id && (
              <span className="hidden sm:block text-[10.5px] font-medium text-muted-foreground/60 bg-muted px-1.5 py-0.5 rounded-md">{sub}</span>
            )}
          </button>
        ))}
      </div>

      {/* Form — no card wrapper */}
      {pipeline === "b2c"
        ? <B2CForm key="b2c" onSuccess={(type, id) => setSuccess({ type, id })} />
        : <B2BForm key="b2b" onSuccess={(type, id) => setSuccess({ type, id })} />
      }
    </div>
  );
}

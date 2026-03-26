"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GitBranch, Building2, Plus, Trash2, CheckCircle2, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { saveProject, generateB2CId, generateB2BId } from "@/lib/project-store";

const TODAY = "2026-03-26";

const SOURCES = ["Referral", "Walk-in", "Online", "Cold Call", "Exhibition", "Other"];
const KW_OPTIONS = ["1kW", "2kW", "3kW", "5kW", "7.5kW", "10kW", "Custom"];
const PAYMENT_MODES = ["Cash", "Loan – Bank", "Loan – NBFC", "Government Scheme"];

// ── B2C Form ──────────────────────────────────────────────────────────────────
function B2CForm({ onSuccess }) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    location: "",
    kw: "",
    kwCustom: "",
    source: "",
    payment_mode: "",
    notes: "",
    assignedTo: "",
  });
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.phone.trim()) e.phone = "Required";
    else if (!/^\d{10}$/.test(form.phone.trim())) e.phone = "Must be 10 digits";
    if (!form.location.trim()) e.location = "Required";
    if (!form.kw) e.kw = "Required";
    if (!form.source) e.source = "Required";
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    const id = generateB2CId();
    const kwValue = form.kw === "Custom" ? form.kwCustom : form.kw;
    const project = {
      id,
      currentStage: 1,
      stageEnteredAt: TODAY,
      assignedTo: form.assignedTo || "Admin",
      data: {
        name: form.name.trim(),
        phone: form.phone.trim(),
        location: form.location.trim(),
        kw: kwValue,
        source: form.source,
        payment_mode: form.payment_mode,
        notes: form.notes.trim(),
      },
      history: [{
        stage: 1,
        stageName: "Lead Received",
        enteredAt: TODAY,
        completedAt: null,
        handledBy: form.assignedTo || "Admin",
        data: {},
      }],
    };

    saveProject("b2c", project);
    onSuccess("b2c", id);
  };

  const Field = ({ label, error, children }) => (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1.5">{label}</label>
      {children}
      {error && <p className="mt-1 text-[11px] text-red-500">{error}</p>}
    </div>
  );

  const Input = ({ field, placeholder, type = "text" }) => (
    <input
      type={type}
      value={form[field]}
      onChange={e => set(field, e.target.value)}
      placeholder={placeholder}
      className={cn(
        "w-full px-3 py-2 text-sm rounded-lg border bg-white outline-none transition-colors",
        "focus:ring-2 focus:ring-primary-200 focus:border-primary-400",
        errors[field] ? "border-red-300 bg-red-50" : "border-gray-200"
      )}
    />
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Customer Name *" error={errors.name}>
          <Input field="name" placeholder="e.g. Suresh Kumar" />
        </Field>
        <Field label="Phone Number *" error={errors.phone}>
          <Input field="phone" placeholder="10-digit mobile" type="tel" />
        </Field>
        <Field label="Location *" error={errors.location}>
          <Input field="location" placeholder="e.g. Raipur, Bilaspur..." />
        </Field>
        <Field label="kW Requirement *" error={errors.kw}>
          <select
            value={form.kw}
            onChange={e => set("kw", e.target.value)}
            className={cn(
              "w-full px-3 py-2 text-sm rounded-lg border bg-white outline-none transition-colors",
              "focus:ring-2 focus:ring-primary-200 focus:border-primary-400",
              errors.kw ? "border-red-300 bg-red-50" : "border-gray-200"
            )}
          >
            <option value="">Select capacity</option>
            {KW_OPTIONS.map(k => <option key={k} value={k}>{k}</option>)}
          </select>
          {form.kw === "Custom" && (
            <input
              type="text"
              value={form.kwCustom}
              onChange={e => set("kwCustom", e.target.value)}
              placeholder="Enter custom kW (e.g. 4.5kW)"
              className="mt-2 w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400"
            />
          )}
        </Field>
        <Field label="Lead Source *" error={errors.source}>
          <div className="flex flex-wrap gap-2">
            {SOURCES.map(s => (
              <button
                key={s}
                type="button"
                onClick={() => set("source", s)}
                className={cn(
                  "px-3 py-1.5 text-xs font-semibold rounded-full border transition-colors",
                  form.source === s
                    ? "bg-orange-500 text-white border-orange-500"
                    : "bg-white text-gray-500 border-gray-200 hover:border-orange-300 hover:text-orange-600"
                )}
              >
                {s}
              </button>
            ))}
          </div>
          {errors.source && <p className="mt-1 text-[11px] text-red-500">{errors.source}</p>}
        </Field>
        <Field label="Payment Mode (optional)">
          <select
            value={form.payment_mode}
            onChange={e => set("payment_mode", e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400"
          >
            <option value="">Select (optional)</option>
            {PAYMENT_MODES.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </Field>
        <Field label="Assigned To">
          <Input field="assignedTo" placeholder="e.g. Ravi Sharma" />
        </Field>
      </div>

      <Field label="Notes (optional)">
        <textarea
          value={form.notes}
          onChange={e => set("notes", e.target.value)}
          rows={3}
          placeholder="Any additional details..."
          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-400 resize-none"
        />
      </Field>

      <div className="flex justify-end pt-2">
        <Button type="submit" className="gap-2 bg-primary-600 hover:bg-primary-700 text-white px-6">
          <Plus className="h-4 w-4" />
          Add to B2C Pipeline
        </Button>
      </div>
    </form>
  );
}

// ── B2B Form ──────────────────────────────────────────────────────────────────
const EMPTY_ITEM = { product: "", qty: "", price: "" };

function B2BForm({ onSuccess }) {
  const [form, setForm] = useState({
    companyName: "",
    contactPerson: "",
    phone: "",
    assignedTo: "",
    notes: "",
  });
  const [items, setItems] = useState([{ ...EMPTY_ITEM }]);
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const setItem = (idx, field, value) =>
    setItems(prev => prev.map((it, i) => i === idx ? { ...it, [field]: value } : it));
  const addItem = () => setItems(prev => [...prev, { ...EMPTY_ITEM }]);
  const removeItem = (idx) => setItems(prev => prev.filter((_, i) => i !== idx));

  const orderValue = items.reduce((sum, it) => {
    const q = parseFloat(it.qty) || 0;
    const p = parseFloat(it.price) || 0;
    return sum + q * p;
  }, 0);

  const validate = () => {
    const e = {};
    if (!form.companyName.trim()) e.companyName = "Required";
    if (!form.phone.trim()) e.phone = "Required";
    else if (!/^\d{10}$/.test(form.phone.trim())) e.phone = "Must be 10 digits";
    if (!items.some(it => it.product.trim())) e.items = "Add at least one item";
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    const id = generateB2BId();
    const filledItems = items.filter(it => it.product.trim());
    const project = {
      id,
      currentStage: 1,
      stageEnteredAt: TODAY,
      companyName: form.companyName.trim(),
      contactPerson: form.contactPerson.trim(),
      phone: form.phone.trim(),
      orderValue,
      assignedTo: form.assignedTo || "Admin",
      items: filledItems,
      data: {
        company: form.companyName.trim(),
        items: filledItems.map(it => `${it.product} x${it.qty}`).join(", "),
        quantity: filledItems.reduce((s, it) => s + (parseFloat(it.qty) || 0), 0),
        order_value: `₹${orderValue.toLocaleString("en-IN")}`,
        notes: form.notes.trim(),
      },
      history: [{
        stage: 1,
        stageName: "Order Received",
        enteredAt: TODAY,
        completedAt: null,
        handledBy: form.assignedTo || "Admin",
        data: {},
      }],
    };

    saveProject("b2b", project);
    onSuccess("b2b", id);
  };

  const Field = ({ label, error, children }) => (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1.5">{label}</label>
      {children}
      {error && <p className="mt-1 text-[11px] text-red-500">{error}</p>}
    </div>
  );

  const Input = ({ field, placeholder, type = "text" }) => (
    <input
      type={type}
      value={form[field]}
      onChange={e => set(field, e.target.value)}
      placeholder={placeholder}
      className={cn(
        "w-full px-3 py-2 text-sm rounded-lg border bg-white outline-none transition-colors",
        "focus:ring-2 focus:ring-green-200 focus:border-green-400",
        errors[field] ? "border-red-300 bg-red-50" : "border-gray-200"
      )}
    />
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Company Name *" error={errors.companyName}>
          <Input field="companyName" placeholder="e.g. Chhattisgarh Solar Traders" />
        </Field>
        <Field label="Contact Person">
          <Input field="contactPerson" placeholder="e.g. Ramesh Gupta" />
        </Field>
        <Field label="Phone Number *" error={errors.phone}>
          <Input field="phone" placeholder="10-digit mobile" type="tel" />
        </Field>
        <Field label="Assigned To">
          <Input field="assignedTo" placeholder="e.g. Sales Team" />
        </Field>
      </div>

      {/* Order Items */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-gray-600">Order Items *</label>
          <button
            type="button"
            onClick={addItem}
            className="text-xs text-green-600 hover:text-green-700 font-semibold flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Add Row
          </button>
        </div>

        <div className="rounded-xl border border-gray-200 overflow-hidden">
          <div className="grid grid-cols-12 gap-0 bg-gray-50 border-b border-gray-200 px-3 py-2">
            <span className="col-span-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Product</span>
            <span className="col-span-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">Qty</span>
            <span className="col-span-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Unit Price (₹)</span>
            <span className="col-span-1" />
          </div>
          {items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 px-3 py-2 border-b border-gray-100 last:border-0 items-center">
              <input
                className="col-span-6 px-2 py-1.5 text-sm rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-200"
                placeholder="e.g. Solar Panel 400W"
                value={item.product}
                onChange={e => setItem(idx, "product", e.target.value)}
              />
              <input
                className="col-span-2 px-2 py-1.5 text-sm rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-200 text-center"
                placeholder="0"
                type="number"
                min="1"
                value={item.qty}
                onChange={e => setItem(idx, "qty", e.target.value)}
              />
              <input
                className="col-span-3 px-2 py-1.5 text-sm rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-200 text-right"
                placeholder="0"
                type="number"
                min="0"
                value={item.price}
                onChange={e => setItem(idx, "price", e.target.value)}
              />
              <button
                type="button"
                onClick={() => items.length > 1 && removeItem(idx)}
                className={cn("col-span-1 flex justify-center", items.length === 1 ? "opacity-30 cursor-not-allowed" : "text-red-400 hover:text-red-600")}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        {errors.items && <p className="mt-1 text-[11px] text-red-500">{errors.items}</p>}

        {orderValue > 0 && (
          <div className="mt-2 flex justify-end">
            <span className="text-xs text-gray-500">Order Total: </span>
            <span className="text-sm font-bold text-gray-900 ml-1.5">₹{orderValue.toLocaleString("en-IN")}</span>
          </div>
        )}
      </div>

      <Field label="Notes (optional)">
        <textarea
          value={form.notes}
          onChange={e => set("notes", e.target.value)}
          rows={3}
          placeholder="Any additional details..."
          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white outline-none focus:ring-2 focus:ring-green-200 focus:border-green-400 resize-none"
        />
      </Field>

      <div className="flex justify-end pt-2">
        <Button type="submit" className="gap-2 bg-green-600 hover:bg-green-700 text-white px-6">
          <Plus className="h-4 w-4" />
          Add to B2B Pipeline
        </Button>
      </div>
    </form>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function AddProjectPage() {
  const router = useRouter();
  const [pipeline, setPipeline] = useState("b2c");
  const [success, setSuccess] = useState(null); // { type, id }

  const handleSuccess = (type, id) => {
    setSuccess({ type, id });
  };

  if (success) {
    return (
      <div className="max-w-lg mx-auto mt-16 text-center">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-10">
          <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Project Added!</h2>
          <p className="text-sm text-gray-500 mb-1">
            <span className="font-mono font-semibold text-gray-700">{success.id}</span> has been added to Stage 1
          </p>
          <p className="text-xs text-gray-400 mb-8">
            {success.type === "b2c" ? "B2C — Lead Received" : "B2B — Order Received"}
          </p>
          <div className="flex gap-3 justify-center">
            <Button
              variant="outline"
              onClick={() => { setSuccess(null); }}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Another
            </Button>
            <Button
              onClick={() => router.push(`/dashboard/${success.type}`)}
              className="gap-2 bg-primary-600 hover:bg-primary-700 text-white"
            >
              View Pipeline
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Add New Project</h1>
        <p className="text-sm text-gray-500 mt-1">Enter project details to add it into the pipeline at Stage 1</p>
      </div>

      {/* Pipeline Toggle */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-7 w-fit">
        <button
          type="button"
          onClick={() => setPipeline("b2c")}
          className={cn(
            "flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200",
            pipeline === "b2c"
              ? "bg-white text-primary-700 shadow-sm border border-gray-200"
              : "text-gray-500 hover:text-gray-700"
          )}
        >
          <GitBranch className={cn("h-4 w-4", pipeline === "b2c" ? "text-primary-600" : "text-gray-400")} />
          B2C — Residential
        </button>
        <button
          type="button"
          onClick={() => setPipeline("b2b")}
          className={cn(
            "flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200",
            pipeline === "b2b"
              ? "bg-white text-green-700 shadow-sm border border-gray-200"
              : "text-gray-500 hover:text-gray-700"
          )}
        >
          <Building2 className={cn("h-4 w-4", pipeline === "b2b" ? "text-green-600" : "text-gray-400")} />
          B2B — Bulk Order
        </button>
      </div>

      {/* Form Card */}
      <div className={cn(
        "bg-white rounded-2xl border-2 shadow-sm p-6",
        pipeline === "b2c" ? "border-primary-100" : "border-green-100"
      )}>
        {/* Stage indicator */}
        <div className="flex items-center gap-2 mb-5 pb-4 border-b border-gray-100">
          <span className={cn(
            "h-7 w-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0",
            pipeline === "b2c" ? "bg-primary-600" : "bg-green-600"
          )}>1</span>
          <div>
            <p className="text-xs font-bold text-gray-700">
              {pipeline === "b2c" ? "Stage 1 — Lead Received" : "Stage 1 — Order Received"}
            </p>
            <p className="text-[11px] text-gray-400">
              {pipeline === "b2c" ? "Handled by: Sales Team" : "Handled by: Sales Team"}
            </p>
          </div>
        </div>

        {pipeline === "b2c"
          ? <B2CForm onSuccess={handleSuccess} />
          : <B2BForm onSuccess={handleSuccess} />
        }
      </div>
    </div>
  );
}

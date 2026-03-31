"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  GitBranch, 
  Building2, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  ChevronRight,
  User,
  Phone,
  MapPin,
  Factory,
  CreditCard,
  FileText,
  UserCog,
  Package,
  Calculator,
  Tag,
  ChevronDown
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { saveProject, generateB2CId, generateB2BId } from "@/lib/project-store";

const TODAY = "2026-03-26";

const SOURCES = ["Referral", "Walk-in", "Online", "Cold Call", "Exhibition", "Other"];
const KW_OPTIONS = ["1kW", "2kW", "3kW", "5kW", "7.5kW", "10kW", "Custom"];
const PAYMENT_MODES = ["Cash", "Loan – Bank", "Loan – NBFC", "Government Scheme"];

const Field = ({ label, error, children, icon: Icon }) => (
  <div>
    <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 mb-2">
      {Icon && <Icon className="h-3.5 w-3.5 text-gray-400" />}
      {label}
    </label>
    {children}
    {error && (
      <div className="mt-1.5 flex items-center gap-1 text-[11px] text-red-500">
        <span>•</span>
        <span>{error}</span>
      </div>
    )}
  </div>
);

const Input = ({ 
  value, 
  onChange, 
  placeholder, 
  type = "text", 
  error, 
  className,
  ...props 
}) => (
  <input
    type={type}
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    className={cn(
      "w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white outline-none transition-all duration-200",
      "focus:ring-2 focus:ring-offset-0",
      error 
        ? "border-red-300 bg-red-50 focus:ring-red-200 focus:border-red-400" 
        : "border-gray-200 focus:ring-primary-200 focus:border-primary-400",
      className
    )}
    {...props}
  />
);

const Select = ({ 
  value, 
  onChange, 
  children, 
  error,
  className,
  ...props 
}) => (
  <select
    value={value}
    onChange={onChange}
    className={cn(
      "w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white outline-none transition-all duration-200",
      "focus:ring-2 focus:ring-offset-0",
      error 
        ? "border-red-300 bg-red-50 focus:ring-red-200 focus:border-red-400" 
        : "border-gray-200 focus:ring-primary-200 focus:border-primary-400",
      className
    )}
    {...props}
  >
    {children}
  </select>
);

const Textarea = ({ 
  value, 
  onChange, 
  placeholder, 
  rows = 3,
  className,
  ...props 
}) => (
  <textarea
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    rows={rows}
    className={cn(
      "w-full px-3.5 py-2.5 text-sm rounded-lg border border-gray-200 bg-white outline-none",
      "transition-all duration-200 focus:ring-2 focus:ring-primary-200 focus:border-primary-400 resize-none",
      className
    )}
    {...props}
  />
);

// B2C Form Component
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
  const [touched, setTouched] = useState({});

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));
  const markTouched = (k) => setTouched(prev => ({ ...prev, [k]: true }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Customer name is required";
    if (!form.phone.trim()) e.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(form.phone.trim())) e.phone = "Must be exactly 10 digits";
    if (!form.location.trim()) e.location = "Location is required";
    if (!form.kw) e.kw = "kW requirement is required";
    if (!form.source) e.source = "Please select a lead source";
    return e;
  };

  const handleBlur = (field) => {
    markTouched(field);
    const newErrors = validate();
    setErrors(newErrors);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const allTouched = {
      name: true,
      phone: true,
      location: true,
      kw: true,
      source: true,
    };
    setTouched(allTouched);
    
    const newErrors = validate();
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length === 0) {
      try {
        const id = await generateB2CId();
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

        const firestoreId = await saveProject("b2c", project);
        onSuccess("b2c", id);
      } catch (error) {
        console.error("Error submitting B2C order:", error);
        alert("Failed to save order. Please try again.");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field 
          label="Customer Name *" 
          error={touched.name && errors.name}
          icon={User}
        >
          <Input 
            value={form.name}
            onChange={e => set("name", e.target.value)}
            onBlur={() => handleBlur("name")}
            placeholder="e.g. Suresh Kumar"
            error={touched.name && errors.name}
          />
        </Field>
        
        <Field 
          label="Phone Number *" 
          error={touched.phone && errors.phone}
          icon={Phone}
        >
          <Input 
            type="tel"
            value={form.phone}
            onChange={e => set("phone", e.target.value.replace(/\D/g, '').slice(0, 10))}
            onBlur={() => handleBlur("phone")}
            placeholder="10-digit mobile number"
            error={touched.phone && errors.phone}
          />
        </Field>
        
        <Field 
          label="Location *" 
          error={touched.location && errors.location}
          icon={MapPin}
        >
          <Input 
            value={form.location}
            onChange={e => set("location", e.target.value)}
            onBlur={() => handleBlur("location")}
            placeholder="e.g. Raipur, Bilaspur, Durg..."
            error={touched.location && errors.location}
          />
        </Field>
        
        <Field 
          label="kW Requirement *" 
          error={touched.kw && errors.kw}
          icon={Calculator}
        >
          <Select 
            value={form.kw}
            onChange={e => set("kw", e.target.value)}
            onBlur={() => handleBlur("kw")}
            error={touched.kw && errors.kw}
          >
            <option value="">Select capacity</option>
            {KW_OPTIONS.map(k => <option key={k} value={k}>{k}</option>)}
          </Select>
          {form.kw === "Custom" && (
            <Input 
              type="text"
              value={form.kwCustom}
              onChange={e => set("kwCustom", e.target.value)}
              placeholder="Enter custom kW (e.g. 4.5kW)"
              className="mt-2"
            />
          )}
        </Field>
      </div>

      <Field 
        label="Lead Source *" 
        error={touched.source && errors.source}
        icon={Tag}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {SOURCES.map(s => (
            <button
              key={s}
              type="button"
              onClick={() => {
                set("source", s);
                markTouched("source");
              }}
              className={cn(
                "w-full px-3 py-2.5 text-xs font-medium rounded-lg border transition-all duration-200",
                "hover:shadow-sm",
                form.source === s
                  ? "bg-primary-600 text-white border-primary-600 shadow-sm"
                  : "bg-white text-gray-600 border-gray-200 hover:border-primary-300 hover:text-primary-700"
              )}
            >
              {s}
            </button>
          ))}
        </div>
        {touched.source && errors.source && (
          <div className="mt-1.5 flex items-center gap-1 text-[11px] text-red-500">
            <span>•</span>
            <span>{errors.source}</span>
          </div>
        )}
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Payment Mode" icon={CreditCard}>
          <Select 
            value={form.payment_mode}
            onChange={e => set("payment_mode", e.target.value)}
          >
            <option value="">Select payment mode (optional)</option>
            {PAYMENT_MODES.map(m => <option key={m} value={m}>{m}</option>)}
          </Select>
        </Field>
        
        <Field label="Assigned To" icon={UserCog}>
          <Input 
            value={form.assignedTo}
            onChange={e => set("assignedTo", e.target.value)}
            placeholder="e.g. Ravi Sharma"
          />
        </Field>
      </div>

      <Field label="Notes (optional)" icon={FileText}>
        <Textarea
          value={form.notes}
          onChange={e => set("notes", e.target.value)}
          placeholder="Any additional details about the lead..."
        />
      </Field>

      <div className="flex justify-end pt-2">
        <Button 
          type="submit" 
          className="gap-2 bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 font-medium"
        >
          <Plus className="h-4 w-4" />
          Add to B2C Pipeline
        </Button>
      </div>
    </form>
  );
}

// B2B Form Component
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
  const [touched, setTouched] = useState({});

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));
  const markTouched = (k) => setTouched(prev => ({ ...prev, [k]: true }));

  const setItem = (idx, field, value) =>
    setItems(prev => prev.map((it, i) => i === idx ? { ...it, [field]: value } : it));
  const addItem = () => setItems(prev => [...prev, { ...EMPTY_ITEM }]);
  const removeItem = (idx) => {
    if (items.length > 1) {
      setItems(prev => prev.filter((_, i) => i !== idx));
    }
  };

  const orderValue = useMemo(() => {
    return items.reduce((sum, it) => {
      const q = parseFloat(it.qty) || 0;
      const p = parseFloat(it.price) || 0;
      return sum + q * p;
    }, 0);
  }, [items]);

  const validate = () => {
    const e = {};
    if (!form.companyName.trim()) e.companyName = "Company name is required";
    if (!form.phone.trim()) e.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(form.phone.trim())) e.phone = "Must be exactly 10 digits";
    
    const filledItems = items.filter(it => it.product.trim());
    if (filledItems.length === 0) e.items = "Please add at least one item";
    
    return e;
  };

  const handleBlur = (field) => {
    markTouched(field);
    const newErrors = validate();
    setErrors(newErrors);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const allTouched = {
      companyName: true,
      phone: true,
      items: true,
    };
    setTouched(allTouched);
    
    const newErrors = validate();
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length === 0) {
      try {
        const id = await generateB2BId();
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

        const firestoreId = await saveProject("b2b", project);
        onSuccess("b2b", id);
      } catch (error) {
        console.error("Error submitting B2B order:", error);
        alert("Failed to save order. Please try again.");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field 
          label="Company Name *" 
          error={touched.companyName && errors.companyName}
          icon={Factory}
        >
          <Input 
            value={form.companyName}
            onChange={e => set("companyName", e.target.value)}
            onBlur={() => handleBlur("companyName")}
            placeholder="e.g. Chhattisgarh Solar Traders"
            error={touched.companyName && errors.companyName}
          />
        </Field>
        
        <Field label="Contact Person" icon={User}>
          <Input 
            value={form.contactPerson}
            onChange={e => set("contactPerson", e.target.value)}
            placeholder="e.g. Ramesh Gupta"
          />
        </Field>
        
        <Field 
          label="Phone Number *" 
          error={touched.phone && errors.phone}
          icon={Phone}
        >
          <Input 
            type="tel"
            value={form.phone}
            onChange={e => set("phone", e.target.value.replace(/\D/g, '').slice(0, 10))}
            onBlur={() => handleBlur("phone")}
            placeholder="10-digit mobile number"
            error={touched.phone && errors.phone}
          />
        </Field>
        
        <Field label="Assigned To" icon={UserCog}>
          <Input 
            value={form.assignedTo}
            onChange={e => set("assignedTo", e.target.value)}
            placeholder="e.g. Sales Team"
          />
        </Field>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-600">
            <Package className="h-3.5 w-3.5 text-gray-400" />
            Order Items *
          </label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addItem}
            className="gap-1.5 text-green-600 hover:text-green-700 hover:border-green-300"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Item
          </Button>
        </div>

        <div className="rounded-xl border border-gray-200 overflow-hidden bg-white">
          <div className="grid grid-cols-12 gap-0 bg-gray-50 border-b border-gray-200 px-3.5 py-2.5">
            <span className="col-span-5 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Product</span>
            <span className="col-span-2 text-[11px] font-bold text-gray-500 uppercase tracking-wider text-center">QTY</span>
            <span className="col-span-4 text-[11px] font-bold text-gray-500 uppercase tracking-wider text-right">Unit Price</span>
            <span className="col-span-1" />
          </div>
          
          {items.map((item, idx) => (
            <div 
              key={idx} 
              className="grid grid-cols-12 gap-2 px-3.5 py-2.5 border-b border-gray-100 last:border-0 items-center hover:bg-gray-50 transition-colors"
            >
              <input
                className="col-span-5 px-2.5 py-1.5 text-sm rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-200"
                placeholder="Product name"
                value={item.product}
                onChange={e => setItem(idx, "product", e.target.value)}
              />
              <input
                className="col-span-2 px-2.5 py-1.5 text-sm rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-200 text-center"
                placeholder="0"
                type="number"
                min="1"
                value={item.qty}
                onChange={e => setItem(idx, "qty", e.target.value)}
              />
              <input
                className="col-span-4 px-2.5 py-1.5 text-sm rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-200 text-right"
                placeholder="0.00"
                type="number"
                min="0"
                step="0.01"
                value={item.price}
                onChange={e => setItem(idx, "price", e.target.value)}
              />
              <button
                type="button"
                onClick={() => removeItem(idx)}
                disabled={items.length === 1}
                className={cn(
                  "col-span-1 flex justify-center p-1.5 rounded-md transition-colors",
                  items.length === 1 
                    ? "text-gray-300 cursor-not-allowed" 
                    : "text-red-400 hover:text-red-600 hover:bg-red-50"
                )}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        {touched.items && errors.items && (
          <div className="mt-1.5 flex items-center gap-1 text-[11px] text-red-500">
            <span>•</span>
            <span>{errors.items}</span>
          </div>
        )}

        {orderValue > 0 && (
          <div className="mt-3 flex justify-end items-center gap-2">
            <span className="text-sm font-medium text-gray-500">Order Total:</span>
            <span className="text-xl font-bold text-gray-900">₹{orderValue.toLocaleString("en-IN")}</span>
          </div>
        )}
      </div>

      <Field label="Notes (optional)" icon={FileText}>
        <Textarea
          value={form.notes}
          onChange={e => set("notes", e.target.value)}
          placeholder="Any additional details about the order..."
        />
      </Field>

      <div className="flex justify-end pt-2">
        <Button 
          type="submit" 
          className="gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 font-medium"
        >
          <Plus className="h-4 w-4" />
          Add to B2B Pipeline
        </Button>
      </div>
    </form>
  );
}

export default function AddProjectPage() {
  const router = useRouter();
  const [pipeline, setPipeline] = useState("b2c");
  const [success, setSuccess] = useState(null);

  const handleSuccess = (type, id) => {
    setSuccess({ type, id });
  };

  const handleToggle = (newPipeline) => {
    setPipeline(newPipeline);
  };

  if (success) {
    return (
      <div className="max-w-lg mx-auto mt-16 text-center">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-10">
          <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Order Added Successfully!</h2>
          <p className="text-sm text-gray-500 mb-1">
            Order <span className="font-mono font-semibold text-gray-700">{success.id}</span> has been added
          </p>
          <p className="text-xs text-gray-400 mb-8">
            {success.type === "b2c" ? "B2C Pipeline — Stage 1: Lead Received" : "B2B Pipeline — Stage 1: Order Received"}
          </p>
          <div className="flex gap-3 justify-center">
            <Button
              variant="outline"
              onClick={() => { setSuccess(null); }}
              className="gap-2 hover:bg-gray-50"
            >
              <Plus className="h-4 w-4" />
              Add Another Order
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
    <div className="max-w-3xl mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Add New Order</h1>
        <p className="text-sm text-gray-500">Enter order details to add it into the pipeline at Stage 1</p>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-3 px-4 py-3 rounded-xl border border-gray-200 bg-white shadow-sm hover:bg-gray-50 transition-all duration-200 mb-6">
            <div className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0">
              {pipeline === "b2c" ? (
                <GitBranch className="h-4 w-4 text-primary-600" />
              ) : (
                <Building2 className="h-4 w-4 text-green-600" />
              )}
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-gray-900">
                {pipeline === "b2c" ? "B2C — Individual/Residential" : "B2B — Business/Bulk Order"}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {pipeline === "b2c" ? "Residential solar installations" : "Bulk business orders"}
              </p>
            </div>
            <ChevronDown className="h-4 w-4 text-gray-400 ml-2" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-80">
          <DropdownMenuLabel className="text-sm font-semibold text-gray-900 px-3 py-2">
            Select Order Type
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={() => handleToggle("b2c")}
            className="px-3 py-2.5 gap-3 cursor-pointer"
          >
            <div className="h-8 w-8 rounded-lg bg-primary-50 flex items-center justify-center shrink-0">
              <GitBranch className="h-4 w-4 text-primary-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">B2C — Individual/Residential</p>
              <p className="text-xs text-gray-500">Residential solar installations • Lead to Subsidy</p>
            </div>
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => handleToggle("b2b")}
            className="px-3 py-2.5 gap-3 cursor-pointer"
          >
            <div className="h-8 w-8 rounded-lg bg-green-50 flex items-center justify-center shrink-0">
              <Building2 className="h-4 w-4 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">B2B — Business/Bulk Order</p>
              <p className="text-xs text-gray-500">Bulk orders • Order to Delivery</p>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <div className={cn(
        "relative bg-white rounded-2xl border-2 shadow-sm p-6 overflow-hidden",
        "transition-all duration-300",
        pipeline === "b2c" 
          ? "border-primary-100" 
          : "border-green-100"
      )}>
        <div className={cn(
          "absolute top-0 left-0 right-0 h-1",
          pipeline === "b2c" ? "bg-primary-600" : "bg-green-600"
        )} />
        
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
          <div className={cn(
            "h-9 w-9 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0",
            pipeline === "b2c" ? "bg-primary-600" : "bg-green-600"
          )}>
            1
          </div>
          <div>
            <p className="text-sm font-bold text-gray-700">
              {pipeline === "b2c" ? "Stage 1 — Lead Received" : "Stage 1 — Order Received"}
            </p>
            <p className="text-xs text-gray-400">
              Handled by: Sales Team • Est. completion: 3 days
            </p>
          </div>
        </div>

        {pipeline === "b2c" ? (
          <B2CForm onSuccess={handleSuccess} />
        ) : (
          <B2BForm onSuccess={handleSuccess} />
        )}
      </div>
    </div>
  );
}

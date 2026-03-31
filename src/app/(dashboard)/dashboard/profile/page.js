"use client";

import { useState, useEffect } from "react";
import { User, Mail, Phone, MapPin, Shield, Camera, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function ProfilePage() {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    role: "Admin",
  });

  useEffect(() => {
    const fetchUserData = async () => {
      if (user) {
        const userDoc = await getDoc(doc(db, "Admin", user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setForm({
            name: `${userData.firstName || ""} ${userData.lastName || ""}`.trim(),
            email: user.email || "",
            phone: userData.phone || "",
            location: userData.location || "",
            role: "Admin",
          });
        } else {
          setForm({
            name: user.displayName || "User",
            email: user.email || "",
            phone: "",
            location: "",
            role: "Admin",
          });
        }
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user]);

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user) return;

    setSaved(true);
    
    const nameParts = form.name.split(" ");
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";

    const userRef = doc(db, "Admin", user.uid);
    const userDoc = await getDoc(userRef);
    const existingData = userDoc.exists() ? userDoc.data() : {};

    await setDoc(userRef, {
      ...existingData,
      firstName,
      lastName,
      phone: form.phone,
      location: form.location,
      updatedAt: new Date().toISOString(),
    });

    setTimeout(() => setSaved(false), 3000);
  };

  const Field = ({ label, icon: Icon, field, type = "text", disabled }) => (
    <div>
      <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-widest">{label}</label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type={type}
          value={form[field]}
          onChange={e => !disabled && set(field, e.target.value)}
          disabled={disabled}
          className={cn(
            "w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border outline-none transition-colors",
            disabled
              ? "bg-gray-50 text-gray-400 border-gray-100 cursor-not-allowed"
              : "bg-white border-gray-200 focus:ring-2 focus:ring-primary-200 focus:border-primary-400"
          )}
        />
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your personal information</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="text-center text-gray-500">Loading profile...</div>
        </div>
      </div>
    );
  }

  const getInitials = (name) => {
    if (!name) return "U";
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your personal information</p>
      </div>

      {/* Avatar card */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-5 flex items-center gap-5">
        <div className="relative">
          <div className="h-20 w-20 rounded-full bg-primary-600 flex items-center justify-center text-white text-2xl font-bold">
            {getInitials(form.name)}
          </div>
          <button className="absolute bottom-0 right-0 h-7 w-7 bg-white rounded-full border border-gray-200 shadow-sm flex items-center justify-center hover:bg-gray-50 transition-colors">
            <Camera className="h-3.5 w-3.5 text-gray-500" />
          </button>
        </div>
        <div>
          <p className="text-lg font-bold text-gray-900">{form.name || "User"}</p>
          <p className="text-sm text-gray-500">{form.email}</p>
          <span className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold border border-indigo-200">
            <Shield className="h-3 w-3" />
            {form.role} — All Access
          </span>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-gray-200 p-6">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-5">Personal Details</p>
        <div className="space-y-4">
          <Field label="Full Name" icon={User} field="name" />
          <Field label="Email Address" icon={Mail} field="email" type="email" disabled />
          <Field label="Phone Number" icon={Phone} field="phone" type="tel" />
          <Field label="Location" icon={MapPin} field="location" />
          <Field label="Role" icon={Shield} field="role" disabled />
        </div>

        <div className="mt-6 flex items-center justify-between">
          {saved && (
            <span className="flex items-center gap-1.5 text-sm text-green-600 font-medium">
              <CheckCircle2 className="h-4 w-4" /> Changes saved
            </span>
          )}
          <div className="ml-auto">
            <Button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white px-6">
              Save Changes
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

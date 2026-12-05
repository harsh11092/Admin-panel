
import { useRef, useState } from "react";
import {
  User, Mail, Phone, Building2, Briefcase, Save, RotateCcw,
  Bell, CalendarClock, MessageSquare, HardDrive, Sun, ShieldCheck,
  Download, Upload, Camera, X,
} from "lucide-react";
import { get, set, readImageFile } from "../utils/localStorage";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const defaultProfile = {
  fullName: "Harsh",
  email: "",
  phone: "",
  institution: "EduHub",
  role: "Administrator",
  bio: "",
  photo: "",
  updatedAt: null,
};

const defaultPreferences = {
  emailNotifications: true,
  weeklyDigest: true,
  smsAlerts: false,
  autoSave: true,
};

const preferenceList = [
  {
    key: "emailNotifications",
    icon: Bell,
    label: "Email Notifications",
    description: "Get alerts when a new student or batch is added",
  },
  {
    key: "weeklyDigest",
    icon: CalendarClock,
    label: "Weekly Digest",
    description: "A summary of enrollments delivered every Monday",
  },
  {
    key: "smsAlerts",
    icon: MessageSquare,
    label: "SMS Alerts",
    description: "Receive batch reminders on your phone",
  },
  {
    key: "autoSave",
    icon: HardDrive,
    label: "Auto-save Drafts",
    description: "Keep half-filled forms in local storage",
  },
];

export default function Settings() {
  const [form, setForm] = useState(() => ({
    ...defaultProfile,
    ...get("profile", {}),
  }));

  const [lastUpdated, setLastUpdated] = useState(
    () => get("profile", defaultProfile).updatedAt
  );

  const [preferences, setPreferences] = useState(() => ({
    ...defaultPreferences,
    ...get("preferences", {}),
  }));

  const [saving, setSaving] = useState(false);

  // Admin profile photo upload ke liye
  const photoInputRef = useRef(null);

  const counts = {
    students: get("students").length,
    courses: get("courses").length,
    batches: get("batches").length,
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Photo select hone par chhota karke form me rakho (Save par save hogi)
  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    try {
      const photo = await readImageFile(file, 320);
      setForm((current) => ({ ...current, photo }));
    } catch {
      toast.error("Photo add nahi ho saki - doosri image try karein");
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);

    if (!form.fullName.trim() || !form.email.trim()) {
      toast.error("Name and email are required");
      setSaving(false);
      return;
    }

    const updatedProfile = {
      ...form,
      updatedAt: new Date().toISOString(),
    };

    set("profile", updatedProfile);
    setForm(updatedProfile);
    setLastUpdated(updatedProfile.updatedAt);

    toast.success("Settings updated successfully!");
    setSaving(false);
  };

  const handleReset = () => {
    const savedProfile = {
      ...defaultProfile,
      ...get("profile", {}),
    };

    setForm(savedProfile);
    toast.info("Changes discarded");
  };

  const handleToggle = (key) => {
    const next = { ...preferences, [key]: !preferences[key] };

    setPreferences(next);
    set("preferences", next);
  };

  const handleExport = () => {
    const payload = {
      students: get("students"),
      courses: get("courses"),
      batches: get("batches"),
      profile: get("profile", defaultProfile),
      preferences: get("preferences", defaultPreferences),
    };

    const blob = new Blob(
      [JSON.stringify(payload, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `eduhub-backup-${new Date().toISOString().slice(0, 10)}.json`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success("Backup file downloaded");
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const payload = JSON.parse(String(reader.result));

        if (
          !payload ||
          !Array.isArray(payload.students) ||
          !Array.isArray(payload.courses) ||
          !Array.isArray(payload.batches)
        ) {
          toast.error("This file is not a valid backup");
          return;
        }

        set("students", payload.students);
        set("courses", payload.courses);
        set("batches", payload.batches);
        set("profile", {
          ...defaultProfile,
          ...(payload.profile || {}),
        });
        set("preferences", {
          ...defaultPreferences,
          ...(payload.preferences || {}),
        });

        toast.success("Backup restored, reloading...");
        setTimeout(() => window.location.reload(), 900);
      } catch (error) {
        console.error("Error restoring backup:", error);
        toast.error("This file is not a valid backup");
      }
    };

    reader.readAsText(file);
  };

  const initials =
    form.fullName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "A";

  const inputClass =
    "w-full px-4 py-3 rounded-xl glass-input text-sm transition";

  return (
    <div className="max-w-5xl space-y-6">
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />

      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink-950">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Update your profile details and account preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Profile form */}
          <form onSubmit={handleSave} className="glass-card rounded-2xl p-6 md:p-8">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-ink-950">Profile Information</h2>
              <p className="text-sm text-slate-500 mt-1">
                These details are used across your admin panel
              </p>
            </div>

            {/* Profile photo */}
            <div className="flex items-center gap-5 mb-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-accent-500 flex items-center justify-center text-white text-2xl font-bold overflow-hidden">
                  {form.photo ? (
                    <img
                      src={form.photo}
                      alt={form.fullName || "Admin"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  title="Add / change photo"
                  className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-accent-500 text-white border-2 border-white hover:bg-accent-400 transition"
                >
                  <Camera size={14} />
                </button>
              </div>
              <div>
                <p className="text-sm font-medium text-ink-950">Profile Photo</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Dashboard ke top bar aur sidebar me dikhti hai
                </p>
                {form.photo && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, photo: "" })}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-rose-500 hover:text-rose-600"
                  >
                    <X size={13} />
                    Remove photo
                  </button>
                )}
              </div>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoChange}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Harsh"
                    className={`pl-10 ${inputClass}`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                  Email *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="harsh@eduhub.com"
                    className={`pl-10 ${inputClass}`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                  Phone
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 90000 00000"
                    className={`pl-10 ${inputClass}`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                  Institution
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    name="institution"
                    value={form.institution}
                    onChange={handleChange}
                    placeholder="EduHub"
                    className={`pl-10 ${inputClass}`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                  Role
                </label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <select
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    className={`pl-10 ${inputClass}`}
                  >
                    <option value="Administrator">Administrator</option>
                    <option value="Manager">Manager</option>
                    <option value="Trainer">Trainer</option>
                    <option value="Coordinator">Coordinator</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-slate-600 mb-2">
                About
              </label>
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleChange}
                rows="3"
                placeholder="Short note about your role..."
                className={`${inputClass} resize-none`}
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row gap-3 pt-6 mt-6 border-t border-mist-200">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-mist-200 bg-mist-50 text-slate-600 font-medium hover:bg-mist-100 hover:text-ink-950 transition"
              >
                <RotateCcw size={16} />
                Reset
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-accent-500 text-white font-semibold hover:bg-accent-400 hover:shadow-[0_14px_28px_-16px_rgba(13,59,56,0.85)] transition disabled:opacity-50"
              >
                <Save size={16} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>

          {/* Preferences */}
          <div className="glass-card rounded-2xl p-6 md:p-8">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-ink-950">Notifications & Preferences</h2>
              <p className="text-sm text-slate-500 mt-1">
                Choose how the dashboard keeps you informed
              </p>
            </div>

            <div className="divide-y divide-mist-200">
              {preferenceList.map(({ key, icon: Icon, label, description }) => {
                const isOn = preferences[key];

                return (
                  <div key={key} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                    <div className="flex items-start gap-3">
                      <div className="rounded-xl border border-mist-200 bg-mist-50 p-2.5">
                        <Icon className="w-4 h-4 text-accent-200" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-ink-950">{label}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{description}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={isOn}
                      aria-label={label}
                      onClick={() => handleToggle(key)}
                      className={`relative h-6 w-11 shrink-0 rounded-full border transition ${
                        isOn
                          ? "bg-accent-500 border-accent-500"
                          : "bg-mist-200 border-mist-200"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 h-4.5 w-4.5 rounded-full transition-transform duration-200 ${
                          isOn ? "translate-x-5 bg-white" : "bg-white"
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Side column */}
        <div className="space-y-6">
          {/* Account summary */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-accent-500 flex items-center justify-center text-white text-2xl font-bold shadow-[0_14px_30px_-16px_rgba(13,59,56,0.9)] overflow-hidden">
                {form.photo ? (
                  <img
                    src={form.photo}
                    alt={form.fullName || "Admin"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  initials
                )}
              </div>
              <p className="mt-4 text-lg font-semibold text-ink-950">{form.fullName || "Harsh"}</p>
              <p className="text-sm text-slate-500">{form.role}</p>
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-mint-200 bg-mint-100 px-3 py-1 text-xs font-medium text-accent-200">
                <ShieldCheck size={13} />
                Active account
              </span>
            </div>

            <div className="mt-6 space-y-3 border-t border-mist-200 pt-6 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Email</span>
                <span className="text-ink-950 truncate max-w-[60%]">{form.email || "—"}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Phone</span>
                <span className="text-ink-950">{form.phone || "—"}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">Institution</span>
                <span className="text-ink-950 truncate max-w-[60%]">{form.institution || "—"}</span>
              </div>
            </div>

            {lastUpdated && (
              <p className="mt-6 text-xs text-slate-500">
                Last updated {new Date(lastUpdated).toLocaleString()}
              </p>
            )}
          </div>

          {/* Appearance */}
          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-ink-950">Appearance</h2>
            <p className="text-sm text-slate-400 mt-1">Dashboard theme</p>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-mint-200 bg-mint-100 px-4 py-3">
              <div className="flex items-center gap-3">
                <Sun className="w-4 h-4 text-accent-200" />
                <div>
                  <p className="text-sm font-medium text-ink-950">Mint Light</p>
                  <p className="text-xs text-slate-400">Light, default theme</p>
                </div>
              </div>
              <span className="rounded-full bg-accent-500 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                Active
              </span>
            </div>
          </div>

          {/* Data & Backup */}
          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-ink-950">Data & Backup</h2>
            <p className="text-sm text-slate-500 mt-1">
              Records are saved in this browser. Keep a backup file so nothing is ever lost.
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                { label: "Students", value: counts.students },
                { label: "Courses", value: counts.courses },
                { label: "Batches", value: counts.batches },
              ].map(({ label, value }) => (
                <div key={label} className="rounded-xl border border-mist-200 bg-mist-50 px-2 py-3">
                  <p className="text-lg font-semibold text-ink-950">{value}</p>
                  <p className="text-[11px] text-slate-400">{label}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2">
              <button
                type="button"
                onClick={handleExport}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-mist-200 bg-mist-50 text-sm font-medium text-slate-600 hover:bg-mist-100 hover:text-ink-950 transition"
              >
                <Download size={16} />
                Export Backup
              </button>
              <label className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-mint-200 bg-mint-100 text-sm font-medium text-accent-200 hover:bg-mint-200/70 transition cursor-pointer">
                <Upload size={16} />
                Restore Backup
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImport}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

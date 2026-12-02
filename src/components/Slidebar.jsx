
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Users, BookOpen, CalendarDays,
  Clock, Settings, LogOut, HelpCircle
} from "lucide-react";

// Greeting text based on the visitor's current time
function getGreeting(hour) {
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  if (hour < 21) return "Good Evening";
  return "Good Night";
}

export default function Slidebar() {
  const [active, setActive] = useState("Dashboard");
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const menu = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Students", icon: Users },
    { name: "Course & Batch", icon: BookOpen },
  ];

  return (
    <aside className="w-72 h-screen glass-panel border-r text-slate-500 flex flex-col px-6 py-6 overflow-y-auto">

      {/* Logo */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-accent-500 flex items-center justify-center shadow-[0_12px_24px_-14px_rgba(13,59,56,0.9)]">
          <span className="text-white font-bold text-lg">E</span>
        </div>
        <div>
          <h1 className="text-xl font-semibold text-ink-950 tracking-tight">EduHub</h1>
          <p className="text-xs text-slate-400">Management</p>
        </div>
      </div>

      {/* Date and Time */}
      <div className="rounded-2xl border border-mint-200 bg-mint-100/70 p-4 mb-8">
        <p className="text-sm text-ink-900 font-medium">{getGreeting(now.getHours())}</p>
        <div className="flex items-center gap-2 mt-3 text-xs text-slate-500">
          <CalendarDays size={14} />
          {now.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" })}
        </div>
        <div className="flex items-center gap-2 mt-2 text-sm text-accent-200 font-medium tabular-nums">
          <Clock size={14} />
          {now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
        </div>
      </div>

      {/* Navigation */}
      <p className="text-[11px] uppercase text-slate-400 mb-4 px-2 font-semibold tracking-[0.18em]">Main Menu</p>

      <nav className="space-y-1.5 mb-8 flex-1">
        {menu.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.name;
          return (
            <button
              key={item.name}
              onClick={() => setActive(item.name)}
              className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                isActive
                  ? "bg-accent-500 text-white shadow-[0_16px_30px_-20px_rgba(13,59,56,0.95)]"
                  : "text-slate-500 hover:text-ink-950 hover:bg-mist-100"
              }`}
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                  isActive ? "bg-white/15 text-white" : "bg-mist-100 text-slate-500 group-hover:bg-white"
                }`}
              >
                <Icon size={16} />
              </span>
              <span className="text-sm font-medium">{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* Additional Menu */}
      <div className="border-t border-mist-200 pt-4 mb-6">
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-500 hover:text-ink-950 hover:bg-mist-100 transition text-sm">
          <Settings size={16} />
          Settings & Preferences
        </button>
      </div>

      {/* Bottom Actions */}
      <div className="border-t border-mist-200 pt-4 space-y-2">
        {/* User Info Section */}
        <div className="rounded-xl border border-mist-200 bg-mist-50 p-3 mb-4">
          <p className="text-xs text-slate-400 mb-2">Logged in as</p>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-accent-500 flex items-center justify-center text-white text-xs font-bold">
              A
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-ink-950 truncate">Harsh</p>
              <p className="text-xs text-slate-400 truncate">harsh@eduhub.com</p>
            </div>
          </div>
        </div>

        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-500 hover:text-ink-950 hover:bg-mist-100 transition">
          <HelpCircle size={16} />
          <span className="text-sm">Help & Information</span>
        </button>
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-500 hover:text-ink-950 hover:bg-mist-100 transition">
          <Settings size={16} />
          <span className="text-sm">Setting</span>
        </button>
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-500 hover:text-rose-500 hover:bg-rose-50 transition">
          <LogOut size={16} />
          <span className="text-sm">Logout</span>
        </button>
      </div>
    </aside>
  );
}

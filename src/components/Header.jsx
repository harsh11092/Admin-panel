
import { useState } from "react";
import {Search,SlidersHorizontal,Bell,Plus,X,UserCircle,} from "lucide-react";

export default function Header() {
  const [search, setSearch] = useState("");

  return (
    <header className="w-full bg-white/85 backdrop-blur-xl border-b border-mist-200 px-6 py-5 md:px-8">
      {/* //header */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

        {/* // page tittle */}
        <div>
          <h1 className="text-2xl font-semibold text-ink-950">
            Students
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage students and monitor your learning platform
          </p>
        </div>

        
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="flex items-center rounded-full border border-mist-200
                          bg-mist-100/70 px-4 py-2 focus-within:border-accent-500/35 focus-within:bg-white transition">
            <Search size={18} className="text-slate-400" />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-32 bg-transparent text-sm text-ink-950 outline-none
                         placeholder:text-slate-400 md:w-48"
            />
            <button className="border-l border-mist-300 pl-3 text-slate-400">
              <SlidersHorizontal size={18} />
            </button>
          </div>

          
          <button className="relative rounded-lg p-2 text-slate-500
                             hover:bg-mist-100 transition">
            <Bell size={20} />
            <span className="absolute right-1 top-1 h-2 w-2 rounded-full
                             bg-blush-200 ring-2 ring-white" />
          </button>

          
          <button className="flex h-10 w-10 items-center justify-center
                             overflow-hidden rounded-full bg-mist-50
                             border border-mist-200">
            <UserCircle size={24} className="text-accent-300" />
          </button>
        </div>
      </div>

      
      <div className="mt-6 flex flex-col gap-3 sm:flex-row
                      sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-ink-900">
            Good Morning, Admin 👋
          </p>
            <p className="text-xs text-slate-400">
              {new Date().toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </p>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 rounded-xl border
                             border-mist-200 bg-mist-50 px-4 py-2 text-sm text-slate-600
                             hover:bg-mist-100 hover:text-ink-950 transition">
            <X size={16} />
            Cancel
          </button>

          <button className="flex items-center gap-2 rounded-xl bg-accent-500
                             px-4 py-2 text-sm font-semibold text-white
                             hover:bg-accent-400 transition">
            <Plus size={16} />
            Add Student
          </button>
        </div>
      </div>
    </header>
  );
}

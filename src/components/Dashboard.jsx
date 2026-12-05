import { useState, useEffect, useRef, Suspense } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { LogOut, Menu, X, LayoutDashboard, Users, BookOpen, Heart, Settings, HelpCircle, Bell, Search, ChevronLeft, ChevronRight, ChevronDown, Database, Camera, CalendarCheck } from "lucide-react";
import { authAPI, readImageFile, set } from "../utils/localStorage";
import adminLogo from "../images/adminlogo.png";
import { useProfile } from "../hooks/useLocalStorage";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Students", path: "/students", icon: Users },
  { label: "Student Data", path: "/student-data", icon: Database },
  { label: "Courses", path: "/courses", icon: BookOpen },
  { label: "Batches", path: "/batches", icon: Heart },
  { label: "Attendance", path: "/attendance", icon: CalendarCheck },
];

// Visitor ke current time ke hisaab se greeting
function getGreeting(hour) {
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  if (hour < 21) return "Good Evening";
  return "Good Night";
}

export default function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  // Mobile par sidebar band shuru hota hai, desktop par hamesha visible
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Desktop par sidebar chhota (sirf icons) ya poora (icons + labels)
  const [collapsed, setCollapsed] = useState(false);
  const [now, setNow] = useState(new Date());
  // Top bar ke profile logo ka dropdown menu (settings, help, logout)
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  // Admin photo change karne ke liye hidden input
  const photoInputRef = useRef(null);

  // Collapse sirf desktop par lagta hai, mobile drawer hamesha poora khulta hai
  const hideWhenCollapsed = collapsed ? "md:hidden" : "";

  // Profile hook Settings page ke save ke baad apne aap update ho jata hai
  const profile = useProfile();
  const displayName = profile.fullName || "Admin";
  const displayRole = profile.role || "Administrator";
  const avatarLetter = displayName[0].toUpperCase();

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Profile menu bahar click ya Escape dabane par band ho jata hai
  useEffect(() => {
    if (!menuOpen) return;

    function handleOutsideClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  // Admin photo dashboard se hi badal do (Settings me bhi hai)
  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    try {
      const photo = await readImageFile(file, 320);

      // Purani profile values ke upar sirf photo badlo
      set("profile", { ...profile, photo });
      toast.success("Profile photo updated");
    } catch {
      toast.error("Photo add nahi ho saki - doosri image try karein");
    }
  };

  const handleLogout = () => {
    Swal.fire({
      title: "Logout?",
      text: "Are you sure you want to logout?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#0d3b38",
      cancelButtonColor: "#6b7d7b",
      confirmButtonText: "Yes, logout",
      cancelButtonText: "Cancel",
      background: "#ffffff",
      color: "#0a2b2a",
    }).then((result) => {
      if (result.isConfirmed) {
        authAPI.logout();
        toast.success("Logged out successfully!");
        setTimeout(() => navigate("/login"), 1000);
      }
    });
  };

  return (
    <div className="min-h-screen bg-mist-100 text-slate-600 flex flex-row relative">
      {/* Ambient pastel wash */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-mint-200/35 blur-[140px]" />
        <div className="absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-aqua-200/30 blur-[160px]" />
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink-950/30 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 z-50 h-screen glass-panel border-r flex flex-col transition-all duration-300 ${
          collapsed ? "w-72 md:w-20" : "w-72"
        } ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        {/* Sidebar open / close toggle - desktop only, right edge par chipka hua */}
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Open sidebar" : "Close sidebar"}
          title={collapsed ? "Open sidebar" : "Close sidebar"}
          className="hidden md:flex absolute -right-3.5 top-6 z-50 h-7 w-7 items-center justify-center rounded-full border border-mist-200 bg-white text-slate-500 shadow-[0_10px_24px_-14px_rgba(10,43,42,0.8)] transition hover:border-mist-300 hover:text-ink-950"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>

        <div className={`flex min-h-0 flex-1 flex-col overflow-y-auto py-6 ${collapsed ? "px-6 md:px-3" : "px-6"}`}>
          {/* Logo */}
          <div className={`flex items-center mb-8 ${collapsed ? "md:justify-center" : "justify-between"}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-mist-200 p-1 flex items-center justify-center overflow-hidden shadow-[0_12px_24px_-14px_rgba(13,59,56,0.9)]">
                <img
                  src={adminLogo}
                  alt="EduHub logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className={hideWhenCollapsed}>
                <h1 className="text-xl font-semibold text-ink-950 tracking-tight">EduHub</h1>
                <p className="text-xs text-slate-400">Management</p>
              </div>
            </div>
            <button className="md:hidden text-slate-400 hover:text-ink-950" onClick={() => setSidebarOpen(false)}>
              <X size={20} />
            </button>
          </div>

          {/* Greeting + live clock */}
          <div className={`rounded-2xl border border-mint-200 bg-mint-100/70 p-4 mb-8 ${hideWhenCollapsed}`}>
            <p className="text-sm text-ink-900 font-medium">{getGreeting(now.getHours())}</p>
            <div className="mt-2 flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-500">
                {now.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" })}
              </span>
              <span className="font-medium text-accent-200 tabular-nums">
                {now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
              </span>
            </div>
          </div>

          {/* Main Navigation */}
          <p className={`text-[11px] uppercase text-slate-400 mb-4 px-2 font-semibold tracking-[0.18em] ${hideWhenCollapsed}`}>Main Menu</p>
          <nav className="space-y-1.5 mb-8 flex-1">
            {navItems.map(({ label, path, icon: Icon }) => {
              // Detail / edit pages par bhi parent menu highlight rahe
              const isActive =
                location.pathname === path ||
                location.pathname.startsWith(`${path}/`);
              return (
                <button
                  key={label}
                  title={label}
                  onClick={() => {
                    navigate(path);
                    setSidebarOpen(false);
                  }}
                  className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition duration-200 ${
                    collapsed ? "md:justify-center md:px-0" : ""
                  } ${
                    isActive
                      ? "bg-accent-500 text-white shadow-[0_16px_30px_-20px_rgba(13,59,56,0.95)]"
                      : "text-slate-500 hover:bg-mist-100 hover:text-ink-950"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                      isActive
                        ? "bg-white/15 text-white"
                        : `bg-mist-100 text-slate-500 group-hover:bg-white ${
                            collapsed ? "md:bg-transparent md:group-hover:bg-transparent" : ""
                          }`
                    }`}
                  >
                    <Icon size={16} />
                  </span>
                  <span className={`text-sm font-medium ${hideWhenCollapsed}`}>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Additional Menu */}
          <div className="border-t border-mist-200 pt-4 mb-6">
            <button
              title="Settings & Preferences"
              onClick={() => {
                navigate("/settings");
                setSidebarOpen(false);
              }}
              className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition duration-200 ${
                collapsed ? "md:justify-center md:px-0" : ""
              } ${
                location.pathname === "/settings"
                  ? "bg-accent-500 text-white shadow-[0_16px_30px_-20px_rgba(13,59,56,0.95)]"
                  : "text-slate-500 hover:bg-mist-100 hover:text-ink-950"
              }`}
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                  location.pathname === "/settings"
                    ? "bg-white/15 text-white"
                    : `bg-mist-100 text-slate-500 group-hover:bg-white ${
                        collapsed ? "md:bg-transparent md:group-hover:bg-transparent" : ""
                      }`
                }`}
              >
                <Settings size={16} />
              </span>
              <span className={`text-sm font-medium ${hideWhenCollapsed}`}>Settings & Preferences</span>
            </button>
          </div>

          {/* Bottom Actions */}
          <div className="border-t border-mist-200 pt-4 space-y-2">
            {/* User Info Section */}
            <div
              className={`rounded-xl border border-mist-200 bg-mist-50 p-3 mb-4 ${
                collapsed ? "md:flex md:items-center md:justify-center md:p-2" : ""
              }`}
            >
              <p className={`text-xs text-slate-400 mb-2 ${hideWhenCollapsed}`}>Logged in as</p>
              <div className="flex items-center gap-2">
                <div
                  title={displayName}
                  className="w-8 h-8 shrink-0 rounded-full bg-accent-500 flex items-center justify-center text-white text-xs font-bold overflow-hidden"
                >
                  {profile.photo ? (
                    <img
                      src={profile.photo}
                      alt={displayName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    avatarLetter
                  )}
                </div>
                <div className={`flex-1 min-w-0 ${hideWhenCollapsed}`}>
                  <p className="text-sm font-medium text-ink-950 truncate">{displayName}</p>
                  <p className="text-xs text-slate-400 truncate">{profile.email}</p>
                </div>
              </div>
            </div>

            <button
              title="Help & Information"
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-500 hover:text-ink-950 hover:bg-mist-100 transition duration-200 ${
                collapsed ? "md:justify-center md:px-0" : ""
              }`}
            >
              <HelpCircle size={16} />
              <span className={`text-sm ${hideWhenCollapsed}`}>Help & Information</span>
            </button>
            <button
              onClick={handleLogout}
              title="Logout"
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-500 hover:text-rose-500 hover:bg-rose-50 transition duration-200 ${
                collapsed ? "md:justify-center md:px-0" : ""
              }`}
            >
              <LogOut size={16} />
              <span className={`text-sm ${hideWhenCollapsed}`}>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="relative z-10 min-w-0 flex-1 flex flex-col h-screen">
        {/* Top Bar - relative z-30 taaki profile dropdown page content ke upar dikhe */}
        <div className="relative z-30 bg-white/85 backdrop-blur-xl border-b border-mist-200 px-4 md:px-8 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg hover:bg-mist-100 text-slate-500 transition"
            >
              <Menu size={24} />
            </button>
            <div className="flex-1 max-w-md">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-mist-200 bg-mist-100/70 focus-within:border-accent-500/35 focus-within:bg-white transition">
                <Search size={18} className="text-slate-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="bg-transparent outline-none text-ink-950 placeholder-slate-400 w-full text-sm"
                />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 rounded-lg hover:bg-mist-100 text-slate-500 transition relative">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-blush-200 rounded-full ring-2 ring-white"></span>
            </button>
            {/* Profile logo - click par options khulte hain */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="flex items-center gap-3 rounded-full p-1 pr-2 transition hover:bg-mist-100"
              >
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-ink-950">{displayName}</p>
                  <p className="text-xs text-slate-400">{displayRole}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-accent-500 flex items-center justify-center text-white font-bold overflow-hidden">
                  {profile.photo ? (
                    <img
                      src={profile.photo}
                      alt={displayName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    avatarLetter
                  )}
                </div>
                <ChevronDown
                  size={16}
                  className={`text-slate-400 transition-transform duration-200 ${menuOpen ? "rotate-180" : ""}`}
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-2xl border border-mist-200 bg-white p-2 z-50 shadow-[0_24px_50px_-24px_rgba(10,43,42,0.45)]"
                >
                  {/* Menu ke upar profile summary */}
                  <div className="px-3 py-2 mb-1 border-b border-mist-200 flex items-center gap-3">
                    <div className="w-9 h-9 shrink-0 rounded-full bg-accent-500 flex items-center justify-center text-white text-sm font-bold overflow-hidden">
                      {profile.photo ? (
                        <img
                          src={profile.photo}
                          alt={displayName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        avatarLetter
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink-950 truncate">{displayName}</p>
                      <p className="text-xs text-slate-400 truncate">{profile.email}</p>
                    </div>
                  </div>

                  <button
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      photoInputRef.current?.click();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-500 hover:text-ink-950 hover:bg-mist-100 transition"
                  >
                    <Camera size={16} />
                    <span className="text-sm">Change Photo</span>
                  </button>
                  <button
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/settings");
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-500 hover:text-ink-950 hover:bg-mist-100 transition"
                  >
                    <Settings size={16} />
                    <span className="text-sm">Settings & Preferences</span>
                  </button>
                  <button
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      toast.info("Help & Support coming soon!");
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-500 hover:text-ink-950 hover:bg-mist-100 transition"
                  >
                    <HelpCircle size={16} />
                    <span className="text-sm">Help & Information</span>
                  </button>

                  <div className="my-1 border-t border-mist-200" />

                  <button
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-500 hover:text-rose-500 hover:bg-rose-50 transition"
                  >
                    <LogOut size={16} />
                    <span className="text-sm">Logout</span>
                  </button>
                </div>
              )}
            </div>

            {/* Admin photo select karne ke liye hidden input */}
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoChange}
            />
          </div>
        </div>

        {/* Page Content */}
        <div className="flex-1 p-4 md:p-8 overflow-auto">
          <Suspense fallback={<LoadingSpinner />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 mb-4">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-4 border-mist-200"></div>
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-accent-500 border-r-accent-500 animate-spin"></div>
          </div>
        </div>
        <p className="text-slate-500 font-medium">Loading...</p>
      </div>
    </div>
  );
}

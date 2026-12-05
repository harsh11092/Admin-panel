import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../utils/localStorage";
import adminLogo from "../images/adminlogo.png";
import { ToastContainer, toast } from "react-toastify";
import Swal from "sweetalert2";
import "react-toastify/dist/ReactToastify.css";

export default function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);

    if (!email || !password) {
      toast.error("Please enter email and password");
      setLoading(false);
      return;
    }

    if (authAPI.login(email, password)) {
      Swal.fire({
        title: "Welcome!",
        text: "Login successful! Welcome back to EduHub",
        icon: "success",
        confirmButtonColor: "#0d3b38",
        background: "#ffffff",
        color: "#0a2b2a",
      }).then(() => navigate("/dashboard"));
    } else {
      toast.error("Invalid credentials. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-mist-100 relative overflow-hidden flex flex-col items-center justify-center px-4 font-sans">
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

      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-mint-200/50 blur-[140px]" />
        <div className="absolute -bottom-40 right-10 h-96 w-96 rounded-full bg-aqua-200/45 blur-[160px]" />
      </div>

      <div className="relative z-10 w-full max-w-md flex flex-col items-center">
        {/* Page heading */}
        <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-ink-950 mb-10 text-center">
          Admin Login
        </h1>

        {/* Glass card */}
        <div className="w-full glass-card rounded-3xl p-8 sm:p-10">
          {/* Header */}
          <div className="text-center mb-10">
            {/* Logo - gol badge */}
            <div className="mx-auto mb-5 w-28 h-28 rounded-full border border-mist-200 bg-white p-3 flex items-center justify-center overflow-hidden shadow-[0_16px_32px_-24px_rgba(10,43,42,0.9)]">
              <img
                src={adminLogo}
                alt="EduHub logo"
                className="w-full h-full object-contain"
              />
            </div>

            <h2 className="text-2xl font-semibold text-ink-950">
              Welcome Admin
            </h2>
            <p className="text-slate-500 mt-2 text-sm">
              Sign in to access your dashboard
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email */}
            <div className="flex items-center gap-4 px-4 py-3.5 rounded-xl glass-input transition">
              <svg className="w-5 h-5 shrink-0 text-slate-400" fill="none" stroke="currentColor"
                strokeWidth="2" viewBox="0 0 24 24">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Admin email"
                required
                className="w-full bg-transparent outline-none placeholder-slate-400 text-ink-950 text-sm"
              />
            </div>

            {/* Password */}
            <div className="flex items-center gap-4 px-4 py-3.5 rounded-xl glass-input transition">
              <svg className="w-5 h-5 shrink-0 text-slate-400" fill="none" stroke="currentColor"
                strokeWidth="2" viewBox="0 0 24 24">
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>

              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                className="w-full bg-transparent outline-none placeholder-slate-400 text-ink-950 text-sm"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-xs text-slate-500 hover:text-ink-950 transition"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {/* Remember & Forgot */}
            <div className="flex items-center justify-between text-sm text-slate-500 px-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  className="accent-accent-500 rounded"
                />
                Remember me
              </label>

              <a href="#" className="text-slate-500 hover:text-ink-950 transition">
                Forgot password?
              </a>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-semibold tracking-wider text-sm text-white
              bg-accent-500
              hover:bg-accent-400 hover:shadow-[0_14px_28px_-16px_rgba(13,59,56,0.85)]
              active:scale-[0.99]
              transition-all duration-200
              disabled:opacity-50"
            >
              {loading ? "SIGNING IN..." : "LOGIN TO DASHBOARD"}
            </button>
          </form>

          {/* Footer */}
          <p className="text-center text-xs text-slate-500 mt-8">
            Restricted access · Authorized personnel only
          </p>
        </div>
      </div>
    </div>
  );
}

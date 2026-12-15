import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Sun,
  Moon,
  GraduationCap,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

function StudentLogin() {
  const [darkMode, setDarkMode] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = (event) => {
    event.preventDefault();
    setMessage("Login interface is ready. Authentication will be connected later.");
  };

  return (
  <div
    className={`relative min-h-screen overflow-hidden px-5 py-10 ${
      darkMode
        ? "bg-[#080f20] text-white"
        : "bg-slate-100 text-slate-900"
    }`}
  >
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-blue-600/20 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-indigo-500/20 blur-[100px]" />

      {/* Theme toggle */}
      <button
        type="button"
        onClick={() => setDarkMode(!darkMode)}
        className={`absolute right-6 top-6 z-10 flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition hover:scale-105 ${
          darkMode
            ? "border-slate-700 bg-slate-900 text-yellow-300"
            : "border-slate-300 bg-white text-slate-700"
        }`}
      >
        {darkMode ? <Sun size={17} /> : <Moon size={17} />}
        {darkMode ? "Light Mode" : "Dark Mode"}
      </button>

      {/* Main content */}
      <div className="relative z-10 mx-auto flex min-h-[85vh] w-full max-w-md flex-col justify-center">

        {/* Brand */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-600/30">
            <BookOpen size={32} className="text-white" />
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            ScholarSpace <span className="text-blue-500">AI</span>
          </h1>

          <p className={`mt-2 text-sm ${
            darkMode ? "text-slate-400" : "text-slate-500"
          }`}>
            Your smarter academic companion
          </p>
        </div>

        {/* Login card */}
        <div
          className={`rounded-3xl border p-7 shadow-2xl sm:p-9 ${
            darkMode
              ? "border-slate-700/70 bg-slate-900/90 shadow-black/30"
              : "border-slate-200 bg-white shadow-slate-300/50"
          }`}
        >
          <div className="mb-8">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-blue-500">
              <Sparkles size={16} />
              STUDENT PORTAL
            </div>

            <h2 className="text-2xl font-bold">
              Welcome back!
            </h2>

            <p className={`mt-2 text-sm ${
              darkMode ? "text-slate-400" : "text-slate-500"
            }`}>
              Sign in to continue your learning journey.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Student Email
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setMessage("");
                  }}
                  placeholder="you@example.com"
                  required
                  className={`w-full rounded-xl border py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 ${
                    darkMode
                      ? "border-slate-700 bg-slate-800/80 text-white placeholder-slate-500"
                      : "border-slate-300 bg-slate-50 text-slate-900 placeholder-slate-400"
                  }`}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setMessage("");
                  }}
                  placeholder="Enter your password"
                  required
                  className={`w-full rounded-xl border py-3.5 pl-12 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 ${
                    darkMode
                      ? "border-slate-700 bg-slate-800/80 text-white placeholder-slate-500"
                      : "border-slate-300 bg-slate-50 text-slate-900 placeholder-slate-400"
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-500"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Forgot password placeholder */}
            <div className="flex justify-end">
              <span className="cursor-default text-sm font-medium text-blue-500">
                Forgot Password?
              </span>
            </div>

            {/* Login button */}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:from-blue-500 hover:to-indigo-500 hover:shadow-blue-600/30 active:translate-y-0"
            >
              <GraduationCap size={19} />
              Login to Student Portal
            </button>

            {message && (
              <p role="status" className="rounded-lg bg-blue-500/10 p-3 text-center text-sm text-blue-500">
                {message}
              </p>
            )}
          </form>

          <div className={`mt-7 border-t pt-5 text-center text-xs ${
            darkMode
              ? "border-slate-700 text-slate-500"
              : "border-slate-200 text-slate-500"
          }`}>
            Your academic journey, all in one place.
          </div>
          <div className="mt-5 text-center text-sm">
            New to ScholarSpace AI?{" "}
            <Link
              to="/student/register"
              className="font-semibold text-blue-500 hover:text-blue-400"
            >
             Create an account
            </Link>
          </div>
        </div>

        {/* Back home */}
        <Link
          to="/"
          className="mx-auto mt-7 flex items-center gap-2 text-sm font-medium text-blue-500 transition hover:text-blue-400"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        <p className={`mt-8 text-center text-xs ${
          darkMode ? "text-slate-600" : "text-slate-400"
        }`}>
          © 2026 ScholarSpace AI. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default StudentLogin;


             
        
        

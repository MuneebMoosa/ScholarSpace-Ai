import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  User,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Sun,
  Moon,
  ArrowLeft,
  UserPlus,
  Sparkles,
} from "lucide-react";

function Register() {
  const [darkMode, setDarkMode] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleRegister = (event) => {
    event.preventDefault();

    if (password !== confirmPassword) {
      setMessage("Passwords do not match. Please try again.");
      return;
    }

    setMessage("Registration interface is ready. Account creation will be connected later.");
  };

  const inputStyle = `w-full rounded-xl border py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 ${
    darkMode
      ? "border-slate-700 bg-slate-800/80 text-white placeholder-slate-500"
      : "border-slate-300 bg-slate-50 text-slate-900 placeholder-slate-400"
  }`;

  return (
    <div
      className={`relative min-h-screen overflow-hidden px-5 py-10 transition-colors duration-300 ${
        darkMode
          ? "bg-[#080f20] text-white"
          : "bg-slate-100 text-slate-900"
      }`}
    >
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

        {/* Registration card */}
        <div
          className={`rounded-3xl border p-7 shadow-2xl sm:p-9 ${
            darkMode
              ? "border-slate-700/70 bg-slate-900/90 shadow-black/30"
              : "border-slate-200 bg-white shadow-slate-300/50"
          }`}
        >
          <div className="mb-7">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-blue-500">
              <Sparkles size={16} />
              STUDENT PORTAL
            </div>

            <h2 className="text-2xl font-bold">Create your account</h2>

            <p className={`mt-2 text-sm ${
              darkMode ? "text-slate-400" : "text-slate-500"
            }`}>
              Join ScholarSpace AI and start your learning journey.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">

            {/* Full Name */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Full Name
              </label>

              <div className="relative">
                <User size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setMessage("");
                  }}
                  placeholder="Enter your full name"
                  required
                  className={inputStyle}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Student Email
              </label>

              <div className="relative">
                <Mail size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setMessage("");
                  }}
                  placeholder="you@example.com"
                  required
                  className={inputStyle}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Password
              </label>

              <div className="relative">
                <LockKeyhole size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setMessage("");
                  }}
                  placeholder="Create a password"
                  required
                  className={`${inputStyle} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-500"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Confirm Password
              </label>

              <div className="relative">
                <LockKeyhole size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    setMessage("");
                  }}
                  placeholder="Re-enter your password"
                  required
                  className={`${inputStyle} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-500"
                >
                  {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Register button */}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:from-blue-500 hover:to-indigo-500 active:translate-y-0"
            >
              <UserPlus size={19} />
              Create Account
            </button>

            {message && (
              <p role="status" className="rounded-lg bg-blue-500/10 p-3 text-center text-sm text-blue-500">
                {message}
              </p>
            )}
          </form>

          <div className={`mt-6 border-t pt-5 text-center text-sm ${
            darkMode
              ? "border-slate-700 text-slate-400"
              : "border-slate-200 text-slate-600"
          }`}>
            Already have an account?{" "}
            <Link
              to="/student/login"
              className="font-semibold text-blue-500 hover:text-blue-400"
            >
              Login here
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

export default Register;

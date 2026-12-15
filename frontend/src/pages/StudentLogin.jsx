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
  CircleCheck,
  LoaderCircle,
  Sparkles,
  TriangleAlert,
} from "lucide-react";

import { logInStudent } from "../services/authApi.js";
import { validateEmail, validateRequired } from "../utils/validation.js";

function StudentLogin() {
  const [darkMode, setDarkMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [feedback, setFeedback] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    setFeedback(null);

    const nextErrors = {
      email: validateEmail(email),
      password: validateRequired(password, "Password"),
    };
    setErrors(nextErrors);

    if (nextErrors.email || nextErrors.password) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await logInStudent({ email, password });
      setFeedback({
        tone: "success",
        text: response.message || "Signed in successfully.",
      });
    } catch (error) {
      setFeedback({ tone: "error", text: error.message });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div
      className={`relative min-h-screen px-5 py-10 transition-colors duration-300 ${
        darkMode ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-900"
      }`}
    >
      {/* Theme toggle */}
      <button
        type="button"
        onClick={() => setDarkMode(!darkMode)}
        className={`absolute right-6 top-6 z-10 flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition focus:outline-none focus:ring-4 focus:ring-[#4f5ed4]/10 ${
          darkMode
            ? "border-white/15 bg-slate-900 text-yellow-300 hover:bg-slate-800"
            : "border-slate-900/15 bg-white text-slate-700 hover:bg-slate-100"
        }`}
      >
        {darkMode ? <Sun size={17} /> : <Moon size={17} />}
        {darkMode ? "Light Mode" : "Dark Mode"}
      </button>

      {/* Main content */}
      <div className="relative mx-auto flex min-h-[85vh] w-full max-w-md flex-col justify-center">
        {/* Brand */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900">
            <BookOpen size={32} className="text-white" />
          </div>

          <h1 className="text-3xl font-bold tracking-[-0.03em]">
            ScholarSpace <span className="text-[#4f5ed4]">AI</span>
          </h1>

          <p
            className={`mt-2 text-sm ${
              darkMode ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Your smarter academic companion
          </p>
        </div>

        {/* Login card */}
        <div
          className={`rounded-[18px] border p-7 sm:p-9 ${
            darkMode
              ? "border-white/10 bg-slate-900"
              : "border-slate-900/10 bg-white"
          }`}
        >
          <div className="mb-8">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[#4f5ed4]">
              <Sparkles size={16} />
              STUDENT PORTAL
            </div>

            <h2 className="text-2xl font-bold tracking-[-0.02em]">
              Welcome back!
            </h2>

            <p
              className={`mt-2 text-sm ${
                darkMode ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Sign in to continue your learning journey.
            </p>
          </div>

          <form onSubmit={handleLogin} noValidate className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="student-email" className="mb-2 block text-sm font-semibold">
                Student Email
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="student-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setErrors((previous) => ({ ...previous, email: "" }));
                    setFeedback(null);
                  }}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "student-email-error" : undefined}
                  autoComplete="email"
                  disabled={isLoading}
                  required
                  className={`w-full rounded-xl border py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-[#4f5ed4] focus:ring-4 focus:ring-[#4f5ed4]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
                    darkMode
                      ? "border-white/15 bg-white/5 text-white placeholder-slate-500"
                      : "border-slate-900/15 bg-white text-slate-900 placeholder-slate-400"
                  } ${
                    errors.email
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/10"
                      : ""
                  }`}
                />
              </div>

              {errors.email && (
                <p
                  id="student-email-error"
                  role="alert"
                  className="mt-2 text-xs font-medium text-red-500"
                >
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="student-password" className="mb-2 block text-sm font-semibold">
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="student-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setErrors((previous) => ({ ...previous, password: "" }));
                    setFeedback(null);
                  }}
                  placeholder="Enter your password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? "student-password-error" : undefined
                  }
                  autoComplete="current-password"
                  disabled={isLoading}
                  required
                  className={`w-full rounded-xl border py-3.5 pl-12 pr-12 text-sm outline-none transition focus:border-[#4f5ed4] focus:ring-4 focus:ring-[#4f5ed4]/10 disabled:cursor-not-allowed disabled:opacity-60 ${
                    darkMode
                      ? "border-white/15 bg-white/5 text-white placeholder-slate-500"
                      : "border-slate-900/15 bg-white text-slate-900 placeholder-slate-400"
                  } ${
                    errors.password
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/10"
                      : ""
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  aria-controls="student-password"
                  disabled={isLoading}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-[#4f5ed4] focus:outline-none focus:ring-2 focus:ring-[#4f5ed4]/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              {errors.password && (
                <p
                  id="student-password-error"
                  role="alert"
                  className="mt-2 text-xs font-medium text-red-500"
                >
                  {errors.password}
                </p>
              )}
            </div>

            {/* Forgot password */}
            <div className="flex justify-end">
              <Link
                to="/student/forgot-password"
                className="text-sm font-medium text-[#4f5ed4] transition hover:text-[#1e0f69] focus:outline-none focus:underline"
              >
                Forgot Password?
              </Link>
            </div>

            {/* Login button */}
            <button
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3.5 font-semibold text-white transition hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-[#4f5ed4]/10 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoading ? (
                <LoaderCircle size={19} className="animate-spin" />
              ) : (
                <GraduationCap size={19} />
              )}
              {isLoading ? "Signing in..." : "Login to Student Portal"}
            </button>

            {feedback && (
              <div
                role={feedback.tone === "error" ? "alert" : "status"}
                className={`flex items-center gap-2 rounded-xl border p-3 text-sm ${
                  feedback.tone === "error"
                    ? "border-red-500/30 bg-red-500/10 text-red-500"
                    : "border-[#4f5ed4]/20 bg-[#f6f7ff] text-[#1e0f69]"
                }`}
              >
                {feedback.tone === "error" ? (
                  <TriangleAlert size={17} className="shrink-0" />
                ) : (
                  <CircleCheck size={17} className="shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}
          </form>

          <div
            className={`mt-7 border-t pt-5 text-center text-xs ${
              darkMode
                ? "border-white/10 text-slate-500"
                : "border-slate-900/10 text-slate-500"
            }`}
          >
            <p>Your academic journey, all in one place.</p>
            <p className="mt-3 text-sm">
              New to ScholarSpace AI?{" "}
              <Link
                to="/student/signup"
                className="font-semibold text-[#4f5ed4] transition hover:text-[#1e0f69] focus:outline-none focus:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>

        {/* Back home */}
        <Link
          to="/"
          className="mx-auto mt-7 flex items-center gap-2 text-sm font-medium text-[#4f5ed4] transition hover:text-[#1e0f69]"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        <p
          className={`mt-8 text-center text-xs ${
            darkMode ? "text-slate-600" : "text-slate-400"
          }`}
        >
          © 2026 ScholarSpace AI. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default StudentLogin;

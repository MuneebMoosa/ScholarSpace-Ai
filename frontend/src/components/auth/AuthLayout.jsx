import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Moon,
  Sparkles,
  Sun,
} from "lucide-react";

import { AuthThemeContext } from "./AuthThemeContext.js";

export default function AuthLayout({
  portal,
  title,
  description,
  children,
  footer,
  badge = "Student",
  headerIcon: HeaderIcon = Sparkles,
}) {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <AuthThemeContext.Provider value={darkMode}>
      <div
        className={`relative min-h-screen px-5 py-10 transition-colors duration-300 ${
          darkMode ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-900"
        }`}
      >
        <button
          type="button"
          onClick={() => setDarkMode((current) => !current)}
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          aria-pressed={darkMode}
          className={`absolute right-6 top-6 z-10 flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition focus:outline-none focus:ring-4 focus:ring-[#4f5ed4]/10 ${
            darkMode
              ? "border-white/15 bg-slate-900 text-yellow-300 hover:bg-slate-800"
              : "border-slate-900/15 bg-white text-slate-700 hover:bg-slate-100"
          }`}
        >
          {darkMode ? <Sun size={17} /> : <Moon size={17} />}
          {darkMode ? "Light Mode" : "Dark Mode"}
        </button>

        <div className="relative mx-auto flex min-h-[85vh] w-full max-w-md flex-col justify-center">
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

          <div
            className={`rounded-[18px] border p-7 sm:p-9 ${
              darkMode
                ? "border-white/10 bg-slate-900"
                : "border-slate-900/10 bg-white"
            }`}
          >
            <div className="mb-8">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[#4f5ed4]">
                <HeaderIcon size={16} />
                {portal}
              </div>

              <div className="flex items-center justify-between gap-3">
                <h2 className="text-2xl font-bold tracking-[-0.02em]">{title}</h2>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    darkMode
                      ? "bg-[#4f5ed4]/15 text-indigo-300"
                      : "bg-[#f6f7ff] text-[#1e0f69]"
                  }`}
                >
                  {badge}
                </span>
              </div>

              <p
                className={`mt-2 text-sm ${
                  darkMode ? "text-slate-400" : "text-slate-500"
                }`}
              >
                {description}
              </p>
            </div>

            {children}

            {footer && (
              <div
                className={`mt-7 border-t pt-5 text-sm ${
                  darkMode
                    ? "border-white/10 text-slate-400"
                    : "border-slate-900/10 text-slate-500"
                }`}
              >
                {footer}
              </div>
            )}
          </div>

          <Link
            to="/"
            className="mx-auto mt-7 flex items-center gap-2 text-sm font-medium text-[#4f5ed4] transition hover:text-[#1e0f69] focus:outline-none focus:underline"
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
    </AuthThemeContext.Provider>
  );
}

import { CircleCheck, Info, TriangleAlert } from "lucide-react";

import { useAuthTheme } from "./AuthThemeContext.js";

const TONES = {
  success: {
    Icon: CircleCheck,
    className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-500",
  },
  error: {
    Icon: TriangleAlert,
    className: "border-red-500/30 bg-red-500/10 text-red-500",
  },
  info: {
    Icon: Info,
    className: "border-[#4f5ed4]/20 bg-[#f6f7ff] text-[#1e0f69]",
  },
};

export default function FormMessage({ tone = "info", children }) {
  const darkMode = useAuthTheme();
  const { Icon, className } = TONES[tone] || TONES.info;

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-2 rounded-lg border p-3 text-sm ${className}`}
    >
      <Icon size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span className={darkMode ? "" : "text-slate-700"}>{children}</span>
    </div>
  );
}

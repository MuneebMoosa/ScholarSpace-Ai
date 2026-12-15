import { useState } from "react";
import { Check, Eye, EyeOff, LockKeyhole, Minus } from "lucide-react";

import { getPasswordChecklist } from "../../utils/validation.js";
import { useAuthTheme } from "./AuthThemeContext.js";
import { fieldStyles } from "./fieldStyles.js";

function FieldError({ id, message }) {
  if (!message) return null;

  return (
    <p id={id} role="alert" className={fieldStyles.errorText}>
      {message}
    </p>
  );
}

function PasswordStrength({ id, value }) {
  const darkMode = useAuthTheme();

  if (!value) return null;

  const checks = getPasswordChecklist(value);
  const passedCount = checks.filter((check) => check.passed).length;
  const barColor =
    passedCount === checks.length
      ? "bg-emerald-500"
      : passedCount >= 3
        ? "bg-amber-500"
        : "bg-red-500";

  return (
    <div id={id} className="mt-3">
      <div className="flex gap-1.5" aria-hidden="true">
        {checks.map((check) => (
          <span
            key={check.id}
            className={`h-1 flex-1 rounded-full ${
              check.passed ? barColor : darkMode ? "bg-slate-700" : "bg-slate-300"
            }`}
          />
        ))}
      </div>

      <ul className="mt-2 grid gap-1 text-xs sm:grid-cols-2">
        {checks.map((check) => {
          const StatusIcon = check.passed ? Check : Minus;

          return (
            <li
              key={check.id}
              className={`flex items-center gap-1.5 ${
                check.passed
                  ? "text-emerald-500"
                  : darkMode
                    ? "text-slate-500"
                    : "text-slate-500"
              }`}
            >
              <StatusIcon size={13} aria-hidden="true" />
              {check.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function TextField({ id, label, icon: Icon, error, className = "", ...inputProps }) {
  const darkMode = useAuthTheme();
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className={fieldStyles.label}>
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={19}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
        )}

        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`${fieldStyles.base} ${Icon ? "pl-12 pr-4" : "px-4"} ${
            darkMode ? fieldStyles.dark : fieldStyles.light
          } ${error ? (darkMode ? fieldStyles.darkError : fieldStyles.lightError) : ""} ${className}`}
          {...inputProps}
        />
      </div>

      <FieldError id={errorId} message={error} />
    </div>
  );
}

export function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
  autoComplete = "current-password",
  placeholder = "Enter your password",
  showRequirements = false,
  disabled = false,
}) {
  const darkMode = useAuthTheme();
  const [visible, setVisible] = useState(false);
  const errorId = `${id}-error`;
  const requirementsId = `${id}-requirements`;
  const describedBy =
    [error ? errorId : null, showRequirements && value ? requirementsId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className={fieldStyles.label}>
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          size={19}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />

        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`${fieldStyles.base} pl-12 pr-12 ${
            darkMode ? fieldStyles.dark : fieldStyles.light
          } ${error ? (darkMode ? fieldStyles.darkError : fieldStyles.lightError) : ""}`}
        />

        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          aria-pressed={visible}
          aria-controls={id}
          disabled={disabled}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-[#4f5ed4] focus:outline-none focus:ring-2 focus:ring-[#4f5ed4]/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>

      {showRequirements && (
        <PasswordStrength id={requirementsId} value={value} />
      )}

      <FieldError id={errorId} message={error} />
    </div>
  );
}

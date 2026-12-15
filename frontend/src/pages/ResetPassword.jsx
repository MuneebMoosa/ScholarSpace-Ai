import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { KeyRound, LoaderCircle } from "lucide-react";

import AuthLayout from "../components/auth/AuthLayout.jsx";
import { PasswordField } from "../components/auth/AuthField.jsx";
import FormMessage from "../components/auth/FormMessage.jsx";
import { useAuthTheme } from "../components/auth/AuthThemeContext.js";
import { fieldStyles } from "../components/auth/fieldStyles.js";
import { usePasswordFields } from "../hooks/usePasswordFields.js";
import { resetPassword } from "../services/authApi.js";

function ResetPassword() {
  const darkMode = useAuthTheme();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || searchParams.get("reset_token") || "";
  const [feedback, setFeedback] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const passwordFields = usePasswordFields({
    passwordLabel: "New password",
    confirmLabel: "Confirm new password",
  });

  async function handleSubmit(event) {
    event.preventDefault();
    setFeedback(null);

    if (!passwordFields.validate()) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await resetPassword({
        token,
        password: passwordFields.password,
      });

      setFeedback({
        tone: "success",
        text: response.message || "Your password has been reset successfully.",
      });
      passwordFields.reset();
    } catch (error) {
      setFeedback({ tone: "error", text: error.message });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthLayout
      portal="STUDENT PORTAL"
      title="Reset password"
      description="Choose a strong new password for your student account."
      badge="Secure reset"
      headerIcon={KeyRound}
      footer={
        <p className="text-center">
          Remembered your password?{" "}
          <Link to="/student/login" className={fieldStyles.secondaryLink}>
            Back to student login
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {!token && (
          <FormMessage tone="info">
            Open this page from the link in your email so the reset token can be
            applied automatically.
          </FormMessage>
        )}

        <PasswordField
          id="reset-password"
          label="New password"
          value={passwordFields.password}
          onChange={(event) => passwordFields.updatePassword(event.target.value)}
          error={passwordFields.errors.password}
          autoComplete="new-password"
          placeholder="Enter your new password"
          showRequirements
          disabled={isLoading}
        />

        <PasswordField
          id="reset-confirm-password"
          label="Confirm new password"
          value={passwordFields.confirmPassword}
          onChange={(event) =>
            passwordFields.updateConfirmPassword(event.target.value)
          }
          error={passwordFields.errors.confirmPassword}
          autoComplete="new-password"
          placeholder="Re-enter your new password"
          disabled={isLoading}
        />

        <button
          type="submit"
          disabled={isLoading}
          aria-busy={isLoading}
          className={fieldStyles.actionButton}
        >
          {isLoading ? (
            <LoaderCircle size={19} className="animate-spin" />
          ) : (
            <KeyRound size={19} />
          )}
          {isLoading ? "Resetting password..." : "Reset password"}
        </button>

        {feedback && (
          <div className="space-y-3">
            <FormMessage tone={feedback.tone}>{feedback.text}</FormMessage>

            {feedback.tone === "success" && (
              <Link
                to="/student/login"
                className={`flex w-full items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition focus:outline-none focus:ring-4 focus:ring-[#4f5ed4]/10 ${
                  darkMode
                    ? "border-white/15 text-indigo-300 hover:bg-white/10"
                    : "border-slate-900/15 text-[#4f5ed4] hover:bg-slate-50"
                }`}
              >
                Continue to student login
              </Link>
            )}
          </div>
        )}
      </form>
    </AuthLayout>
  );
}

export default ResetPassword;

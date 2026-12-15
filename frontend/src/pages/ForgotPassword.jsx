import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, LoaderCircle, Mail, Send } from "lucide-react";

import AuthLayout from "../components/auth/AuthLayout.jsx";
import { TextField } from "../components/auth/AuthField.jsx";
import FormMessage from "../components/auth/FormMessage.jsx";
import { fieldStyles } from "../components/auth/fieldStyles.js";
import { requestPasswordReset } from "../services/authApi.js";
import { validateEmail } from "../utils/validation.js";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setFeedback(null);

    const validationError = validateEmail(email);
    setEmailError(validationError);

    if (validationError) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await requestPasswordReset({ email });
      setFeedback({
        tone: "success",
        text:
          response.message ||
          "If an account exists for this email, a password reset link has been sent.",
      });
    } catch (error) {
      setFeedback({ tone: "error", text: error.message });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthLayout
      portal="STUDENT PORTAL"
      title="Forgot password?"
      description="Enter your registered email and we'll send a password reset link to it."
      headerIcon={Mail}
      footer={
        <p className="text-center">
          <Link to="/student/login" className={fieldStyles.secondaryLink}>
            <span className="inline-flex items-center gap-1.5">
              <ArrowLeft size={15} />
              Back to student login
            </span>
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <TextField
          id="forgot-email"
          label="Registered email address"
          icon={Mail}
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setEmailError("");
            setFeedback(null);
          }}
          placeholder="you@example.com"
          autoComplete="email"
          error={emailError}
          disabled={isLoading}
          required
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
            <Send size={19} />
          )}
          {isLoading ? "Sending reset link..." : "Send password reset link"}
        </button>

        {feedback && (
          <FormMessage tone={feedback.tone}>{feedback.text}</FormMessage>
        )}
      </form>
    </AuthLayout>
  );
}

export default ForgotPassword;

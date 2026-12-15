import { useState } from "react";
import { Link } from "react-router-dom";
import { LoaderCircle, ShieldCheck, UserCog } from "lucide-react";

import AuthLayout from "../components/auth/AuthLayout.jsx";
import { PasswordField, TextField } from "../components/auth/AuthField.jsx";
import FormMessage from "../components/auth/FormMessage.jsx";
import { fieldStyles } from "../components/auth/fieldStyles.js";
import { logInAdmin } from "../services/authApi.js";
import { validateRequired } from "../utils/validation.js";

function AdminLogin() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({ identifier: "", password: "" });
  const [feedback, setFeedback] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setFeedback(null);

    const nextErrors = {
      identifier: validateRequired(identifier, "Admin email or username"),
      password: validateRequired(password, "Password"),
    };
    setErrors(nextErrors);

    if (nextErrors.identifier || nextErrors.password) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await logInAdmin({ identifier, password });
      setFeedback({
        tone: "success",
        text: response.message || "Admin sign in successful.",
      });
    } catch (error) {
      setFeedback({ tone: "error", text: error.message });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthLayout
      portal="ADMIN PORTAL"
      title="Admin sign in"
      description="Sign in to manage resources, students and academic content."
      badge="Administrator"
      headerIcon={ShieldCheck}
      footer={
        <p className="text-center">
          Need an admin account?{" "}
          <Link to="/admin/signup" className={fieldStyles.secondaryLink}>
            Create admin account
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <TextField
          id="admin-identifier"
          label="Admin email or username"
          icon={UserCog}
          type="text"
          value={identifier}
          onChange={(event) => {
            setIdentifier(event.target.value);
            setErrors((previous) => ({ ...previous, identifier: "" }));
            setFeedback(null);
          }}
          placeholder="admin@scholarspace.ai"
          autoComplete="username"
          error={errors.identifier}
          disabled={isLoading}
          required
        />

        <PasswordField
          id="admin-password"
          label="Password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setErrors((previous) => ({ ...previous, password: "" }));
            setFeedback(null);
          }}
          error={errors.password}
          placeholder="Enter your admin password"
          autoComplete="current-password"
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
            <ShieldCheck size={19} />
          )}
          {isLoading ? "Signing in..." : "Sign in to Admin Portal"}
        </button>

        {feedback && (
          <FormMessage tone={feedback.tone}>{feedback.text}</FormMessage>
        )}
      </form>
    </AuthLayout>
  );
}

export default AdminLogin;

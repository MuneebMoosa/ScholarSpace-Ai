import { useState } from "react";
import { Link } from "react-router-dom";
import { AtSign, LoaderCircle, Mail, User, UserPlus } from "lucide-react";

import AuthLayout from "../components/auth/AuthLayout.jsx";
import { PasswordField, TextField } from "../components/auth/AuthField.jsx";
import FormMessage from "../components/auth/FormMessage.jsx";
import { fieldStyles } from "../components/auth/fieldStyles.js";
import { usePasswordFields } from "../hooks/usePasswordFields.js";
import { signUpAdmin } from "../services/authApi.js";
import {
  validateEmail,
  validateRequired,
  validateUsername,
} from "../utils/validation.js";

function AdminSignup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [errors, setErrors] = useState({ name: "", email: "", username: "" });
  const [feedback, setFeedback] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const passwordFields = usePasswordFields();

  function handleTextChange(field, value) {
    setErrors((previous) => ({ ...previous, [field]: "" }));
    setFeedback(null);

    if (field === "name") setName(value);
    if (field === "email") setEmail(value);
    if (field === "username") setUsername(value);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFeedback(null);

    const nextErrors = {
      name: validateRequired(name, "Full name"),
      email: validateEmail(email),
      username: validateUsername(username),
    };
    setErrors(nextErrors);

    const passwordsAreValid = passwordFields.validate();

    if (nextErrors.name || nextErrors.email || nextErrors.username || !passwordsAreValid) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await signUpAdmin({
        name,
        email,
        username,
        password: passwordFields.password,
      });

      setFeedback({
        tone: "success",
        text: response.message || "Admin account created successfully.",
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
      portal="ADMIN PORTAL"
      title="Create admin account"
      description="Register a privileged administrator account for ScholarSpace AI."
      badge="New admin"
      headerIcon={UserPlus}
      footer={
        <p className="text-center">
          Already have an admin account?{" "}
          <Link to="/admin/login" className={fieldStyles.secondaryLink}>
            Sign in to Admin Portal
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <FormMessage tone="info">
          Admin accounts are privileged. The backend must authorise who may register.
        </FormMessage>

        <TextField
          id="admin-signup-name"
          label="Full name"
          icon={User}
          type="text"
          value={name}
          onChange={(event) => handleTextChange("name", event.target.value)}
          placeholder="Enter your full name"
          autoComplete="name"
          error={errors.name}
          disabled={isLoading}
          required
        />

        <TextField
          id="admin-signup-email"
          label="Email address"
          icon={Mail}
          type="email"
          value={email}
          onChange={(event) => handleTextChange("email", event.target.value)}
          placeholder="admin@example.com"
          autoComplete="email"
          error={errors.email}
          disabled={isLoading}
          required
        />

        <TextField
          id="admin-signup-username"
          label="Username"
          icon={AtSign}
          type="text"
          value={username}
          onChange={(event) => handleTextChange("username", event.target.value)}
          placeholder="admin.ktu"
          autoComplete="username"
          error={errors.username}
          disabled={isLoading}
          required
        />

        <PasswordField
          id="admin-signup-password"
          label="Password"
          value={passwordFields.password}
          onChange={(event) => passwordFields.updatePassword(event.target.value)}
          error={passwordFields.errors.password}
          autoComplete="new-password"
          placeholder="Create a strong password"
          showRequirements
          disabled={isLoading}
        />

        <PasswordField
          id="admin-signup-confirm-password"
          label="Confirm password"
          value={passwordFields.confirmPassword}
          onChange={(event) =>
            passwordFields.updateConfirmPassword(event.target.value)
          }
          error={passwordFields.errors.confirmPassword}
          autoComplete="new-password"
          placeholder="Re-enter your password"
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
            <UserPlus size={19} />
          )}
          {isLoading ? "Creating admin account..." : "Create admin account"}
        </button>

        {feedback && (
          <FormMessage tone={feedback.tone}>{feedback.text}</FormMessage>
        )}
      </form>
    </AuthLayout>
  );
}

export default AdminSignup;

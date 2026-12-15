const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[A-Za-z0-9._-]{3,30}$/;

export const PASSWORD_RULES = [
  {
    id: "length",
    label: "At least 8 characters",
    test: (value) => value.length >= 8,
  },
  {
    id: "uppercase",
    label: "One uppercase letter",
    test: (value) => /[A-Z]/.test(value),
  },
  {
    id: "lowercase",
    label: "One lowercase letter",
    test: (value) => /[a-z]/.test(value),
  },
  {
    id: "number",
    label: "One number",
    test: (value) => /\d/.test(value),
  },
  {
    id: "symbol",
    label: "One special character",
    test: (value) => /[^A-Za-z0-9]/.test(value),
  },
];

export function isEmpty(value) {
  return typeof value !== "string" || value.trim().length === 0;
}

export function validateRequired(value, label) {
  return isEmpty(value) ? `${label} is required.` : "";
}

export function validateEmail(value) {
  if (isEmpty(value)) {
    return "Email address is required.";
  }

  if (!EMAIL_PATTERN.test(value.trim())) {
    return "Enter a valid email address.";
  }

  return "";
}

export function validateUsername(value) {
  if (isEmpty(value)) {
    return "Username is required.";
  }

  if (!USERNAME_PATTERN.test(value.trim())) {
    return "Use 3-30 letters, numbers, dots, hyphens or underscores.";
  }

  return "";
}

export function getPasswordChecklist(value = "") {
  return PASSWORD_RULES.map(({ id, label, test }) => ({
    id,
    label,
    passed: test(value),
  }));
}

export function validatePassword(value, label = "Password") {
  if (isEmpty(value)) {
    return `${label} is required.`;
  }

  const hasUnmetRule = getPasswordChecklist(value).some((check) => !check.passed);

  return hasUnmetRule ? `${label} must meet all the requirements below.` : "";
}

export function validateConfirmPassword(
  password = "",
  confirmPassword = "",
  label = "Confirm password",
) {
  if (isEmpty(confirmPassword)) {
    return `${label} is required.`;
  }

  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }

  return "";
}

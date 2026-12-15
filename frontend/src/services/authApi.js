const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1"
).replace(/\/+$/, "");

export const AUTH_ENDPOINTS = Object.freeze({
  studentSignup: "/auth/student/signup",
  studentLogin: "/auth/student/login",
  adminSignup: "/auth/admin/signup",
  adminLogin: "/auth/admin/login",
  forgotPassword: "/auth/forgot-password",
  resetPassword: "/auth/reset-password",
});

const SERVICE_UNAVAILABLE_MESSAGE =
  "The authentication service is not available yet. Please try again once the backend API is connected.";

function formatValidationDetail(detail) {
  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        if (typeof item === "string") return item;
        if (item?.msg && Array.isArray(item.loc)) {
          return `${item.loc.filter((part) => part !== "body").join(".")}: ${item.msg}`;
        }
        return item?.msg || "";
      })
      .filter(Boolean)
      .join("; ");
  }

  return typeof detail === "string" ? detail : "";
}

function getErrorMessage(payload, status) {
  const detail = formatValidationDetail(payload?.detail);
  const genericDetails = ["Not Found", "Method Not Allowed"];

  if ((status === 404 || status === 405) && genericDetails.includes(detail)) {
    return SERVICE_UNAVAILABLE_MESSAGE;
  }

  if (detail) {
    return detail;
  }

  if (typeof payload?.message === "string" && payload.message) {
    return payload.message;
  }

  if (status === 404 || status === 405) {
    return SERVICE_UNAVAILABLE_MESSAGE;
  }

  if (status >= 500) {
    return "The server could not complete the request. Please try again later.";
  }

  return "We couldn't complete the request. Please check your details and try again.";
}

async function post(endpoint, body) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(
      "Unable to reach the authentication service. Check your connection and try again.",
    );
  }

  let payload = null;

  try {
    payload = await response.json();
  } catch {
    // The backend may return an empty or non-JSON error response.
  }

  if (!response.ok) {
    const error = new Error(getErrorMessage(payload, response.status));
    error.status = response.status;
    throw error;
  }

  return payload || {};
}

export function signUpStudent({ name, email, password }) {
  return post(AUTH_ENDPOINTS.studentSignup, {
    name: name.trim(),
    email: email.trim(),
    password,
  });
}

export function logInStudent({ email, password }) {
  return post(AUTH_ENDPOINTS.studentLogin, {
    email: email.trim(),
    password,
  });
}

export function signUpAdmin({ name, email, username, password }) {
  return post(AUTH_ENDPOINTS.adminSignup, {
    name: name.trim(),
    email: email.trim(),
    username: username.trim(),
    password,
  });
}

export function logInAdmin({ identifier, password }) {
  return post(AUTH_ENDPOINTS.adminLogin, {
    identifier: identifier.trim(),
    password,
  });
}

export function requestPasswordReset({ email }) {
  return post(AUTH_ENDPOINTS.forgotPassword, { email: email.trim() });
}

export function resetPassword({ token, password }) {
  return post(AUTH_ENDPOINTS.resetPassword, {
    ...(token ? { token } : {}),
    password,
  });
}

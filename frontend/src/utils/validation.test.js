import { describe, expect, it } from "vitest";

import {
  getPasswordChecklist,
  validateConfirmPassword,
  validateEmail,
  validatePassword,
  validateRequired,
  validateUsername,
} from "./validation.js";

describe("authentication validation", () => {
  it("requires mandatory fields", () => {
    expect(validateRequired("", "Full name")).toBe("Full name is required.");
    expect(validateRequired("   ", "Full name")).toBe("Full name is required.");
    expect(validateRequired("Ada", "Full name")).toBe("");
  });

  it("validates email format", () => {
    expect(validateEmail("")).toBe("Email address is required.");
    expect(validateEmail("student@example")).toBe("Enter a valid email address.");
    expect(validateEmail("student@example.com")).toBe("");
  });

  it("validates admin usernames", () => {
    expect(validateUsername("")).toBe("Username is required.");
    expect(validateUsername("ad")).toBe(
      "Use 3-30 letters, numbers, dots, hyphens or underscores.",
    );
    expect(validateUsername("admin.ktu-01")).toBe("");
  });

  it("checks every password strength rule", () => {
    expect(validatePassword("")).toBe("Password is required.");
    expect(validatePassword("weakpass")).toBe(
      "Password must meet all the requirements below.",
    );
    expect(validatePassword("StrongPass1!")).toBe("");

    const failed = getPasswordChecklist("weakpass").filter(
      (check) => !check.passed,
    );
    expect(failed.map((check) => check.id)).toEqual([
      "uppercase",
      "number",
      "symbol",
    ]);
  });

  it("requires confirmation and detects mismatched passwords", () => {
    expect(validateConfirmPassword("StrongPass1!", "")).toBe(
      "Confirm password is required.",
    );
    expect(validateConfirmPassword("StrongPass1!", "Different1!")).toBe(
      "Passwords do not match.",
    );
    expect(validateConfirmPassword("StrongPass1!", "StrongPass1!")).toBe("");

    // Changing either password must invalidate a previous match.
    expect(validateConfirmPassword("ChangedPass1!", "StrongPass1!")).toBe(
      "Passwords do not match.",
    );
  });
});

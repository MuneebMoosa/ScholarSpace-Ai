import { useCallback, useState } from "react";

import {
  validateConfirmPassword,
  validatePassword,
} from "../utils/validation.js";

const EMPTY_ERRORS = { password: "", confirmPassword: "" };

export function usePasswordFields({
  passwordLabel = "Password",
  confirmLabel = "Confirm password",
} = {}) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState(EMPTY_ERRORS);

  const updatePassword = useCallback(
    (value) => {
      setPassword(value);
      setErrors((previous) => ({
        ...previous,
        password: validatePassword(value, passwordLabel),
        confirmPassword: confirmPassword
          ? validateConfirmPassword(value, confirmPassword, confirmLabel)
          : "",
      }));
    },
    [confirmPassword, confirmLabel, passwordLabel],
  );

  const updateConfirmPassword = useCallback(
    (value) => {
      setConfirmPassword(value);
      setErrors((previous) => ({
        ...previous,
        confirmPassword: validateConfirmPassword(password, value, confirmLabel),
      }));
    },
    [confirmLabel, password],
  );

  const validate = useCallback(() => {
    const nextErrors = {
      password: validatePassword(password, passwordLabel),
      confirmPassword: validateConfirmPassword(
        password,
        confirmPassword,
        confirmLabel,
      ),
    };

    setErrors(nextErrors);
    return !nextErrors.password && !nextErrors.confirmPassword;
  }, [confirmLabel, confirmPassword, password, passwordLabel]);

  const clearErrors = useCallback(() => setErrors(EMPTY_ERRORS), []);

  const reset = useCallback(() => {
    setPassword("");
    setConfirmPassword("");
    setErrors(EMPTY_ERRORS);
  }, []);

  return {
    password,
    confirmPassword,
    errors,
    setErrors,
    updatePassword,
    updateConfirmPassword,
    validate,
    clearErrors,
    reset,
  };
}

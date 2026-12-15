import { createContext, useContext } from "react";

export const AuthThemeContext = createContext(true);

export function useAuthTheme() {
  return useContext(AuthThemeContext);
}

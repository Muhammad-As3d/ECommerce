import { createContext, useContext } from "react";

// Holds "who is logged in". Any component reads it with useAuth().
export const AuthContext = createContext(null);

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>");
  return value;
}

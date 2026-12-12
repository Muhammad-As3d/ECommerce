import { createContext, useContext } from "react";

export const AuthContext = createContext(null);

// const { user, login, logout, can, canSee } = useAuth();
export const useAuth = () => useContext(AuthContext);

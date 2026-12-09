// Repris du TP1.
import { AuthContext } from "@/contexts/AuthContext";
import { useContext } from "react";

export const useAuth = () => {
  // useContext  https://react.dev/reference/react/useContext
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth a été appelé en dehors de AuthContextProvider");
  }
  return context;
};
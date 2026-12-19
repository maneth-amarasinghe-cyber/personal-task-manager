import { useEffect } from "react";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { isSessionValid } from "../services/authService";

interface ProtectedRouteProps {
  children: ReactNode;
}

// Restricts access to users with a valid, unexpired session
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const location = useLocation();
  const session = useAuthStore((state) => state.session);
  const logout = useAuthStore((state) => state.logout);

  const isValid = isSessionValid(session);

  // Clear an expired session outside of render to avoid state updates while rendering
  useEffect(() => {
    if (session && !isValid) {
      logout();
    }
  }, [session, isValid, logout]);

  if (!isValid) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <>{children}</>;
}
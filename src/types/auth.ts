// Represents a user account stored in the JSON data file
export interface User {
  id: string;
  name: string;
  email: string;
  // Demo password for simulated client-side login only (never real passwords)
  password: string;
  role: "student" | "admin";
}

// Data entered into the login form
export interface LoginCredentials {
  email: string;
  password: string;
}

// Simulated session stored after a successful login
export interface AuthSession {
  user: Omit<User, "password">;
  // Simulated token string (not a real backend token)
  token: string;
  expiresAt: number;
}
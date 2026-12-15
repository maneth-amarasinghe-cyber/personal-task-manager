import type { AuthSession, LoginCredentials, User } from "../types/auth";
import { delay, dataUrl } from "./helpers";

const SESSION_DURATION_MS = 60 * 60 * 1000; // 1 hour

// Fetch demo users from the local JSON file using Vite's base path helper
export async function fetchUsers(): Promise<User[]> {
  const response = await fetch(dataUrl("users.json"));
  if (!response.ok) {
    throw new Error("Failed to load user records.");
  }
  return (await response.json()) as User[];
}

// Validate credentials against users.json and return a simulated AuthSession
export async function loginUser(
  credentials: LoginCredentials
): Promise<AuthSession> {
  await delay(400);

  const users = await fetchUsers();
  const normalizedEmail = credentials.email.trim().toLowerCase();

  const matchedUser = users.find(
    (user) =>
      user.email.toLowerCase() === normalizedEmail &&
      user.password === credentials.password
  );

  if (!matchedUser) {
    throw new Error("Invalid email or password.");
  }

  // Strip password before returning session user object
  const { password: _password, ...safeUser } = matchedUser;
  void _password;

  const expiresAt = Date.now() + SESSION_DURATION_MS;
  const token = btoa(`${safeUser.id}:${safeUser.email}:${expiresAt}`);

  return {
    user: safeUser,
    token,
    expiresAt,
  };
}

// Check whether a saved session is still valid
export function isSessionValid(session: AuthSession | null): boolean {
  if (!session || !session.token) {
    return false;
  }
  return Date.now() < session.expiresAt;
}
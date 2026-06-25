// The auth token is the ONLY thing we keep in localStorage. This is a known
// tradeoff for a portfolio demo (httpOnly cookies would be the production
// choice — see README). Nothing else is persisted client-side.
const TOKEN_KEY = 'fintrack.token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

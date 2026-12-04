export interface UserSession {
  code: string;
  expiresAt: number | null;
}

const SESSION_KEY = 'dark-vip-session';
const ADMIN_KEY = 'dark-vip-admin';
export const ADMIN_PASSCODE = '000111000';
export const VIP_TEST_ID = '1729018123';

export function saveSession(session: UserSession): void {
  if (typeof window === 'undefined') return;
  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function getSession(): UserSession | null {
  if (typeof window === 'undefined') return null;
  const raw = window.sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as UserSession;
    if (!parsed?.code) return null;
    if (parsed.expiresAt !== null && parsed.expiresAt <= Date.now()) {
      clearSession();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  if (typeof window === 'undefined') return;
  window.sessionStorage.removeItem(SESSION_KEY);
}

export function grantAdminAccess(): void {
  if (typeof window === 'undefined') return;
  window.sessionStorage.setItem(ADMIN_KEY, '1');
}

export function hasAdminAccess(): boolean {
  if (typeof window === 'undefined') return false;
  return window.sessionStorage.getItem(ADMIN_KEY) === '1';
}

export function formatRemaining(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

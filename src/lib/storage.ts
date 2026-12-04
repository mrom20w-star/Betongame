import {get, ref, remove, set} from 'firebase/database';
import {rtdb} from './firebase';

export interface AccessCodeRecord {
  code: string;
  createdAt: number;
  expiresAt: number | null;
  durationLabel: string;
  accountId?: string;
}

export type M11Predictions = Record<string, Record<string, '0' | '1'>>;

const CODES_STORAGE_KEY = 'betongame_access_codes_v1';
const M11_STORAGE_KEY = 'm11';

export function generateActivationCode(prefix = 'BG'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const block = (len: number) =>
    Array.from({length: len}, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${prefix}-${block(4)}-${block(4)}`;
}

export function loadLocalAccessCodes(): AccessCodeRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CODES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AccessCodeRecord[];
    if (!Array.isArray(parsed)) return [];
    return parsed.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  } catch {
    return [];
  }
}

function saveLocalAccessCodes(list: AccessCodeRecord[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(CODES_STORAGE_KEY, JSON.stringify(list));
}

export function findValidLocalAccessCode(input: string): AccessCodeRecord | null {
  const normalized = input.trim().toUpperCase();
  if (!normalized) return null;
  const now = Date.now();
  return (
    loadLocalAccessCodes().find(
      (item) =>
        item.code.toUpperCase() === normalized &&
        (item.expiresAt === null || item.expiresAt > now),
    ) ?? null
  );
}

export async function fetchAccessCodes(): Promise<AccessCodeRecord[]> {
  try {
    const snapshot = await get(ref(rtdb, 'codes'));
    const val = snapshot.val() as Record<string, AccessCodeRecord> | null;
    if (!val) {
      saveLocalAccessCodes([]);
      return [];
    }
    const list = Object.entries(val)
      .map(([codeKey, record]) => ({
        ...record,
        code: record.code || codeKey,
        expiresAt: record.expiresAt ?? null,
      }))
      .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    saveLocalAccessCodes(list);
    return list;
  } catch {
    return loadLocalAccessCodes();
  }
}

export async function persistAccessCode(record: AccessCodeRecord): Promise<AccessCodeRecord[]> {
  const existing = loadLocalAccessCodes().filter((item) => item.code !== record.code);
  const next = [record, ...existing].sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  saveLocalAccessCodes(next);

  try {
    await set(ref(rtdb, `codes/${encodeURIComponent(record.code)}`), record);
  } catch {
    // Keep local persistence if RTDB write is unavailable
  }

  return next;
}

export async function removeAccessCode(code: string): Promise<AccessCodeRecord[]> {
  const clean = code.trim();
  const next = loadLocalAccessCodes().filter((item) => item.code !== clean);
  saveLocalAccessCodes(next);

  try {
    await remove(ref(rtdb, `codes/${encodeURIComponent(clean)}`));
  } catch {
    // Ignore RTDB error if offline
  }

  return next;
}

export async function verifyAccessCode(input: string): Promise<AccessCodeRecord | null> {
  const normalized = input.trim().toUpperCase();
  if (!normalized) return null;
  const now = Date.now();

  try {
    const snapshot = await get(ref(rtdb, `codes/${encodeURIComponent(normalized)}`));
    const record = snapshot.val() as AccessCodeRecord | null;
    if (record && (record.expiresAt === null || record.expiresAt > now)) {
      return {
        ...record,
        code: record.code || normalized,
        expiresAt: record.expiresAt ?? null,
      };
    }
  } catch {
    // Fallback to local cache
  }

  return findValidLocalAccessCode(normalized);
}

/**
 * Generates Apple of Fortune predictions in the nested m11 structure:
 * { m1: { m1: "1" }, ..., m50: { m50: "0" } }
 * "1" = safe apple, "0" = rotten apple (bomb)
 */
export function generateM11Predictions(): M11Predictions {
  const finalObject: M11Predictions = {};

  for (let r = 0; r < 10; r++) {
    let safeCount = 4;
    if (r >= 4 && r < 7) safeCount = 3;
    if (r >= 7 && r < 9) safeCount = 2;
    if (r >= 9) safeCount = 1;

    const safeCols: number[] = [];
    while (safeCols.length < safeCount) {
      const randomCol = Math.floor(Math.random() * 5);
      if (!safeCols.includes(randomCol)) {
        safeCols.push(randomCol);
      }
    }

    for (let c = 0; c < 5; c++) {
      const mIndex = r * 5 + c + 1;
      const mKey = `m${mIndex}`;
      const value: '0' | '1' = safeCols.includes(c) ? '1' : '0';
      finalObject[mKey] = {[mKey]: value};
    }
  }

  return finalObject;
}

function saveLocalM11Predictions(predictions: M11Predictions): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(M11_STORAGE_KEY, JSON.stringify(predictions));
}

function loadLocalM11Predictions(): M11Predictions {
  if (typeof window === 'undefined') return generateM11Predictions();
  try {
    const raw = window.localStorage.getItem(M11_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as M11Predictions;
      if (parsed && typeof parsed === 'object' && parsed.m1 && parsed.m50) {
        return parsed;
      }
    }
  } catch {
    // ignore storage parse failure
  }
  const fresh = generateM11Predictions();
  saveLocalM11Predictions(fresh);
  return fresh;
}

export async function publishM11Predictions(predictions: M11Predictions): Promise<void> {
  saveLocalM11Predictions(predictions);
  await set(ref(rtdb, 'm11'), predictions);
}

export async function fetchM11Predictions(): Promise<M11Predictions> {
  try {
    const snapshot = await get(ref(rtdb, 'm11'));
    const data = snapshot.val() as M11Predictions | null;
    if (data && typeof data === 'object' && data.m1 && data.m50) {
      saveLocalM11Predictions(data);
      return data;
    }
    const fresh = generateM11Predictions();
    await publishM11Predictions(fresh);
    return fresh;
  } catch {
    return loadLocalM11Predictions();
  }
}

export function isSafeAppleCell(
  predictions: M11Predictions | null,
  rowIdx: number,
  colIdx: number,
): boolean {
  if (!predictions || Object.keys(predictions).length === 0) return false;
  const mIndex = rowIdx * 5 + colIdx + 1;
  const mKey = `m${mIndex}`;
  const mObj = predictions[mKey];
  return Boolean(mObj && typeof mObj === 'object' && mObj[mKey] === '1');
}

/** Browser storage can be denied, full, or unavailable in private contexts. */
export function readSessionItem(key: string): string | null {
  try { return globalThis.sessionStorage.getItem(key); }
  catch { return null; }
}

export function writeSessionItem(key: string, value: string): boolean {
  try { globalThis.sessionStorage.setItem(key, value); return true; }
  catch { return false; }
}

export function removeSessionItem(key: string): void {
  try { globalThis.sessionStorage.removeItem(key); }
  catch { /* No accessible stored copy to remove. */ }
}

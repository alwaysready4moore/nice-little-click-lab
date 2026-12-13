/**
 * Portable, user-controlled purchase backups. Contains puzzle inputs only,
 * never payment details, and never leaves the browser until a paid PDF request.
 */
import { parseCrosswordPurchasePayload } from "./crossword/purchase";
import { parseWordSearchPurchasePayload } from "./wordsearch/purchase";
import { readSessionItem } from "./session-storage";

export type PurchaseBackupKind = "crossword" | "wordsearch";

/** Match the server's canonical IDs and trimming before hashing for Stripe. */
export function canonicalizePurchaseBackup(kind: PurchaseBackupKind, payload: unknown) {
  return kind === "crossword"
    ? parseCrosswordPurchasePayload(payload)
    : parseWordSearchPurchasePayload(payload);
}

type BackupEnvelope = {
  format: "nice-little-click-lab-purchase-backup";
  version: 1;
  kind: PurchaseBackupKind;
  payload: unknown;
};

export function savePurchaseBackup(kind: PurchaseBackupKind, payload: unknown) {
  const backup: BackupEnvelope = {
    format: "nice-little-click-lab-purchase-backup",
    version: 1,
    kind,
    payload,
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `nice-little-click-${kind}-backup.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function readMatchingPurchaseBackup<T>(
  file: File,
  kind: PurchaseBackupKind,
  paidPuzzleHash: string,
): Promise<T> {
  if (file.size > 30_000) {
    throw new Error("This backup is too large. Choose a backup from the Lab.");
  }

  let backup: unknown;
  try {
    backup = JSON.parse(await file.text());
  } catch {
    throw new Error("That file is not a readable Lab backup.");
  }
  if (
    !backup ||
    typeof backup !== "object" ||
    Array.isArray(backup)
  ) {
    throw new Error("That file is not a Lab purchase backup.");
  }
  const saved = backup as Partial<BackupEnvelope>;
  if (
    saved.format !== "nice-little-click-lab-purchase-backup" ||
    saved.version !== 1 ||
    saved.kind !== kind ||
    !saved.payload ||
    typeof saved.payload !== "object" ||
    Array.isArray(saved.payload)
  ) {
    throw new Error("That backup is for another product or has an unsupported format.");
  }

  return validateMatchingPurchase<T>(kind, saved.payload, paidPuzzleHash);
}

/** Apply the same validation to browser drafts and portable backups. */
async function validateMatchingPurchase<T>(kind: PurchaseBackupKind, payload: unknown, paidPuzzleHash: string): Promise<T> {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Secure backup verification is unavailable in this browser.");
  }
  const canonicalPayload = canonicalizePurchaseBackup(kind, payload);
  if (!canonicalPayload) {
    throw new Error("This backup contains invalid puzzle details.");
  }
  const bytes = new TextEncoder().encode(JSON.stringify(canonicalPayload));
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  const hash = [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  if (hash !== paidPuzzleHash) {
    throw new Error("This backup does not match the puzzle on your paid receipt.");
  }
  return canonicalPayload as unknown as T;
}

/** A confirmed receipt must still be recoverable if storage is missing or corrupt. */
export async function readMatchingStoredPurchase<T>(kind: PurchaseBackupKind, paidPuzzleHash: string): Promise<T | null> {
  try {
    const stored = readSessionItem(`nlcl-${kind}:${paidPuzzleHash}`);
    return stored ? await validateMatchingPurchase<T>(kind, JSON.parse(stored), paidPuzzleHash) : null;
  } catch {
    return null;
  }
}

export type Carrier = "ups" | "usps" | "fedex" | "dhl";
export const carrierNames: Record<Carrier, string> = { ups: "UPS", usps: "USPS", fedex: "FedEx", dhl: "DHL" };
export function normalizeTracking(value: string) {
  return value.replace(/[\s-]/g, "").toUpperCase();
}
export function suggestCarriers(value: string): Carrier[] {
  const n = normalizeTracking(value);
  if (/^1Z[A-Z0-9]{16}$/.test(n)) return ["ups"];
  if (/^(9[0-9]{21}|[A-Z]{2}[0-9]{9}US)$/.test(n)) return ["usps"];
  if (/^\d{10}$/.test(n)) return ["dhl", "fedex"];
  if (/^\d{12}$|^\d{15}$|^\d{20}$|^\d{22}$/.test(n)) return ["fedex", "usps"];
  if (/^JJD[A-Z0-9]+$/.test(n)) return ["dhl"];
  return [];
}
export function trackingLink(carrier: Carrier, value: string): string {
  const n = normalizeTracking(value);
  if (!/^[A-Z0-9]{6,40}$/.test(n)) return "";
  const id = encodeURIComponent(n);
  return {
    ups: "https://www.ups.com/track?tracknum=" + id,
    usps: "https://tools.usps.com/go/TrackConfirmAction?tLabels=" + id,
    fedex: "https://www.fedex.com/fedextrack/?trknbr=" + id,
    dhl: "https://www.dhl.com/us-en/home/tracking.html?tracking-id=" + id,
  }[carrier];
}
export function safeTrackingUrl(value: string): string {
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
  } catch { return ""; }
}

// Byte-mode QR version 6-L, mask 0, two 68-byte blocks with 18 parity bytes each.
// Fixed size keeps the printable code predictable. Longer URLs still work as PDF/email links.
export function trackingQr(value: string): boolean[][] | null {
  const bytes = new TextEncoder().encode(value);
  if (!bytes.length || bytes.length > 134) return null;
  const bits: number[] = [];
  const put = (n: number, count: number) => {
    for (let i = count - 1; i >= 0; i--) bits.push((n >>> i) & 1);
  };
  put(4, 4); put(bytes.length, 8);
  for (const byte of bytes) put(byte, 8);
  put(0, Math.min(4, 1088 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => a * 2 + b, 0));
  for (let i = 0; data.length < 136; i++) data.push(i % 2 ? 0x11 : 0xec);
  const multiply = (a: number, b: number) => {
    let p = 0;
    while (b) { if (b & 1) p ^= a; a <<= 1; if (a & 256) a ^= 0x11d; b >>>= 1; }
    return p;
  };
  let generator = [1], root = 1;
  for (let i = 0; i < 18; i++) {
    const next = Array<number>(generator.length + 1).fill(0);
    generator.forEach((g, j) => { next[j] ^= g; next[j + 1] ^= multiply(g, root); });
    generator = next; root = multiply(root, 2);
  }
  const blocks = [data.slice(0, 68), data.slice(68)];
  const parity = blocks.map(block => {
    const work = [...block, ...Array<number>(18).fill(0)];
    for (let i = 0; i < 68; i++) {
      const factor = work[i];
      generator.forEach((g, j) => { work[i + j] ^= multiply(g, factor); });
    }
    return work.slice(68);
  });
  const code: number[] = [];
  for (let i = 0; i < 68; i++) for (const block of blocks) code.push(block[i]);
  for (let i = 0; i < 18; i++) for (const block of parity) code.push(block[i]);
  const size = 41;
  const matrix = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const reserved = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const set = (x: number, y: number, dark: boolean) => {
    if (x >= 0 && y >= 0 && x < size && y < size) { matrix[y][x] = dark; reserved[y][x] = true; }
  };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3,3], [37,3], [3,37]]) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, d !== 2 && d !== 4);
    }
  }
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(34 + dx, 34 + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  const format = 0x77c4;
  const f = (i: number) => ((format >>> i) & 1) !== 0;
  for (let i = 0; i <= 5; i++) set(8, i, f(i));
  set(8, 7, f(6)); set(8, 8, f(7)); set(7, 8, f(8));
  for (let i = 9; i < 15; i++) set(14 - i, 8, f(i));
  for (let i = 0; i < 8; i++) set(size - 1 - i, 8, f(i));
  for (let i = 8; i < 15; i++) set(8, size - 15 + i, f(i));
  set(8, size - 8, true);
  let bit = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    const upward = ((right + 1) & 2) === 0;
    for (let vert = 0; vert < size; vert++) {
      const y = upward ? size - 1 - vert : vert;
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        if (reserved[y][x]) continue;
        const dark = bit < code.length * 8 && ((code[bit >>> 3] >>> (7 - (bit & 7))) & 1) === 1;
        matrix[y][x] = dark !== ((x + y) % 2 === 0);
        bit++;
      }
    }
  }
  return matrix;
}

/** Accept a single ordinary mailbox, or an empty recipient for a draft. */
export function validDraftRecipient(value: string): boolean {
  const email=value.trim();
  return !email || /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,63}$/.test(email)
    && !/[\r\n]/.test(value) && !email.split("@")[0].startsWith(".") && !email.split("@")[0].endsWith(".") && !email.includes("..");
}
/** Encode draft fields separately; tolerate unpaired UTF-16 surrogates from pasted text. */
export function emailDraftLink(recipient: string, subject: string, body: string): string {
  if (!validDraftRecipient(recipient)) return "";
  const encode=(value:string)=>encodeURIComponent(new TextDecoder().decode(new TextEncoder().encode(value)));
  return "mailto:"+encode(recipient.trim()).replace(/%40/g,"@")+"?subject="+encode(subject.replace(/[\r\n]+/g," "))+"&body="+encode(body.replace(/\r?\n|\r/g,"\r\n"));
}
export function canMakeTrackingQr(value: string): boolean {
  const length=new TextEncoder().encode(value).length;
  return length>0&&length<=134;
}

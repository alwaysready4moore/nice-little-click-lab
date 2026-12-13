/** Checkout receipt URLs contain a Stripe session identifier. Keep them out of analytics. */
export const receiptPaths = [
  "/clicks/custom-crossword/success",
  "/clicks/custom-word-search/success",
] as const;

export function isReceiptPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, "");
  return receiptPaths.some((path) => path === normalized);
}

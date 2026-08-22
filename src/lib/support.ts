/**
 * Tip jar for the person hosting this copy of Vellum.
 * Paste a Ko-fi, Buy Me a Coffee, PayPal.me, GitHub Sponsors, or Stripe Payment Link.
 * Example: "https://ko-fi.com/yourname"
 */
export const SUPPORT_URL = "";

export const SUPPORT_LABEL = "Leave a tip";

export function hasTipJar() {
  return /^https:\/\//i.test(SUPPORT_URL.trim());
}

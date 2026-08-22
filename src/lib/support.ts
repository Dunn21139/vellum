/** Tip jar for the person hosting this copy of Vellum. */
export const SUPPORT_URL = "https://ko-fi.com/james8989";

export const SUPPORT_LABEL = "Leave a tip on Ko-fi";

export function hasTipJar() {
  return /^https:\/\//i.test(SUPPORT_URL.trim());
}

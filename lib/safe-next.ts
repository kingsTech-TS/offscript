/** Only allows paths on this site, so a crafted link can't send people elsewhere. */
export function safeNext(value: string | string[] | undefined) {
  if (typeof value !== "string" || !value.startsWith("/")) return "/account";
  const base = "http://localhost";
  try {
    const url = new URL(value, base);
    return url.origin === base ? url.pathname + url.search + url.hash : "/account";
  } catch {
    return "/account";
  }
}

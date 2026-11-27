/**
 * Only same-site paths are honoured for `?next=`. "//evil.com" and absolute
 * URLs would turn the login page into an open redirect.
 */
export const safeNext = (next: string | null | undefined): string | null =>
  next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : null;

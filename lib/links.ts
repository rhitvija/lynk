export type ShortLink = {
  id: number;
  code: string;
  original: string;
  clicks: number;
  createdAt: string;
  lastClicked: string | null;
};

export type LinkField = "url" | "customCode";

export type LinkMutationResult =
  | { ok: true; link: ShortLink }
  | { ok: false; error: string; field?: LinkField; status?: number };

export type LinkActionResponse = {
  ok: boolean;
  error?: string;
  status?: number;
};

export const CODE_PATTERN = /^[A-Za-z0-9_-]{1,24}$/;
export const MAX_CUSTOM_CODE_LENGTH = 24;
export const MAX_URL_LENGTH = 4096;

export function normalizeHttpUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_URL_LENGTH) return null;

  try {
    const parsed = new URL(trimmed);

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }

    if (parsed.href.length > MAX_URL_LENGTH) return null;

    return parsed.href;
  } catch {
    return null;
  }
}

export function getShortPath(code: string): string {
  return `/${encodeURIComponent(code)}`;
}

export function getShortUrl(code: string): string {
  if (typeof window === "undefined") {
    return getShortPath(code);
  }

  return `${window.location.origin}${getShortPath(code)}`;
}

export function formatDate(date: string | null): string {
  if (!date) return "—";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleString([], {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

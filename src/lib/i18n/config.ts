export const LOCALES = ["en", "tr"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "florea-locale";

export function isLocale(v: unknown): v is Locale {
  return v === "en" || v === "tr";
}

/** Pick a locale from a cookie value, falling back to the browser's Accept-Language. */
export function resolveLocale(cookie: string | undefined, acceptLanguage: string | null): Locale {
  if (isLocale(cookie)) return cookie;
  if (acceptLanguage && /^tr\b|[,\s]tr\b/i.test(acceptLanguage.split(",")[0] ?? "")) return "tr";
  return DEFAULT_LOCALE;
}

export const intlLocale = (l: Locale) => (l === "tr" ? "tr-TR" : "en-GB");

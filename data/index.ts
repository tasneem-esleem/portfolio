import ar from "./ar";
import en from "./en";
import type { Locale, SiteContent } from "./types";

export const content: Record<Locale, SiteContent> = { en, ar };

export const LOCALES: Locale[] = ["en", "ar"];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_STORAGE_KEY = "te-locale";

export const dirOf = (locale: Locale) => (locale === "ar" ? "rtl" : "ltr");

export type { Locale, SiteContent } from "./types";

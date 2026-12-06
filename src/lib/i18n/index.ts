import { CONTENT_ZH } from "./content-zh";
import { UI_ZH } from "./ui-zh";

export type Locale = "en" | "zh";

export const DEFAULT_LOCALE: Locale = "en";

export type TranslateParams = Record<string, string | number>;

export function interpolate(template: string, params?: TranslateParams): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = params[key];
    return value === undefined ? match : String(value);
  });
}

/**
 * Translates a string. The key is the English source text, so the English
 * locale is the identity function and missing entries degrade to English
 * instead of showing a raw key.
 */
export function translate(locale: Locale, key: string, params?: TranslateParams): string {
  if (locale === "en") return interpolate(key, params);
  const translated = UI_ZH[key] ?? CONTENT_ZH[key] ?? key;
  return interpolate(translated, params);
}

export function contentTranslator(locale: Locale) {
  return (text: string | null | undefined): string => {
    if (!text) return text ?? "";
    if (locale === "en") return text;
    return CONTENT_ZH[text] ?? UI_ZH[text] ?? text;
  };
}

export function localePath(locale: Locale): string {
  return locale === "zh" ? "/zh-cn" : "/";
}

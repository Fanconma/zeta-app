"use client";

import React, { createContext, useContext, useEffect, useMemo } from "react";
import { contentTranslator, translate, type Locale, type TranslateParams } from "./index";

type I18nValue = {
  locale: Locale;
  /** Translate UI copy or seeded content by its English source text. */
  t: (key: string, params?: TranslateParams) => string;
  /** Translate user-authored / seeded content (posts, bios, DMs, live chat). */
  tc: (text: string | null | undefined) => string;
};

const I18nContext = createContext<I18nValue>({
  locale: "en",
  t: (key: string) => key,
  tc: (text: string | null | undefined) => text ?? "",
});

export function I18nProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  useEffect(() => {
    document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
  }, [locale]);

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      t: (key: string, params?: TranslateParams) => translate(locale, key, params),
      tc: contentTranslator(locale),
    }),
    [locale]
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  return useContext(I18nContext);
}

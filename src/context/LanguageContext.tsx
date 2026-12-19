"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  DICTIONARY,
  type AppLanguage,
  type TranslationTree,
} from "@/i18n/dictionary";

const LANG_STORAGE_KEY = "safecare_lang";
const LANG_EVENT_NAME = "safecare-lang-change";

interface LanguageContextValue {
  lang: AppLanguage;
  t: TranslationTree;
  setLang: (next: AppLanguage) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

function getClientLangSnapshot(): AppLanguage {
  if (typeof window === "undefined") return "en";
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    return saved === "bn" ? "bn" : "en";
  } catch {
    return "en";
  }
}

function getServerLangSnapshot(): AppLanguage {
  return "en";
}

function subscribeToLang(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(LANG_EVENT_NAME, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(LANG_EVENT_NAME, handler);
  };
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(
    subscribeToLang,
    getClientLangSnapshot,
    getServerLangSnapshot
  );

  useEffect(() => {
    try {
      document.documentElement.lang = lang;
    } catch {
      // Ignore DOM access issues
    }
  }, [lang]);

  const setLang = useCallback((next: AppLanguage) => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
      document.documentElement.lang = next;
      window.dispatchEvent(new Event(LANG_EVENT_NAME));
    } catch {
      // Storage optional
    }
  }, []);

  const toggleLang = useCallback(() => {
    const current = getClientLangSnapshot();
    const next: AppLanguage = current === "en" ? "bn" : "en";
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
      document.documentElement.lang = next;
      window.dispatchEvent(new Event(LANG_EVENT_NAME));
    } catch {
      // Storage optional
    }
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      t: DICTIONARY[lang],
      setLang,
      toggleLang,
    }),
    [lang, setLang, toggleLang]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}

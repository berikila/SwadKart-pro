import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";

export default function LanguageToggle() {
  const { t, i18n, ready } = useTranslation();
  const [open, setOpen] = useState(false);
  const hasLoadedRef = useRef(false);

  // Don't render a disabled button - always show the toggle

  // Load saved language from localStorage
  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;

    try {
      const hasLocalStorage = typeof window !== "undefined" && window.localStorage;
      const savedLang = hasLocalStorage ? localStorage.getItem("swadkart-lang") : null;

      if (savedLang) {
        if (i18n.language !== savedLang) {
          i18n.changeLanguage(savedLang);
        }
      } else {
        const browserLang = navigator.language || navigator.userLanguage;
        if (browserLang && (browserLang.startsWith("am") || browserLang.startsWith("en"))) {
          const langCode = browserLang.split("-")[0];
          i18n.changeLanguage(langCode);
        }
      }
    } catch (err) {
      console.warn("[LanguageToggle] Could not restore saved language:", err);
    }
  }, [ready]);

  const safeChangeLanguage = async (newLang) => {
    if (!i18n) return;
    await i18n.changeLanguage(newLang);
    try {
      localStorage.setItem('swadkart-lang', newLang);
    } catch {}
  };

  const currentLang = i18n.language === "am" || i18n.language.startsWith("am_") ? "አማርኛ (Amharic)" : "EN";

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white transition-all text-xs font-bold uppercase tracking-wider"
      >
        <Globe size={14} />
        <span className="inline">{currentLang}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 bg-gray-900 border border-gray-700 rounded-xl shadow-xl overflow-hidden min-w-[140px] z-[60]">
          <button
            onClick={async () => {
              await safeChangeLanguage("en");
              setOpen(false);
            }}
            className={`w-full text-left px-4 py-3 text-sm transition-colors ${
              i18n.language === "en"
                ? "bg-primary/20 text-white font-bold"
                : "text-gray-400 hover:bg-gray-800 hover:text-white"
            }`}
          >
            English (Default)
          </button>
          <button
            onClick={async () => {
              await safeChangeLanguage("am");
              setOpen(false);
            }}
            className={`w-full text-left px-4 py-3 text-sm transition-colors ${
              i18n.language === "am" || i18n.language.startsWith("am_")
                ? "bg-primary/20 text-white font-bold"
                : "text-gray-400 hover:bg-gray-800 hover:text-white"
            }`}
          >
            አማርኛ (Amharic)
          </button>
        </div>
      )}

      {/* Click outside to close */}
      {open && (
        <div className="fixed inset-0 z-[59]" onClick={() => setOpen(false)} />
      )}
    </div>
  );
}

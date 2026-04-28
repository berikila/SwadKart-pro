import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";

export default function LanguageToggle() {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);

     useEffect(() => {
       // Load saved language or detect browser language
       const savedLang = localStorage.getItem("swadkart-lang");
         if (savedLang) {
          i18n.changeLanguage(savedLang);
         } else if (i18n.language.startsWith("am")) {
          i18n.changeLanguage("am");
        }
    }, [i18n]);

  const toggleLang = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem("swadkart-lang", lang);
    setOpen(false);
  };

  const currentLang = i18n.language === "am" ? "አማ" : "EN";

  return (
    <div className="relative">
       <button
         onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white transition-all text-xs font-bold uppercase tracking-wider"
      >
        <Globe size={14} />
         <span className="hidden sm:inline">{currentLang}</span>
      </button>

       {open && (
        <div className="absolute right-0 top-full mt-2 bg-gray-900 border border-gray-700 rounded-xl shadow-xl overflow-hidden min-w-[140px] z-50">
          <button
            onClick={() => toggleLang("en")}
            className={`w-full text-left px-4 py-3 text-sm transition-colors ${
              i18n.language === "en"
                ? "bg-primary/20 text-white font-bold"
                : "text-gray-400 hover:bg-gray-800 hover:text-white"
             }`}
          >
            English (Default)
          </button>
          <button
            onClick={() => toggleLang("am")}
            className={`w-full text-left px-4 py-3 text-sm transition-colors ${
              i18n.language === "am"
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
       <div className="fixed inset-0 z-[100]" onClick={() => setOpen(false)} />
     )}
   </div>
 );
}


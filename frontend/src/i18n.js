import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import am from './locales/am.json';

// Initialize i18n immediately
const i18n = i18next
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      am: { translation: am },
    },
    lng: 'en', // Set initial language
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    // Try to detect browser language
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'swadkart-lang',
      lookup_from_path_index: false,
      lookup_from_url_index: false,
    },
  });

export default i18n;

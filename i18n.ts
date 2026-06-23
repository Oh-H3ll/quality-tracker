import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    debug: true,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },
    resources: {
      en: {
        translation: {},
      },
      es: {
        translation: {},
      },
      fr: {
        translation: {},
      },
      de: {
        translation: {},
      },
      ja: {
        translation: {},
      },
      zh: {
        translation: {},
      },
    },
  });

// Dynamically load translations
const loadTranslations = async () => {
  const en = await import("../../public/locales/en/translation.json");
  const es = await import("../../public/locales/es/translation.json");
  const fr = await import("../../public/locales/fr/translation.json");
  const de = await import("../../public/locales/de/translation.json");
  const ja = await import("../../public/locales/ja/translation.json");
  const zh = await import("../../public/locales/zh/translation.json");

  i18n.addResourceBundle("en", "translation", en.default);
  i18n.addResourceBundle("es", "translation", es.default);
  i18n.addResourceBundle("fr", "translation", fr.default);
  i18n.addResourceBundle("de", "translation", de.default);
  i18n.addResourceBundle("ja", "translation", ja.default);
  i18n.addResourceBundle("zh", "translation", zh.default);
};

loadTranslations();

export default i18n;
  });

export default i18n;

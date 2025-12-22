// import i18n from "i18next";
// import { initReactI18next } from "react-i18next";
// import HttpBackend from "i18next-http-backend";
// import LanguageDetector from "i18next-browser-languagedetector";

// i18n
//   .use(HttpBackend)
//   .use(LanguageDetector)
//   .use(initReactI18next)
//   .init({
//     fallbackLng: "es",
//     supportedLngs: ["en", "es"],
//     detection: {
//       order: ["navigator"], // solo mirar el navegador
//       caches: [],           // no guardar en localStorage/cookie
//     },
//     debug: false,
//     interpolation: { escapeValue: false },
//     backend: { loadPath: "/locales/{{lng}}/translation.json" },
//   });
// export default i18n;


// src/main/I18n/i18n.ts
// src/main/I18n/i18n.ts
import i18n from "i18next";
import { initReactI18next } from "react-i18next"; // CRUCIAL
import HttpBackend from "i18next-http-backend";
import LanguageDetector from "i18next-browser-languagedetector";

i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(initReactI18next) // CRUCIAL: debe ir ANTES de .init()
  .init({
    fallbackLng: "es",
    supportedLngs: ["en", "es"],
    detection: {
      order: ["navigator"],
      caches: [],
    },
    debug: false,
    interpolation: { escapeValue: false },
    backend: {
      loadPath: "/locales/{{lng}}/translation.json",
    },
  });

export default i18n;
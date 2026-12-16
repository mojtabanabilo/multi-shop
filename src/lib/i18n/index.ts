import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { help } from "./help";
import { fa } from "./fa";

function guides(language: "fa" | "en") {
  return Object.fromEntries(Object.entries(help).map(([title, copy]) => [title, copy[language]]));
}

const preference = "panel-language";

function initialLanguage() {
  try {
    return localStorage.getItem(preference) === "en" ? "en" : "fa";
  } catch {
    return "fa";
  }
}

i18n.on("languageChanged", language => {
  document.documentElement.lang = language;
  document.documentElement.dir = i18n.dir(language);
  document.title = i18n.t("Store management");
  try {
    localStorage.setItem(preference, language);
  } catch {
    // Language switching still works when storage is disabled.
  }
});

void i18n.use(initReactI18next).init({
  lng: initialLanguage(),
  supportedLngs: ["fa", "en"],
  fallbackLng: "en",
  resources: {
    fa: { translation: fa, help: guides("fa") },
    en: { help: guides("en"), translation: Object.fromEntries(Object.keys(fa).map(key => [key, key])) },
  },
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
});

export default i18n;

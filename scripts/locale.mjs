export const LOCALES = ["zh-Hant", "en", "ja"];

export const localeMeta = {
  "zh-Hant": {
    htmlLang: "zh-Hant",
    prefix: "",
    home: "/",
    about: "/about.html",
    experience: "/experience/",
    sites: "/sites/",
    og: "zh_TW",
    line: "zh-Hant",
    switchLabel: "繁中",
    dateLocale: "zh-TW",
    listSep: "、"
  },
  en: {
    htmlLang: "en",
    prefix: "en/",
    home: "/en/",
    about: "/en/about/",
    experience: "/en/experience/",
    sites: "/en/sites/",
    og: "en_US",
    line: "en",
    switchLabel: "EN",
    dateLocale: "en-US",
    listSep: ", "
  },
  ja: {
    htmlLang: "ja",
    prefix: "ja/",
    home: "/ja/",
    about: "/ja/about/",
    experience: "/ja/experience/",
    sites: "/ja/sites/",
    og: "ja_JP",
    line: "ja",
    switchLabel: "日本語",
    dateLocale: "ja-JP",
    listSep: "、"
  }
};

export function localeOf(lang) {
  const meta = localeMeta[lang];
  if (!meta) throw Error("Unknown locale: " + lang);
  return meta;
}

export function otherLocales(lang) {
  return LOCALES.filter((code) => code !== lang);
}

export function pickCopy(entry, lang) {
  return entry[lang] || entry.en || entry["zh-Hant"];
}

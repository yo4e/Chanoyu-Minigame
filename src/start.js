import { mount } from "./matcha.js";

const language = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "ja";
mount(document.querySelector("main"), {
  language,
  onLanguageChange(lang) {
    document.documentElement.lang = lang;
    document.title = lang === "en" ? "Chanoma · Whisk matcha" : "茶の間 ｜ 抹茶を点てる";
  }
});

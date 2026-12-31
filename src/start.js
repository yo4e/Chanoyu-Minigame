import { mount } from "./matcha.js";
import { words } from "./view.js";

const language = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "ja";
mount(document.querySelector("main"), {
  language,
  onLanguageChange(lang) {
    document.documentElement.lang = lang;
    const { name, title } = words[lang];
    document.title = name + (lang === "en" ? " · " : " ｜ ") + title;
    document.querySelector('meta[name="application-name"]')?.setAttribute("content", name);
  }
});

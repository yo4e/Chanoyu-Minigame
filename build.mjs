import { words } from "./src/view.js";
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const license = (await readFile("LICENSE", "utf8")).trim();
const common = {
  bundle: true, target: "es2022", charset: "utf8", write: false,
  loader: { ".jpg": "dataurl", ".css": "text" }
};
const esm = await build({ ...common, entryPoints: ["src/matcha.js"], format: "esm" });
const app = await build({ ...common, entryPoints: ["src/start.js"], format: "iife" });
await mkdir("dist", { recursive: true });
await writeFile("dist/matcha.js", "/*! " + license + " */\n" + esm.outputFiles[0].text);
await writeFile("index.html", `<!doctype html>
<html lang="ja">
<!--
${license}
-->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#211f14">
<meta name="application-name" content="${words.ja.name}">
<meta property="og:title" content="${words.ja.name} · ${words.en.name}">
<title>${words.ja.name} ｜ ${words.ja.title}</title>
<style>html,body,main{margin:0;width:100%;height:100%;background:#211f14}main{height:100dvh}</style>
</head>
<body><main></main><script>
${app.outputFiles[0].text}
</script></body>
</html>
`);

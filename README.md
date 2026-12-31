# Chanoma · 茶の間

**Matcha Minigame 1.0.0** · [日本語](#日本語) · [MIT](LICENSE)

Whisk one bowl of matcha in about half a minute. A bamboo whisk bends with your hand, foam builds on the tea, and a final lift reveals your bowl. Play offline with a mouse or finger, or embed the game in another project. The game makes no network requests and stores no scores.

[**Play in English**](https://yo4e.github.io/Matcha-Minigame/?lang=en) · [**日本語で遊ぶ**](https://yo4e.github.io/Matcha-Minigame/) · [Downloads](https://github.com/yo4e/Matcha-Minigame/releases/tag/v1.0.0)

[![A bamboo whisk working up fine foam in a tea bowl · 茶筅で泡を立てる場面](https://yo4e.github.io/Matcha-Minigame/docs/whisk.jpg)](https://yo4e.github.io/Matcha-Minigame/?lang=en)

## Play

Download [Matcha.html](https://github.com/yo4e/Matcha-Minigame/releases/download/v1.0.0/Matcha.html), or extract [Matcha-Minigame-v1.0.0.zip](https://github.com/yo4e/Matcha-Minigame/releases/download/v1.0.0/Matcha-Minigame-v1.0.0.zip) and open **index.html** in a recent browser. Both standalone files include the artwork and code. On phones that preview HTML without running it, serve the same file from a static website. Choose **English** in the top corner or append `?lang=en` to the URL. The speaker toggles sound. **?** pauses play and opens the guide.

In English, choose **Whisk matcha**. Press inside the bowl and drag. The first press starts the clock. You can keep the same grip throughout.

| Phase | Gesture | Score |
| --- | --- | --- |
| Blend · 5 s | Stir gently in a circle. | 15 |
| Whisk · 18 s | Use short, steady up-and-down strokes. Follow the moving dot. | 35 |
| Smooth · 5 s | Glide across the surface. Fine, even foam earns more than large bubbles. | 35 |
| Lift · up to 8 s | Draw a slow inward loop like の and release at the center, or swipe up briefly from the center. | 15 |

The score measures timing, movement and simulated foam. Rapid or wide strokes make coarse bubbles. You can try the lift again before time runs out. Select the score to see its breakdown. **Another bowl** resets the game. **Exit** returns to the title.

Chanoma takes inspiration from [Urasenke's introduction to thin tea (usucha)](https://www.urasenke.or.jp/textb/shiru/beginer/dekiru.html). This independent game simplifies a few motions. Its score has no standing in tea practice. Neither a tea school nor Kokura Castle Garden has supervised or endorsed it.

## Embed

[Try the iframe](https://yo4e.github.io/Matcha-Minigame/examples/iframe.html) · [Try the ES module](https://yo4e.github.io/Matcha-Minigame/examples/module.html) · [Download the npm package](https://github.com/yo4e/Matcha-Minigame/releases/download/v1.0.0/yo4e-matcha-minigame-1.0.0.tgz)

For a self-contained frame, copy just `index.html` to your site. Give the frame a visible height. See [the iframe example](examples/iframe.html).

```html
<iframe title="Whisk matcha" src="./index.html?lang=en"
        style="width:100%;height:80dvh;border:0"></iframe>
```

Use the [ES module example](examples/module.html) for callbacks and lifecycle control. Copy `dist/matcha.js` alongside your site. It includes its artwork and styles. Give the container a definite size, ideally at least 320 × 540 in portrait or 640 × 360 in landscape.

```html
<div id="tea" style="height:80dvh"></div>
<script type="module">
  import { mount } from "./dist/matcha.js";

  const game = mount(document.querySelector("#tea"), {
    language: "en",
    sound: false,
    onResult({ total, mix, rhythm, foam, finish }) {
      console.log(total, mix, rhythm, foam, finish);
    },
    onExit() { game.destroy(); }
  });
</script>
```

- Defaults are Japanese (`ja`) and sound enabled after interaction. `onLanguageChange(lang)` runs at setup and on language selection.
- `game.start()` starts a fresh bowl and waits for the first press. `game.setLanguage("ja")` or `game.setLanguage("en")` preserves play. `game.exit()` returns an active session to the title and calls `onExit`. `game.destroy()` releases the DOM, animation, sound and listeners. Restore your host view in `onExit`.
- The container also emits bubbling `matcha:result` (score in `event.detail`) and `matcha:exit` events in its own document. These events stay inside an iframe.
- Bundlers can install the local archive with `npm install ./yo4e-matcha-minigame-1.0.0.tgz` and import `mount` from `@yo4e/matcha-minigame`. The archive is for local installation. Registry publishing is disabled.
- To port the interaction, import `createGame` from `./src/game.js` or the package subpath `/game`. Call `down(x,y,ms)`, `move(x,y,ms)`, `up(x,y,ms)` and `tick(ms)` with one monotonic clock in milliseconds. Normalize x and y by the tea surface's horizontal and vertical radii, with the origin at its center and positive y down. Read `state.phase`, `foam`, `coarse`, `evenness`, `rhythm`, `cue` and `result` from the instance's state. This module has no DOM or rendering dependency.

## Develop and test

Serve either unzipped folder with `python3 -m http.server 8000 --bind 127.0.0.1`. Open [the game](http://127.0.0.1:8000/), [iframe](http://127.0.0.1:8000/examples/iframe.html) or [module](http://127.0.0.1:8000/examples/module.html). ES modules need HTTP in most browsers.

Use [Matcha-Source-v1.0.0.zip](https://github.com/yo4e/Matcha-Minigame/releases/download/v1.0.0/Matcha-Source-v1.0.0.zip) or a checkout for development. Use Node.js 22, npm, Python 3.9+ and Chrome for browser tests. Set `CHROME_PATH` for a custom Chrome executable. The first dependency installation needs npm registry access or a populated cache.

```sh
npm ci
npm test
npm run build
npm run test:browser
npm run package
```

Edit `src/` and `assets/`. The build replaces `index.html` and `dist/matcha.js`. Unit tests cover timing, gesture quality, foam and finishing. The headless browser suite exercises both embed examples and plays offline through the result using mouse and emulated touch. Screenshots and packages go into `artifacts/`.

Keep the [MIT notice](LICENSE) when redistributing. [Credits and references](THIRD_PARTY.md) cover the generated backdrop, original effects, source material and development tools.

---

## 日本語

**茶の間**は、マウスや指で一服の抹茶を点てる約30秒のミニゲームです。手の動きに合わせて茶筅の穂先がしなり、抹茶の表面に細かな泡が広がります。通信やスコアの保存は行いません。

### 遊び方

[**ブラウザで遊ぶ**](https://yo4e.github.io/Matcha-Minigame/) · [組み込み用 ZIP](https://github.com/yo4e/Matcha-Minigame/releases/download/v1.0.0/Matcha-Minigame-v1.0.0.zip) · [ソース一式](https://github.com/yo4e/Matcha-Minigame/releases/download/v1.0.0/Matcha-Source-v1.0.0.zip) · [npm 用パッケージ](https://github.com/yo4e/Matcha-Minigame/releases/download/v1.0.0/yo4e-matcha-minigame-1.0.0.tgz)

[Matcha.html](https://github.com/yo4e/Matcha-Minigame/releases/download/v1.0.0/Matcha.html) を保存してブラウザで開きます。配布用 ZIP は展開して **index.html** を開いてください。スマホのファイルプレビューで動かない場合は、同じ HTML を静的サイトで開けます。右上のボタンで言語と音を切り替えられます。「？」を開いている間は時間が止まります。

「抹茶を点てる」を選び、茶碗の中を押すと時計が動き出します。押したまま最後まで遊べます。

| 段階 | 動かし方 | 配点 |
| --- | --- | --- |
| なじませる・5秒 | ゆっくり円を描きます。 | 15点 |
| 泡を立てる・18秒 | 光る点を目安に、小刻みに前後へ往復します。 | 35点 |
| 泡を整える・5秒 | 表面全体をそっとなでます。 | 35点 |
| 引き上げる・最長8秒 | 「の」の字を描いて中央で離すか、中央から短く上に払います。 | 15点 |

大振りや急ぎすぎは大きな泡につながります。仕上げは制限時間内ならやり直せます。「結構なお手前で」と表示されたら、点数を押すと内訳を確認できます。「もう一服」で最初から、「退出」でタイトルに戻ります。

[裏千家の薄茶の解説](https://www.urasenke.or.jp/textb/shiru/beginer/dekiru.html)を参考に、動きの一部を簡略化した非公式のゲームです。流派や小倉城庭園による監修・公認は受けていません。点数はゲーム上の評価で、実際の茶道の技量を示すものではありません。

### 組み込みと開発

- [iframe の例](examples/iframe.html)は `index.html` だけで動きます。既定は日本語です。英語で開始するには URL の末尾に `?lang=en` を付けます。
- [モジュールの例](examples/module.html)では `dist/matcha.js` の `mount` を、高さを指定した要素に対して呼びます。上の英語欄に最小コードがあります。得点は `onResult` で取得し、`onExit` で `destroy()` を呼ぶと元の画面に戻す処理を組み込めます。npm では配布用の tgz をローカルインストールできます。
- 採点と進行は描画に依存しない `src/game.js` に分けました。茶の中心を原点に縦横の半径で正規化し、下向きを正とします。入力と描画の時刻は同じ時計のミリ秒で渡します。他のゲームエンジンへ移植する際は `test/game.test.mjs` の軌跡と点数を比較できます。
- 展開先で `python3 -m http.server 8000 --bind 127.0.0.1` を実行し、[単体版](http://127.0.0.1:8000/)・[iframe](http://127.0.0.1:8000/examples/iframe.html)・[モジュール](http://127.0.0.1:8000/examples/module.html)を確認できます。
- 開発にはソース版と Node.js 22、npm、Python 3.9 以上、Chrome を使います。`npm ci` で準備し、`npm test` で採点、`npm run build` でビルド、`npm run test:browser` でマウス・タッチエミュレーションの通し操作をテストします。`npm run package` で `artifacts/` に配布物を生成します。

改変・商用利用・再配布は [MIT ライセンス](LICENSE) に従い、著作権表示と許諾文を残してください。背景の制作方法や各ツールのライセンスは[素材と出典](THIRD_PARTY.md)をご覧ください。

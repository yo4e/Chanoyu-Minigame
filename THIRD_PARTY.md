# Credits and references

## Distributed game

The [MIT license](LICENSE) applies to the code, text, interface graphics, procedural bamboo whisk, tea and foam rendering, synthesized sound effects and documentation created for Chanoyu. The tea-room and bowl backdrop in `assets/teahouse.jpg` was generated for this project with OpenAI image generation. The project's rights in the backdrop are included under MIT to the extent applicable. The same artwork is embedded in the HTML and JavaScript builds.

The game uses fonts already present on the player's device. It includes no third-party font files, music, sound recordings, training manuals, reference-board images or school emblems. It has no runtime package dependencies. No trademark rights or institutional endorsements are implied.

## Cultural references

- [Urasenke, introductory guide to tea](https://www.urasenke.or.jp/textb/shiru/beginer/dekiru.html) — thin tea and the texture of the froth. Its example uses about 1.8 g of matcha per bowl.
- [Nagareyama City, introductory experience](https://www.city.nagareyama.chiba.jp/contents/23140/23144/6561/006657.html) — whisking motion and the final loop.
- [Urasenke, tea utensils](https://www.urasenke.or.jp/textb/shiru/beginer/dougu.html) — names and roles of the tools.
- [Urasenke, receiving thin tea](https://www.urasenke.or.jp/textb/shiru/beginer/nomu.html) and [turning the bowl](https://www.urasenke.or.jp/archives/textm/headq/recruit/gakucha/urasenke/01itadaku.html) — greetings, handling the bowl and cleaning the rim.
- [Ippodo, basic usucha](https://global.ippodo-tea.co.jp/blogs/tea-recipe/basic-usucha-matcha) · [一保堂茶舗「基本の薄茶（抹茶）」](https://www.ippodo-tea.co.jp/blogs/tea-recipe/%E5%9F%BA%E6%9C%AC%E3%81%AE%E8%96%84%E8%8C%B6-%E6%8A%B9%E8%8C%B6) — quantities and water temperature for the home example.
- [Hiroshima Senchasou, preparing tea](https://www.senchasou.co.jp/html/e_ireru_4) — warming utensils, finishing the surface and lifting the whisk.
- [okeikoJapan, a side-by-side demonstration](https://okeikojapan-miyajima.com/%E3%82%B9%E3%82%BF%E3%83%83%E3%83%95%E3%83%96%E3%83%AD%E3%82%B0/7481/) — an example of two practitioners preferring different amounts of foam. The guide describes one possible approach.

The four utensil sketches and the overhead view of a tea bowl in the guide are original SVG drawings included under MIT. These links are for reading. Their text and illustrations remain with the respective owners and are outside this distribution. Chanoyu is an independent interpretation for play. The gestures, timing and score are design choices.

## Development tools

| Tool | Purpose | License |
| --- | --- | --- |
| [esbuild](https://github.com/evanw/esbuild/tree/v0.25.12) and its platform package | Bundle the game | [MIT, Evan Wallace](https://github.com/evanw/esbuild/blob/v0.25.12/LICENSE.md) |
| [Playwright Core](https://github.com/microsoft/playwright/tree/v1.56.1) | Drive a local Chrome for tests | [Apache-2.0, Microsoft](https://github.com/microsoft/playwright/blob/v1.56.1/LICENSE) |

Development tools are installed separately by npm. Neither their binaries nor a browser are shipped in the archives.

## 素材と出典

ゲームのコード、説明文、茶筅・泡の描画、効果音などは本作のために制作しました。茶室と茶碗の背景は OpenAI の画像生成を使いました。本プロジェクトが許諾できる範囲で背景を含めて MIT ライセンスを適用します。端末のフォントを利用し、音はブラウザで合成します。

道具の挿絵と茶碗を回す図は本作のために描きました。家庭での分量や点て方、茶席での作法については、[参考資料](#cultural-references)に項目ごとの出典をまとめています。各サイトの文章・図版は配布物に含めていません。本作は独立した非公式作品で、掲載先との提携や監修・公認はありません。開発ツールにはそれぞれ上記のライセンスが適用されます。

// Self-contained reading material. Only following a citation opens a website.
const references = {
  recipe: ["https://www.ippodo-tea.co.jp/blogs/tea-recipe/基本の薄茶-抹茶", "https://global.ippodo-tea.co.jp/blogs/tea-recipe/basic-usucha-matcha", "一保堂茶舗「基本の薄茶」", "Ippodo · Basic usucha"],
  tea: ["https://www.urasenke.or.jp/textb/shiru/beginer/dekiru.html", null, "裏千家「濃茶と薄茶」", "Urasenke · Thin and thick tea"],
  tools: ["https://www.urasenke.or.jp/textb/shiru/beginer/dougu.html", null, "裏千家「茶道具入門」", "Urasenke · Utensils"],
  stir: ["https://www.senchasou.co.jp/html/e_ireru_4", null, "広島千茶荘「抹茶の点て方」", "Hiroshima Senchasou · Whisking"],
  compare: ["https://okeikojapan-miyajima.com/スタッフブログ/7481/", null, "okeikoJapan「茶道二流派 点て比べ」", "okeikoJapan · Two schools compared"],
  guest: ["https://www.urasenke.or.jp/textb/shiru/beginer/nomu.html", null, "裏千家「薄茶のいただき方」", "Urasenke · Receiving usucha"],
  class: ["https://www.city.nagareyama.chiba.jp/contents/23140/23144/6561/006657.html", null, "流山市「抹茶の基本の点て方と飲み方」", "Nagareyama City · A tea lesson"],
  turn: ["https://www.urasenke.or.jp/archives/textm/headq/recruit/gakucha/urasenke/01itadaku.html", null, "裏千家「お茶をいただく」", "Urasenke · Turning the bowl"]
};

const copy = {
  ja: {
    brew: "家で点てる薄茶", portion: "一服分の目安", labels: ["抹茶","お湯","湯温"],
    context: "まずはこの分量で一服。少し濃いと感じたら、次は抹茶を控えめにしてみましょう。",
    tools: [
      ["茶碗", "ちゃわん", "点てたお茶をそのまま味わう器"],
      ["茶筅", "ちゃせん", "竹の穂でお茶に空気を含ませる"],
      ["茶杓", "ちゃしゃく", "抹茶をすくい取る細い竹のさじ"],
      ["茶こし", "ちゃこし", "網を通して粉のかたまりをほぐす"]
    ],
    method: [
      ["茶碗と穂先の支度", "茶碗を温める間に、そのお湯に茶筅の先を浸して竹をしなやかにします。お湯をあけ、器の水気を拭き取ります。"],
      ["粉をほぐす", "茶碗の上に茶こしを置き、茶杓ですくった抹茶をふるいます。分量のお湯を注いだら、底にたまった粉をそっと混ぜます。"],
      ["手首でリズムを刻む", "片手で器を支えます。穂先が底をこすらないように、茶筅を前後に小さく素早く動かします。泡が広がってきたら、穂先を水面近くに移して大きな泡をほぐします。"],
      ["泡の真ん中で仕上げる", "きめがそろったら、泡の上に「の」をひとつ。線の終わりが茶碗の中心に来たところで、茶筅をそっと上げます。"]
    ],
    schools: "一面に泡を広げるか、緑の水面を少しのぞかせるか。流派によっても仕上がりはさまざまです。",
    guest: "薄茶のいただき方", occasion: "裏千家の例 · 正客（しょうきゃく）の場合",
    why: "亭主がこちらに向けてくれた茶碗の「正面」を、まずは眺めてみましょう。器を少し回し、別のところからいただくのは、もてなしを敬うしるしです。",
    turn: "上から見て時計回りに、小さく二度",
    manners: [
      ["隣の客と亭主にご挨拶", "隣の客との間に茶碗を置いて「お先に」。自分の膝の前に移したら、亭主に「お点前ちょうだいします」。それぞれお辞儀を添えます。"],
      ["茶碗を手に取る", "左の手のひらで底を、右手で側面を支え、感謝を込めて軽く持ち上げます。図のように右手で向きを変え、お茶を味わいます。"],
      ["口をつけたところを清める", "飲み終えたら、右の親指と人差し指で茶碗の縁をひとぬぐい。指は懐紙（かいし）という、折って携える和紙で拭きます。"],
      ["器の姿を楽しむ", "反時計回りに二度回して正面を自分に向け、畳の縁の向こうに置いて形を眺めます。最後に時計回りに二度。元の場所へ茶碗を返します。"]
    ],
    courtesy: "ここで紹介したのは一例です。実際の茶席では、その場の案内を手がかりにしてください。",
    sources: "参考資料", external: "別のタブで開きます"
  },
  en: {
    brew: "Whisk usucha at home", portion: "One bowl of thin tea",
    labels: ["Matcha", "Water", "Temperature"],
    context: "Try these amounts for your first bowl. If the tea tastes a little strong, use less matcha next time.",
    tools: [
      ["Chawan", "茶碗", "Whisk the tea here and sip from the same bowl."],
      ["Chasen", "茶筅", "Fine bamboo tips whisk air into the tea."],
      ["Chashaku", "茶杓", "A slim bamboo scoop for the powder."],
      ["Tea strainer", "茶こし", "The mesh catches and breaks up clumps."]
    ],
    method: [
      ["Soften the bamboo", "As you warm the bowl with hot water, dip the tips of the whisk in it so they become flexible. Pour out this water and dry the bowl."],
      ["Blend the tea", "Hold the strainer over the bowl and sift the powder through it. Pour in the measured water. Gently stir to lift any matcha from the bottom."],
      ["Find a rhythm", "Steady the bowl with one hand. With a loose wrist, whisk in quick, short strokes toward and away from you, just clear of the bottom. As foam spreads, skim the surface to break up larger bubbles."],
      ["Finish in the middle", "Once the bubbles look fine and even, draw a loop in the foam like the Japanese character の. End at the center and ease the whisk straight up."]
    ],
    schools: "The finish varies across tea schools. You might see a blanket of foam or a glimpse of green tea at one side.",
    guest: "Receiving thin tea", occasion: "The principal guest · Urasenke tradition",
    why: "Notice which side of the bowl faces you. Your host has chosen this view for you to enjoy. A small turn lets you drink from another part of the rim as a mark of respect.",
    turn: "Viewed from above, turn clockwise in two small steps",
    manners: [
      ["Greet your neighbor and host", "With the bowl between you and the next guest, bow and say “Osaki ni” (Excuse me for going first). Move it in front of your knees and bow to your host with “Otemae chōdai shimasu” (Thank you for the tea)."],
      ["Lift the bowl", "Cradle the base in your left palm and steady the side with your right hand. Raise the bowl slightly in thanks. Use your right hand to turn it as shown, then take your first sip."],
      ["Wipe the rim", "After the last sip, run your right thumb and index finger along the spot your lips touched. Dry your fingers on kaishi, the folded paper a guest brings."],
      ["Look at the bowl", "Two small turns counterclockwise bring the front back into view. Set the bowl just beyond the tatami border and admire its shape. Give it two small clockwise turns and return it to its original place."]
    ],
    courtesy: "Every gathering is a little different. Your host can guide you through the customs of the occasion.",
    sources: "Further reading", external: "Opens in a new tab · Japanese unless marked EN"
  }
};

// Original line drawings, sized for a phone and independent of the canvas.
const tools = [
  '<path fill="#e5c89a" d="M5 17Q8 38 24 38T43 17Z"/><ellipse cx="24" cy="17" rx="19" ry="6" fill="#fbf3d8"/><ellipse cx="24" cy="18" rx="15" ry="3.6" fill="#89934b"/><path d="M17 37v3q7 2 14 0v-3M9 27q13 7 24 4"/>',
  '<path fill="#ead39a" d="M20 4h8v13q14 16 7 25H13Q6 33 20 17Z"/><path d="M19 16h10m-11 3h12M24 20v22m-3-22q-9 16-4 22m5-22q-5 16-1 22m6-22q9 16 4 22m-5-22q5 16 1 22"/>',
  '<path fill="#ecd092" d="M8 36Q16 38 39 6l3 2Q19 40 10 42q-8 0-7-7z"/><path d="M26 22l4 3"/>',
  '<path d="M4 23q5 25 24 4" fill="#e6d9bd"/><ellipse cx="16" cy="24" rx="13" ry="6" fill="#faf4e4"/><path d="M26 20L42 6q5-2 2 3L29 23M7 24l8-5m-4 9 12-8m-5 9 8-6M8 21l10 8m-4-10 10 9m-13 3 3 4m3-4 3 4m4-5-8 6"/>'
];
const bowl = `<svg class="turn-bowl" viewBox="0 0 192 132" fill="none" aria-hidden="true">
  <circle cx="96" cy="66" r="51" fill="#e5c79d" stroke="#815732" stroke-width="2"/>
  <circle cx="96" cy="66" r="45" fill="#fff7e6" stroke="#a57443"/>
  <circle cx="96" cy="66" r="38" fill="#818e40" stroke="#59642b"/>
  <path d="M69 58a28 28 0 0 1 31-20" stroke="#c9d775" stroke-width="2" stroke-linecap="round"/>
  <g fill="#bec96a"><circle cx="75" cy="71" r="2"/><circle cx="71" cy="65" r="1.5"/><circle cx="80" cy="67" r="1.2"/></g>
  <g stroke="#a34120" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M159 64Q161 86 143 106m0-10v10l10-1M133 114q-16 13-38 13m8-6-8 6 8 4"/>
  </g>
  <path d="M145 58q-13 8 0 16 13-8 0-16" fill="#ad4524" stroke="#f6efd6"/>
</svg>`;

// All markup uses fixed bilingual copy, never host or player input.
export function chapter(language, page) {
  const c = copy[language], en = language === "en", brew = page === "brew";
  const refs = brew ? ["recipe","tea","tools","stir","compare"] : ["guest","turn","class"];
  const links = refs.map(id => {
    const [jaUrl,enUrl,jaText,enText] = references[id];
    const english = en && enUrl;
    return `<a href="${english || jaUrl}" hreflang="${english ? "en" : "ja"}" target="_blank" rel="noopener noreferrer">${en ? enText : jaText}${english ? " (EN)" : ""} ↗</a>`;
  });
  const amounts = ["2 g", "60 mL", "80 °C"].map((value,i) =>
    `<span>${c.labels[i]}<b>${value}</b></span>`).join("");
  const kit = c.tools.map(([name,reading,use],i) =>
    `<li><svg viewBox="0 0 48 48" aria-hidden="true">${tools[i]}</svg><div><b>${name}</b><small>${reading}</small><p>${use}</p></div></li>`).join("");
  const intro = brew
    ? `<div class="amounts">${amounts}</div><p class="context">${c.context}</p><ul class="kit">${kit}</ul>`
    : `<p>${c.why}</p><figure>${bowl}<figcaption>${c.turn}</figcaption></figure>`;
  const steps = (brew ? c.method : c.manners).map(([title,body]) =>
    `<li><h4>${title}</h4><p>${body}</p></li>`).join("");
  return `<div class="spread">
    <section><h3>${c[page]}</h3><p class="caption">${brew ? c.portion : c.occasion}</p>${intro}</section>
    <section><ol class="method">${steps}</ol><p class="customs">${brew ? c.schools : c.courtesy}</p></section>
  </div>
  <div class="sources"><b>${c.sources}</b> <small>${c.external}</small><div>${links.join("")}</div></div>`;
}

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
    context: "一保堂茶舗の家庭向けの例です。裏千家の解説では抹茶は約1.8 g。好みで濃さを調整しましょう。",
    tools: [
      ["茶碗", "ちゃわん", "抹茶を点てていただく器"],
      ["茶筅", "ちゃせん", "細い竹の穂で抹茶と湯を混ぜる"],
      ["茶杓", "ちゃしゃく", "抹茶をすくう竹のさじ"],
      ["茶こし", "ちゃこし", "粉をふるってダマを防ぐ"]
    ],
    method: [
      ["道具を温める", "茶碗に湯を入れ、茶筅の穂先をそっとほぐします。湯を捨て、茶碗の内側を拭きます。"],
      ["抹茶をなじませる", "茶杓で抹茶を茶こしに取り、茶碗にふるい入れます。湯を注ぎ、底の粉をやさしくなじませます。"],
      ["泡を細かくする", "穂先を底から少し浮かせ、手首で前後に小刻みに振ります。泡が立ったら表面近くをゆっくり動かします。"],
      ["中央から引き上げる", "大きな泡が消えたら「の」の字を描くようにひと混ぜし、中央から静かに茶筅を上げます。"]
    ],
    schools: "泡の立て方は流派で異なります。表面の一部に抹茶の緑を残す点て方もあります。",
    guest: "薄茶のいただき方", occasion: "裏千家での正客の一例",
    why: "亭主は茶碗の見どころを客に向けます。感謝をこめて、そこに直接口をつけないように少し回します。",
    turn: "上から見て、時計回りに少しずつ二度",
    manners: [
      ["挨拶する", "次の客に「お先に」、亭主に「お点前ちょうだいします」と、それぞれ一礼します。"],
      ["正面を避けて味わう", "左の手のひらに茶碗をのせ、右手を添えて軽く上げます。右手で少しずつ二度、時計回りにずらして静かに味わいます。"],
      ["飲み口を清める", "右手の親指と人差し指で飲み口をそっとぬぐい、指先は懐紙（かいし）という折りたたんだ和紙で拭きます。"],
      ["茶碗を拝見して返す", "逆向きに二度回して正面を戻し、畳の縁の外に置いて拝見します。再び時計回りに二度動かし、出された位置に返します。"]
    ],
    courtesy: "席によって作法が異なります。迷ったら、その場の案内に合わせましょう。",
    sources: "参考資料", external: "別のタブで開きます"
  },
  en: {
    brew: "Whisk usucha at home", portion: "One bowl of thin tea",
    labels: ["Matcha", "Water", "Temperature"],
    context: "This home recipe comes from Ippodo. Urasenke suggests about 1.8 g of matcha. Adjust the strength to taste.",
    tools: [
      ["Chawan", "茶碗", "Whisk and drink from this bowl."],
      ["Chasen", "茶筅", "Bamboo tines blend the tea and water."],
      ["Chashaku", "茶杓", "Scoop the powder with this bamboo spoon."],
      ["Tea strainer", "茶こし", "Sift the matcha to break up lumps."]
    ],
    method: [
      ["Warm the utensils", "Pour warm water into the bowl. Gently loosen the whisk tips in it. Empty the bowl and wipe it dry."],
      ["Blend", "Scoop the matcha into a strainer and sift it into the bowl. Add hot water and gently work in the powder at the bottom."],
      ["Whisk", "Hold the tips just above the base. Flick your wrist back and forth in short strokes. Slow down near the surface to refine the foam."],
      ["Lift", "When the large bubbles are gone, trace a small loop like the Japanese character の. Lift the whisk gently from the center."]
    ],
    schools: "Foam varies by school. Some styles leave a patch of green tea visible.",
    guest: "Receiving thin tea", occasion: "A first guest in the Urasenke tradition",
    why: "The host presents the most beautiful side of the bowl to you. Turning it slightly keeps your lips off that side as a sign of respect.",
    turn: "Two small clockwise movements, seen from above",
    manners: [
      ["Greet the guest and host", "Bow to the next guest with “Osaki ni” (Excuse me for going first). Bow to the host with “Otemae chōdai shimasu” (Thank you for preparing the tea)."],
      ["Turn and savor", "Rest the bowl on your left palm. Support it with your right hand and raise it slightly in thanks. Turn it clockwise in two small movements, then sip quietly to the end."],
      ["Clean the rim", "Gently wipe the spot you drank from with your right thumb and index finger. Wipe your fingertips on kaishi, the folded paper guests carry."],
      ["Admire and return", "Turn the bowl back in two small counterclockwise movements. Set it beyond the tatami border to admire it. Turn it clockwise in two movements again and return it to where it was served."]
    ],
    courtesy: "Customs vary. Follow your host’s guidance when you attend a gathering.",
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

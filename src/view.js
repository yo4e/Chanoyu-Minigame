export const words = {
  ja: {
    name:"茶の間", title:"抹茶を点てる", lang:"English", exit:"退出", help:"遊び方", close:"閉じる",
    soundOn:"音を消す", soundOff:"音を出す", tea:"茶筅を押して動かす", retry:"もう一服", pts:"点",
    compliment:"結構なお手前で", detail:"採点の内訳", step:"手順", wait:"茶碗の中を押して、ゆっくり円を",
    mix:"なじませる", whisk:"泡を立てる", smooth:"泡を整える", finish:"引き上げる",
    mixTip:"ゆっくりと円を描く", whiskTip:"小刻みに、前後に往復", smoothTip:"表面をそっとなでる",
    finishTip:"「の」の字を描き、中央で離す", smaller:"もう少し小さく", slower:"少しゆっくり",
    faster:"もう少し速く", vertical:"縦に、小さく往復", center:"中央からそっと上へ",
    parts:["なじませ方","リズム","泡のきめ","仕上げ"],
    instructions:[
      "茶碗の中を指やマウスで押したまま、ゆっくり円を描きます。",
      "合図が変わったら、手首で前後に小さく往復。大振りや急ぎすぎは大きな泡のもとです。",
      "表面をそっと整え、「の」の字を描いて中央で離します。中央から短く上に払っても仕上がります。"
    ],
    note:"裏千家の薄茶を参考にした非公式のゲームです。手順は簡略化しており、点数は茶道の技能を示すものではありません。"
  },
  en: {
    name:"Chanoma", title:"Whisk matcha", lang:"日本語", exit:"Exit", help:"How to play", close:"Close",
    soundOn:"Mute sound", soundOff:"Turn sound on", tea:"Drag the bamboo whisk", retry:"Another bowl", pts:"/ 100",
    compliment:"Thank you for the tea", detail:"Score details", step:"Step", wait:"Drag in a slow circle to begin",
    mix:"Blend", whisk:"Whisk", smooth:"Smooth", finish:"Lift",
    mixTip:"Stir gently in a circle", whiskTip:"Short, rhythmic up-and-down strokes", smoothTip:"Glide gently over the foam",
    finishTip:"Loop inward and release at the center", smaller:"Use shorter strokes", slower:"Slow down a little",
    faster:"A little faster", vertical:"Whisk up and down", center:"Swipe up from the center",
    parts:["Blending","Rhythm","Fine foam","Finish"],
    instructions:[
      "Press and hold inside the bowl. Move your finger or mouse in a slow circle to blend the matcha.",
      "Follow the cue. Whisk back and forth in short vertical strokes. Wide or frantic movements make large bubbles.",
      "Smooth the surface. Draw a gentle loop and release in the center, or make a short upward swipe from the center."
    ],
    note:"An independent game inspired by Urasenke-style thin tea (usucha). Steps are simplified. The score is for play, not a measure of tea ceremony skill."
  }
};

const icon = body => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
const text = key => '<span data-word="' + key + '"></span>';
const arrow = icon('<path d="M3 12H21L15 6M21 12L15 18"/>');
const mark = `<svg class="seal" viewBox="0 0 40 42" aria-hidden="true">
  <path fill="#b24225" d="M2 1L38 2 39 40 2 41 1 23Z"/>
  <path fill="none" stroke="#fff3cb" stroke-width="1.9" stroke-linejoin="round" d="M5 5H35V37H5Z M8 12H32 M14 8V16 M26 8V16 M8 22L20 15 32 22 M10 25H30 M20 21V34 M15 28L9 33 M25 28L31 33"/>
</svg>`;

export const layout = `<section class="room" data-screen="home">
  <div class="scenery" aria-hidden="true"></div>
  <div class="scene">
    <img class="photo" draggable="false" alt="">
    <canvas class="water" width="1672" height="941"></canvas>
    <div class="pad"></div>
  </div>
  <div class="shade"></div>
  <header>
    <button class="exit">${icon('<path d="M14 5 7 12 14 19"/>')}${text("exit")}</button>
    <div class="utilities">
      <button class="language">${text("lang")}</button>
      <button class="sound">${icon('<path d="M4 9H8L13 5V19L8 15H4Z"/><path class="waves" d="M16 9Q19 12 16 15M19 6Q24 12 19 18"/><path class="muted" d="M17 10L22 15M22 10L17 15"/>')}</button>
      <button class="help" aria-haspopup="dialog">${icon('<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9a2.83 2.83 0 1 1 4.5 2.2Q12 12.2 12 14 M12 17v.2"/>')}</button>
    </div>
  </header>
  <div class="intro panel">
    <div class="brand"><h1 data-word="name"></h1>${mark}</div>
    <span class="subtitle"><i></i><span>CHA NO MA</span><i></i></span>
    <button class="primary start">${text("title")}${arrow}</button>
  </div>
  <div class="progress panel">
    <div class="phase-num"><span class="ordinal"></span><i></i><span class="time"></span></div>
    <h2 class="phase"></h2>
    <div class="advice" role="status"></div>
    <div class="steps" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  </div>
  <div class="result panel">
    <h2 data-word="compliment"></h2>
    <button class="score" aria-haspopup="dialog">
      <svg viewBox="0 0 150 150" aria-hidden="true">
        <path fill="currentColor" d="M125 34C93 3 37 11 16 54C-7 105 47 151 96 136C137 125 153 69 122 36C104 16 75 12 56 22C90 17 107 32 116 41C146 74 124 117 94 127C49 142 7 100 25 57C42 17 96 12 125 34"/>
        <path fill="none" stroke="currentColor" opacity=".82" d="M113 29C69 1 16 31 10 68S37 144 79 140C131 137 148 84 131 56M115 43C128 56 131 71 129 81M17 69C21 33 57 10 93 18"/>
      </svg>
      <b></b><small data-word="pts"></small>
    </button>
    <button class="details" aria-haspopup="dialog">${text("detail")}${icon('<path d="M8 5L15 12 8 19"/>')}</button>
    <button class="primary retry">${text("retry")}${arrow}</button>
  </div>
  <dialog aria-labelledby="dialog-heading">
    <form method="dialog"><button class="close">${icon('<path d="M5 5L19 19M5 19L19 5"/>')}</button></form>
    <h2 id="dialog-heading"></h2>
    <div class="instructions"><p></p><p></p><p></p></div>
    <dl></dl>
    <p class="note" data-word="note"></p>
  </dialog>
</section>`;

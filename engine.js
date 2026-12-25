// המורה ליסה וחזרה מרווחת (עמית, 25.12.2026): שדה teacher בשיעור, ובכל שאלה say, right, wrong, rev. הרכיב: teacher.js.
// קריאה ביום של סהר. השיעור נטען מ-days/dNNN.json לפי ?d=N (בלי d: השיעור האחרון).
// FORM: טופס גוגל 1ehaRiq6VoRiX5F14oSNqiBe8id9B1Z0I_rqJVwir4a8 שאליו נשלחות התשובות.
const FORM = { url: "https://docs.google.com/forms/d/e/1FAIpQLSdquUCjPDaR3wC7msivFJ47ixpv1po8QLmr3js8N9Ep6L2PcQ/formResponse",
  f: { name: "entry.716700992", day: "entry.1026312366", score: "entry.1514057559", total: "entry.590761496", detail: "entry.423876772", topic: "entry.1033504668" } };

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v) } catch (e) { return d } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };
const bare = s => s.replace(/[֑-ׇ]/g, "").replace(/[^א-ת]/g, "");
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const LET = ["א", "ב", "ג", "ד", "ה", "ו"];

let TCH = {}, D, qi = -1, res = [], tried = false, topic = null, effort = null, hl = [], gw = 0;

// ---------- קול: לחיצה על מילה מקריאה אותה ----------
let heVoice = null;
function pickVoice() { const v = speechSynthesis.getVoices(); heVoice = v.find(x => /^he/i.test(x.lang)) || null }
if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice }
function say(t) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t.replace(/[.,!?״"]/g, ""));
  u.lang = "he-IL"; u.rate = .8; if (heVoice) u.voice = heVoice;
  speechSynthesis.speak(u);
}

// ---------- קונפטי ----------
const cv = $("#confetti"), cx = cv.getContext("2d"); let parts = [];
function burst(n = 70) {
  cv.width = innerWidth; cv.height = innerHeight;
  const C = ["#ffb300", "#ff5c8a", "#3a7bff", "#1faa6b", "#a259ff"];
  for (let i = 0; i < n; i++) parts.push({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 14, vy: Math.random() * -12 - 3, c: C[i % 5], r: Math.random() * 6 + 4, a: 1 });
  if (parts.length === n) requestAnimationFrame(tick);
}
function tick() {
  cx.clearRect(0, 0, cv.width, cv.height);
  parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .4; p.a -= .012; cx.globalAlpha = Math.max(p.a, 0); cx.fillStyle = p.c; cx.fillRect(p.x, p.y, p.r, p.r) });
  parts = parts.filter(p => p.a > 0 && p.y < cv.height + 20);
  if (parts.length) requestAnimationFrame(tick); else cx.clearRect(0, 0, cv.width, cv.height);
}

// ---------- מראה המחברת (עמית, 25.12.2026): כותרת, חדרים צבעוניים וסרגל מאמץ, כמו ב"המחברת של סהר". העיצוב: look.css ----------
const ROOMS = { read: ["קְרִיאָה", "#1d3fbf"], word: ["הַמִּלָּה שֶׁל הַיּוֹם", "#7b4ce0"], q: ["שְׁאֵלוֹת", "#d63f34"], math: ["חֶשְׁבּוֹן", "#0c7f78"], end: ["סִיּוּם", "#b4430d"] };
const ROBOT = `<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="22" y="34" width="76" height="62" rx="18" fill="#ffc83d"/><rect x="34" y="48" width="52" height="28" rx="12" fill="#1b1f3b"/><circle cx="50" cy="62" r="7" fill="#5be0e0"/><circle cx="70" cy="62" r="7" fill="#5be0e0"/><path d="M50 84 Q60 91 70 84" stroke="#1b1f3b" stroke-width="4" fill="none" stroke-linecap="round"/><line x1="60" y1="34" x2="60" y2="18" stroke="#ffc83d" stroke-width="5"/><circle cx="60" cy="14" r="7" fill="#ff5a4e"/><rect x="10" y="54" width="12" height="24" rx="6" fill="#ff5a4e"/><rect x="98" y="54" width="12" height="24" rx="6" fill="#ff5a4e"/></svg>`;
let eff = 0;
const myRooms = () => ["read", D.word && "word", "q", D.math && D.math.length && "math", "end"].filter(Boolean);
function addEff(n) { // גם ניסיון ובקשת עזרה מקדמים את הסרגל, לא רק תשובה נכונה
  const max = (D.questions.length + (D.math || []).length) * 3; eff = Math.min(max, eff + n);
  const p = Math.round(eff / max * 100), b = $("#effBar"); if (!b) return;
  b.style.width = p + "%"; $("#effTxt").textContent = p < 34 ? "הִתְחַלְתִּי, יֹפִי!" : p < 75 ? "אֲנִי מִתְאַמֵּץ!" : "אַלּוּף מַאֲמָץ!";
}
function room(k) { // נקרא אחרי שהמסך צויר
  const R = myRooms(), at = R.indexOf(k);
  document.documentElement.style.setProperty("--room", ROOMS[k][1]);
  document.querySelector(".lk").classList.toggle("small", k !== "read"); // אחרי הקריאה הכותרת קטנה, כדי שהשאלה תהיה גבוה
  $("#rooms").innerHTML = R.map((x, i) => `<li class="${i < at ? "past" : i === at ? "now" : ""}"${i === at ? ' aria-current="step"' : ""} style="--c:${ROOMS[x][1]}"><small>${i < at ? "✓ סִיַּמְתִּי" : "חֶדֶר " + (i + 1)}</small>${ROOMS[x][0]}</li>`).join("");
  $("#panel").insertAdjacentHTML("afterbegin", `<div class="rhead"><b>חֶדֶר ${at + 1}: ${ROOMS[k][0]}</b></div>`);
}

// ---------- מסך השיעור ----------
function layout() {
  document.documentElement.style.setProperty("--hero", D.color || "#2fa36b");
  let k = 0;
  const txt = D.passage.map(s => s.split(" ").map(w => `<span class="w" data-i="${k++}">${esc(w)}</span>`).join(" ")).join(" ");
  $("#app").innerHTML = `
   <header class="lk"><div class="lktop">${ROBOT}<div><h1>${esc(D.title)}</h1><p>${esc(D.subtitle || "")}</p></div><div class="lkemoji">${D.emoji}</div></div>
     <div class="lkeff"><b>סַרְגֵּל הַמַּאֲמָץ שֶׁלִּי</b> · <span id="effTxt"></span><div class="lkbar"><i id="effBar"></i></div>
     <div class="lklvl"><span>הִתְחַלְתִּי</span><span>מִתְאַמֵּץ</span><span>אַלּוּף מַאֲמָץ</span></div></div></header>
   <ol class="rooms" id="rooms"></ol>
   <div id="teacher"></div>
   <div class="grid two">
     <div class="card passage"><div class="tip">🔊 לֹא בָּטוּחַ אֵיךְ קוֹרְאִים מִלָּה? לְחַץ עָלֶיהָ וּתְשַׁמַּע</div><div class="txt" id="txt">${txt}</div></div>
     <div id="panel"></div>
   </div>`;
  const home = document.querySelector(".homelink"); if (home) $(".lk").prepend(home);
  eff = 0; addEff(0);
  $("#txt").onclick = e => { const w = e.target.closest(".w"); if (!w) return; if ($("#txt").classList.contains("findmode")) return pickWord(w); flash(w); say(w.textContent) };
  TCH = D.teacher || {};
  if (D.teacher) Teacher.mount($("#teacher"), { name: TCH.name, face: TCH.face, speak: say }); // שיעור ישן בלי מורה: בלי בועה
  Teacher.say(TCH.hello);
  intro();
}
function flash(w) { w.classList.add("say"); setTimeout(() => w.classList.remove("say"), 900) }

function intro() {
  $("#panel").innerHTML = `<div class="card" style="text-align:center">
     <div style="font-size:64px">📖</div>
     <div style="font-size:30px;font-weight:700">קְרָא אֶת הַקֶּטַע בְּקוֹל</div>
     <p style="font-size:22px;color:var(--muted)">לְאַט לְאַט, מִלָּה אַחֲרֵי מִלָּה.<br>${D.word ? `אַחַר כָּךְ נִלְמַד מִלָּה חֲדָשָׁה, וְיֵשׁ ${D.questions.length} שְׁאֵלוֹת.` : `אַחַר כָּךְ יֵשׁ ${D.questions.length} שְׁאֵלוֹת.`}</p>
     <div class="nav"><button class="btn go" id="start">${D.word ? "קָרָאתִי! לַמִּלָּה שֶׁל הַיּוֹם ⬅" : "קָרָאתִי! לַשְּׁאֵלוֹת ⬅"}</button></div></div>`;
  room("read");
  $("#start").onclick = () => { if (D.word) return wordCard(); qi = 0; question() };
}

// ---------- מילה ביום: מילה אחת חדשה אחרי הקטע ----------
function wordCard() {
  const W = D.word;
  $("#panel").innerHTML = `<div class="card wordday">
     <div class="wtag">⭐ הַמִּלָּה שֶׁל הַיּוֹם</div>
     <div class="wemoji">${W.e || "💡"}</div>
     <div class="wword" id="ww">${esc(W.w)}</div>
     <button class="btn ghost" id="wsay">🔊 שְׁמַע אֶת הַמִּלָּה</button>
     <div class="wbox"><b>מָה זֶה אוֹמֵר?</b><br>${esc(W.mean)}</div>
     <div class="wbox ex" id="wex"><b>לְמָשָׁל:</b><br>${esc(W.ex)} <span class="wplay">🔊</span></div>
     <div class="wtry">נַסֵּה לְהַשְׁתַּמֵּשׁ בַּמִּלָּה הַיּוֹם! 😉</div>
     <div class="nav"><button class="btn go" id="toq">לַשְּׁאֵלוֹת ⬅</button></div></div>`;
  Teacher.say(TCH.word); room("word");
  $("#wsay").onclick = $("#ww").onclick = () => say(W.w);
  $("#wex").onclick = () => say(W.ex);
  $("#toq").onclick = () => { qi = 0; question() };
  burst(40);
  if (window.innerWidth < 900) $("#panel").scrollIntoView({ behavior: "smooth", block: "start" });
}

function question() {
  const Q = D.questions[qi]; tried = false;
  $("#txt").classList.toggle("findmode", Q.t === "find");
  document.querySelectorAll(".w").forEach(w => w.classList.remove("found", "miss", "pick"));
  let body = "";
  if (Q.t === "mc") body = `<div class="opts ${Q.big ? "big" : ""}">${Q.o.map((o, i) =>
      `<button class="opt" data-i="${i}">${Q.big ? "" : `<span class="l">${LET[i]}</span>`}${o[0] ? `<span class="e">${o[0]}</span>` : ""}<span>${esc(o[1])}</span></button>`).join("")}</div>`;
  if (Q.t === "tf") body = `<div class="opts tf"><button class="opt" data-v="1"><span class="e">👍</span>נָכוֹן</button><button class="opt" data-v="0"><span class="e">👎</span>לֹא נָכוֹן</button></div>`;
  if (Q.t === "find") body = `<div style="font-size:22px;color:var(--muted)">👈 לְחַץ עַל הַמִּלָּה בְּתוֹךְ הַקֶּטַע</div>`;
  if (Q.t === "order") body = `<div class="chips answer" id="ans"></div><div class="chips" id="pool">${shuffleOrder(Q.w).map(w =>
      `<button class="chip" data-w="${esc(w)}">${esc(w)}</button>`).join("")}</div>`;
  $("#panel").innerHTML = `<div class="card">
     ${Q.rev ? `<div class="revtag">🔁 ${esc(Q.rev.tag || "חֲזָרָה")}</div>` : ""}
     <div class="qbox"><span class="qn">${qi + 1}</span>${esc(Q.q)}</div>${body}
     <div id="gw"></div><div id="gmsg"></div>
     <div class="fb" id="fb"></div>
     <div class="nav"><button class="btn" id="next" style="display:none">${qi + 1 < D.questions.length ? "לַשְּׁאֵלָה הַבָּאָה ⬅" : "סִיַּמְתִּי! 🎉"}</button></div>
     <div class="prog">שְׁאֵלָה ${qi + 1} מִתּוֹךְ ${D.questions.length}</div><div class="bar"><i style="width:${qi / D.questions.length * 100}%"></i></div></div>`;
  room("q");
  $("#next").onclick = () => { qi++; qi < D.questions.length ? question() : (D.math && D.math.length && window.mathStart ? mathStart() : finish()) };
  Teacher.say(Q.say || (qi === 0 ? TCH.start : ""));
  gw = 0; hl[qi] = hl[qi] || { n: 0, w: 0 };
  Guide.box($("#gw"), Guide.stepsOf(Q, "he"), { shown: 0, speak: say, onReveal: n => { hl[qi].n = n; addEff(1) } });
  if (Q.t === "mc") document.querySelectorAll(".opt").forEach(b => b.onclick = () => judge(+b.dataset.i === Q.a, b));
  if (Q.t === "tf") document.querySelectorAll(".opt").forEach(b => b.onclick = () => judge((b.dataset.v === "1") === Q.a, b));
  if (Q.t === "order") document.querySelectorAll("#pool .chip").forEach(c => c.onclick = () => place(c, Q));
  if (window.innerWidth < 900 && Q.t !== "find") $("#panel").scrollIntoView({ behavior: "smooth", block: "start" });
}
function shuffleOrder(w) { let s; do { s = shuffle(w) } while (w.length > 1 && s.join() === w.join()); return s }

function judge(ok, el) {
  if ($("#next").style.display !== "none") return;
  if (!tried) { res[qi] = ok; tried = true }
  addEff(ok ? 3 : 1);
  const fb = $("#fb");
  if (ok) {
    if (el) el.classList.add("right");
    fb.className = "fb ok"; fb.textContent = ["כׇּל הַכָּבוֹד! ⭐", "מְצֻיָּן! 🌟", "יֹפִי! 👏", "אַלּוּף! 🏆"][qi % 4];
    if (D.teacher) Teacher.say((gw && TCH.fixed && !D.questions[qi].right ? TCH.fixed : D.questions[qi].right) || fb.textContent.replace(/[^\u0590-\u05ff !]/g, "").trim());
    $("#next").style.display = ""; burst(50);
    document.querySelector(".bar i").style.width = (qi + 1) / D.questions.length * 100 + "%";
  } else {
    if (el) { el.classList.remove("wrong"); void el.offsetWidth; el.classList.add("wrong") }
    fb.className = "fb bad"; fb.textContent = "כִּמְעַט! נַסֵּה שׁוּב 💪";
    gw++; hl[qi].w = gw; guided(D.questions[qi], el);
  }
}

// ---------- למידה מודרכת (עמית, 17.12.2026): טעות ראשונה רמז, טעות שנייה הסבר מלא והתשובה מסומנת ----------
function rightAnswer(Q) {
  if (Q.t === "mc") return Q.o[Q.a][1];
  if (Q.t === "tf") return Q.a ? "נָכוֹן" : "לֹא נָכוֹן";
  if (Q.t === "find") return Q.w;
  if (Q.t === "order") return Q.w.join(" ");
  return "";
}
function markRight(Q) {
  let el = null;
  if (Q.t === "mc") el = document.querySelector(`.opt[data-i="${Q.a}"]`);
  if (Q.t === "tf") el = document.querySelector(`.opt[data-v="${Q.a ? 1 : 0}"]`);
  if (Q.t === "find") el = [...document.querySelectorAll(".w")].find(w => bare(w.textContent) === bare(Q.w));
  if (el) el.classList.add("g-right");
}
// המורה: לכל תשובה שגויה יש תגובה משלה (Q.wrong: רשימה לפי התשובות ב-mc, או משפט אחד בשאר הסוגים).
function wrongLine(Q, el) {
  const w = Q.wrong; if (!w) return "";
  if (Array.isArray(w)) return (el && el.dataset.i != null && w[+el.dataset.i]) || "";
  return w;
}
function guided(Q, el) {
  const box = $("#gmsg"); if (!box) return;
  if (gw === 1) {
    box.innerHTML = ""; const line = wrongLine(Q, el);
    if (line) { Teacher.say(line); $("#fb").textContent = "נַסֵּה שׁוּב 💪" }
    else Guide.hint(box, Guide.hintOf(Q, "he"), { speak: say });
  }
  else if (gw === 2) {
    Teacher.show(TCH.together);
    box.innerHTML = ""; $("#gw").innerHTML = ""; Guide.full(box, Guide.fullOf(Q, "he"), esc(rightAnswer(Q)), { speak: say });
    $("#fb").textContent = "עַכְשָׁו עֲשֵׂה זֹאת לְפִי הַהֶסְבֵּר 👇";
  }
  if (gw >= 2) markRight(Q);
}
function helpNote(i) {
  const h = hl[i]; if (!h) return "";
  const x = []; if (h.n) x.push(`עזרה: ${h.n} שלבים`); if (h.w === 1) x.push("אחרי רמז"); if (h.w >= 2) x.push("אחרי הסבר");
  return x.length ? ` [${x.join(", ")}]` : "";
}

function pickWord(w) {
  const Q = D.questions[qi];
  if ($("#next").style.display !== "none") return;
  const ok = bare(w.textContent) === bare(Q.w);
  w.classList.add(ok ? "found" : "miss");
  if (!ok) setTimeout(() => w.classList.remove("miss"), 700);
  judge(ok, null);
  if (ok) $("#txt").classList.remove("findmode");
}

function place(c, Q) {
  const a = document.createElement("button");
  a.className = "chip"; a.textContent = c.dataset.w; c.classList.add("used");
  a.onclick = () => { if ($("#next").style.display !== "none") return; a.remove(); c.classList.remove("used") };
  $("#ans").appendChild(a);
  const got = [...$("#ans").children].map(x => x.textContent);
  if (got.length === Q.w.length) {
    const ok = got.join(" ") === Q.w.join(" ");
    judge(ok, null);
    if (!ok) setTimeout(() => { $("#ans").innerHTML = ""; document.querySelectorAll("#pool .chip").forEach(x => x.classList.remove("used")) }, 700);
    else $("#ans").style.borderColor = "var(--ok)";
  }
}

// ---------- סוף השיעור ----------
function finish() {
  $("#txt").classList.remove("findmode");
  const g = document.querySelector(".grid"); if (g) g.classList.remove("mathmode");
  const hasMath = D.math && D.math.length && typeof mres !== "undefined" && mres.length;
  const score = res.filter(Boolean).length, total = D.questions.length;
  if (!window.DEMO) { const stk = get("sahar-stickers", {}); stk[D.n] = D.sticker; put("sahar-stickers", stk) }
  burst(160);
  { const b = TCH.bye || {}; Teacher.say(score === total ? b.all : score >= total - 2 ? b.most : b.some) }
  $("#panel").innerHTML = `<div class="card done">
     <div style="font-size:32px;font-weight:700">סִיַּמְתָּ אֶת הַקְּרִיאָה שֶׁל הַיּוֹם!</div>
     <div class="stars">${res.map(r => r ? "⭐" : "☆").join("")}</div>
     <div style="font-size:22px">${score} כּוֹכָבִים מִתּוֹךְ ${total}</div>
     ${hasMath ? `<div class="stars" style="font-size:40px">🧮 ${mres.map(r => r ? "⭐" : "☆").join("")}</div>
     <div style="font-size:22px">חֶשְׁבּוֹן: ${mres.filter(Boolean).length} מִתּוֹךְ ${mres.length}</div>` : ""}
     <div class="sticker">${D.sticker}</div>
     <div style="font-size:22px">קִבַּלְתָּ מַדְבֵּקָה חֲדָשָׁה לָאַלְבּוֹם!</div>
     ${D.word ? `<div class="wbox" style="margin-top:12px">⭐ הַמִּלָּה שֶׁל הַיּוֹם: <b>${esc(D.word.w)}</b> ${D.word.e || ""}</div>` : ""}
     <hr style="border:none;border-top:2px dashed var(--line);margin:18px 0">
     <div style="font-size:26px;font-weight:700">אֵיךְ הָיָה לְךָ הַיּוֹם? 📏</div>
     <div class="effort">${EFFORT.map((x, i) => `<button class="eff" data-i="${i}"><span class="e">${x[0]}</span>${x[1]}</button>`).join("")}</div>
     ${D.next && D.next.length ? `<hr style="border:none;border-top:2px dashed var(--line);margin:18px 0">
     <div style="font-size:26px;font-weight:700">עַל מָה תִּרְצֶה לִקְרֹא מָחָר? 🤔</div>
     <div class="topics">${D.next.map((t, i) => `<button class="topic" data-i="${i}"><span class="e">${t[0]}</span>${esc(t[1])}</button>`).join("")}</div>` : ""}
     <div class="nav"><button class="btn go" id="send">📬 שְׁלַח לְאַבָּא</button>${window.DEMO
       ? `<a class="btn ghost" href="${location.href}" style="text-decoration:none">🔁 מֵהַהַתְחָלָה</a>`
       : `<a class="btn ghost" href="./" style="text-decoration:none">🏠 לָאַלְבּוֹם</a>`}</div>
     <div class="fb ok" id="sent"></div>
     ${D.ask && D.ask.length ? `<hr style="border:none;border-top:2px dashed var(--line);margin:18px 0">
     <div style="font-size:26px;font-weight:700">רוֹצֶה לָדַעַת עוֹד? 💬</div>
     <div style="font-size:20px;color:var(--muted)">בְּחַר שְׁאֵלָה וּשְׁאַל אֶת Gemini</div>
     <div class="asks">${D.ask.map((a, i) => `<button class="ask" data-i="${i}">${esc(a)}</button>`).join("")}</div>
     <div class="fb ok" id="askmsg"></div>` : ""}</div>`;
  room("end");
  // שאלה ל-Gemini של הילדים (עמית, 25.12.2026): מעתיקים שאלה מוכנה על הנושא של היום ופותחים את Gemini
  document.querySelectorAll(".ask").forEach(b => b.onclick = async () => {
    const text = `אני סהר, ילד בכיתה ב׳. קראתי היום על ${D.topic}. ${D.ask[+b.dataset.i].replace(/[\u0591-\u05c7]/g, "")} תענה לי בשלושה משפטים קצרים ופשוטים, ותשאל אותי שאלה אחת בסוף. זה חלק משיעור: אם אבקש ממך תשובה לשאלה מהשיעור, אל תגלה לי אותה. תעזור לי להגיע אליה לבד, עם רמז או שאלה מכוונת.`;
    let ok = true; try { await navigator.clipboard.writeText(text) } catch (e) { ok = false }
    $("#askmsg").textContent = ok ? "הֶעְתַּקְתִּי לְךָ אֶת הַשְּׁאֵלָה. הַדְבֵּק אוֹתָהּ אֵצֶל Gemini." : "פְּתַח אֶת Gemini וּשְׁאַל אוֹתוֹ אֶת הַשְּׁאֵלָה.";
    window.open("https://gemini.google.com/app", "_blank");
  });
  document.querySelectorAll(".topic").forEach(b => b.onclick = () => {
    document.querySelectorAll(".topic").forEach(x => x.classList.remove("sel")); b.classList.add("sel");
    topic = D.next[+b.dataset.i][1]; say(topic);
  });
  document.querySelectorAll(".eff").forEach(b => b.onclick = () => {
    document.querySelectorAll(".eff").forEach(x => x.classList.toggle("sel", x === b));
    effort = EFFORT[+b.dataset.i][2]; say(EFFORT[+b.dataset.i][1]);
  });
  $("#send").onclick = () => send(score, total);
}
// סרגל המאמץ (עמית, 12.12.2026): הבחירה נשלחת בשורה האחרונה של הפירוט, "מאמץ: ..."
const EFFORT = [["😴", "קַל מִדַּי", "קל מדי"], ["🙂", "בְּדִיּוּק", "בדיוק"], ["😅", "קָשֶׁה", "קשה"]];

async function send(score, total) {
  if (window.DEMO) { // דוגמה: שום דבר לא נשלח לטופס ושום דבר לא נשמר
    $("#sent").textContent = "זוֹ רַק דֻּגְמָה, שׁוּם דָּבָר לֹא נִשְׁלַח 🙂";
    $("#send").textContent = "📬 נִשְׁלַח"; $("#send").disabled = true; burst(120); return;
  }
  let detail = D.questions.map((q, i) => `${i + 1}. ${res[i] ? "✓" : "✗ (הצליח בניסיון נוסף)"}${helpNote(i)}${q.rev ? ` [חזרה מיום ${q.rev.d}]` : ""} ${q.q}`).join("\n");
  if (D.math && D.math.length && typeof mathDetail === "function" && mres.length) detail += "\n" + mathDetail();
  detail += "\nמאמץ: " + (effort || "-");
  if ($("#send").disabled) return;
  $("#send").disabled = true;
  put("sahar-last", { n: D.n, score, total, topic, at: Date.now() });
  if (FORM.url) {
    const p = new URLSearchParams();
    p.append(FORM.f.name, "סהר"); p.append(FORM.f.day, D.n); p.append(FORM.f.score, score); p.append(FORM.f.total, total);
    p.append(FORM.f.detail, detail); p.append(FORM.f.topic, topic || "-");
    try { await fetch(FORM.url, { method: "POST", mode: "no-cors", body: p }) } catch (e) { $("#send").disabled = false; $("#sent").textContent = "לֹא הִצְלַחְתִּי לִשְׁלֹחַ, נַסֵּה שׁוּב"; return }
  }
  $("#sent").textContent = topic ? `נִשְׁלַח! מָחָר נִקְרָא עַל ${topic} 🎉` : "נִשְׁלַח לְאַבָּא! 🎉";
  $("#send").textContent = "📬 נִשְׁלַח"; $("#send").disabled = true; burst(120);
}

(async () => {
  try {
    const idx = await (await fetch("days/index.json", { cache: "no-store" })).json();
    const want = +new URLSearchParams(location.search).get("d") || (window.DEMO ? 1 : idx.days[idx.days.length - 1].n);
    D = await (await fetch(`days/d${String(want).padStart(3, "0")}.json`, { cache: "no-store" })).json();
    document.title = "קריאה ביום: " + D.title;
    layout();
  } catch (e) { $("#app").innerHTML = `<div class="loading">לֹא הִצְלַחְתִּי לִטְעֹן. נַסֵּה לְרַעְנֵן 🔄</div>` }
})();

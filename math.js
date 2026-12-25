// חשבון ביום: שני תרגילים אחרי שאלות הקריאה (עמית, 05.12.2026).
// בשיעור: "math": [ תרגיל חשבון, תרגיל משולשים ].
//   חשבון: {"t":"add"|"sub", "n":[38,7], "lvl":4, "miss":false, "story":"טקסט מנוקד (רשות)"}
//     miss: true (רק בחיבור) → "38 + ☐ = 45", ואז n = [38, 45]: המחובר הידוע והסכום.
//     בחיבור אפשר 3 מחוברים: "n":[25,38,17]. בחיסור תמיד 2 מספרים.
//     המנוע מחשב לבד את התשובה ואת דרך הפתרון, כדי שלא תהיה טעות חשבון בשיעור.
//   משולשים: {"t":"tri", "lvl":3, "q":"שאלה מנוקדת", "fig":"שם ציור (רשות)", "o":[...], "a":1, "why":["שלב","שלב"]}
//     o: שמות צורות (מוצגות כציור) או טקסט/מספר. why: דרך הפתרון שמוצגת כשהוא טועה.
const MSG_OK = ["מְצֻיָּן! 🧮", "אַלּוּף חֶשְׁבּוֹן! 🏆", "כׇּל הַכָּבוֹד! ⭐", "יֹפִי שֶׁל חֶשְׁבּוֹן! 👏"];
let mi = 0, mres = [], mlocked = false, mw = 0, mhl = [];

// ---------- ציורי צורות (viewBox 0 0 100 100) ----------
const SH = {
  tri: "50,10 92,86 8,86", "tri-right": "14,12 14,88 88,88", "tri-wide": "6,80 94,80 40,30",
  "tri-tall": "50,4 68,94 32,94", "tri-down": "8,14 92,14 50,90", "tri-lean": "12,88 92,70 30,12",
  square: "15,15 85,15 85,85 15,85", rect: "4,28 96,28 96,74 4,74", diamond: "50,4 92,50 50,96 8,50",
  pent: "50,6 94,38 77,92 23,92 6,38", hex: "28,8 72,8 94,50 72,92 28,92 6,50",
  trap: "28,22 72,22 94,80 6,80", kite: "50,4 84,40 50,96 16,40"
};
const LINES = { // ציורים עם קווים, לספירת משולשים
  "sq-diag": { p: SH.square, l: [[15, 15, 85, 85]] },                                  // 2
  "tri-1line": { p: SH.tri, l: [[50, 10, 50, 86]] },                                   // 3
  "tri-2lines": { p: SH.tri, l: [[50, 10, 36, 86], [50, 10, 64, 86]] },               // 6
  "tri-mid": { p: SH.tri, l: [[29, 48, 71, 48], [71, 48, 50, 86], [50, 86, 29, 48]] },  // 5
  "sq-2diag": { p: SH.square, l: [[15, 15, 85, 85], [85, 15, 15, 85]] },               // 8
  "hex-center": { p: SH.hex, l: [[28, 8, 72, 92], [72, 8, 28, 92], [6, 50, 94, 50]] }, // 6 (קטנים)
  "rect-diag": { p: SH.rect, l: [[4, 28, 96, 74]] },                                   // 2
  house: { p: "20,50 80,50 80,92 20,92", extra: "20,50 50,12 80,50" }                  // 1
};
function svgShape(k, big) {
  const S = big ? 170 : 92, st = `stroke="var(--ink)" stroke-width="3.5" stroke-linejoin="round"`;
  const fill = big ? "var(--sel)" : "#ffd54f";
  let in_ = "";
  if (k === "circle") in_ = `<circle cx="50" cy="50" r="42" fill="${fill}" ${st}/>`;
  else if (k === "open-tri") in_ = `<polyline points="92,86 50,10 8,86 40,86" fill="none" ${st}/>`; // צלע אחת לא סגורה
  else if (k === "curve-tri") in_ = `<path d="M50,10 L92,86 Q50,50 8,86 Z" fill="${fill}" ${st}/>`;   // צלע עקומה
  else if (LINES[k]) {
    const F = LINES[k];
    in_ = `<polygon points="${F.p}" fill="${fill}" ${st}/>` + (F.extra ? `<polygon points="${F.extra}" fill="#ff8a65" ${st}/>` : "") +
      (F.l || []).map(l => `<line x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}" ${st}/>`).join("");
  } else if (/^tri-lab:/.test(k)) { // tri-lab:5,7,9  משולש עם אורכי צלעות (שמאל, ימין, בסיס)
    const [a, b, c] = k.split(":")[1].split(",");
    in_ = `<polygon points="${SH.tri}" fill="${fill}" ${st}/>` +
      `<text x="17" y="44" font-size="15" font-weight="700" fill="var(--ink)">${a}</text>` +
      `<text x="74" y="44" font-size="15" font-weight="700" fill="var(--ink)">${b}</text>` +
      `<text x="50" y="99" font-size="15" font-weight="700" text-anchor="middle" fill="var(--ink)">${c}</text>`;
  } else if (SH[k]) in_ = `<polygon points="${SH[k]}" fill="${fill}" ${st}/>`;
  else return null;
  return `<svg viewBox="-4 -4 108 108" width="${S}" height="${S}" aria-hidden="true">${in_}</svg>`;
}

// ---------- דרך הפתרון לחיבור ולחיסור, מחושבת כאן ----------
const L = s => `<bdi dir="ltr" class="mx">${s}</bdi>`;
const T = n => Math.floor(n / 10) * 10, U = n => n % 10;
function stepsAdd2(a, b) { // מחזיר [שלבים, תוצאה]
  const r = a + b, S = [];
  if (b < 10 && a >= 10) {
    if (U(a) === 0) S.push(["עֲשָׂרוֹת וְעוֹד אֲחָדוֹת:", `${a} + ${b} = ${r}`]);
    else if (U(a) + b < 10) { S.push(["מְחַבְּרִים אֶת הָאֲחָדוֹת:", `${U(a)} + ${b} = ${U(a) + b}`]); S.push(["הָעֲשָׂרוֹת נִשְׁאָרוֹת:", `${T(a)} + ${U(a) + b} = ${r}`]) }
    else { const c = 10 - U(a); S.push(["מַשְׁלִימִים לָעֲשֶׂרֶת הַבָּאָה:", `${a} + ${c} = ${a + c}`]); S.push([`נִשְׁאַר לְהוֹסִיף ${b - c}:`, `${a + c} + ${b - c} = ${r}`]) }
  } else if (a < 10 && b >= 10) return stepsAdd2(b, a);
  else if (a < 10 && b < 10) S.push(["סוֹפְרִים קָדִימָה:", `${a} + ${b} = ${r}`]);
  else if (U(a) === 0 && U(b) === 0) { S.push(["מְחַבְּרִים עֲשָׂרוֹת:", `${a / 10} + ${b / 10} = ${r / 10}`]); S.push([`${r / 10} עֲשָׂרוֹת הֵן:`, `${r}`]) }
  else if (U(b) === 0) S.push(["מוֹסִיפִים רַק עֲשָׂרוֹת, הָאֲחָדוֹת נִשְׁאָרוֹת:", `${a} + ${b} = ${r}`]);
  else if (U(a) === 0) return stepsAdd2(b, a);
  else {
    S.push(["מְפָרְקִים לַעֲשָׂרוֹת וַאֲחָדוֹת:", `${a} = ${T(a)} + ${U(a)}  ,  ${b} = ${T(b)} + ${U(b)}`]);
    S.push(["מְחַבְּרִים עֲשָׂרוֹת:", `${T(a)} + ${T(b)} = ${T(a) + T(b)}`]);
    if (U(a) + U(b)) S.push(["מְחַבְּרִים אֲחָדוֹת:", `${U(a)} + ${U(b)} = ${U(a) + U(b)}`]);
    S.push(["מְחַבְּרִים הַכֹּל יַחַד:", `${T(a) + T(b)} + ${U(a) + U(b)} = ${r}`]);
  }
  return [S, r];
}
function stepsSub1(a, b, S) { // b < 10
  const r = a - b;
  if (a === 10) S.push(["סוֹפְרִים אָחוֹרָה מֵעֶשֶׂר:", `10 − ${b} = ${r}`]);
  else if (U(a) === 0) { S.push(["פּוֹרְטִים עֲשֶׂרֶת אַחַת:", `${a} = ${a - 10} + 10`]); S.push(["מוֹרִידִים מֵהָעֲשֶׂרֶת:", `10 − ${b} = ${10 - b}`]); S.push(["מְחַבְּרִים:", `${a - 10} + ${10 - b} = ${r}`]) }
  else if (U(a) >= b) { S.push(["מוֹרִידִים מֵהָאֲחָדוֹת:", `${U(a)} − ${b} = ${U(a) - b}`]); S.push(["הָעֲשָׂרוֹת נִשְׁאָרוֹת:", `${T(a)} + ${U(a) - b} = ${r}`]) }
  else { S.push(["יוֹרְדִים קֹדֶם לָעֲשֶׂרֶת הָעֲגֻלָּה:", `${a} − ${U(a)} = ${T(a)}`]); S.push([`נִשְׁאַר לְהוֹרִיד ${b - U(a)}:`, `${T(a)} − ${b - U(a)} = ${r}`]) }
}
function stepsSub2(a, b) {
  const S = [];
  if (b < 10) stepsSub1(a, b, S);
  else if (U(b) === 0) S.push(["מוֹרִידִים עֲשָׂרוֹת:", `${a} − ${b} = ${a - b}`]);
  else { const m = a - T(b); S.push(["קֹדֶם מוֹרִידִים אֶת הָעֲשָׂרוֹת:", `${a} − ${T(b)} = ${m}`]); S.push(["עַכְשָׁו מוֹרִידִים אֶת הָאֲחָדוֹת:", `${m} − ${U(b)} = ?`]); stepsSub1(m, U(b), S) }
  return [S, a - b];
}
const TRIVIAL = /^(\d+) \+ 0 = \1$|^0 \+ (\d+) = \2$|^(\d+) − 0 = \3$/;
function solve(M) { // {expr, ans, steps}; שלב ריק כמו "20 + 0 = 20" לא מוצג
  const s = solve0(M); s.steps = s.steps.filter(([, e]) => !TRIVIAL.test(e)); return s;
}
function solve0(M) {
  const n = M.n;
  if (M.t === "add" && M.miss) {
    const [S] = stepsSub2(n[1], n[0]);
    return { expr: `${n[0]} + ☐ = ${n[1]}`, ans: n[1] - n[0], steps: [["כְּדֵי לִמְצֹא אֶת הַמִּסְפָּר הֶחָסֵר, מְחַסְּרִים:", `${n[1]} − ${n[0]} = ?`], ...S, ["בּוֹדְקִים:", `${n[0]} + ${n[1] - n[0]} = ${n[1]}`]] };
  }
  if (M.t === "add") {
    let acc = n[0], S = [];
    for (let i = 1; i < n.length; i++) {
      const [s, r] = stepsAdd2(acc, n[i]);
      if (n.length > 2) S.push([i === 1 ? "קֹדֶם שְׁנֵי הַמִּסְפָּרִים הָרִאשׁוֹנִים:" : "עַכְשָׁו מוֹסִיפִים אֶת הָאַחֲרוֹן:", `${acc} + ${n[i]} = ?`]);
      S = S.concat(s); acc = r;
    }
    return { expr: n.join(" + ") + " = ?", ans: acc, steps: S };
  }
  const [S, r] = stepsSub2(n[0], n[1]);
  return { expr: `${n[0]} − ${n[1]} = ?`, ans: r, steps: S };
}
// למידה מודרכת (עמית, 17.12.2026): שאלות מכוונות מתוך דרך הפתרון, בלי התוצאה
const MX = s => `⟦${s}⟧`;
function mathGuide(M) {
  if (M.t === "tri") return Guide.stepsOf(M, "math");
  const st = (M._s || solve(M)).steps;
  return st.map(([t, e]) => t + " " + MX(e.replace(/=[^=]*$/, "= ?")));
}
function blocks(n) { // עשרות כמקלות, אחדות כקוביות
  return `<span class="blk">${'<i class="ten"></i>'.repeat(Math.floor(n / 10))}${'<i class="one"></i>'.repeat(n % 10)}</span>`;
}

// ---------- המסך ----------
function mathStart() {
  mi = 0; mres = []; mhl = [];
  if (typeof Teacher !== "undefined" && typeof TCH !== "undefined") Teacher.say(TCH.math);
  document.querySelector(".grid").classList.add("mathmode");
  $("#panel").innerHTML = `<div class="card" style="text-align:center">
     <div style="font-size:70px">🧮</div>
     <div style="font-size:32px;font-weight:700">עַכְשָׁו חֶשְׁבּוֹן!</div>
     <p style="font-size:24px;color:var(--muted)">שְׁנֵי תַּרְגִּילִים קְטַנִּים. אִם טוֹעִים, נִלְמַד יַחַד אֵיךְ פּוֹתְרִים.</p>
     <div class="nav"><button class="btn go" id="mgo">יָאללָה ⬅</button></div></div>`;
  room("math");
  $("#mgo").onclick = mathQ;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function mathQ() {
  const M = D.math[mi]; mlocked = false; mw = 0; mhl[mi] = { n: 0, w: 0 };
  let body = "";
  if (M.t === "tri") {
    const fig = M.fig ? svgShape(M.fig, true) : "";
    const anyShape = M.o.some(o => svgShape(o));
    body = `${fig ? `<div class="mfig">${fig}</div>` : ""}<div class="opts mopts ${anyShape ? "shapes" : "nums"}">${M.o.map((o, i) =>
      `<button class="opt" data-i="${i}">${svgShape(o) || `<span class="mnum">${esc(o)}</span>`}</button>`).join("")}</div>`;
  } else {
    const s = solve(M); M._s = s;
    body = `${M.story ? `<div class="mstory">${esc(M.story)}</div>` : ""}
      <div class="mexpr">${L(s.expr.replace("?", `<span class="mbox" id="mval">&nbsp;</span>`).replace("☐", `<span class="mbox" id="mval">&nbsp;</span>`))}</div>
      <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "⌫", 0, "✓"].map(k => `<button class="key${k === "✓" ? " ok" : ""}" data-k="${k}">${k}</button>`).join("")}</div>`;
  }
  $("#panel").innerHTML = `<div class="card mcard">
     <div class="qbox"><span class="qn">🧮</span>${esc(M.q || (M.t === "sub" ? "כַּמָּה זֶה?" : M.miss ? "אֵיזֶה מִסְפָּר חָסֵר?" : "כַּמָּה זֶה?"))}</div>
     ${body}<div id="gw"></div><div id="gmsg"></div><div class="fb" id="fb"></div><div id="sol"></div>
     <div class="nav"><button class="btn" id="mnext" style="display:none">${mi + 1 < D.math.length ? "לַתַּרְגִּיל הַבָּא ⬅" : "סִיַּמְתִּי! 🎉"}</button></div>
     <div class="prog">תַּרְגִּיל ${mi + 1} מִתּוֹךְ ${D.math.length}</div><div class="bar"><i style="width:${mi / D.math.length * 100}%"></i></div></div>`;
  room("math");
  $("#mnext").onclick = () => { mi++; mi < D.math.length ? mathQ() : finish() };
  if (M.t !== "tri") M._s = M._s || solve(M);
  Guide.box($("#gw"), mathGuide(M), { speak: say, onReveal: n => { mhl[mi].n = n; addEff(1) } });
  if (M.t === "tri") document.querySelectorAll(".mopts .opt").forEach(b => b.onclick = () => mathJudge(+b.dataset.i === M.a, b));
  else {
    let v = ""; M._reset = () => { v = "" };
    document.querySelectorAll(".key").forEach(b => b.onclick = () => {
      if (mlocked) return;
      const k = b.dataset.k;
      if (k === "⌫") v = v.slice(0, -1);
      else if (k === "✓") { if (v !== "") mathJudge(+v === M._s.ans, null, v); return }
      else if (v.length < 3) v = (v === "0" ? "" : v) + k;
      $("#mval").innerHTML = v || "&nbsp;";
    });
  }
}

function mathJudge(ok, el, val) {
  if (mlocked) return;
  const M = D.math[mi]; if (!mw) mres[mi] = ok; addEff(ok ? 3 : 1);
  const fb = $("#fb");
  if (!ok && mw === 0) { // טעות ראשונה: רמז וניסיון שני
    mw = 1; mhl[mi].w = 1;
    if (el) { el.classList.remove("wrong"); void el.offsetWidth; el.classList.add("wrong") }
    else { $("#mval").classList.add("bad"); setTimeout(() => { if (M._reset) M._reset(); $("#mval").innerHTML = "&nbsp;"; $("#mval").classList.remove("bad") }, 900) }
    fb.className = "fb bad"; fb.textContent = "כִּמְעַט! נַסֵּה שׁוּב 💪";
    $("#gmsg").innerHTML = ""; Guide.hint($("#gmsg"), M.hint || (mathGuide(M)[0] || {}).t || mathGuide(M)[0], { speak: say });
    return;
  }
  mlocked = true; if (!ok) { mw = 2; mhl[mi].w = 2 } $("#gw").innerHTML = "";
  $("#gmsg").innerHTML = "";
  document.querySelector(".mcard .bar i").style.width = (mi + 1) / D.math.length * 100 + "%";
  if (ok) {
    if (el) el.classList.add("right"); else $("#mval").classList.add("good");
    fb.className = "fb ok"; fb.textContent = MSG_OK[(D.n + mi) % MSG_OK.length]; burst(60);
  } else {
    if (el) { el.classList.add("wrong"); document.querySelectorAll(".mopts .opt")[M.a].classList.add("right") }
    else $("#mval").classList.add("bad");
    fb.className = "fb bad"; fb.textContent = "לֹא נוֹרָא! בּוֹא נִרְאֶה יַחַד אֵיךְ פּוֹתְרִים 👇";
    showSolution(M, val);
  }
  $("#mnext").style.display = "";
}

function showSolution(M, val) {
  let h = "";
  if (M.t === "tri") {
    h = `<ol class="steps">${(M.why || []).map(s => `<li>${esc(s)}</li>`).join("")}</ol>
         <div class="mans">הַתְּשׁוּבָה: ${svgShape(M.o[M.a]) ? "הַצּוּרָה הַמְּסֻמֶּנֶת בְּיָרֹק ✅" : `<b>${esc(M.o[M.a])}</b>`}</div>`;
  } else {
    const s = M._s, nums = M.miss ? [M.n[0], s.ans] : M.n;
    const showBlocks = Math.max(...M.n) <= 100 && (M.lvl || 1) <= 5;
    h = `${showBlocks ? `<div class="bwrap">${nums.map(x => `<div class="bnum"><b>${x}</b>${blocks(x)}</div>`).join(`<div class="bop">${M.t === "sub" ? "−" : "+"}</div>`)}</div>
          <div class="blegend"><i class="ten"></i> = עֶשֶׂר &nbsp; <i class="one"></i> = אֶחָד</div>` : ""}
         <ol class="steps">${s.steps.map(([t, e]) => `<li>${esc(t)} ${L(e)}</li>`).join("")}</ol>
         <div class="mans">הַתְּשׁוּבָה הַנְּכוֹנָה: ${L(String(s.ans))}${val != null ? ` <small>(כָּתַבְתָּ ${L(val)})</small>` : ""}</div>`;
  }
  $("#sol").innerHTML = `<div class="solbox"><div class="soltag">💡 כָּךְ פּוֹתְרִים</div>${h}</div>`;
  $("#sol").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function mathDetail() {
  return (D.math || []).map((M, i) => {
    const tag = M.t === "tri" ? `משולשים ר${M.lvl}` : `${M.t === "add" ? "חיבור" : "חיסור"} ר${M.lvl}`;
    const what = M.t === "tri" ? M.q : (M._s || solve(M)).expr.replace("?", (M._s || solve(M)).ans);
    const h = mhl[i] || {}, x = [];
    if (h.n) x.push(`עזרה: ${h.n} שלבים`); if (h.w === 1) x.push(mres[i] ? "" : "אחרי רמז"); if (h.w >= 2) x.push("אחרי הסבר");
    const note = x.filter(Boolean).length ? ` [${x.filter(Boolean).join(", ")}]` : "";
    return `ח${i + 1}. ${mres[i] ? "✓" : "✗"}${note} [${tag}] ${what}`;
  }).join("\n");
}

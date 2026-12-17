/* למידה מודרכת (עמית, 17.12.2026). המקור המשותף לשלוש המחברות: מעתיקים את הקובץ הזה כמו שהוא
   ל-site/guide.js של אגם, סהר וארי (kids-levels/scripts/sync_guide.sh).
   - כפתור "עזרה בשלבים" ליד כל שאלה: כל לחיצה חושפת שלב אחד, כשאלה מכוונת (בלי התשובה).
   - התשובה הסופית נפתחת רק אחרי ניסיון עצמאי.
   - בטעות: רמז, ניסיון שני, ואז הסבר מלא בשלבים.
   שלב יכול להיות טקסט, [תמונה, טקסט, הקראה] או {e, t, say}. אצל ארי לכל שלב יש תמונה והוא מוקרא בקול.
   התוויות לכל ילד: window.GUIDE_L לפני הקובץ. עיצוב טקסט (שברים של אגם): window.GUIDE_FMT. */
const Guide = (() => {
  const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const L = Object.assign({
    btn: "🪜 עזרה בשלבים", more: "🪜 עוד שלב", none: "זהו, אין עוד שלבים. עכשיו נסי לבד 💪",
    title: "🧭 בואי נחשוב יחד:", full: "🧠 ככה פותרים, שלב אחר שלב:", hint: "💡 רמז:",
    again: "נסי שוב, יש לך עוד ניסיון.", ans: "התשובה:"
  }, window.GUIDE_L || {});
  const fmt = s => (window.GUIDE_FMT || E)(s);
  const norm = steps => (steps || []).map(s => typeof s === "string" ? { t: s }
    : Array.isArray(s) ? { e: s[0], t: s[1] || "", say: s[2] } : { e: s.e, t: s.t || s.q || "", say: s.say }).filter(s => s.t || s.e);
  const li = (s, speak) => `<li>${s.e ? `<span class="g-e">${s.e}</span>` : ""}<span class="g-t">${fmt(s.t)}</span>${speak ? `<button type="button" class="g-say" aria-label="הקראה">🔊</button>` : ""}</li>`;
  function wire(el, steps, speak) {
    if (!speak) return;
    el.querySelectorAll(".g-say").forEach((b, i) => b.onclick = e => { e.stopPropagation(); speak(steps[i].say || steps[i].t) });
  }
  // כפתור העזרה. o: {shown, onReveal(n), speak, auto}. מחזיר {n, el}
  function box(host, steps, o = {}) {
    steps = norm(steps); if (!host || !steps.length) return null;
    const el = document.createElement("div"); el.className = "gbox"; host.appendChild(el);
    const st = { n: Math.min(o.shown || 0, steps.length), el };
    const draw = () => {
      const all = st.n >= steps.length;
      el.innerHTML = (st.n ? `<div class="g-title">${L.title}</div><ol class="g-steps">${steps.slice(0, st.n).map(s => li(s, o.speak)).join("")}</ol>` : "")
        + `<button type="button" class="g-btn"${all ? " disabled" : ""}>${all ? L.none : st.n ? L.more : L.btn}</button>`;
      wire(el, steps.slice(0, st.n), o.speak);
      el.querySelector(".g-btn").onclick = e => {
        e.stopPropagation(); if (st.n >= steps.length) return;
        st.n++; draw(); if (o.onReveal) o.onReveal(st.n);
        const s = steps[st.n - 1]; if (o.speak && o.auto !== false) o.speak(s.say || s.t);
      };
    };
    draw(); return st;
  }
  // רמז אחרי הטעות הראשונה
  function hint(host, text, o = {}) {
    if (!host || !text) return null;
    const el = document.createElement("div"); el.className = "ghint";
    el.innerHTML = `${L.hint} ${fmt(text)}${o.speak ? ` <button type="button" class="g-say">🔊</button>` : ""}<br><small>${L.again}</small>`;
    host.appendChild(el);
    if (o.speak) { el.querySelector(".g-say").onclick = e => { e.stopPropagation(); o.speak(text) }; if (o.auto !== false) o.speak(text) }
    return el;
  }
  // הסבר מלא אחרי הניסיון השני. answer: HTML מוכן (או ריק כשהתשובה מסומנת על המסך)
  function full(host, steps, answer, o = {}) {
    steps = norm(steps); if (!host) return null;
    const el = document.createElement("div"); el.className = "gfull";
    el.innerHTML = `<div class="g-title">${L.full}</div>${steps.length ? `<ol class="g-steps">${steps.map(s => li(s, o.speak)).join("")}</ol>` : ""}`
      + (answer ? `<div class="g-ans">${L.ans} ${answer}</div>` : "");
    host.appendChild(el); wire(el, steps, o.speak);
    if (o.speak && o.auto !== false && steps.length) o.speak(steps.map(s => s.say || s.t).join(". "));
    return el;
  }
  // עזרה כללית כשלשאלה (מסט ישן) אין guide משלה
  const GEN = {
    he: ["מה בדיוק שואלים כאן? קראי שוב את השאלה לאט.", "איזו תשובה בטוח לא מתאימה? פסלי אותה קודם.", "מבין מה שנשאר, מה הכי מתאים לשאלה, ולמה?"],
    math: ["מה נתון בשאלה, ומה צריך למצוא?", "איזו פעולה מתאימה: חיבור, חיסור, כפל או חילוק?", "פתרי שלב קטן אחד, ובדקי אם התוצאה הגיונית."]
  };
  const stepsOf = (it, kind) => norm(it && it.guide && it.guide.length ? it.guide : (window.GUIDE_GEN || GEN)[kind || "he"] || []);
  const hintOf = (it, kind) => (it && it.hint) || (stepsOf(it, kind)[0] || {}).t || "";
  const fullOf = (it, kind) => it && it.explain && it.explain.length ? norm(it.explain) : stepsOf(it, kind);
  return { L, E, norm, box, hint, full, stepsOf, hintOf, fullOf };
})();
(() => { // עיצוב משותף, נכנס לבד
  const css = `.gbox{margin:10px 0 4px}.g-btn{font:inherit;font-weight:700;font-size:.95em;border:2px dashed #7c5cff;background:#f4f0ff;color:#4b2fd6;border-radius:999px;padding:6px 16px;cursor:pointer}
.g-btn[disabled]{border-style:solid;border-color:#cfc6ff;background:#faf8ff;color:#7a6fb0;cursor:default;font-weight:500}
.g-title{font-weight:700;margin:6px 0 4px;color:#4b2fd6}.g-steps{margin:0 0 8px;padding-inline-start:26px}.g-steps li{margin:6px 0;line-height:1.5}
.g-e{font-size:1.5em;margin-inline-end:8px;vertical-align:middle}.g-say{border:none;background:none;cursor:pointer;font-size:1em;padding:0 6px}
.ghint{margin:10px 0;padding:10px 14px;border-radius:14px;background:#fff6db;border:2px solid #ffd36b}
.gfull{margin:10px 0;padding:12px 14px;border-radius:14px;background:#eefaf3;border:2px solid #8fd6ae}.g-ans{font-weight:700;margin-top:6px}
.g-right{outline:4px solid #1faa6b!important;outline-offset:2px;animation:gpulse 1s ease-in-out 3}
@keyframes gpulse{50%{transform:scale(1.06)}}
body.kid-big .gbox,body.kid-big .ghint,body.kid-big .gfull{font-size:24px}body.kid-big .g-e{font-size:1.8em}`;
  const s = document.createElement("style"); s.textContent = css; (document.head || document.documentElement).appendChild(s);
})();

/* המורה המדברת (דוגמה, 25.12.2026). דמות קבועה שמלווה את השיעור: בועת דיבור עם הטקסט, והקראה בקול.
   כל המשפטים נכתבים מראש בקובץ השיעור (שדה teacher, ובכל שאלה: say, right, wrong). אין כאן שיחה חיה ואין שרת.
   שימוש: Teacher.mount(host, {name, face, speak}); Teacher.say("...") מציג ומקריא; Teacher.show("...") מציג בלי קול. */
const Teacher = (() => {
  let el = null, o = {}, last = "", muted = false, timer = null;
  const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function mount(host, opt) {
    o = opt || {}; if (!host) return;
    host.innerHTML = `<div class="tch" role="status" aria-live="polite">
      <button type="button" class="tch-face" aria-label="הקראה חוזרת">${o.face || "👩‍🏫"}</button>
      <div class="tch-body"><div class="tch-name">${E(o.name || "")}</div><div class="tch-text"></div></div>
      <button type="button" class="tch-mute" aria-label="השתקה">🔊</button></div>`;
    el = host.querySelector(".tch");
    el.querySelector(".tch-face").onclick = el.querySelector(".tch-body").onclick = () => speak(last);
    el.querySelector(".tch-mute").onclick = e => {
      muted = !muted; e.currentTarget.textContent = muted ? "🔇" : "🔊";
      if (muted && "speechSynthesis" in window) speechSynthesis.cancel();
    };
  }
  function speak(t) {
    if (!t || muted || !o.speak) return;
    o.speak(t);
    if (!el) return;
    el.classList.add("talk"); clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove("talk"), Math.min(12000, 900 + t.length * 95));
  }
  function show(t) {
    if (!el || !t) return; last = t;
    const x = el.querySelector(".tch-text"); x.textContent = t;
    el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
  }
  function say(t) { if (!t) return; show(t); speak(t) }
  return { mount, say, show, speak, get muted() { return muted } };
})();
(() => {
  const css = `.tch{display:flex;align-items:center;gap:14px;background:var(--card,#fff);border:3px solid #7c5cff;border-radius:22px;padding:12px 16px;margin:0 0 16px;position:sticky;top:8px;z-index:5;box-shadow:0 6px 18px rgba(76,47,214,.15)}
.tch-face{flex:none;width:72px;height:72px;border-radius:50%;border:3px solid #7c5cff;background:#f4f0ff;font-size:40px;line-height:1;cursor:pointer}
.tch.talk .tch-face{animation:tchtalk .45s ease-in-out infinite}
@keyframes tchtalk{50%{transform:scale(1.08) rotate(-4deg)}}
.tch.pop .tch-body{animation:tchpop .35s ease-out}
@keyframes tchpop{from{opacity:.2;transform:translateY(6px)}to{opacity:1;transform:none}}
.tch-body{flex:1;cursor:pointer;min-width:0}
.tch-name{font-size:16px;font-weight:700;color:#4b2fd6}
.tch-text{font-size:24px;line-height:1.55;font-weight:500}
.tch-mute{flex:none;border:none;background:none;font-size:26px;cursor:pointer;padding:6px}
.revtag{display:inline-block;background:#e6f4ff;color:#0b5cab;border:2px solid #8cc4ff;font-weight:700;font-size:20px;padding:4px 14px;border-radius:99px;margin-bottom:10px}
.asks{display:flex;flex-direction:column;gap:10px;margin:12px 0}
.ask{font:inherit;font-size:22px;line-height:1.5;padding:12px 16px;border-radius:16px;border:2px solid #8cc4ff;background:#e6f4ff;color:#0b3d6b;cursor:pointer;text-align:right}
@media (max-width:600px){.tch-face{width:56px;height:56px;font-size:30px}.tch-text{font-size:21px}}`;
  const s = document.createElement("style"); s.textContent = css; (document.head || document.documentElement).appendChild(s);
})();

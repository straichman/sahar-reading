/* תשובה מספרית: רק ספרות ורק תשובה אחת (עמית, 02.01.2027). data-max = מספר הספרות בשאלה, אחרת עד 3. */
(()=>{const Q='input[inputmode=numeric]';
const clean=f=>{let v=f.value.replace(/\D/g,'');const h=v.length/2;
 if(v.length>=4&&v.length%2===0&&v.slice(0,h)===v.slice(h))v=v.slice(0,h);
 v=v.slice(0,+f.dataset.max||3);if(v!==f.value)f.value=v};
document.addEventListener('input',e=>{if(e.target.matches&&e.target.matches(Q))clean(e.target)},true);
/* לחיצה על התיבה מסמנת את התשובה הקודמת, כדי שהקלדה חדשה תחליף אותה */
const sel=e=>{const f=e.target;if(f.matches&&f.matches(Q))setTimeout(()=>{try{f.select()}catch(x){}},0)};
document.addEventListener('focus',sel,true);document.addEventListener('click',sel,true);
})();

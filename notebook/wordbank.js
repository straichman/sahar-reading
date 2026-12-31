/* מחסן מילים בחדר העברית (עמית, 31.12.2026). נטען תמיד, פועל רק כשיש DATA.wb. */
window.WordBank=(B,A)=>{
const {S,save,esc,addEff,say}=A;
const W=S.wb||(S.wb={fill:{},bad:{},sel:'',help:0,msg:''});
const N=B.answers.length;
const css=document.createElement('style');css.textContent=`
.wb-grid{display:grid;grid-template-columns:minmax(0,1fr) 210px;gap:12px;align-items:start}
.wb-bank{position:sticky;top:8px;border:4px solid var(--violet);border-radius:18px;padding:10px;background:var(--card);z-index:3}
.wb-bank b{display:block;text-align:center;font-size:20px;margin-bottom:6px}
.wb-words{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.wb-words button{min-height:48px;padding:2px 12px;border-radius:12px;border:3px solid var(--line);background:var(--bg);font-weight:800;font-size:21px}
.wb-words button.sel{background:var(--blue);border-color:var(--blue);color:#fff}
.wb-words button.used{opacity:.4;text-decoration:line-through}
.wb-text{font-size:22px;line-height:2.6}
.wb-gap{min-width:120px;min-height:46px;border:3px dashed var(--violet);border-radius:12px;background:transparent;font-weight:800;font-size:21px;padding:0 8px}
.wb-gap.ok{border-style:solid;border-color:var(--ok);background:light-dark(#e3f7ee,#123d2c)}
@media (max-width:640px){.wb-grid{grid-template-columns:minmax(0,1fr)}.wb-bank{order:-1;top:0}.wb-words button{font-size:18px;min-height:42px;padding:0 8px}.wb-text{font-size:20px}.wb-gap{min-width:96px}}`;
document.head.appendChild(css);

const count=()=>{let ok=0;for(let k=0;k<N;k++)if(W.fill[k])ok++;return {n:N,ok,l:0}};
function html(){
 let k=0;
 const sents=B.sentences.map(s=>'<div>'+s.split('___').map((part,j,all)=>{
   if(j===all.length-1)return esc(part);
   const i=k++;return esc(part)+'<button class="wb-gap'+(W.fill[i]?' ok':'')+'" data-wbb="'+i+'" aria-label="מקום למילה"'+(W.fill[i]?' disabled':'')+'>'+esc(W.fill[i]||'')+'</button>'}).join('')+'</div>').join('');
 const used=Object.values(W.fill);
 const words=B.word_bank.map(w=>'<button data-wbw="'+esc(w)+'" class="'+(used.includes(w)?'used':W.sel===w?'sel':'')+'"'+(used.includes(w)?' disabled':'')+'>'+esc(w)+'</button>').join('');
 const steps=B.hints.slice(0,W.help).map((t,j)=>'<li><b>שָׁלָב '+(j+1)+':</b> '+esc(t)+'</li>').join('');
 const done=count().ok===N;
 return '<div class="q'+(done?' done-ok':'')+'" id="wb"><div class="qn"><span>'+esc(B.bank_title)+' · '+esc(B.title)+'</span><button class="say" data-wbs="1">הַקְשֵׁב</button></div>'+
  '<p>'+esc(B.instruction)+'</p><p>לוֹחֲצִים עַל מִלָּה, וְאָז עַל הַמָּקוֹם שֶׁלָּהּ.</p><div class="wb-grid"><div class="wb-text">'+sents+'</div>'+
  '<div class="wb-bank"><b>'+esc(B.bank_title)+'</b><div class="wb-words">'+words+'</div></div></div>'+
  (!done&&W.help<B.hints.length?'<button class="help" data-wbh="1">עֶזְרָה בְּשָׁלָבִים</button>':'')+'<ul class="steps">'+steps+'</ul>'+
  (done?'<div class="fb ok">כָּל הַכָּבוֹד! הִשְׁלַמְתָּ אֶת כָּל הַמִּשְׁפָּטִים.</div>':W.msg?'<div class="fb">'+esc(W.msg)+'</div>':'')+'</div>'}
const redraw=()=>{const el=document.getElementById('wb');if(el)el.outerHTML=html()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.wbw!=null){W.sel=W.sel===d.wbw?'':d.wbw;W.msg='';save();redraw()}
 else if(d.wbb!=null){const i=+d.wbb;
  if(!W.sel){W.msg='קֹדֶם בּוֹחֲרִים מִלָּה מֵהַמַּחְסָן.';save();redraw();return}
  addEff(1);
  if(W.sel===B.answers[i]){W.fill[i]=W.sel;W.sel='';W.msg='';addEff(2);if(count().ok===N)say('כָּל הַכָּבוֹד!')}
  else{W.bad[i]=(W.bad[i]||0)+1;W.sel='';W.msg='כִּמְעַט! נַסֵּה מִלָּה אַחֶרֶת.';if(W.help<1)W.help=1}
  save();redraw()}
 else if(d.wbh){if(W.help<B.hints.length){W.help++;addEff(1);redraw()}}
 else if(d.wbs){A.speak(B.sentences.join(' ').replace(/___/g,'מָה'))}
});
function lines(){let k=0;const out=[];B.sentences.forEach(s=>{const n=s.split('___').length-1;for(let j=0;j<n;j++){const i=k++,f=W.fill[i];
  out.push('מחסן מילים '+(i+1)+'. '+(f?'✓'+(W.bad[i]?' [אחרי ניסיון נוסף]':''):'✗')+(W.help?' [עזרה: '+W.help+' שלבים]':'')+(f?'':' '+s+' → (ריק)'))}});return out}
return {html,lines,count};
};

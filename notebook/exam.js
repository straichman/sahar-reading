/* תרגול למבדק בחשבון בתוך המחברת (עמית, 31.12.2026). נטען רק כשיש DATA.exam, ומחליף את חדר החשבון. */
window.Exam=(B,A)=>{
const {S,save,esc,addEff,rerenderHead,say}=A;
const Q=B.questions,ST=B.stations;
S.xs=S.xs||0;
const st=i=>S.q['x'+i]||(S.q['x'+i]={tries:0,help:0,res:'',v:{},bad:{}});
const ltr=h=>'<span class="xl" dir="ltr">'+h+'</span>';
const rtl=t=>'<bdi dir="rtl">'+esc(t)+'</bdi>';
const bare=t=>String(t||'').replace(/[^א-ת]/g,'');
const css=document.createElement('style');css.textContent=`
.xl{direction:ltr;unicode-bidi:isolate;display:inline-flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:flex-end}
.x-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:12px 0;font-size:26px;font-weight:800}
.x-row input,.x-line input{width:84px;height:56px;font:inherit;font-size:26px;font-weight:800;text-align:center;border-radius:14px;border:3px solid var(--line);background:var(--bg);color:var(--ink);padding:0 4px}
.x-row input.name{width:150px}
.q input.ok,.q button.ok{border-color:var(--ok);background:light-dark(#e3f7ee,#123d2c)}
.q input.no,.q button.no{border-color:var(--bad)}
.x-chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
.x-chips button{min-height:54px;min-width:64px;padding:4px 14px;border-radius:14px;border:3px solid var(--line);background:var(--bg);font-weight:800;font-size:22px}
.x-chips button.sel{border-color:var(--blue);background:light-dark(#dfe7ff,#27357a)}
.x-line{display:grid;direction:ltr;text-align:center;font-weight:800;font-size:20px;margin:12px 0}
.x-line .tk{height:26px;background:linear-gradient(var(--ink),var(--ink)) center/3px 100% no-repeat,linear-gradient(var(--ink),var(--ink)) center/100% 3px no-repeat}
.x-line .lb{min-height:52px;padding-top:4px}
.x-line input{width:100%;height:48px;font-size:18px;padding:0}
.x-line .tk.end{position:relative}.x-line .tk.end::after{content:'▶';position:absolute;right:-8px;top:0;line-height:26px;font-size:15px}
.x-svg{direction:ltr;display:block;max-width:100%;height:auto;margin:10px auto;color:var(--ink)}
.x-st{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}
.x-st button{flex:1 1 130px;min-height:52px;border-radius:14px;border:3px solid var(--line);background:var(--card);font-weight:800}
.x-st button[aria-current=true]{border-color:var(--blue)}
@media (max-width:520px){.x-row{font-size:21px;gap:6px}.x-row .xl{gap:3px}.x-row input{width:46px;height:48px;font-size:21px;border-width:2px}.x-row input.name{width:140px}.x-line{font-size:17px}.x-line input{font-size:16px;border-width:2px}}
.x-stop{background:var(--sun);color:#1b1f3b;border-radius:20px;padding:16px;font-size:22px;font-weight:800;margin-bottom:12px}`;
document.head.appendChild(css);

/* שדה: מזהה k בתוך השאלה i */
function inp(i,k,cls,mode){const s=st(i),done=!!s.res;
 return '<input data-xf="'+i+'|'+k+'" value="'+esc(s.v[k]||'')+'" class="'+(cls||'')+' '+(s.tries?(s.bad[k]?'no':'ok'):'')+'" aria-label="תשובה" autocomplete="off" '+(mode==='text'?'':'inputmode="numeric" ')+(done?'disabled':'')+'>'}
function chips(i,k,list,multi){const s=st(i),cur=s.v[k]||(multi?[]:'');
 return '<div class="x-chips">'+list.map(([val,lab])=>{const on=multi?cur.includes(val):cur===val;
  return '<button data-xc="'+i+'|'+k+'|'+(multi?1:0)+'" data-val="'+esc(val)+'" class="'+(on?'sel '+(s.tries?(s.bad[k]?'no':'ok'):''):'')+'"'+(s.res?' disabled':'')+'>'+lab+'</button>'}).join('')+'</div>'}

function chart(c){const W=360,H=270,x0=34,y0=230,uh=26,bw=50,gap=(W-x0-10)/c.bars_left_to_right.length;
 let h='<svg class="x-svg" width="'+W+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="דיאגרמת עמודות" style="font-weight:700;font-size:14px">';
 for(let v=c.y_min;v<=c.y_max;v+=c.y_step){const y=y0-v*uh;h+='<line x1="'+x0+'" x2="'+(W-4)+'" y1="'+y+'" y2="'+y+'" stroke="currentColor" opacity=".25"/><text x="'+(x0-8)+'" y="'+(y+5)+'" text-anchor="end" fill="currentColor">'+v+'</text>'}
 c.bars_left_to_right.forEach((b,j)=>{const x=x0+j*gap+(gap-bw)/2;h+='<rect x="'+x+'" y="'+(y0-b.value*uh)+'" width="'+bw+'" height="'+(b.value*uh)+'" fill="#4f7cff"/><text x="'+(x+bw/2)+'" y="'+(y0+22)+'" text-anchor="middle" direction="rtl" fill="currentColor">'+b.label+'</text>'});
 return h+'</svg>'}
function ruler(m){const u=26,n=m.ruler_cm,W=(n+.5)*u,x=c=>6+c*u,L=x(m.length_cm)-x(0);
 let h='<svg class="x-svg" width="'+(W+8)+'" viewBox="0 0 '+(W+8)+' 96" role="img" aria-label="ציור מעל סרגל">';
 const a=x(0),e=x(m.length_cm);
 if(m.object==='pencil')h+='<rect x="'+a+'" y="10" width="'+(L-18)+'" height="20" fill="#ffc83d" stroke="#1b1f3b"/><path d="M'+(e-18)+' 10 L'+e+' 20 L'+(e-18)+' 30Z" fill="#e8c39e" stroke="#1b1f3b"/>';
 else if(m.object==='scarf')h+='<rect x="'+a+'" y="10" width="'+L+'" height="22" fill="#e0483d"/><path d="M'+(a+14)+' 10v22M'+(a+L/2)+' 10v22M'+(e-14)+' 10v22" stroke="#fff" stroke-width="7"/>';
 else if(m.object==='brush')h+='<rect x="'+a+'" y="15" width="'+(L*.6)+'" height="11" rx="4" fill="#b7791f"/><rect x="'+(a+L*.6)+'" y="13" width="'+(L*.15)+'" height="15" fill="#aab"/><path d="M'+(a+L*.75)+' 13 L'+e+' 21 L'+(a+L*.75)+' 28Z" fill="#1b1f3b" stroke="currentColor"/>';
 else h+='<path d="M'+a+' 22H'+e+'M'+a+' 12v20M'+e+' 12v20" stroke="currentColor" stroke-width="4" fill="none"/>';
 h+='<rect x="0" y="40" width="'+(W+8)+'" height="50" rx="6" fill="#fff4cf"/>';
 for(let c=0;c<=n;c++)h+='<path d="M'+x(c)+' 40v16" stroke="#1b1f3b" stroke-width="2"/><text x="'+x(c)+'" y="76" text-anchor="middle" font-size="12" font-weight="700" fill="#1b1f3b">'+c+'</text>';
 return h+'</svg>'}
function shape(p){const u=26,s=p.sides,num=p.sides_with_number;let pts,w,hh;
 if(p.shape==='triangle'){const b=s.bottom,l=s.left,r=s.right,ax=(l*l-r*r+b*b)/(2*b),ay=Math.sqrt(l*l-ax*ax);w=b;hh=ay;pts=[[ax,0],[b,ay],[0,ay]];pts={right:[pts[0],pts[1]],bottom:[pts[1],pts[2]],left:[pts[2],pts[0]]}}
 else{const top=s.top,bot=s.bottom,dx=(bot-top)/2;hh=Math.sqrt(s.left*s.left-dx*dx);w=Math.max(top,bot);const tx=(w-top)/2,bx=(w-bot)/2;
  const tl=[tx,0],tr=[tx+top,0],br=[bx+bot,hh],bl=[bx,hh];pts={top:[tl,tr],right:[tr,br],bottom:[br,bl],left:[bl,tl]}}
 const pad=28,W=w*u+pad*2,H=hh*u+pad*2,X=v=>pad+v*u;const keys=Object.keys(pts);
 let h='<svg class="x-svg" width="'+W+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="צורה"><path d="M'+keys.map(k=>X(pts[k][0][0])+' '+X(pts[k][0][1])).join(' L')+'Z" fill="rgba(79,124,255,.18)" stroke="currentColor" stroke-width="3"/>';
 const cx=w/2,cy=p.shape==='triangle'?hh*2/3:hh/2;
 num.forEach(k=>{const [a,b]=pts[k],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;let nx=-(b[1]-a[1]),ny=b[0]-a[0],d=Math.hypot(nx,ny);nx/=d;ny/=d;if((mx-cx)*nx+(my-cy)*ny<0){nx=-nx;ny=-ny}
  h+='<text x="'+(X(mx)+nx*15)+'" y="'+(X(my)+ny*15+6)+'" text-anchor="middle" font-size="18" font-weight="800" fill="currentColor">'+s[k]+'</text>'});
 return h+'</svg>'}

/* לכל סוג: הגוף, ורשימת המפתחות עם בדיקה */
function body(i){const q=Q[i];let h='';
 switch(q.type){
  case 'a1':{let k=0;h='<div class="x-row">'+ltr(q.sequence.map(v=>v===null?inp(i,'s'+(k++)):'<span>'+v+'</span>').join('<span>,</span>'))+'</div>';break}
  case 'a2':case 'a3':h=q.parts.map((p,j)=>'<div class="x-row"><span>'+esc(p.words)+':</span>'+inp(i,'p'+j)+'</div>').join('');break;
  case 'a4':h=q.parts.map((p,j)=>'<div class="x-row"><span>'+esc(p.text)+':</span>'+inp(i,'p'+j)+'</div>').join('');break;
  case 'a5':{let k=0;h=q.parts.map(p=>'<div class="x-row">'+ltr(p.chain_ltr.map(v=>v===null?inp(i,'c'+(k++)):'<span>'+v+'</span>').join('<span>&lt;</span>'))+'</div>').join('');break}
  case 'a6':{const n=q.number_line;let top='',bot='',b=0;for(let v=n.min;v<=n.max;v+=n.step){top+='<div class="tk'+(v+n.step>n.max?' end':'')+'"></div>';bot+='<div class="lb">'+(n.boxes.includes(v)?inp(i,'n'+(b++)):n.labels.includes(v)?v:'')+'</div>'}
   h='<div class="x-line" style="grid-template-columns:repeat('+n.ticks+',minmax(0,1fr))">'+top+bot+'</div>';break}
  case 'a7':h=q.parts.map((p,j)=>'<div class="x-row">'+ltr(rtl(p.left)+'<span>'+(st(i).v['p'+j]?esc(st(i).v['p'+j]):'?')+'</span>'+rtl(p.right))+'</div>'+chips(i,'p'+j,q.signs.map(g=>[g,'<bdi dir="ltr">'+esc(g)+'</bdi>']))).join('');break;
  case 'a8':h='<div class="x-row">'+ltr(q.numbers.map(v=>'<span>'+v+'</span>').join('<span>·</span>'))+'</div>'+q.parts.map((p,j)=>'<p><b>'+esc(p.description)+'</b></p>'+chips(i,'p'+j,q.numbers.map(v=>[String(v),v]),true)).join('');break;
  case 'a9':h='<div class="x-row"><span>תְּשׁוּבָה:</span>'+inp(i,'a')+'</div>';break;
  case 'a10':h=q.parts.map((p,j)=>'<div class="x-row">'+ltr('<span>'+p.left+'</span><span>'+(p.op==='-'?'−':'+')+'</span><span>'+p.right+'</span><span>=</span>'+inp(i,'p'+j))+'</div>').join('');break;
  case 'a11':h=[0,1].map(j=>'<div class="x-row">'+ltr(inp(i,'a'+j)+'<span>+</span>'+inp(i,'b'+j)+'<span>= '+q.target+'</span>')+'</div>').join('');break;
  case 'a12':h='<ul style="font-size:22px">'+q.items.map(t=>'<li><b>'+esc(t.name)+'</b>: <bdi dir="ltr">'+t.price+' ₪</bdi></li>').join('')+'</ul>'+chips(i,'a',q.items.map(t=>[t.name,esc(t.name)]),true);break;
  case 'a13':h='<p style="text-align:center"><b>'+esc(q.title)+'</b></p>'+chart(q.chart)+q.parts.map((p,j)=>'<p><b>'+esc(p.text)+'</b></p>'+(p.kind==='find'?chips(i,'p'+j,q.chart.bars_left_to_right.map(b=>[b.label,esc(b.label)])):'<div class="x-row">'+inp(i,'p'+j)+'</div>')).join('');break;
  case 'g1':case 'g2':h=ruler(q.measure)+'<div class="x-row"><span>'+esc(q.complete.split('___')[0])+'</span>'+inp(i,'a')+'<span>'+esc(q.complete.split('___')[1]||'')+'</span></div>';break;
  case 'g3':h=q.parts.map((p,j)=>{const n=Object.keys(p.sides).length;return '<p><b>צוּרָה '+esc(p.letter)+'</b></p>'+shape(p)+'<div class="x-row"><span>תַּרְגִּיל:</span>'+ltr(Array.from({length:n},(_,k)=>inp(i,'s'+j+'_'+k)).join('<span>+</span>')+'<span>=</span>'+inp(i,'t'+j))+'</div><div class="x-row"><span>שֵׁם הַצּוּרָה:</span>'+inp(i,'m'+j,'name','text')+'</div>'}).join('');break;
 }
 return h}

const num=v=>/^\s*\d+\s*$/.test(v||'')?+v:NaN;
const sameSet=(a,b)=>a.length===b.length&&[...a].map(String).sort().join()===[...b].map(String).sort().join();
/* מחזיר {מפתח: נכון?} */
function grade(i){const q=Q[i],v=st(i).v,r={};
 switch(q.type){
  case 'a1':q.answer.forEach((a,k)=>r['s'+k]=num(v['s'+k])===a);break;
  case 'a2':case 'a3':q.parts.forEach((p,j)=>r['p'+j]=num(v['p'+j])===p.answer);break;
  case 'a4':q.parts.forEach((p,j)=>r['p'+j]=[...p.accept,...(p.accept_repeated_digit||[])].includes(num(v['p'+j])));break;
  case 'a5':{let k=0;q.parts.forEach(p=>{const keys=[],c=p.chain_ltr.map(x=>x===null?(keys.push('c'+k),num(v['c'+(k++)])):x);
   const ok=c.every((x,n)=>Number.isInteger(x)&&(n===0||c[n-1]<x));keys.forEach(key=>r[key]=ok)});break}
  case 'a6':q.number_line.boxes.forEach((a,k)=>r['n'+k]=num(v['n'+k])===a);break;
  case 'a7':q.parts.forEach((p,j)=>r['p'+j]=v['p'+j]===p.answer);break;
  case 'a8':q.parts.forEach((p,j)=>r['p'+j]=sameSet(v['p'+j]||[],p.answer));break;
  case 'a9':case 'g1':case 'g2':r.a=num(v.a)===q.answer;break;
  case 'a10':q.parts.forEach((p,j)=>r['p'+j]=num(v['p'+j])===p.answer);break;
  case 'a11':{const P=[0,1].map(j=>[num(v['a'+j]),num(v['b'+j])]);P.forEach((p,j)=>r['a'+j]=r['b'+j]=p[0]+p[1]===q.target);
   if(P[0][0]+P[0][1]===q.target&&sameSet(P[0],P[1]))r.a1=r.b1=false;break}
  case 'a12':r.a=sameSet(v.a||[],q.answer);break;
  case 'a13':q.parts.forEach((p,j)=>r['p'+j]=p.kind==='find'?v['p'+j]===p.answer:num(v['p'+j])===p.answer);break;
  case 'g3':q.parts.forEach((p,j)=>{const sides=Object.values(p.sides),got=sides.map((_,k)=>num(v['s'+j+'_'+k])),ok=sameSet(got,sides);
   got.forEach((_,k)=>r['s'+j+'_'+k]=ok);r['t'+j]=num(v['t'+j])===p.perimeter_cm;r['m'+j]=[p.name,...p.accept_names].map(bare).includes(bare(v['m'+j]))});break;
 }
 return r}
const filled=i=>Object.keys(grade(i)).every(k=>{const x=st(i).v[k];return Array.isArray(x)?x.length:String(x||'').trim()});

function right(i){const q=Q[i],J=a=>a.join(' , ');
 switch(q.type){
  case 'a1':return J(q.full);
  case 'a2':case 'a3':return J(q.parts.map(p=>p.answer));
  case 'a4':return 'לְמָשָׁל: '+J(q.parts.map(p=>p.accept[0]));
  case 'a5':{return 'לְמָשָׁל: '+q.parts.map(p=>{let k=0;return p.chain_ltr.map(x=>x===null?p.example[k++]:x).join(' < ')}).join(' | ')}
  case 'a6':return J(q.answer);
  case 'a7':return q.parts.map(p=>p.left+' '+p.answer+' '+p.right).join(' | ');
  case 'a8':return q.parts.map(p=>p.description+': '+J(p.answer)).join(' | ');
  case 'a9':return q.exercise;
  case 'a10':return q.parts.map(p=>p.left+' '+p.op+' '+p.right+' = '+p.answer).join(' | ');
  case 'a11':return 'לְמָשָׁל: '+q.example.map(p=>p[0]+' + '+p[1]+' = '+q.target).join(' | ');
  case 'a13':return J(q.parts.map(p=>p.answer));
  case 'g3':return q.parts.map(p=>p.name+': '+p.exercise).join(' | ');
  default:return Array.isArray(q.answer)?J(q.answer):String(q.answer)}}

function card(i){const q=Q[i],s=st(i);
 const text=q.lines?q.lines.map(esc).join('<br>'):esc(q.text);
 const steps=q.hints.slice(0,s.help).map((t,j)=>'<li><b>שָׁלָב '+(j+1)+':</b> '+esc(t)+'</li>').join('');
 let fb='';
 if(s.res==='ok')fb='<div class="fb ok">'+(s.tries===1?'כָּל הַכָּבוֹד! צָדַקְתָּ בַּנִּסָּיוֹן הָרִאשׁוֹן.':'יָפֶה מְאוֹד! לֹא וִיתַּרְתָּ וּמָצָאתָ.')+'</div>';
 else if(s.res==='learn')fb='<div class="fb">הַיּוֹם לָמַדְנוּ אֶת זֶה בְּיַחַד. הִנֵּה הַתְּשׁוּבָה:</div><div class="exp"><bdi dir="'+(/[א-ת]/.test(right(i))?'rtl':'ltr')+'">'+esc(right(i))+'</bdi></div>';
 else if(s.msg)fb='<div class="fb bad">'+esc(s.msg)+'</div>';
 return '<div class="q '+(s.res==='ok'?'done-ok':s.res==='learn'?'done-learn':'')+'" id="q-x'+i+'"><div class="qn"><span>שְׁאֵלָה '+q.n+' · '+esc(B.types[q.type])+'</span><button class="say" data-say="x'+i+'">הַקְשֵׁב</button></div><div class="sent">'+text+'</div>'+body(i)+
  (s.res?'':'<button class="go" data-xgo="'+i+'">בְּדִיקָה</button> '+(s.help<q.hints.length?'<button class="help" data-xh="'+i+'">עֶזְרָה בְּשָׁלָבִים</button>':''))+'<ul class="steps">'+steps+'</ul>'+fb+'</div>'}
function redraw(i){const el=document.getElementById('q-x'+i);el.outerHTML=card(i);stop()}
const idx=n=>Q.map((q,i)=>q.station===n?i:-1).filter(i=>i>=0);
function stop(){const s=ST[S.xs],el=document.getElementById('x-stop');if(!el)return;
 const done=idx(s.n).every(i=>st(i).res),more=S.xs<ST.length-1;
 el.innerHTML=(done?'<div class="x-stop">'+esc(s.stop_text)+'</div>':'')+(more?'<button class="next" style="background:var(--violet)" data-xs="'+(S.xs+1)+'">לַתַּחֲנָה הַבָּאָה: '+esc(ST[S.xs+1].name)+'</button>':'')+(done||!more?A.nextBtn():'')}
function draw(el){const s=ST[S.xs];
 el.innerHTML=rerenderHead()+'<div class="x-st">'+ST.map((x,j)=>{const l=idx(x.n),d=l.filter(i=>st(i).res).length;return '<button data-xs="'+j+'" aria-current="'+(j===S.xs)+'">תַּחֲנָה '+x.n+': '+esc(x.name)+'<br>'+d+'/'+l.length+'</button>'}).join('')+'</div>'+idx(s.n).map(card).join('')+'<div id="x-stop"></div>';stop()}

document.addEventListener('input',e=>{const f=e.target.dataset&&e.target.dataset.xf;if(!f)return;const [i,k]=f.split('|');st(+i).v[k]=e.target.value;save()});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.xs!=null){S.xs=+d.xs;save();draw(document.getElementById('r2'));document.getElementById('nav').scrollIntoView({behavior:'smooth'})}
 else if(d.xc){const [i,k,m]=d.xc.split('|'),s=st(+i);if(s.res)return;
  if(+m){const c=s.v[k]||[];s.v[k]=c.includes(d.val)?c.filter(x=>x!==d.val):[...c,d.val]}else s.v[k]=d.val;
  delete s.bad[k];save();redraw(+i)}
 else if(d.xh!=null){const s=st(+d.xh);if(s.help<Q[+d.xh].hints.length){s.help++;addEff(1);redraw(+d.xh)}}
 else if(d.xgo!=null){const i=+d.xgo,s=st(i),q=Q[i];if(s.res)return;
  if(!filled(i)){s.msg='עוֹד לֹא מִלֵּאתָ הַכֹּל.';redraw(i);return}
  const r=grade(i);
  /* a11: אותו זוג בסדר הפוך נכון בחשבון, מבקשים זוג אחר בלי להוריד נקודה */
  if(q.type==='a11'&&!r.a1&&+s.v.a0+(+s.v.b0)===q.target&&+s.v.a1+(+s.v.b1)===q.target){s.msg='נָכוֹן! עַכְשָׁו כְּתֹב זוּג שׁוֹנֶה לְגַמְרֵי.';redraw(i);return}
  s.bad={};Object.keys(r).forEach(k=>{if(!r[k])s.bad[k]=1});
  s.tries++;addEff(1);s.first=s.first||(Object.keys(s.bad).length?JSON.stringify(s.v):'');
  if(!Object.keys(s.bad).length){s.res='ok';s.msg='';addEff(2)}
  else if(s.tries===1){if(s.help<1)s.help=1;s.msg='כִּמְעַט! קִבַּלְתָּ רֶמֶז. תַּקֵּן אֶת מָה שֶׁמְּסֻמָּן בְּאָדֹם.'}
  else{s.res='learn';s.help=q.hints.length;s.msg=''}
  save();redraw(i);say(s.res==='ok'?'כָּל הַכָּבוֹד!':s.res==='learn'?'בּוֹא נִרְאֶה אֶת הַתְּשׁוּבָה בְּיַחַד.':q.hints[0])}
});

const wrote=i=>Object.values(st(i).v).map(x=>Array.isArray(x)?x.join('+'):x).filter(Boolean).join(' ; ');
function lines(){return Q.map((q,i)=>{const s=st(i),ok=s.res==='ok';
  return 'חשבון '+q.n+' ('+B.types[q.type]+'). '+(ok?'✓'+(s.tries>1?' [אחרי רמז]':''):'✗')+(s.help?' [עזרה: '+s.help+' שלבים]':'')+
   (ok?'':' '+q.text.slice(0,60)+(s.res==='learn'?' [אחרי הסבר] כתב: '+wrote(i)+' (נכון: '+right(i)+')':' → (ריק)'))})}
function count(){const n=Q.length;let ok=0,l=0;Q.forEach((q,i)=>{const r=st(i).res;if(r==='ok')ok++;else if(r==='learn')l++});return {n,ok,l}}
return {draw,lines,count,say:Q.map(q=>({q:q.lines?q.lines.join(' '):q.text}))};
};

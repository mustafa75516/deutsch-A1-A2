const app=document.getElementById('app'),K='deutsch-a1a2-v1',DAY=864e5,IV=[0,1,3,7,14,30,60];
let S;try{S=JSON.parse(localStorage.getItem(K))}catch(e){}S=S||{box:{},best:{}};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const isN=w=>/^(der|die|das) /.test(w),esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const cards=c=>(c?[c]:CH).flatMap(h=>h.v.map((r,i)=>{const[d,e]=r.split('|');return{k:h.id+':'+i,d,e,c:h.id}}));
const ch=id=>CH.find(c=>c.id==id),due=()=>cards().filter(x=>S.box[x.k]&&S.box[x.k].due<=Date.now());
function say(t){try{const u=new SpeechSynthesisUtterance(t.replace(/^(der|die|das) /,m=>m));u.lang='de-DE';u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
let V={n:'home'};const go=v=>{V=v;draw();scrollTo(0,0)};
const draw=()=>{app.innerHTML=({home,chap,fc,quiz,type}[V.n])()};
const back=(to)=>`<button class="b" onclick="go(${to})">← Back</button>`;
function home(){return`<h1>Deutsch A1–A2</h1><p class=mu>Follows the Netzwerk neu chapter syllabus (CEFR A1 → A2).</p><button class="b p" onclick="startReview()">Review due cards (${due().length})</button>`+['A1','A2'].map(l=>`<h2>${l}</h2>`+CH.filter(c=>c.l==l).map(c=>`<div class=card onclick="go({n:'chap',c:'${c.id}'})"><b>${c.n}. ${c.t}</b><div class=mu>${c.g}</div><div class=mu>${c.v.length?c.v.length+' words · '+c.x.length+' gap-fills':'content coming soon'}${S.best[c.id]!=null?' · best '+S.best[c.id]+'%':''}</div></div>`).join('')).join('')}
function chap(){const c=ch(V.c),has=c.v.length;return`${back("{n:'home'}")}<h1>${c.l} · ${c.n}. ${c.t}</h1><p class=mu>${c.g}</p>`+(c.tip?`<div class=card><b>Grammar</b><p>${c.tip}</p></div>`:'')+(has?`<button class="b p" onclick="startFC('${c.id}')">Flashcards</button><button class="b p" onclick="startQuiz('${c.id}')">Quiz (10 questions)</button><button class="b p" onclick="startType('${c.id}')">Typing practice</button><h2>Word list</h2>`+cards(c).map(x=>`<div class=row><span>${esc(x.d)}</span><span class=mu>${esc(x.e)}</span></div>`).join(''):'<p class=mu>Words and exercises for this chapter are coming in the next update.</p>')}
// Flashcards (Leitner spaced repetition)
const startFC=id=>go({n:'fc',q:shuf(cards(ch(id))),f:0,c:id});
const startReview=()=>{const q=shuf(due());q.length?go({n:'fc',q,f:0,c:null}):alert('Nothing due right now. Study a chapter first!')};
function fc(){const x=V.q[0],bk=V.c?`{n:'chap',c:'${V.c}'}`:"{n:'home'}";if(!x)return`${back(bk)}<div class=card><h2>Session complete 🎉</h2></div>`;
return`${back(bk)}<div class=mu>${V.q.length} left</div><div class="card big" onclick="V.f=1;draw()"><h2>${esc(V.f?x.e:x.d)}</h2>${V.f?`<p>${esc(x.d)}</p>`:'<p class=mu>tap to reveal</p>'}<button class=b onclick="event.stopPropagation();say('${x.d.replace(/'/g,"\\'")}')">🔊</button></div>`+(V.f?`<button class="b bad" onclick="rate(0)">Again</button><button class="b ok" onclick="rate(1)">Got it</button>`:'')}
function rate(g){const x=V.q.shift(),s=S.box[x.k]||{b:0};s.b=g?Math.min(s.b+1,6):1;s.due=g?Date.now()+IV[s.b]*DAY:Date.now();S.box[x.k]=s;if(!g)V.q.push(x);save();V.f=0;draw()}
// Quiz
function mkQ(c){const Vc=cards(c),all=cards(),q=[],P=Vc.length>5?Vc:all,pk=(a,k)=>shuf([...new Set(P.map(x=>x[k]).filter(x=>x!=a))]).slice(0,3);
Vc.forEach(v=>{q.push({p:`What does “${v.d}” mean?`,a:v.e,o:shuf([v.e,...pk(v.e,'e')]),s:v.d});q.push({p:`German for “${v.e}”?`,a:v.d,o:shuf([v.d,...pk(v.d,'d')])});if(isN(v.d)){const[a,...w]=v.d.split(' ');q.push({p:`___ ${w.join(' ')}`,a,o:['der','die','das'],h:'Which article?',s:v.d})}});
c.x.forEach(([p,a,o])=>q.push({p,a,o:shuf(o),h:'Fill the gap'}));return shuf(q).slice(0,10)}
const startQuiz=id=>go({n:'quiz',q:mkQ(ch(id)),i:0,s:0,a:null,c:id});
function quiz(){const v=V,bk=`{n:'chap',c:'${v.c}'}`;if(v.i>=v.q.length){const p=Math.round(100*v.s/v.q.length);S.best[v.c]=Math.max(S.best[v.c]||0,p);save();return`${back(bk)}<div class=card><h2>${v.s}/${v.q.length} correct (${p}%)</h2></div><button class="b p" onclick="startQuiz('${v.c}')">Try again</button>`}
const q=v.q[v.i];return`${back(bk)}<div class=mu>${v.i+1}/${v.q.length}</div><div class=card><h2>${esc(q.p)}</h2>${q.h?`<div class=mu>${q.h}</div>`:''}${q.o.map((o,j)=>`<button class="b o ${v.a!=null?(o==q.a?'ok':j==v.a?'bad':''):''}" ${v.a!=null?'disabled':''} onclick="pick(${j})">${esc(o)}</button>`).join('')}</div>`+(v.a!=null?`<button class="b p" onclick="V.i++;V.a=null;draw()">Next →</button>`:'')}
function pick(j){const q=V.q[V.i];V.a=j;if(q.o[j]==q.a)V.s++;if(q.s)say(q.s);draw()}
// Typing practice (ä/ö/ü/ß optional: ae/oe/ue/ss accepted)
const norm=s=>s.toLowerCase().trim().replace(/\s+/g,' ').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss');
const startType=id=>go({n:'type',q:shuf(cards(ch(id))),r:null,c:id,s:0,t:0});
function type(){const x=V.q[0],bk=`{n:'chap',c:'${V.c}'}`;if(!x)return`${back(bk)}<div class=card><h2>${V.s}/${V.t} correct</h2></div><button class="b p" onclick="startType('${V.c}')">Again</button>`;
return`${back(bk)}<div class=mu>${V.q.length} left</div><div class=card><h2>${esc(x.e)}</h2><p class=mu>Type it in German${isN(x.d)?' (with article)':''}</p><input id=ti autocomplete=off autocapitalize=off ${V.r?'disabled':''} onkeydown="if(event.key=='Enter')chk()">${V.r?`<p class=${V.r=='ok'?'okt':'badt'}>${V.r=='ok'?'✓ ':'✗ '}${esc(x.d)}</p>`:'<div>'+['ä','ö','ü','ß'].map(k=>`<button class=b onclick="ti.value+='${k}';ti.focus()">${k}</button>`).join('')+'</div>'}</div><button class="b p" onclick="${V.r?'nx()':'chk()'}">${V.r?'Next →':'Check'}</button>`}
function chk(){const x=V.q[0],ok=norm(ti.value)==norm(x.d);V.r=ok?'ok':'bad';V.t++;if(ok)V.s++;const s=S.box[x.k]||{b:0};s.b=ok?Math.min(s.b+1,6):1;s.due=Date.now()+(ok?IV[s.b]:0)*DAY;S.box[x.k]=s;save();say(x.d);draw()}
function nx(){V.q.shift();V.r=null;draw();const i=document.getElementById('ti');i&&i.focus()}
draw();if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');

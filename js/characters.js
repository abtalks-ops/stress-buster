/* Stress-Buster character kit (SBChar). Drop-in, no dependencies.
   Character data v1 -> SVG (viewBox 0 0 300 360, face centred 150,140, body base y 360)
   SBChar.render(char,{expression,splat,side,color}) -> SVG string
   SBChar.react(char,kind,{voice,silent}) -> {expression,splat,side,line}; plays sound / voice
   SBChar.all()/save()/remove()/active()/setActive() use localStorage sb.characters + sb.activeCharacter */
(function(g){
'use strict';
const INK='#1d1a2f';
const OPT={face:['oval','round','square','pear'],hair:['comb','bald','curly','bun','spiky','mullet'],eyes:['dots','glasses','shades','sleepy'],
  brows:['angry','raised','unibrow'],nose:['button','big','pointy'],mouth:['smirk','grin','flat','smug'],facial:['none','moustache','beard','stubble'],
  outfit:['cardigan','suit','hoodie','polo'],accessories:['tie','lanyard','headset','pen','mug'],
  expressions:['idle','smug','hit','dizzy','shocked','splat'],splats:['pie','paint','chicken'],kinds:['slap','pie','paint','chicken','yell','poke']};
const PAL={skin:['#ffe0c2','#f4c69a','#e8b48a','#c98e62','#a8714a','#7a4e32','#9ad46f','#9ec9ff'],
  hair:['#2b2b2b','#5a3b22','#a0522d','#e8c15a','#8a8a8a','#f2efe6','#ff4f3c','#7a5cff'],
  cloth:['#4f8a5b','#4b3f72','#27304a','#5a2f3f','#22b8a7','#ff4f3c','#ffb100','#8a8a8a'],
  accent:['#ff4f3c','#22b8a7','#ffcf3a','#ffffff','#7a5cff','#ff8fc8','#1d1a2f','#7fd67a']};
const hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
const pick=(v,list,d)=>list.includes(v)?v:d;
const strs=(a,max)=>(Array.isArray(a)?a:[]).map(s=>String(s).trim().slice(0,90)).filter(Boolean).slice(0,max||10);
function shade(h,k){const n=parseInt(h.slice(1),16),f=x=>Math.max(0,Math.min(255,Math.round(x*k))).toString(16).padStart(2,'0');return '#'+f(n>>16)+f(n>>8&255)+f(n&255)}

const BASE={v:1,id:'',name:'New Colleague',catchphrases:['Got a sec?'],
  look:{skin:'#f4c69a',face:'oval',hair:{style:'comb',color:'#5a3b22'},eyes:'dots',brows:'angry',nose:'big',mouth:'smirk',facial:'none',
    outfit:{style:'cardigan',color:'#4f8a5b',accent:'#ff4f3c'},accessories:['lanyard']},
  voice:{pitch:1,rate:1},lines:{hit:['Ow! My synergy!'],splat:['This is going in my report.'],yell:['No need to shout, I am RIGHT here.'],idle:[]}};

function normalize(c){c=c&&typeof c==='object'?c:{};const L=c.look||{},B=BASE.look,h=L.hair||{},o=L.outfit||{},v=c.voice||{},ln=c.lines||{};
  return {v:1,id:String(c.id||('c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6))).replace(/[^\w-]/g,'').slice(0,40),
    name:String(c.name||BASE.name).slice(0,28),nice:c.nice===true,catchphrases:strs(c.catchphrases,8),
    look:{skin:hex(L.skin)?L.skin:B.skin,face:pick(L.face,OPT.face,B.face),hair:{style:pick(h.style,OPT.hair,'comb'),color:hex(h.color)?h.color:B.hair.color},
      eyes:pick(L.eyes,OPT.eyes,'dots'),brows:pick(L.brows,OPT.brows,'angry'),nose:pick(L.nose,OPT.nose,'big'),mouth:pick(L.mouth,OPT.mouth,'smirk'),
      facial:pick(L.facial,OPT.facial,'none'),outfit:{style:pick(o.style,OPT.outfit,'cardigan'),color:hex(o.color)?o.color:B.outfit.color,accent:hex(o.accent)?o.accent:B.outfit.accent},
      accessories:(Array.isArray(L.accessories)?L.accessories:[]).filter(a=>OPT.accessories.includes(a))},
    voice:{pitch:Math.min(2,Math.max(.5,+v.pitch||1)),rate:Math.min(1.6,Math.max(.6,+v.rate||1))},
    lines:{hit:strs(ln.hit),splat:strs(ln.splat),yell:strs(ln.yell),idle:strs(ln.idle)}};}

const TOP={oval:[36,90],round:[50,96],square:[44,92],pear:[42,78]};
function star(x,y,r){let d='';for(let i=0;i<10;i++){const a=Math.PI/5*i-Math.PI/2,q=i%2?r*.45:r;d+=(i?'L':'M')+(x+q*Math.cos(a)).toFixed(1)+' '+(y+q*Math.sin(a)).toFixed(1)}return d+'Z'}

function fx(ex,o,t,ac){o=o||{};const q=[],S=`stroke="${INK}"`;
  // hit handprint
  if(ex==='hit'&&o.side){const x=o.side==='L'?96:204,f=o.side==='L'?1:-1;q.push(`<g transform="translate(${x} 176) scale(${f*.7} .7) rotate(-14)" fill="#ff2d55" opacity=".5"><ellipse cx="0" cy="10" rx="20" ry="22"/><rect x="-20" y="-34" width="9" height="34" rx="4.5"/><rect x="-9" y="-40" width="9" height="38" rx="4.5"/><rect x="2" y="-38" width="9" height="36" rx="4.5"/><rect x="13" y="-28" width="8" height="30" rx="4"/></g><path d="${o.side==='L'?'M40 120l-20-10M34 150l-24 0M40 180l-20 10':'M260 120l20-10M266 150l24 0M260 180l20 10'}" stroke="#ff4f3c" stroke-width="6" stroke-linecap="round"/>`)}
  // splats
  const sp=ex==='splat'?pick(o.splat,OPT.splats,'pie'):(o.splat==='chicken'?'chicken':null);
  if(sp==='pie')q.push(`<path d="M76 150Q66 108 110 104Q130 78 162 96Q204 82 222 120Q244 150 222 182Q232 214 198 222Q172 246 140 230Q100 240 92 208Q62 192 76 150Z" fill="#fffaf0" ${S} stroke-width="4"/><path d="M92 206q-4 26 6 30q8-6 2-28M196 220q2 30 12 30q6-10-4-34M140 230q2 22 10 22q6-6 0-22" fill="#fffaf0" ${S} stroke-width="3"/><path d="M96 120q20-14 40-4M170 104q24-6 40 12" fill="none" stroke="#c98e3f" stroke-width="7" stroke-linecap="round"/><circle cx="160" cy="98" r="11" fill="#e0263a" ${S} stroke-width="3"/><circle cx="128" cy="150" r="5" fill="${INK}"/><circle cx="176" cy="150" r="5" fill="${INK}"/><path d="M150 230l0 0"/>`);
  if(sp==='paint'){const pc=hex(o.color)?o.color:ac,pts=[[118,132,26],[188,170,22],[146,206,16],[90,190,12],[206,118,14],[160,92,10]];
    q.push(`<g fill="${pc}" ${S} stroke-width="3">`+pts.map(([x,y,r],i)=>`<circle cx="${x}" cy="${y}" r="${r}"/><path d="M${x-4} ${y+r-2}q4 ${18+i*3} 8 0z"/><circle cx="${x+r+6}" cy="${y-r/2}" r="${r/4}"/>`).join('')+'</g>');}
  if(sp==='chicken')q.push(`<g transform="rotate(-14 150 ${t})"><path d="M196 ${t+4}l26-10M200 ${t+10}l24 4" stroke="#ff9a1f" stroke-width="5" stroke-linecap="round"/><path d="M82 ${t-6}q8 10 30 12q40-26 84-4q-30 34-86 14q-20-6-28-22z" fill="#ffd23a" ${S} stroke-width="4" stroke-linejoin="round"/><path d="M122 ${t+4}q20-14 40-2q-18 12-40 2z" fill="#f2b600" ${S} stroke-width="3"/><path d="M84 ${t-4}q-10-14-16-34" fill="none" ${S} stroke-width="16" stroke-linecap="round"/><path d="M84 ${t-4}q-10-14-16-34" fill="none" stroke="#ffd23a" stroke-width="9" stroke-linecap="round"/><circle cx="66" cy="${t-40}" r="16" fill="#ffd23a" ${S} stroke-width="4"/><path d="M52 ${t-44}l-20 2 18 10z" fill="#ff9a1f" ${S} stroke-width="3" stroke-linejoin="round"/><path d="M58 ${t-54}q0-14 8-6q4-12 10 0q8-6 6 8z" fill="#e0263a" ${S} stroke-width="3"/><path d="M60 ${t-44}l6 4M66 ${t-44}l-6 4" ${S} stroke-width="2.5"/></g>`);
  if(ex==='dizzy')q.push(`<g><animateTransform attributeName="transform" type="rotate" from="0 150 ${t-6}" to="360 150 ${t-6}" dur="1.6s" repeatCount="indefinite"/>${[[0,'#ffcf3a'],[2.1,'#22b8a7'],[4.2,'#ff4f3c']].map(([a,f])=>`<path d="${star(150+70*Math.cos(a),t-6+16*Math.sin(a),13)}" fill="${f}" ${S} stroke-width="3" stroke-linejoin="round"/>`).join('')}</g>`);
  return q.join('')}
function express(el,ex,o){if(!el)return;const sv=el.matches&&el.matches('svg')?el:el.querySelector('svg.sbchar');if(!sv)return;ex=pick(ex,OPT.expressions,'idle');o=o||{};
  sv.querySelectorAll('.c-expr').forEach(gr=>{gr.style.display=gr.dataset.e===ex?'':'none'});
  const hit=sv.querySelector('.c-expr[data-e="hit"]');if(hit){const cs=hit.querySelectorAll('ellipse[fill="#ff4f6d"]');if(cs.length===2){cs[0].setAttribute('opacity',ex==='hit'&&o.side!=='R'?.7:.15);cs[1].setAttribute('opacity',ex==='hit'&&o.side!=='L'?.7:.15)}}
  const f=sv.querySelector('.c-fx');if(f)f.innerHTML=fx(ex,o,+sv.dataset.t||36,sv.dataset.ac||'#ff4f3c');sv.dataset.expr=ex}

function render(char,o){o=o||{};const c=normalize(char),L=c.look,ex=pick(o.expression,OPT.expressions,'idle'),sk=L.skin,sd=shade(sk,.88),
  hc=L.hair.color,hs=L.hair.style,cl=L.outfit.color,ac=L.outfit.accent,acc=L.accessories,[t,w]=TOP[L.face],S=`stroke="${INK}"`,p=[];
  const has=a=>acc.includes(a);
  p.push('<ellipse cx="150" cy="352" rx="130" ry="10" fill="#0002"/>');
  // behind head
  if(hs==='mullet')p.push(`<path class="c-hair" d="M66 120Q54 230 104 262L196 262Q246 230 234 120Z" fill="${hc}" ${S} stroke-width="5"/>`);
  if(hs==='bun')p.push(`<circle class="c-hair" cx="150" cy="${t-14}" r="30" fill="${hc}" ${S} stroke-width="5"/>`);
  // body
  p.push(`<g class="sb-body"><path d="M30 360Q40 262 150 256Q260 262 270 360Z" fill="${cl}" ${S} stroke-width="5"/><path d="M60 300Q70 280 90 272" stroke="${shade(cl,1.25)}" stroke-width="6" fill="none" stroke-linecap="round"/>`);
  const shirt=`<path d="M118 258L150 326L182 258Z" fill="#fff" ${S} stroke-width="4"/>`;
  if(L.outfit.style==='cardigan')p.push(shirt+`<path d="M118 258L140 360M182 258L160 360" ${S} stroke-width="4" fill="none"/><circle cx="146" cy="306" r="5" fill="${shade(cl,.7)}"/><circle cx="148" cy="338" r="5" fill="${shade(cl,.7)}"/>`);
  if(L.outfit.style==='suit')p.push(shirt+`<path d="M116 258L150 334L126 302L98 292Z M184 258L150 334L174 302L202 292Z" fill="${shade(cl,.72)}" ${S} stroke-width="4" stroke-linejoin="round"/>`);
  if(L.outfit.style==='hoodie')p.push(`<path d="M88 266Q150 304 212 266Q206 244 150 242Q94 244 88 266Z" fill="${shade(cl,.8)}" ${S} stroke-width="4"/><path d="M134 284l-4 40M166 284l4 40" stroke="${ac}" stroke-width="5" stroke-linecap="round"/><rect x="104" y="322" width="92" height="44" rx="14" fill="${shade(cl,.85)}" ${S} stroke-width="4"/>`);
  if(L.outfit.style==='polo')p.push(`<path d="M150 272v50" ${S} stroke-width="4"/><circle cx="150" cy="290" r="4" fill="${INK}"/><circle cx="150" cy="310" r="4" fill="${INK}"/><path d="M122 254L150 276L132 294Z M178 254L150 276L168 294Z" fill="${ac}" ${S} stroke-width="4" stroke-linejoin="round"/>`);
  if(has('tie'))p.push(`<path d="M150 264l-11 11 11 64 11-64z" fill="${ac}" ${S} stroke-width="4" stroke-linejoin="round"/><path d="M142 262h16l-4 12h-8z" fill="${shade(ac,.75)}" ${S} stroke-width="3"/>`);
  if(has('lanyard'))p.push(`<path d="M122 258L150 300L178 258" fill="none" stroke="${has('tie')?'#22b8a7':ac}" stroke-width="6"/><rect x="136" y="298" width="28" height="36" rx="4" fill="#fff" ${S} stroke-width="4"/><circle cx="150" cy="312" r="6" fill="#22b8a7"/><path d="M142 326h16" ${S} stroke-width="3"/>`);
  if(has('mug'))p.push(`<path d="M256 304q22 0 22 18t-22 18" fill="none" ${S} stroke-width="6"/><rect x="212" y="292" width="46" height="56" rx="7" fill="#fff" ${S} stroke-width="4"/><rect x="212" y="310" width="46" height="14" fill="${ac}" ${S} stroke-width="3"/><path d="M226 284q-6-10 0-18M242 284q-6-10 0-18" stroke="#9995" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  p.push('</g>');
  // head
  p.push(`<g class="c-head sb-head" style="transform-origin:150px 250px"><rect x="125" y="226" width="50" height="36" fill="${sd}" ${S} stroke-width="4"/>`);
  p.push(`<circle cx="${150-w-(L.face==='pear'?6:0)+(L.face==='round'?-2:0)-0}" cy="150" r="18" fill="${sk}" ${S} stroke-width="5"/><circle cx="${150+w+(L.face==='pear'?6:0)+(L.face==='round'?2:0)}" cy="150" r="18" fill="${sk}" ${S} stroke-width="5"/>`);
  const shape={oval:'<ellipse cx="150" cy="140" rx="90" ry="104"/>',round:'<circle cx="150" cy="146" r="96"/>',square:'<rect x="58" y="44" width="184" height="194" rx="48"/>',
    pear:'<path d="M150 42C196 42 218 78 226 126C238 194 216 244 150 244C84 244 62 194 74 126C82 78 104 42 150 42Z"/>'}[L.face];
  p.push(`<g class="c-face" fill="${sk}" ${S} stroke-width="5">${shape}</g><ellipse cx="118" cy="${t+36}" rx="30" ry="14" fill="#fff" opacity=".33" transform="rotate(-15 118 ${t+36})"/>`);
  // hair front
  p.push('<g class="c-hair">');
  const cap=`<path d="M${150-w} ${t+86}Q${150-w-4} ${t-8} 150 ${t-8}Q${150+w+4} ${t-8} ${150+w} ${t+86}Q${150+w-18} ${t+34} 150 ${t+30}Q${150-w+18} ${t+34} ${150-w} ${t+86}Z" fill="${hc}" ${S} stroke-width="5" stroke-linejoin="round"/>`;
  if(hs==='comb')p.push(`<g transform="translate(0 ${t-36})" stroke="${hc}" stroke-width="5" fill="none" stroke-linecap="round"><path d="M74 92Q140 46 224 82"/><path d="M72 104Q150 58 228 96"/><path d="M76 116Q150 76 226 112"/></g>`);
  if(hs==='bald')p.push(`<ellipse cx="${150-w+8}" cy="122" rx="12" ry="24" fill="${hc}" ${S} stroke-width="4"/><ellipse cx="${150+w-8}" cy="122" rx="12" ry="24" fill="${hc}" ${S} stroke-width="4"/>`);
  if(hs==='bun'||hs==='mullet')p.push(cap);
  if(hs==='curly'){let s='';for(let i=0;i<9;i++){const a=Math.PI*(1.08+i*.105);s+=`<circle cx="${(150+(w+4)*Math.cos(a)).toFixed(1)}" cy="${(t+88+92*Math.sin(a)).toFixed(1)}" r="24"/>`}p.push(`<g fill="${hc}" ${S} stroke-width="4">${s}</g>`)}
  if(hs==='spiky'){let d='';for(let i=0;i<7;i++){const x=150-w+18+i*(2*w-36)/6,u=(x-150)/w,yb=t+30-34*Math.sqrt(Math.max(0,1-u*u)),k=u*22;d+=`M${(x-16).toFixed(1)} ${(yb+14).toFixed(1)}L${(x+k).toFixed(1)} ${(yb-34+Math.abs(u)*10).toFixed(1)}L${(x+16).toFixed(1)} ${(yb+14).toFixed(1)}Z`}p.push(`<path d="${d}" fill="${hc}" ${S} stroke-width="4" stroke-linejoin="round"/>`+cap)}
  p.push('</g>');
  if(L.facial==='beard')p.push(`<path d="M${150-w+12} 168Q82 254 150 258Q218 254 ${150+w-12} 168Q212 212 180 206Q150 196 120 206Q88 212 ${150-w+12} 168Z" fill="${hc}" ${S} stroke-width="4"/>`);
  if(L.facial==='stubble'){let s='';for(let i=0;i<26;i++){const a=Math.PI*(.12+i*.03),r=72+(i%3)*8;s+=`<circle cx="${(150+r*Math.cos(a)).toFixed(1)}" cy="${(160+r*.9*Math.sin(a)).toFixed(1)}" r="2.2"/>`}p.push(`<g fill="${shade(hc,1)}" opacity=".6">${s}</g>`)}
  // expression variants (eyes, brows, mouth, cheeks) so express() can swap them in place
  const face=(ex,o)=>{const q=[];
  const hitL=ex==='hit'&&o.side!=='R',hitR=ex==='hit'&&o.side!=='L';
  q.push(`<ellipse cx="96" cy="182" rx="24" ry="15" fill="#ff4f6d" opacity="${hitL?.7:.15}"/><ellipse cx="204" cy="182" rx="24" ry="15" fill="#ff4f6d" opacity="${hitR?.7:.15}"/>`);
  // eyes
  const pupils=(r)=>`<circle cx="120" cy="140" r="${r}" fill="${INK}"/><circle cx="180" cy="140" r="${r}" fill="${INK}"/><circle cx="123" cy="137" r="2.5" fill="#fff"/><circle cx="183" cy="137" r="2.5" fill="#fff"/>`;
  const E={idle:L.eyes==='sleepy'?pupils(8)+`<path d="M108 140a12 12 0 0 1 24 0ZM168 140a12 12 0 0 1 24 0Z" fill="${sd}" ${S} stroke-width="3"/>`:pupils(8),
    smug:`<path d="M112 140a8 8 0 0 0 16 0ZM172 140a8 8 0 0 0 16 0Z" fill="${INK}"/><path d="M106 139h28M166 139h28" ${S} stroke-width="5" stroke-linecap="round"/>`,
    hit:`<path d="M110 130l20 10-20 10M190 130l-20 10 20 10" fill="none" ${S} stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M108 156q-6 14 0 18" stroke="#6cc3ff" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    dizzy:`<g fill="none" ${S} stroke-width="4" stroke-linecap="round"><path d="M120 140m-2 0a2 2 0 1 1 4 0a5 5 0 1 1-10 0a8 8 0 1 1 16 0a11 11 0 1 1-22 0"/><path d="M180 140m-2 0a2 2 0 1 1 4 0a5 5 0 1 1-10 0a8 8 0 1 1 16 0a11 11 0 1 1-22 0"/></g>`,
    shocked:`<circle cx="120" cy="140" r="16" fill="#fff" ${S} stroke-width="4"/><circle cx="180" cy="140" r="16" fill="#fff" ${S} stroke-width="4"/><circle cx="120" cy="142" r="5" fill="${INK}"/><circle cx="180" cy="142" r="5" fill="${INK}"/>`,
    splat:pupils(6)}[ex];
  q.push(L.eyes==='shades'&&ex!=='shocked'?`<path d="M92 126h116v10q-4 26-30 26t-26-24h-4q0 24-26 24t-30-26Z" fill="${INK}"/><path d="M104 134l14 0" stroke="#fff6" stroke-width="4" stroke-linecap="round"/>`:E);
  // brows
  const by=ex==='shocked'?-16:ex==='hit'?4:0,B={angry:'M98 112l38 8M202 112l-38 8',raised:'M98 112q19-14 38-2M202 112q-19-14-38-2',unibrow:'M98 116q26-12 52 2q26-14 52-2'}[L.brows];
  q.push(`<path d="${ex==='smug'?'M98 104q19-10 38 0M202 116l-38 4':B}" transform="translate(0 ${by})" fill="none" ${S} stroke-width="7" stroke-linecap="round"/>`);
  // mouth
  const M={smirk:'<path d="M124 218Q150 232 176 218" fill="none" STK stroke-width="5" stroke-linecap="round"/>',
    grin:'<path d="M116 210Q150 250 184 210Z" fill="#fff" STK stroke-width="5" stroke-linejoin="round"/><path d="M120 216h60M140 212v14M160 212v14" STK stroke-width="2.5"/>',
    flat:'<path d="M128 222h44" STK stroke-width="5" stroke-linecap="round"/>',smug:'<path d="M126 224Q160 230 178 210" fill="none" STK stroke-width="5" stroke-linecap="round"/>'};
  const mo={idle:M[L.mouth],smug:M.smug,hit:`<ellipse cx="150" cy="224" rx="14" ry="17" fill="#7a1f2b" ${S} stroke-width="4"/><ellipse cx="150" cy="233" rx="8" ry="5" fill="#ff8fa3"/>`,
    dizzy:'<path d="M118 222q8-8 16 0t16 0t16 0t16 0" fill="none" STK stroke-width="5" stroke-linecap="round"/>',
    shocked:`<ellipse cx="150" cy="226" rx="18" ry="24" fill="#7a1f2b" ${S} stroke-width="4"/>`,splat:`<ellipse cx="150" cy="224" rx="9" ry="7" fill="#7a1f2b" ${S} stroke-width="4"/>`}[ex].replace(/STK/g,S);
  q.push(mo);

  return q.join('')};
  p.push(OPT.expressions.map(e=>`<g class="c-expr" data-e="${e}"${e===ex?'':' style="display:none"'}>${face(e,e===ex?o:{})}</g>`).join(''));
  // nose
  p.push({button:`<circle cx="150" cy="178" r="10" fill="${shade(sk,.82)}" ${S} stroke-width="4"/>`,big:`<ellipse cx="150" cy="176" rx="16" ry="20" fill="${shade(sk,.85)}" ${S} stroke-width="4"/>`,
    pointy:`<path d="M150 156L172 188Q160 194 144 190Z" fill="${shade(sk,.85)}" ${S} stroke-width="4" stroke-linejoin="round"/>`}[L.nose]);
  if(L.facial==='moustache')p.push(`<path d="M112 200Q130 188 150 198Q170 188 188 200Q170 212 150 204Q130 212 112 200Z" fill="${hc}" ${S} stroke-width="3"/>`);
  if(L.eyes==='glasses')p.push(`<g fill="#cfe9ff" fill-opacity=".3" ${S} stroke-width="5"><rect x="94" y="120" width="52" height="40" rx="12"/><rect x="154" y="120" width="52" height="40" rx="12"/><path d="M146 138h8" fill="none"/></g>`);
  // head accessories
  if(has('pen'))p.push(`<g transform="rotate(28 ${150+w} 110)"><rect x="${144+w}" y="62" width="12" height="70" rx="3" fill="${ac}" ${S} stroke-width="3"/><path d="M${144+w} 132l6 14 6-14z" fill="#f4e1c1" ${S} stroke-width="3"/></g>`);
  if(has('headset'))p.push(`<path d="M${150-w-4} 150Q${150-w-4} ${t-24} 150 ${t-24}Q${150+w+4} ${t-24} ${150+w+4} 150" fill="none" ${S} stroke-width="11"/><path d="M${150-w-4} 150Q${150-w-4} ${t-24} 150 ${t-24}Q${150+w+4} ${t-24} ${150+w+4} 150" fill="none" stroke="#5b5470" stroke-width="5"/><rect x="${136-w}" y="132" width="20" height="38" rx="8" fill="#5b5470" ${S} stroke-width="4"/><rect x="${144+w}" y="132" width="20" height="38" rx="8" fill="#5b5470" ${S} stroke-width="4"/><path d="M${150-w} 168Q${158-w} 226 116 224" fill="none" ${S} stroke-width="5" stroke-linecap="round"/><circle cx="116" cy="224" r="7" fill="${INK}"/>`);
  p.push(`<g class="c-fx">${fx(ex,o,t,ac)}</g><g class="c-marks"></g></g>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" class="sbchar" viewBox="0 0 300 360" preserveAspectRatio="xMidYMax meet" role="img" data-expr="${ex}" data-t="${t}" data-ac="${ac}" aria-label="Cartoon colleague">${p.join('')}</svg>`;}

// sound: synthesised, nothing to download
let ac0=null,noise=null;
function ctx(){if(!ac0){const A=g.AudioContext||g.webkitAudioContext;if(!A)return null;ac0=new A();const b=ac0.createBuffer(1,ac0.sampleRate,ac0.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;noise=b}if(ac0.state==='suspended')ac0.resume();return ac0}
function env(a,t0,peak,dur){const gn=a.createGain();gn.gain.setValueAtTime(.0001,t0);gn.gain.exponentialRampToValueAtTime(peak,t0+.01);gn.gain.exponentialRampToValueAtTime(.0001,t0+dur);gn.connect(a.destination);return gn}
function nz(a,t0,dur,type,f0,f1,peak){const s=a.createBufferSource();s.buffer=noise;const f=a.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(f0,t0);f.frequency.exponentialRampToValueAtTime(f1,t0+dur);s.connect(f);f.connect(env(a,t0,peak,dur));s.start(t0);s.stop(t0+dur)}
function tone(a,t0,dur,type,f0,f1,peak,mid){const o=a.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t0);if(mid)o.frequency.exponentialRampToValueAtTime(mid,t0+dur*.4);o.frequency.exponentialRampToValueAtTime(f1,t0+dur);o.connect(env(a,t0,peak,dur));o.start(t0);o.stop(t0+dur)}
function sound(kind){const a=ctx();if(!a)return;const t0=a.currentTime;
  if(kind==='slap'){nz(a,t0,.14,'bandpass',2400,900,.9);tone(a,t0,.12,'sine',160,60,.5)}
  else if(kind==='splat'){nz(a,t0,.4,'lowpass',1400,160,.8);tone(a,t0,.25,'sine',240,50,.4)}
  else if(kind==='pop'){tone(a,t0,.09,'sine',500,1300,.4);nz(a,t0+.02,.18,'lowpass',2400,300,.5)}
  else if(kind==='squeak'){tone(a,t0,.38,'square',700,620,.12,1700);tone(a,t0+.4,.25,'square',900,1500,.1)}
  else if(kind==='boing'){const o=a.createOscillator(),l=a.createOscillator(),lg=a.createGain();o.type='sine';o.frequency.value=170;l.frequency.value=14;lg.gain.value=60;l.connect(lg);lg.connect(o.frequency);o.connect(env(a,t0,.5,.6));o.start(t0);l.start(t0);o.stop(t0+.6);l.stop(t0+.6)}
  else tone(a,t0,.12,'triangle',520,880,.3)}
function speak(char,text){try{const s=g.speechSynthesis;if(!s||!text)return;s.cancel();const u=new SpeechSynthesisUtterance(text),c=normalize(char);u.pitch=c.voice.pitch;u.rate=c.voice.rate;s.speak(u)}catch(e){}}

const REACT={slap:{expression:'hit',sound:'slap',lines:'hit'},pie:{expression:'splat',splat:'pie',sound:'splat',lines:'splat'},paint:{expression:'splat',splat:'paint',sound:'pop',lines:'splat'},
  chicken:{expression:'dizzy',splat:'chicken',sound:'squeak',lines:'hit'},yell:{expression:'shocked',sound:'boing',lines:'yell'},poke:{expression:'smug',sound:'blip',lines:'idle'}};
REACT.hit=REACT.slap;REACT.splat=REACT.pie;REACT.idle=REACT.poke;
const FALL={hit:['Ow!','Hey!','Rude.'],splat:['Was that lemon meringue?','Not the cardigan!'],yell:['Inside voice, please!','Let\'s take this offline.'],idle:['Got a sec?']};
function line(char,kind){const c=normalize(char),k=(REACT[kind]||REACT.poke).lines,pool=k==='idle'?c.catchphrases.concat(c.lines.idle):c.lines[k],list=pool.length?pool:FALL[k];return list[Math.floor(Math.random()*list.length)]}
function react(char,kind,o){o=o||{};const r=REACT[kind]||REACT.poke,txt=line(char,kind);if(!o.silent)sound(r.sound);if(o.voice)speak(char,txt);
  return {expression:r.expression,splat:r.splat||null,side:o.side||null,color:o.color||null,line:txt}}

// presets: the four colleagues already in the games
const PRESETS=[
 {id:'gary',name:'Got-a-Sec Gary',catchphrases:['Got a sec? Quick question. Well, twelve.','Per my last email...','Can you just jump on a quick call?'],
  look:{skin:'#f4c69a',face:'oval',hair:{style:'comb',color:'#5a3b22'},eyes:'glasses',brows:'angry',nose:'big',mouth:'smirk',facial:'moustache',outfit:{style:'cardigan',color:'#4f8a5b',accent:'#ff4f3c'},accessories:['lanyard']},
  voice:{pitch:.8,rate:1.05},lines:{hit:['Ow! Let\'s circle back on that.','Was that in the meeting notes?','My synergy!'],splat:['This is going in my weekly report.','I just had this cardigan dry-cleaned.'],yell:['No need to shout, I am RIGHT here.','Let\'s take this offline.'],idle:[]}},
 {id:'randy',name:'Reply-All Randy',catchphrases:['Looping in everyone!','Adding the whole company, just in case.'],
  look:{skin:'#e8b48a',face:'square',hair:{style:'spiky',color:'#2b2b2b'},eyes:'dots',brows:'raised',nose:'button',mouth:'grin',facial:'stubble',outfit:{style:'suit',color:'#4b3f72',accent:'#22b8a7'},accessories:['tie']},
  voice:{pitch:1.2,rate:1.25},lines:{hit:['Ouch! Replying all to say ouch.','Unsubscribe!'],splat:['Forwarding this pie to the team.'],yell:['Sorry, was that for everyone?'],idle:[]}},
 {id:'sue',name:'Speakerphone Sue',catchphrases:['CAN EVERYONE HEAR ME?','I\'m on a call! Anyway...'],
  look:{skin:'#c98e62',face:'round',hair:{style:'bun',color:'#8a8a8a'},eyes:'sleepy',brows:'unibrow',nose:'pointy',mouth:'flat',facial:'none',outfit:{style:'polo',color:'#27304a',accent:'#ff4f3c'},accessories:['headset']},
  voice:{pitch:1.4,rate:.9},lines:{hit:['OW! Sorry, you\'re on speaker.'],splat:['Hold on, I\'m getting pied. CAN YOU HEAR ME?'],yell:['YOU\'RE BREAKING UP!'],idle:[]}},
 {id:'larry',name:'Lunch-Thief Larry',catchphrases:['Is this yours? Too late.','Nobody labelled the yoghurt.'],
  look:{skin:'#f4c69a',face:'pear',hair:{style:'curly',color:'#a0522d'},eyes:'shades',brows:'angry',nose:'big',mouth:'smug',facial:'beard',outfit:{style:'hoodie',color:'#5a2f3f',accent:'#ffcf3a'},accessories:['mug']},
  voice:{pitch:.6,rate:.85},lines:{hit:['Hey! I was eating that!','Mmf! Worth it.'],splat:['Ooh, dessert.','Is this pie labelled? No? Mine.'],yell:['Chew quieter? You chew quieter.'],idle:[]}},
 {id:'dana',name:'Donut Dana',nice:true,catchphrases:['I brought donuts for everyone!','Happy Friday! There are sprinkles.'],
  look:{skin:'#a8714a',face:'round',hair:{style:'curly',color:'#ff8fc8'},eyes:'dots',brows:'raised',nose:'button',mouth:'grin',facial:'none',outfit:{style:'cardigan',color:'#ffb100',accent:'#ff8fc8'},accessories:['mug']},
  voice:{pitch:1.5,rate:1.1},lines:{hit:['Hey! I\'m the nice one!','Why would you... I brought DONUTS.'],splat:['Aww. And I baked for you.'],yell:['Okay! No donut for you, then.'],idle:[]}}
].map(normalize);

const N1=['Circle-Back','Synergy','Per-My-Last','Deep-Dive','Hard-Stop','Low-Hanging','Bandwidth','Touch-Base','Out-of-Office','Calendar-Invite'],N2=['Carl','Sam','Pam','Dave','Tina','Ravi','Bev','Otto','Mo','Priya'];
const CP=['Let\'s take this offline.','Can we parking-lot that?','Quick sync? Just 90 minutes.','I\'ll ping you. And again. And again.','Did you get my calendar invite?','Let\'s not reinvent the wheel, let\'s rebrand it.'];
const r=a=>a[Math.floor(Math.random()*a.length)];
function random(){return normalize({name:r(N1)+' '+r(N2),catchphrases:[r(CP),r(CP)].filter((v,i,a)=>a.indexOf(v)===i),
  look:{skin:r(PAL.skin),face:r(OPT.face),hair:{style:r(OPT.hair),color:r(PAL.hair)},eyes:r(OPT.eyes),brows:r(OPT.brows),nose:r(OPT.nose),mouth:r(OPT.mouth),facial:r(OPT.facial),
   outfit:{style:r(OPT.outfit),color:r(PAL.cloth),accent:r(PAL.accent)},accessories:OPT.accessories.filter(()=>Math.random()<.3)},
  voice:{pitch:+(0.6+Math.random()*1.2).toFixed(2),rate:+(0.8+Math.random()*.5).toFixed(2)},lines:{hit:[],splat:[],yell:[],idle:[]}})}

const KEY='sb.characters',AKEY='sb.activeCharacter';
function saved(){try{return (JSON.parse(localStorage.getItem(KEY))||[]).map(normalize)}catch(e){return []}}
function save(c){c=normalize(c);const s=saved().filter(x=>x.id!==c.id);s.push(c);try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}return c}
function remove(id){try{localStorage.setItem(KEY,JSON.stringify(saved().filter(x=>x.id!==id)))}catch(e){}}
function all(){return PRESETS.concat(saved())}
function active(){let id=null;try{id=localStorage.getItem(AKEY)}catch(e){}if(id==='greg')id='gary';return all().find(c=>c.id===id)||PRESETS[0]}
function setActive(id){try{localStorage.setItem(AKEY,id)}catch(e){}try{g.dispatchEvent(new CustomEvent('sb:characterchange',{detail:active()}))}catch(e){}}
function get(id){return all().find(c=>c.id===id)||null}
const zones={head:{cx:150,cy:140,rx:92,ry:106},cheekL:{cx:96,cy:182},cheekR:{cx:204,cy:182},body:{y:256}};

g.SBChar={version:1,OPT,PAL,presets:PRESETS,normalize,render,express,react,list:all,get,line,sound,speak,random,saved,save,remove,all,active,setActive,zones,shade};
})(typeof window!=='undefined'?window:globalThis);

/* Splat Attack: cartoon shooting gallery. Pies, paintballs and rubber chickens. Don't hit Donut Dana. */
(function(){
const {$,$$,rnd,pick,sfx,buzz,burst,drops,feathers,shake,toast,calm,stats,toSvg,esc}=SB;
const NS='http://www.w3.org/2000/svg';
const W={pie:{label:'Custard pie',pts:15,cd:380,dur:460,arc:.32,icon:'pieS',size:64},
 paint:{label:'Paintball',pts:10,cd:130,dur:170,arc:.05,icon:'ballS',size:26},
 chicken:{label:'Rubber chicken',pts:25,cd:900,dur:560,arc:.4,icon:'chickS',size:78}};
const PAINT=['#ff4f3c','#22b8a7','#2f6bff','#b14fff','#ff8fab','#ffb100'];
const stage=$('#pieStage'),slotsEl=$('#slots');
let weapon='pie',g={on:false,score:0,time:40,combo:1,hits:0,shots:0,clock:0,spawnT:0,lastShot:0},slots=[];
slotsEl.innerHTML=[0,1,2,3].map(i=>`<div class="slot"><div class="pop"></div><div class="wall"><span class="plate"></span></div></div>`).join('');
slots=$$('#slots .slot').map(el=>({el,pop:el.querySelector('.pop'),plate:el.querySelector('.plate'),up:false,ch:null,t:0,hit:false}));
$('#weapons').innerHTML=Object.entries(W).map(([k,w])=>`<button class="wpn${k===weapon?' on':''}" data-w="${k}" aria-pressed="${k===weapon}"><svg viewBox="0 0 100 100"><use href="#${w.icon}"/></svg><span>${w.label}</span></button>`).join('');
$$('#weapons .wpn').forEach(b=>b.addEventListener('click',()=>{weapon=b.dataset.w;$$('#weapons .wpn').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',String(x===b))});SB.audio();sfx.pop()}));
addEventListener('keydown',e=>{if(!SB.games.pie.active)return;const k={'1':'pie','2':'paint','3':'chicken'}[e.key];if(k)$(`#weapons [data-w="${k}"]`).click()});
function hud(){$('#pieScore').textContent=g.score;$('#pieCombo').textContent='x'+g.combo;$('#pieTime').textContent=g.time}
function popUp(s){const nice=Math.random()<.2,a=SBChar.active();const pool=SBChar.list().filter(c=>!c.nice);
 s.ch=nice?(SBChar.get('dana')||SBChar.list().find(c=>c.nice)||a):(Math.random()<.6?a:pick(pool));s.hit=false;
 s.pop.innerHTML=SB.charSvg(s.ch,{expression:s.ch.nice?'idle':'smug'});s.plate.textContent=s.ch.name;s.el.classList.toggle('nice',!!s.ch.nice);
 void s.pop.offsetWidth;s.pop.classList.add('up');s.up=true;
 const stay=Math.max(900,1800-(40-g.time)*25);s.t=setTimeout(()=>down(s),stay)}
function down(s){clearTimeout(s.t);s.up=false;s.pop.classList.remove('up');setTimeout(()=>{if(!s.up){s.plate.textContent=''}},250)}
function spawn(){if(!g.on)return;const free=slots.filter(s=>!s.up),max=g.time<25?3:g.time<35?2:1;if(free.length&&slots.filter(s=>s.up).length<max)popUp(pick(free));g.spawnT=setTimeout(spawn,rnd(450,900))}
function shoot(e){if(!g.on||e.target.closest('.over'))return;e.preventDefault();const w=W[weapon],now=performance.now();if(now-g.lastShot<w.cd)return;g.lastShot=now;SB.audio();
 const sr=stage.getBoundingClientRect(),ox=sr.left+sr.width/2,oy=sr.bottom-10,tx=e.clientX,ty=e.clientY,dx=tx-ox,dy=ty-oy,h=Math.abs(dy)*w.arc+20;
 const p=document.createElement('div');p.className='proj';p.style.left=(ox-w.size/2)+'px';p.style.top=(oy-w.size/2)+'px';p.style.width=p.style.height=w.size+'px';
 const col=pick(PAINT);p.innerHTML=`<svg viewBox="0 0 100 100" style="color:${col}"><use href="#${w.icon}"/></svg>`;document.body.append(p);
 const kf=[0,.25,.5,.75,1].map(t=>({transform:`translate(${dx*t}px,${dy*t-h*4*t*(1-t)}px) scale(${1-.45*t}) rotate(${weapon==='chicken'?t*720:weapon==='pie'?t*-30:0}deg)`}));
 weapon==='paint'?sfx.paint():sfx.toss();g.shots++;
 p.animate(kf,{duration:w.dur,easing:'linear'}).onfinish=()=>{p.remove();land(tx,ty,weapon,col)}}
stage.addEventListener('pointerdown',shoot);
function land(x,y,wk,col){if(!g.on)return;const w=W[wk];
 const s=slots.find(s=>{if(!s.up)return false;const f=s.pop.querySelector('.c-face');if(!f)return false;const r=f.getBoundingClientRect();return x>r.left-12&&x<r.right+12&&y>r.top-12&&y<r.bottom+12});
 if(!s){g.combo=1;hud();sfx.splatWall();drops(x,y,wk==='paint'?8:14,wk==='paint'?col:'#fff8e1');if(wk==='chicken'){sfx.bawk();feathers(x,y,6)}return}
 const svg=s.pop.querySelector('svg'),marks=svg.querySelector('.c-marks'),pt=toSvg(svg,x,y);
 if(s.ch.nice){g.score=Math.max(0,g.score-20);g.combo=1;hud();sfx.bad();buzz([60,40,60]);SB.face(svg,'shocked');toast(`${s.ch.name}: "${SB.line(s.ch,'hit')}" (-20)`);shake(stage);setTimeout(()=>down(s),500);return}
 const pts=w.pts*g.combo;g.score+=pts;g.hits++;stats.pies++;g.combo=Math.min(g.combo+1,5);hud();calm(1);
 if(wk==='pie'){sfx.squelch();buzz(40);splatPie(marks,pt);SB.face(svg,'splat',{splat:'pie'});drops(x,y,16,'#fff8e1');burst(x,y,6,pick(['SPLAT!','SPLOOSH!','GLORP!']),['#fff8e1','#ffcf3a'])}
 else if(wk==='paint'){sfx.paint();sfx.squelch();buzz(15);splatPaint(marks,pt,col);SB.face(svg,'hit',{},300);drops(x,y,8,col)}
 else{sfx.bawk();buzz([30,20,50]);SB.face(svg,'dizzy');feathers(x,y,12);burst(x,y,12,'BAWK!');const hd=svg.querySelector('.c-head');hd&&hd.animate([{transform:'none'},{transform:`rotate(${x<svg.getBoundingClientRect().left+svg.clientWidth/2?24:-24}deg)`},{transform:'none'}],{duration:600,easing:'ease-out'})}
 if(!s.hit){s.hit=true;clearTimeout(s.t);s.t=setTimeout(()=>{const l=SB.line(s.ch,wk==='pie'?'splat':'hit');if(Math.random()<.5)toast(`${s.ch.name}: "${l}"`);down(s)},wk==='paint'?900:700)}
 $('#pieFloat').textContent='+'+pts;$('#pieFloat').animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-30px)'}],{duration:600})}
function el(tag,attrs){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);return e}
function splatPie(m,p){const gr=el('g',{transform:`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${rnd(-25,25).toFixed(0)})`});let d='M';const n=12;
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=i%2?rnd(38,48):rnd(54,66);d+=`${(Math.cos(a)*r).toFixed(1)} ${(Math.sin(a)*r*.85).toFixed(1)}${i<n-1?'L':''}`}
 gr.append(el('path',{d:d+'Z',fill:'#fff8e1',stroke:'#1d1a2f','stroke-width':4,'stroke-linejoin':'round'}));
 [[-24,40,30],[6,46,44],[30,38,26]].forEach(([x,y,l])=>gr.append(el('path',{d:`M${x-7} ${y}v${l}a7 7 0 0 0 14 0v-${l}z`,fill:'#fff8e1',stroke:'#1d1a2f','stroke-width':3})));
 gr.append(el('ellipse',{cx:-14,cy:-14,rx:16,ry:8,fill:'#fff',opacity:.8}));gr.append(el('circle',{cx:6,cy:-2,r:9,fill:'#ff4f3c',stroke:'#1d1a2f','stroke-width':3}));
 m.append(gr);gr.animate([{transform:`translate(${p.x}px,${p.y}px) scale(.2)`},{transform:`translate(${p.x}px,${p.y}px) scale(1.1)`},{transform:`translate(${p.x}px,${p.y}px) scale(1)`}],{duration:220}).onfinish=()=>gr.getAnimations().forEach(a=>a.cancel())}
function splatPaint(m,p,c){const gr=el('g',{transform:`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`});gr.append(el('circle',{r:rnd(16,22).toFixed(1),fill:c,stroke:'#1d1a2f','stroke-width':3}));
 for(let i=0;i<6;i++){const a=rnd(0,7),r=rnd(22,34);gr.append(el('circle',{cx:(Math.cos(a)*r).toFixed(1),cy:(Math.sin(a)*r).toFixed(1),r:rnd(3,7).toFixed(1),fill:c}))}m.append(gr)}
function start(){SB.audio();Object.assign(g,{on:true,score:0,time:40,combo:1,hits:0,shots:0});hud();$('#pieOver').classList.remove('on');slots.forEach(down);spawn();
 g.clock=setInterval(()=>{g.time--;hud();if(g.time<=0)stop(true)},1000)}
function stop(done){if(!g.on)return;g.on=false;clearTimeout(g.spawnT);clearInterval(g.clock);slots.forEach(down);
 if(!done){$('#pieOver').classList.add('on');return}
 const s=g.score,nb=s>stats.pieBest;if(nb)stats.pieBest=s;SB.save();$('#pieBest').textContent=stats.pieBest;const acc=g.shots?Math.round(g.hits/g.shots*100):0;
 $('#pieTitle').textContent=s>=500?'Pie-lot Supreme':s>=300?'Custard Commander':s>=120?'Splat Cadet':'Needs more custard';
 $('#pieMsg').textContent=`${s} points, ${g.hits} direct hits, ${acc}% accuracy.${nb?' New best!':''}`;$('#pieGo').textContent='Reload the pies';$('#pieOver').classList.add('on');sfx.ding()}
$('#pieGo').addEventListener('click',e=>{e.stopPropagation();start()});
SB.games.pie={enter(){$('#pieBest').textContent=stats.pieBest;const w=$('#pieWho');if(w)w.textContent=SBChar.active().name},leave(){stop(false)}};
})();

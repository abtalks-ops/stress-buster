/* Stress-Buster core: storage, sound, particles, toasts, rage meter, routing. Exposes window.SB */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem('sb_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('sb_'+k,JSON.stringify(v))}catch(e){}}};
const stats=Object.assign({slaps:0,rants:0,smashed:0,best:0,pies:0,pieBest:0},store.get('stats',{}));
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const ESC={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>ESC[c]);
let muted=store.get('muted',false),ac=null,noiseBuf=null;
function audio(){if(muted)return null;try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)()}if(!noiseBuf){const n=ac.sampleRate*.8;noiseBuf=ac.createBuffer(1,n,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}if(ac.state==='suspended')ac.resume();return ac}catch(e){return null}}
function env(g,t,a,p,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
function noise(d,f,type='highpass',p=.8,delay=0){const a=audio();if(!a)return;const t=a.currentTime+delay,s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=noiseBuf;fl.type=type;fl.frequency.value=f;env(g,t,.004,p,d);s.connect(fl).connect(g).connect(a.destination);s.start(t);s.stop(t+d+.05)}
function tone(f1,f2,d,type='sine',p=.4,delay=0){const a=audio();if(!a)return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);env(g,t,.008,p,d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.05)}
const sfx={
 slap(){noise(.14,1400,'highpass',.9);tone(190,55,.18,'sine',.6)},
 boing(){tone(220,660,.35,'triangle',.25)},
 pop(){tone(700,180,.12,'square',.18);noise(.08,2500,'bandpass',.4)},
 bad(){tone(300,90,.4,'sawtooth',.25)},
 whoosh(p){noise(.5+p*.006,400+p*8,'lowpass',.5+p/250);tone(160,40,.5,'sawtooth',.2)},
 ding(){tone(880,880,.12,'sine',.3);tone(1320,1320,.2,'sine',.3,.11)},
 toss(){noise(.25,800,'bandpass',.25)},
 squelch(){noise(.22,600,'lowpass',.9);tone(240,70,.25,'sine',.5);tone(90,60,.2,'triangle',.3,.04)},
 paint(){tone(1200,300,.06,'square',.15);noise(.09,3000,'highpass',.5)},
 bawk(){const a=audio();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type='sawtooth';o.frequency.setValueAtTime(700,t);o.frequency.linearRampToValueAtTime(1100,t+.06);o.frequency.linearRampToValueAtTime(500,t+.18);o.frequency.linearRampToValueAtTime(900,t+.24);env(g,t,.01,.22,.3);o.connect(g).connect(a.destination);o.start(t);o.stop(t+.35);tone(160,50,.2,'sine',.5,.02)},
 splatWall(){noise(.15,900,'lowpass',.5)}
};
function setMute(m){muted=m;store.set('muted',m);$$('.mute').forEach(b=>{b.textContent=m?'Sound off':'Sound on';b.setAttribute('aria-pressed',String(!m))});if(m&&ac)ac.suspend()}
function buzz(ms){try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
/* particles */
const cv=$('#fx'),cx=cv.getContext('2d');let parts=[],raf=0;
function fit(){const r=devicePixelRatio||1;cv.width=innerWidth*r;cv.height=innerHeight*r;cx.setTransform(r,0,0,r,0,0)}addEventListener('resize',fit);fit();
const COLS=['#ff4f3c','#ffcf3a','#22b8a7','#fff','#ff8fab'];
function kick(){if(!raf)raf=requestAnimationFrame(tick)}
function burst(x,y,n=14,word,cols=COLS){for(let i=0;i<n;i++){const a=rnd(0,Math.PI*2),v=rnd(2,8);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,life:rnd(30,55),t:0,c:pick(cols),s:rnd(5,11),k:Math.random()<.5?'star':'dot',r:rnd(0,6)})}if(word)parts.push({x,y:y-30,vx:rnd(-1,1),vy:-1.6,life:50,t:0,word,s:rnd(30,44),r:rnd(-.3,.3)});kick()}
function drops(x,y,n,c){for(let i=0;i<n;i++){const a=rnd(Math.PI*.9,Math.PI*2.1),v=rnd(2,7);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(25,45),t:0,c,s:rnd(4,10),k:'dot',r:0})}kick()}
function paper(x,y,n){for(let i=0;i<n;i++)parts.push({x:x+rnd(-60,60),y:y+rnd(-20,20),vx:rnd(-5,5),vy:rnd(-9,-3),life:rnd(60,100),t:0,c:'#fff',s:rnd(10,18),k:'paper',r:rnd(0,6),vr:rnd(-.2,.2)});kick()}
function feathers(x,y,n){for(let i=0;i<n;i++)parts.push({x,y,vx:rnd(-4,4),vy:rnd(-6,-1),life:rnd(60,90),t:0,c:'#fffbe8',s:rnd(10,16),k:'feather',r:rnd(0,6),vr:rnd(-.15,.15)});kick()}
function star(x,y,r){cx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;cx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}cx.closePath();cx.fill();cx.stroke()}
function tick(){cx.clearRect(0,0,innerWidth,innerHeight);parts=parts.filter(p=>p.t<p.life);
 for(const p of parts){p.t++;p.x+=p.vx;p.y+=p.vy;const light=p.k==='paper'||p.k==='feather';p.vy+=p.word?0:(light?.12:.25);if(light){p.vx*=.97;p.r+=p.vr;if(p.k==='feather')p.vx+=Math.sin(p.t/6)*.3}
  cx.globalAlpha=Math.max(1-p.t/p.life,0);cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.strokeStyle='#1d1a2f';cx.lineWidth=2;cx.fillStyle=p.c;
  if(p.word){const sc=1+Math.min(p.t/8,1)*.3;cx.scale(sc,sc);cx.font=`${p.s}px "Luckiest Guy",Impact,sans-serif`;cx.textAlign='center';cx.lineWidth=6;cx.strokeText(p.word,0,0);cx.fillStyle='#ffcf3a';cx.fillText(p.word,0,0)}
  else if(p.k==='star')star(0,0,p.s);else if(p.k==='paper'){cx.fillRect(-p.s/2,-p.s*.65,p.s,p.s*1.3);cx.strokeRect(-p.s/2,-p.s*.65,p.s,p.s*1.3)}
  else if(p.k==='feather'){cx.beginPath();cx.ellipse(0,0,p.s,p.s*.35,0,0,7);cx.fill();cx.stroke()}else{cx.beginPath();cx.arc(0,0,p.s/2,0,7);cx.fill()}
  cx.restore()}
 cx.globalAlpha=1;raf=parts.length?requestAnimationFrame(tick):0;if(!raf)cx.clearRect(0,0,innerWidth,innerHeight)}
function shake(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2600)}
let rage=100;
function calm(n){const was=rage;rage=Math.max(0,rage-n);$('#rageBar').style.width=rage+'%';$('#rageTxt').textContent=Math.round(rage)+'%';if(was>0&&rage===0){toast('Rage meter at 0%. You may now reply to that email calmly.');sfx.ding()}save()}
function save(){store.set('stats',stats);SB.renderStats&&SB.renderStats()}
/* screen point -> an svg element's own coordinates */
function toSvg(svgEl,x,y){const m=svgEl.getScreenCTM();if(!m)return{x:0,y:0};const p=new DOMPoint(x,y).matrixTransform(m.inverse());return{x:p.x,y:p.y}}
/* character helpers: work with any SBChar build */
function charSvg(ch,opt={}){let s=SBChar.render(ch,opt);if(opt.fit)s=s.replace(/preserveAspectRatio="[^"]*"/,`preserveAspectRatio="${opt.fit}"`);if(opt.attrs)s=s.replace('<svg ',`<svg ${opt.attrs} `);return s}
function line(ch,kind){try{const r=SBChar.line?SBChar.line(ch,kind):SBChar.react(ch,kind,{silent:true});return typeof r==='string'?r:(r&&(r.line||r.text))||''}catch(e){return''}}
function face(el,ex,opt={},ms){if(!el)return;try{SBChar.express(el,ex,opt)}catch(e){}clearTimeout(el._sbT);if(ms)el._sbT=setTimeout(()=>{try{SBChar.express(el,'idle')}catch(e){}},ms)}
const games={};
function show(){const h=location.hash.slice(1),v=document.getElementById('v-'+h)?h:'home';
 $$('.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));
 Object.entries(games).forEach(([k,g])=>{if(k!==v&&g.active){g.active=false;g.leave&&g.leave()}});
 const g=games[v];if(g&&!g.active){g.active=true;g.enter&&g.enter()}scrollTo(0,0)}
window.SB={$,$$,store,stats,rnd,pick,esc,audio,sfx,setMute,get muted(){return muted},get ac(){return ac},set ac(v){ac=v},buzz,burst,drops,paper,feathers,shake,toast,calm,save,toSvg,charSvg,face,line,games,show};
})();

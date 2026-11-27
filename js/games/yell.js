/* Yell at the Pests: hold to charge a rant, or use the mic */
(function(){
const {$,$$,rnd,pick,sfx,buzz,burst,paper,shake,toast,calm,stats,esc}=SB;
const RANTS=['IT IS NOT A QUICK QUESTION!','STOP REPLYING ALL!','THAT WAS MY YOGURT!','MUTE YOURSELF!','STOP CC-ING MY MANAGER!','NO FISH IN THE MICROWAVE!'];
$('#chips').innerHTML=RANTS.map(r=>`<button class="chip">${esc(r)}</button>`).join('');
$$('#chips .chip').forEach(c=>c.addEventListener('click',()=>{$('#rant').value=c.textContent}));
const XS=[120,300,480];let crew=[],idle=[];
const board=$('#board'),st=$('#yellStage'),yb=$('#yellBtn');
function draw(){const a=SBChar.active();const others=SBChar.list().filter(c=>!c.nice&&c.id!==a.id);crew=[others[0]||a,a,others[1]||a];
 board.innerHTML=crew.map((c,i)=>`<g class="ex" id="ex${i}">${SB.charSvg(c,{expression:'idle',attrs:`x="${XS[i]-85}" y="30" width="170" height="204"`})}</g>`).join('')
 +`<rect x="10" y="226" width="580" height="40" rx="6" fill="#8a5a33" stroke="#1d1a2f" stroke-width="4"/><rect x="10" y="226" width="580" height="8" fill="#a8703f"/><g fill="#fff" stroke="#1d1a2f" stroke-width="2"><rect x="70" y="216" width="40" height="12" transform="rotate(-6 90 222)"/><rect x="270" y="216" width="44" height="12" transform="rotate(4 292 222)"/><rect x="450" y="216" width="40" height="12"/></g><g font-family="Nunito,sans-serif" font-weight="800" font-size="16" text-anchor="middle" fill="#fff">${crew.map((c,i)=>`<text x="${XS[i]}" y="254">${esc(c.name)}</text>`).join('')}</g>`;
 idleAnim()}
function idleAnim(){idle.forEach(a=>a.cancel());idle=crew.map((c,i)=>$('#ex'+i).animate([{transform:'rotate(-1deg)'},{transform:'rotate(1deg)'}],{duration:1600+i*300,direction:'alternate',iterations:Infinity,easing:'ease-in-out'}))}
let power=0,holding=false,chargeT=0,osc=null,oscG=null,count=0,loud=0;
function setPow(p){power=Math.min(100,Math.max(0,p));$('#pwBar').style.width=power+'%';$('#pwTxt').textContent=Math.round(power)+'%';
 $('#pwLbl').textContent=power<1?(micOn?'Mic is live. Let it out!':'Hold the button to charge'):power<40?'Mild frustration...':power<75?'Proper annoyed!':'FULL VOLCANO MODE';
 const ac=SB.ac;if(osc&&ac){osc.frequency.setTargetAtTime(110+power*4,ac.currentTime,.05);oscG.gain.setTargetAtTime(.04+power/900,ac.currentTime,.05)}
 st.style.transform=power>60?`translate(${rnd(-1,1)*power/40}px,${rnd(-1,1)*power/40}px)`:''}
function start(e){if(e)e.preventDefault();if(holding)return;holding=true;yb.classList.add('held');yb.textContent='AAAAAAA...';const a=SB.audio();
 if(a){osc=a.createOscillator();oscG=a.createGain();const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=1400;osc.type='sawtooth';oscG.gain.value=.04;osc.connect(f).connect(oscG).connect(a.destination);osc.start()}
 const t0=performance.now();const step=()=>{if(!holding)return;setPow((performance.now()-t0)/18);chargeT=requestAnimationFrame(step)};step()}
function release(){if(!holding)return;holding=false;cancelAnimationFrame(chargeT);yb.classList.remove('held');yb.textContent='Hold to YELL';
 if(osc){try{oscG.gain.setTargetAtTime(0,SB.ac.currentTime,.03);osc.stop(SB.ac.currentTime+.1)}catch(e){}osc=null}
 const p=Math.max(power,8);setPow(0);fire(p)}
yb.addEventListener('pointerdown',start);['pointerup','pointerleave','pointercancel'].forEach(ev=>yb.addEventListener(ev,release));
yb.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)start(e)});yb.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')release()});
yb.addEventListener('contextmenu',e=>e.preventDefault());
function fire(p){const txt=($('#rant').value.trim()||pick(RANTS)).toUpperCase(),sr=st.getBoundingClientRect();
 const b=document.createElement('div');b.className='blast';b.textContent=txt;b.style.fontSize=Math.round(18+p*.34)+'px';st.append(b);
 const dur=650-p*2.5;
 b.animate([{transform:'translate(-50%,0) scale(.4)',opacity:1},{transform:`translate(-50%,-${sr.height*.42}px) scale(1.15)`,opacity:1,offset:.7},{transform:`translate(-50%,-${sr.height*.5}px) scale(1.6)`,opacity:0}],{duration:dur+500,easing:'ease-out'}).onfinish=()=>b.remove();
 sfx.whoosh(p);buzz(p>70?[40,30,80]:40);
 setTimeout(()=>{idle.forEach(a=>a.cancel());const back=900+p*14;
  crew.forEach((c,i)=>{const g=$('#ex'+i),inner=g.querySelector('svg'),lean=(i-1)*p*.12-p*.04;
   g.animate([{transform:'none'},{transform:`rotate(${lean}deg) skewX(${-p*.18}deg) scaleY(${1-p/600})`,offset:.2},{transform:`rotate(${lean*.6}deg) skewX(${-p*.12}deg)`,offset:.7},{transform:'none'}],{duration:back,easing:'ease-out'});
   SB.face(inner,p>70?'dizzy':'shocked',{},back);
   if(p>55){const hair=inner.querySelector('.c-hair');if(hair&&hair.childElementCount+(hair.getAttribute('d')?1:0)){hair.style.transformBox='fill-box';hair.style.transformOrigin='50% 50%';const dx=rnd(60,160)*(i-1||1);
    hair.animate([{transform:'none'},{transform:`translate(${dx}px,-${160+p}px) rotate(${rnd(200,540)}deg)`,offset:.45},{transform:`translate(${dx}px,-${160+p}px) rotate(${rnd(200,540)}deg)`,opacity:0,offset:.8},{transform:'none',opacity:0},{transform:'none',opacity:1}],{duration:2600})}}});
  setTimeout(idleAnim,back+100);
  const br=board.getBoundingClientRect();paper(br.left+br.width/2,br.top+br.height*.75,Math.round(p/6)+3);
  if(p>85)burst(br.left+br.width/2,br.top+br.height*.3,24,'BOOM!');shake(st);
  count++;stats.rants++;loud=Math.max(loud,Math.round(60+p*.6));$('#yellN').textContent=count;$('#loud').textContent=loud+' dB';
  if(p>85)toast('Hair: airborne. The pests have entered "listening mode".');else if(Math.random()<.6)toast(`${crew[1].name}: "${SB.line(crew[1],'yell')}"`);
  calm(2+p/25)},dur*.55)}
/* optional mic: real yelling. Works in the installed app; some preview frames block the mic */
let micOn=false,micStream,an,micT,peak=0,loudSince=0;
function micStop(){micOn=false;micStream&&micStream.getTracks().forEach(t=>t.stop());cancelAnimationFrame(micT);$('#micBtn').textContent='Use mic';setPow(0)}
$('#micBtn').addEventListener('click',async()=>{if(micOn)return micStop();
 try{micStream=await navigator.mediaDevices.getUserMedia({audio:true});const ac=SB.ac||new(window.AudioContext||window.webkitAudioContext)();SB.ac=ac;if(ac.state==='suspended')ac.resume();
  const src=ac.createMediaStreamSource(micStream);an=ac.createAnalyser();an.fftSize=1024;src.connect(an);micOn=true;$('#micBtn').textContent='Mic on';setPow(0);
  const buf=new Float32Array(an.fftSize);const loop=()=>{if(!micOn)return;an.getFloatTimeDomainData(buf);let s=0;for(const v of buf)s+=v*v;const lv=Math.min(100,Math.sqrt(s/buf.length)*400);
   if(lv>18){if(!loudSince)loudSince=performance.now();peak=Math.max(peak,lv);setPow(Math.max(power*.9,lv))}
   else if(loudSince){if(performance.now()-loudSince>250)fire(peak);loudSince=0;peak=0;setPow(0)}
   micT=requestAnimationFrame(loop)};loop()}
 catch(e){toast('No mic here. Holding the button works just as well.')}});
SB.games.yell={enter(){draw()},leave(){release();if(micOn)micStop()}};
addEventListener('sb:characterchange',()=>{if(SB.games.yell.active)draw()});
})();

/* Slap the Colleague */
(function(){
const {$,rnd,pick,sfx,buzz,burst,shake,toast,calm,stats,toSvg}=SB;
const WORDS=['SLAP!','WHAP!','POW!','THWACK!','BIFF!','SMACK!'];
let ch,n=0,combo=1,last=0,bubbleT,idleT,blush={L:.15,R:.15};
const wrap=$('#boss'),stage=$('#slapStage');let svg=null;
function mount(){ch=SBChar.active();wrap.innerHTML=SB.charSvg(ch,{expression:'idle'});svg=wrap.querySelector('svg');blush={L:.15,R:.15};
 $('#slapName').textContent=ch.name;say(SB.line(ch,'idle'),2600)}
function say(t,ms=2200){const b=$('#bubble');b.textContent=t;b.classList.remove('hide');clearTimeout(bubbleT);bubbleT=setTimeout(()=>b.classList.add('hide'),ms)}
wrap.addEventListener('pointerdown',e=>{if(!svg)return;
 e.preventDefault();SB.audio();const r=svg.getBoundingClientRect(),now=Date.now();
 const side=e.clientX<r.left+r.width/2?'L':'R',dir=side==='L'?1:-1;
 combo=now-last<650?Math.min(combo+1,20):1;last=now;n++;stats.slaps++;
 $('#slapN').textContent=n;$('#combo').textContent='x'+combo;
 sfx.slap();buzz(30);if(combo%5===0)sfx.boing();
 const head=svg.querySelector('.c-head');head.getAnimations().forEach(a=>a.cancel());
 const amt=Math.min(14+combo*1.5,32);
 head.animate([{transform:'none'},{transform:`translateX(${dir*amt}px) rotate(${dir*amt*.8}deg)`,offset:.18},{transform:`translateX(${-dir*6}px) rotate(${-dir*6}deg)`,offset:.55},{transform:'none'}],{duration:520,easing:'ease-out'});
 const bd=svg.querySelector('.c-body');bd&&bd.animate([{transform:'none'},{transform:`translateX(${dir*6}px)`},{transform:'none'}],{duration:400});
 blush[side]=Math.min(blush[side]+.12,.95);const ck=svg.querySelector(`.c-cheek[data-side="${side}"]`);ck&&ck.setAttribute('opacity',blush[side]);
 const m=document.createElementNS('http://www.w3.org/2000/svg','use');const cxp=side==='L'?97:203;
 m.setAttribute('href','#handS');m.setAttribute('x',cxp-35);m.setAttribute('y',150);m.setAttribute('width',70);m.setAttribute('height',70);m.setAttribute('color','#ff2d55');m.setAttribute('opacity','.45');m.setAttribute('transform',`rotate(${dir*-20} ${cxp} 185)`);
 const mk=svg.querySelector('.c-marks');mk&&mk.append(m);setTimeout(()=>{m.style.transition='opacity 1s';m.setAttribute('opacity','0');setTimeout(()=>m.remove(),1000)},900);
 SB.face(svg,combo>=8?'dizzy':'hit',{side},combo>=8?900:450);
 const hand=document.createElement('div');hand.className='hand';hand.innerHTML=`<svg viewBox="0 0 100 100" width="120" height="120" style="color:#ffcf9e;transform:scaleX(${dir})"><use href="#handS" stroke="#1d1a2f" stroke-width="3"/></svg>`;
 const sr=stage.getBoundingClientRect();hand.style.left=(e.clientX-sr.left-60)+'px';hand.style.top=(e.clientY-sr.top-60)+'px';stage.append(hand);
 hand.animate([{transform:`translateX(${-dir*160}px) rotate(${-dir*30}deg)`,opacity:0},{transform:'none',opacity:1,offset:.35},{transform:`translateX(${dir*30}px)`,opacity:0}],{duration:380,easing:'ease-out'}).onfinish=()=>hand.remove();
 burst(e.clientX,e.clientY,10+combo,combo>2||Math.random()<.4?pick(WORDS):null);
 if(combo>=6)shake(stage);
 if(n%7===0||combo===10||Math.random()<.22)say(SB.line(ch,'hit'),1600);
 if(n%25===0)toast(`${n} slaps. ${ch.name} has emailed you a recap. And cc'd everyone.`);
 calm(1.2);
});
SB.games.slap={enter(){mount();idleT=setInterval(()=>{if(Date.now()-last>4000)say(SB.line(ch,'idle'),2600)},5200)},leave(){clearInterval(idleT)}};
addEventListener('sb:characterchange',()=>{if(SB.games.slap.active)mount()});
})();

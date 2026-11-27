/* Smash the Inbox: 30-second whack-a-ping */
(function(){
const {$,$$,pick,sfx,buzz,burst,shake,toast,calm,stats,esc}=SB;
const BAD=[['mail','Got a sec?'],['cal','Quick sync?'],['mail','Reply-all: Thanks!'],['mail','Did you get my email?'],['cal','Can you cover for me?'],['mail','Per my last email'],['cal','Lunch at my desk (fish)'],['mail','FYI, cc your manager'],['mail','Just checking in!'],['cal','Brainstorm (5pm Fri)']];
const GOOD=[['cash','PAYCHECK'],['cash','BONUS']];
const sm={on:false,score:0,time:30,cells:[],spawnT:0,clockT:0};
$('#grid').innerHTML=Array.from({length:9},(_,i)=>`<div class="cell"><div class="item" data-i="${i}"></div></div>`).join('');
sm.cells=$$('#grid .item').map(el=>({el,up:false,good:false,t:0}));
sm.cells.forEach(c=>c.el.addEventListener('pointerdown',e=>{e.preventDefault();if(!sm.on||!c.up)return;
 c.up=false;clearTimeout(c.t);c.el.classList.add('hit');c.el.classList.remove('up');setTimeout(()=>c.el.classList.remove('hit'),350);
 if(c.good){sm.score=Math.max(0,sm.score-25);sfx.bad();buzz([60,40,60]);toast('Not the paycheck! -25');shake($('#smashStage'))}
 else{sm.score+=10;stats.smashed++;sfx.pop();buzz(20);burst(e.clientX,e.clientY,12,Math.random()<.35?pick(['SMASH!','DELETED!','BYE!','NOPE!']):null);calm(.8)}
 $('#score').textContent=sm.score}));
function spawn(){if(!sm.on)return;const free=sm.cells.filter(c=>!c.up);if(free.length){const c=pick(free);c.good=Math.random()<.16;const[ic,lbl]=pick(c.good?GOOD:BAD);
 c.el.className='item'+(c.good?' gold':'');c.el.innerHTML=`<svg viewBox="0 0 60 56"><use href="#${ic}S"/></svg><span>${esc(lbl)}</span>`;void c.el.offsetWidth;c.el.classList.add('up');c.up=true;
 c.t=setTimeout(()=>{c.up=false;c.el.classList.remove('up')},Math.max(650,1500-(30-sm.time)*28))}
 sm.spawnT=setTimeout(spawn,Math.max(320,800-(30-sm.time)*16))}
function start(){SB.audio();sm.on=true;sm.score=0;sm.time=30;$('#score').textContent=0;$('#time').textContent=30;$('#smOver').classList.remove('on');spawn();
 sm.clockT=setInterval(()=>{sm.time--;$('#time').textContent=sm.time;if(sm.time<=0)stop(true)},1000)}
function stop(done){if(!sm.on)return;sm.on=false;clearTimeout(sm.spawnT);clearInterval(sm.clockT);sm.cells.forEach(c=>{clearTimeout(c.t);c.up=false;c.el.classList.remove('up')});
 if(!done){$('#smOver').classList.add('on');return}
 const s=sm.score,nb=s>stats.best;if(nb)stats.best=s;SB.save();$('#best').textContent=stats.best;
 $('#smTitle').textContent=s>=300?'Inbox Zero Legend':s>=200?'Calendar Crusher':s>=100?'Ping Dodger':'Still in a meeting';
 $('#smMsg').textContent=`${s} points.${nb?' New best!':''}`;$('#smGo').textContent='Another shift';$('#smOver').classList.add('on');sfx.ding()}
$('#smGo').addEventListener('click',start);
SB.games.smash={enter(){$('#best').textContent=stats.best;const w=$('#smWho');if(w)w.textContent=SBChar.active().name},leave(){stop(false)}};
})();

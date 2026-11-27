/* Home screen, target picker, stats, install + offline */
(function(){
const {$,$$,stats,esc,sfx}=SB;
SB.renderStats=()=>{$('#stats').innerHTML=[['Lifetime slaps',stats.slaps],['Rants delivered',stats.rants],['Pings smashed',stats.smashed],['Pies landed',stats.pies],['Best inbox score',stats.best],['Best splat score',stats.pieBest]].map(([k,v])=>`<span>${k} <b>${v|0}</b></span>`).join('')};
function renderPicker(){const a=SBChar.active();$('#targetName').textContent=a.name;
 $('#picker').innerHTML=SBChar.list().filter(c=>!c.nice).map(c=>`<button class="who${c.id===a.id?' on':''}" data-id="${esc(c.id)}" aria-pressed="${c.id===a.id}" title="${esc(c.name)}">${SB.charSvg(c,{expression:c.id===a.id?'smug':'idle',fit:'xMidYMin slice'})}<span>${esc(c.name)}</span></button>`).join('')+`<a class="who build" href="builder.html"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="30" fill="#fff" stroke="#1d1a2f" stroke-width="5"/><path d="M50 34v32M34 50h32" stroke="#ff4f3c" stroke-width="8" stroke-linecap="round"/></svg><span>Build your own</span></a>`;
 $$('#picker button.who').forEach(b=>b.addEventListener('click',()=>{SBChar.setActive(b.dataset.id);SB.audio();sfx.pop()}));
 $('#heroChar').innerHTML=SB.charSvg(a,{expression:'smug',attrs:'x="0" y="0" width="300" height="360"'})}
addEventListener('sb:characterchange',renderPicker);
addEventListener('storage',e=>{if(e.key&&e.key.startsWith('sb.'))renderPicker()});
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>{SB.audio();location.hash=b.dataset.go==='home'?'':b.dataset.go}));
$$('.mute').forEach(b=>b.addEventListener('click',()=>{SB.setMute(!SB.muted);if(!SB.muted){SB.audio();sfx.ding()}}));
SB.setMute(SB.muted);
addEventListener('hashchange',SB.show);
let deferred;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('#install').hidden=false});
$('#install').addEventListener('click',async()=>{if(!deferred)return;deferred.prompt();try{await deferred.userChoice}catch(e){}deferred=null;$('#install').hidden=true});
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.navigator.standalone;if(ios)$('#iosTip').hidden=false;
try{if('serviceWorker' in navigator&&window.isSecureContext)navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
renderPicker();SB.renderStats();SB.show();
})();

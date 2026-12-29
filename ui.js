/* A.R.T.E.M.I.S. 2.0: reorganiza os elementos já existentes (mesmos IDs e funções) em seis telas. */
(()=>{
const g=i=>document.getElementById(i),mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e};
document.head.append(mk('style','',`
:root{--c:#00ff88;--e:#17ff93;--l:#00ff8840}
body{background:#03140c!important;background-image:linear-gradient(#00ff880a 1px,transparent 1px),linear-gradient(90deg,#00ff880a 1px,transparent 1px),radial-gradient(90% 45% at 50% 22%,#0b5c3688,transparent)!important;background-size:32px 32px,32px 32px,100% 100%!important;overflow-x:hidden;height:100%}
#app{display:none!important}
#j2{display:flex;flex-direction:column;height:100%;width:100%;max-width:1400px;margin:auto}
#top{display:flex;justify-content:space-between;align-items:center;padding:8px 14px;border-bottom:1px solid var(--l);letter-spacing:.3em;color:var(--c);font-size:13px}
#st2{color:#3ee68a;letter-spacing:.1em;font-size:11px}body.erro #st2{color:#ff4d5e}
#views{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:10px}
.v{display:none;gap:10px;grid-template-columns:1fr 1fr;align-content:start}.v.on{display:grid;animation:entra .3s}
@keyframes entra{from{opacity:0;transform:translateY(8px)}}
.v>*{grid-column:1/-1;min-width:0;align-self:start}.v>.meio{grid-column:auto}
#j2 section,.pn,#j2 #resp,#spbox summary{border:1px solid var(--l);border-radius:14px;background:#07261899;backdrop-filter:blur(6px);padding:10px 12px;clip-path:none;box-shadow:inset 0 0 18px #17ff931f;margin:0}
.pn h2,#j2 h2{font-size:10px;letter-spacing:.25em;color:var(--c)}
.big{font-size:20px;font-weight:500}
.grade{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center;font-size:10px}.grade b{display:block;font-size:15px;color:var(--c);overflow-wrap:anywhere}
#j2 canvas{width:100%;height:38vh;min-height:250px;flex:none}
#j2 #holo{position:static}#j2 #resp{max-height:30vh;overflow:auto;max-width:none;width:100%}
#base{padding:6px 10px;border-top:1px solid var(--l);background:#03140cee}
#base>div:first-child{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px 8px;margin-bottom:4px;font-size:10px}#j2 #base>div:first-child button{padding:3px 10px;font-size:10px}
#base #f{margin:0;border-radius:999px;border-color:var(--l)}
#j2 #mic{width:52px;height:52px;border-radius:50%;border:1px solid var(--c);background:radial-gradient(#17ff93,#062a19);box-shadow:0 0 16px #00ff8888;color:#fff;font-size:10px;padding:0;flex:none}
#nav{display:grid;grid-template-columns:repeat(6,1fr);border-top:1px solid var(--l);background:#041a10;padding-bottom:env(safe-area-inset-bottom,0px)}
#j2 #nav button{border:0;background:none;border-radius:0;padding:9px 0;font-size:9px;letter-spacing:.06em;color:#7fad98;border-top:2px solid transparent}
#j2 #nav button.on{color:var(--c);border-top-color:var(--c);text-shadow:0 0 8px var(--c)}
#log p{margin:0 0 8px;white-space:pre-wrap;text-transform:none;padding:8px 10px;border-left:2px solid var(--c);background:#07261899}#log p.eu{border-color:var(--e);margin-left:12%}
#boot{position:fixed;inset:0;z-index:50;pointer-events:none;display:grid;place-items:center;background:#000;color:var(--c);letter-spacing:.35em;text-align:center;animation:some .5s 1.6s forwards}
#boot i{position:absolute;width:180px;height:180px;border-radius:50%;border:2px dashed var(--c);animation:monta 1.4s ease-out}
#boot:before,#boot:after{content:'';position:absolute;left:0;right:0;top:50%;height:1px;background:var(--l);animation:linha 1.2s}#boot:after{animation-delay:.3s}
@keyframes monta{from{transform:scale(.1) rotate(-200deg);opacity:0}}@keyframes linha{from{transform:translateY(-50vh)}}@keyframes some{to{opacity:0;visibility:hidden}}
@media(min-width:900px){#j2{display:grid;grid-template:"t t" auto "n v" minmax(0,1fr) "n b" auto/96px 1fr}#top{grid-area:t}#views{grid-area:v}#base{grid-area:b}#nav{grid-area:n;display:flex;flex-direction:column;border:0;border-right:1px solid var(--l)}
#vc.on{grid-template-columns:260px 1fr 260px;grid-auto-flow:dense}#vc>*{grid-column:2}#vc>.esq{grid-column:1}#vc>.dir{grid-column:3}#j2 canvas{height:56vh}}
@media(prefers-reduced-motion:reduce){#boot{display:none}.v.on{animation:none}}`));

const app=mk('div'),views=mk('div'),nav=mk('nav'),base=mk('div');app.id='j2';views.id='views';nav.id='nav';base.id='base';
const top=mk('div','','<span>A.R.T.E.M.I.S.</span><span id="st2"></span>');top.id='top';
const telas=[['vc','COMMAND','◎'],['vh','CHAT','▤'],['vs','SEARCH','⌕'],['vw','WORKSPACE','▦'],['va','APPS','⬡'],['vy','SYSTEM','⚙']],V={};
const abrir=id=>{telas.forEach(([t])=>{V[t].classList.toggle('on',t===id);g('n'+t).classList.toggle('on',t===id)});views.scrollTop=0};
telas.forEach(([id,n,ic])=>{V[id]=mk('div','v');V[id].id=id;views.append(V[id]);const b=mk('button','',`<div style="font-size:18px">${ic}</div>${n}`);b.type='button';b.id='n'+id;b.onclick=()=>abrir(id);nav.append(b)});
const sec=i=>g(i)&&g(i).closest('section'),por=(t,...els)=>els.forEach(e=>e&&V[t].append(e));
const saude=mk('div','pn meio esq','<h2>SYSTEM HEALTH</h2><div class="big" id="sh"></div><div id="shd"></div>'),
 nucleo=mk('div','pn meio dir','<h2>AI CORE</h2><div class="big" id="ac"></div><div id="acd"></div>'),
 brief=mk('div','pn dir','<h2>BRIEFING</h2><div id="bd"></div><div class="grade"><div><b id="bt"></b>Tarefas</div><div><b id="bm"></b>Assuntos</div><div><b id="bn"></b>Avisos</div><div><b>—</b>Eventos: sem acesso</div></div><button type="button" id="bb2">Notícias do dia</button>'),
 live=mk('div','pn esq','<h2>LIVE INTELLIGENCE</h2><div class="grade"><div><b id="lr"></b>Rede</div><div><b id="lm"></b>Memória JS</div><div><b id="lf"></b>FPS núcleo</div><div><b id="lb"></b>Bateria</div></div><div id="lu"></div>');
por('vc',g('cv'),g('est'),g('leg'),saude,nucleo,g('resp'),g('spbox'),brief,live);
const log=mk('div');log.id='log';por('vh',mk('div','pn','<h2>CONVERSA (somente nesta sessão)</h2>'),log);
por('vs',g('busca'));if(g('busca'))g('busca').open=true;
por('vw',sec('tar'),sec('cmd'),sec('pt'),sec('clima'));
por('va',sec('al'),sec('dc'));
por('vy',sec('sis'),sec('ia'),sec('bat'),g('security'),sec('vs'),sec('modo'),sec('diag'),sec('if'),sec('mon'),g('holo'));
const wk=g('wk')&&g('wk').parentElement;if(wk)base.append(wk);base.append(g('f'));
app.append(top,views,base,nav);document.body.append(app);abrir('vc');
// Tela limpa: status vai para SYSTEM; o teclado e os controles de voz ficam recolhidos
por('vy',saude,nucleo);
const tec=mk('button','','⌨');tec.type='button';tec.id='tec';tec.setAttribute('aria-label','Digitar');tec.onclick=()=>{if(base.classList.toggle('aberto'))g('in').focus()};g('f').append(tec);
if(window.JarvisNative&&JarvisNative.toggleWake){const b=mk('button','pn','Ligar/desligar "Artemis" em 2º plano');b.type='button';b.onclick=()=>JarvisNative.toggleWake();V.vy.prepend(b)}
document.head.append(mk('style','',`#base{border:0;background:none}#base:not(.aberto)>div:first-child,#base:not(.aberto) #in,#base:not(.aberto) #env{display:none}
#j2 #base:not(.aberto) #f{justify-content:center;align-items:center;background:none;border:0;gap:14px}#j2 #tec{border:0;background:none;font-size:22px;padding:6px 10px}#base.aberto{background:#03140cee}`));
g('bb2').onclick=()=>g('brief').click();
V.va.addEventListener('click',e=>{if(e.target.closest('#al button'))abrir('vc')});

// Conversa: registra comandos e respostas
const dizer=(t,eu)=>{const p=mk('p',eu?'eu':'');p.textContent=(eu?'Senhor: ':'A.R.T.E.M.I.S.: ')+t;log.append(p);while(log.children.length>40)log.firstChild.remove()};
const original=window.enviar;window.enviar=q=>{if(q&&q.trim())dizer(q.trim(),true);return original(q)};
let espera,ultima='';
new MutationObserver(()=>{clearTimeout(espera);const t=g('resp').textContent;
 document.body.classList.toggle('erro',/falh|não foi possível|sem conexão|bloquead|indisponível/i.test(t));
 espera=setTimeout(()=>{if(t!==ultima&&!/^(Consultando|Analisando)/.test(t)){ultima=t;dizer(t)}},1500)}).observe(g('resp'),{childList:true,characterData:true,subtree:true});

// Somente dados reais; o que o navegador não informa aparece como indisponível
async function painel(){if(document.hidden)return;
 const mods=[window.Spot,window.Busca,window.Wake,window.abrirApp,window.atualizarSeguranca,window.pmVer],ok=mods.filter(Boolean).length,on=navigator.onLine,c=navigator.connection,m=performance.memory;
 g('st2').textContent=document.body.classList.contains('erro')?'● ERRO':on?'● ONLINE':'● OFFLINE';
 g('sh').textContent=ok+'/'+mods.length;g('shd').textContent='módulos carregados · '+(on?'conectado':'sem conexão');
 g('ac').textContent=g('est').textContent;g('acd').textContent='Conversa IA: '+(window.claude&&window.claude.use?'disponível':'indisponível')+' · Busca: '+(localStorage.getItem('jv_s_url')?'configurada':'não configurada')+(window.Wake&&Wake.ativo?' · escuta ligada':'');
 g('bd').textContent=new Date().toLocaleString('pt-BR',{dateStyle:'full',timeStyle:'short'});
 g('bt').textContent=tar.length;g('bm').textContent=PM.t.length;g('bn').textContent=PM.n.length;
 g('lr').textContent=c&&c.downlink?c.downlink+' Mb/s':'Indisponível';g('lm').textContent=m?Math.round(m.usedJSHeapSize/1048576)+' MB':'Indisponível';g('lf').textContent=fps||'—';
 try{const b=await navigator.getBattery();g('lb').textContent=Math.round(b.level*100)+'%'}catch(e){g('lb').textContent='Indisponível'}
 g('lu').textContent='Atualizado às '+new Date().toLocaleTimeString('pt-BR')}
painel();setInterval(painel,2000);
const boot=mk('div','','<i></i><div>A.R.T.E.M.I.S.<br>ONLINE</div>');boot.id='boot';document.body.append(boot);setTimeout(()=>boot.remove(),2300);
})();

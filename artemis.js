/* A.R.T.E.M.I.S. EMERALD: paleta final e apresentação da primeira inicialização. */
(()=>{
const g=i=>document.getElementById(i),ls=(k,v)=>{try{return v===undefined?localStorage.getItem(k)||'':localStorage.setItem(k,v)}catch(e){return''}};
document.head.insertAdjacentHTML('beforeend',`<style>
body{background:#050807!important;background-image:radial-gradient(75% 38% at 50% 30%,#07110c,transparent)!important;color:#d5f5e4}
#art-intro{position:fixed;inset:0;z-index:60;background:#050807;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center;text-transform:none;overflow:auto}
#art-orbe{width:170px;height:170px;flex:none;border-radius:50%;background:radial-gradient(#8affc2 0,#00a85a 12%,transparent 30%),radial-gradient(#39e695 1px,transparent 1.6px) 0 0/13px 13px;box-shadow:0 0 50px #00a85a55,inset 0 0 30px #075c34;animation:surge 2.4s ease-out,pulsa 3s 2.4s infinite alternate}
@keyframes surge{from{opacity:0;transform:scale(.2) rotate(-90deg)}}@keyframes pulsa{to{transform:scale(1.06)}}
@media(prefers-reduced-motion:reduce){#art-orbe{animation:none}}
#art-txt{font-size:17px;max-width:420px;min-height:110px;color:#d5f5e4}</style>`);
const nome=()=>ls('art_nome');
const passos=[
 'Olá! Eu sou A.R.T.E.M.I.S., sua nova assistente pessoal inteligente. É um prazer iniciar esta experiência com você.',
 'Posso pesquisar na internet, abrir aplicativos, informar o clima, controlar o Spotify, anotar tarefas e reconhecer gestos das mãos.',
 'Como devo chamar você?',
 'Peço cada permissão apenas quando for usada: microfone para ouvir, câmera para gestos, localização para o clima e notificação para a escuta em segundo plano. Você pode negar ou revogar.',
 'A voz pode ser ajustada em System, no item Voz. Para me chamar, diga Ártemis. Estou pronta.'];
function apresentar(){
 let i=0;const d=document.createElement('div');d.id='art-intro';
 d.innerHTML='<div id="art-orbe"></div><div id="art-txt" aria-live="polite"></div><input id="art-nome" placeholder="Seu nome" maxlength="24" hidden><div><button type="button" id="art-ouvir">Ouvir</button> <button type="button" id="art-ok">Continuar</button> <button type="button" id="art-pular">Pular</button></div>';
 document.body.append(d);
 const mostrar=()=>{g('art-txt').textContent=passos[i];g('art-nome').hidden=i!==2;g('art-nome').value=nome()};
 const fechar=()=>{ls('art_intro','1');speechSynthesis&&speechSynthesis.cancel();d.remove()};
 g('art-ouvir').onclick=()=>{speechSynthesis&&speechSynthesis.cancel();falar(passos[i])};
 g('art-ok').onclick=()=>{if(i===2)ls('art_nome',g('art-nome').value.trim());if(++i>=passos.length)return fechar();mostrar();speechSynthesis&&speechSynthesis.cancel();falar(passos[i])};
 g('art-pular').onclick=fechar;d.addEventListener('click',e=>e.stopPropagation());mostrar()}
const rever=document.createElement('button');rever.type='button';rever.className='pn';rever.textContent='Rever a apresentação';rever.onclick=apresentar;g('vy')&&g('vy').prepend(rever);
if(!ls('art_intro'))apresentar();
else if(nome()){const h=new Date().getHours();g('resp').textContent=(h>=5&&h<12?'Bom dia':h>=12&&h<18?'Boa tarde':'Boa noite')+', '+nome()+'. Como posso ajudar?'}
})();

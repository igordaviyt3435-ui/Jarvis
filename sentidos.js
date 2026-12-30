/* A.R.T.E.M.I.S. DEVICE & VISION: câmera sob comando; uma foto só é enviada quando se pede análise. */
(()=>{
const g=i=>document.getElementById(i),N=window.JarvisNative;
let fluxo=null,zoom=1,ocupada=false;
const box=document.createElement('section');box.style.cssText='display:none;text-align:center';
box.innerHTML='<h2>● CÂMERA ATIVA</h2><video id="sv" muted playsinline style="width:100%;max-height:34vh;object-fit:cover;border-radius:12px"></video><img id="sf" alt="Foto capturada" style="display:none;width:40%;border-radius:8px"><div id="sb"></div>';
g('resp').before(box);const v=g('sv');
const dizer=t=>{$('resp').textContent=t;falar(t)};
async function abrir(){if(fluxo)return true;try{fluxo=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:1280,height:720}});v.srcObject=fluxo;await v.play();box.style.display='block';g('nvc').click();return true}catch(e){dizer('Não consegui abrir a câmera. Verifique a permissão.');return false}}
function fechar(){fluxo&&fluxo.getTracks().forEach(t=>t.stop());fluxo=null;zoom=1;v.style.transform='';box.style.display='none';g('sf').style.display='none'}
function quadro(){const w=v.videoWidth/zoom,h=v.videoHeight/zoom,e=Math.min(1,768/Math.max(w,h)),c=document.createElement('canvas');c.width=w*e;c.height=h*e;c.getContext('2d').drawImage(v,(v.videoWidth-w)/2,(v.videoHeight-h)/2,w,h,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.7)}
async function analisar(p){if(ocupada)return;if(!fluxo){if(!await abrir())return;dizer('Aponte para o objeto.');await new Promise(r=>setTimeout(r,2500))}
 ocupada=true;$('resp').textContent='Analisando a imagem…';mudar('analise');
 try{const r=await fetch(localStorage.getItem('jv_s_url'),{method:'POST',headers:{'Content-Type':'application/json','X-Jarvis-Code':localStorage.getItem('jv_s_code')||''},body:JSON.stringify({tipo:'imagem',pergunta:p,imagem:quadro()})}),d=await r.json();if(!r.ok)throw Error(d.erro);mudar('espera');dizer(d.resposta)}
 catch(e){mudar('espera');dizer('Não consegui analisar: '+e.message)}ocupada=false}
const foto=()=>{if(!fluxo)return abrir();g('sf').src=quadro();g('sf').style.display='inline';dizer('Foto capturada. Ela fica apenas na tela e não é salva.')};
const aproximar=()=>{if(!fluxo)return;zoom=zoom>=3?1:zoom+1;v.style.transform='scale('+zoom+')';dizer('Zoom '+zoom+' vezes.')};
[['Analisar',()=>analisar('O que é este objeto?')],['Foto',foto],['Zoom',aproximar],['Fechar',fechar]].forEach(([n,f])=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=f;g('sb').append(b)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)fechar()});
function aparelho(cmd,arg){if(!(N&&N.device)){dizer('Isso exige o aplicativo Android versão 5.2.');return null}return N.device(cmd,arg||'')}
const mapa=q=>{dizer('Toque para abrir o mapa.');$('resp').append(link('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q),'Abrir no mapa'))};
const REGRAS=[
 [/^(abr(a|e|ir)|lig\w*|ativ\w*) (a |minha |a minha )?câmera$/,abrir],[/^(fech\w*|deslig\w*) (a |minha |a minha )?câmera$/,fechar],
 [/^tir\w* (uma )?foto/,foto],[/^aproxim\w*/,aproximar],
 [/o que (é|e) (isso|isto|esse|este)|o que estou segurando|analis\w* (esse|este|isso|a imagem|o objeto)|descrev\w* o que|leia o que está escrito|para que serve (isso|isto)|como (esse|este) .+ funciona|modelo (desse|deste)|identifique/,null],
 [/(lig\w*|acend\w*|ativ\w*) (a )?lanterna/,()=>dizer(aparelho('lanterna','1')||'')],[/(deslig\w*|apag\w*|desativ\w*) (a )?lanterna/,()=>dizer(aparelho('lanterna','0')||'')],
 [/(abr\w*|ativ\w*|lig\w*|conect\w*).*(bluetooth|fone)/,()=>dizer(aparelho('abrir','bluetooth')||'')],[/bluetooth|dispositivos.*conectados/,()=>dizer(aparelho('bluetooth')||'')],
 [/abr\w*.*(configurações de (rede|wi-?fi)|wi-?fi)/,()=>dizer(aparelho('abrir','rede')||'')],[/wi-?fi|conexão com a internet|estou conectado/,()=>dizer(aparelho('rede')||'')],
 [/(agenda|compromisso).*amanhã|amanhã.*agenda|o que tenho (para |pra )?amanhã/,()=>dizer(aparelho('agenda','1')||'')],[/(minha agenda|na agenda|compromissos)|o que tenho (para |pra )?hoje/,()=>dizer(aparelho('agenda','0')||'')],
 [/^(marqu\w*|agend\w*|cri\w* (um )?(evento|lembrete))\s*(.*)/,(m)=>dizer(aparelho('evento',m[4]||'Compromisso')||'')],
 [/(encontr\w*|onde tem|procur\w*) (um |uma )?(.+?) (mais )?próxim[oa]/,m=>mapa(m[3]+' perto de mim')],[/como (eu )?chego (até|em|no|na) (.+)/,m=>mapa(m[3])],
 [/^onde estou|minha localização/,()=>navigator.geolocation.getCurrentPosition(p=>mapa(p.coords.latitude.toFixed(4)+','+p.coords.longitude.toFixed(4)),()=>dizer('Localização não permitida.'))]];
const antes=window.enviar;
window.enviar=q=>{const c=String(q||'').trim().toLowerCase().replace(/^(a\.?r\.?t\.?e\.?m\.?i\.?s\.?|ártemis)[,!:]?\s*/,'').replace(/[.!?]+$/,'');
 for(const[r,f]of REGRAS){const m=c.match(r);if(m){$('in').value='';return f?f(m):analisar(c)}}
 if(fluxo&&/\b(esse|este|essa|esta) (objeto|aparelho|produto|equipamento|peça)|nessa|nesse/.test(c)){$('in').value='';return analisar(c)}
 return antes(q)};
})();

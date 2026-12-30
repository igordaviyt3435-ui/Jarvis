/* A.R.T.E.M.I.S. AUTONOMOUS: modo offline e monitor proativo pelo backend próprio. */
(()=>{
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(e=>erro('offline: '+e.message));
const rede=()=>{document.body.classList.toggle('sem-rede',!navigator.onLine);if(!navigator.onLine)$('resp').textContent='Modo offline. Funções locais disponíveis.'};
addEventListener('online',rede);addEventListener('offline',rede);rede();
// Monitor proativo: usa a sua busca de notícias; avisa quando surge um link novo
window.pmVer=async function(){
 if(pmOcupado||ocupado||!navigator.onLine||!PM.t.length)return;
 const a=[...PM.t].sort((x,y)=>(x.quando||0)-(y.quando||0))[0];pmOcupado=true;pmMsg='';PM.prox=Date.now()+PM.int*60000/PM.t.length;pmDes();
 try{const r=await fetch(localStorage.getItem('jv_s_url'),{method:'POST',headers:{'Content-Type':'application/json','X-Jarvis-Code':localStorage.getItem('jv_s_code')||''},body:JSON.stringify({q:a.nome,tipo:'noticias'})}),d=await r.json();
  if(!r.ok)throw Error(d.erro);const l=d.resultados;if(!l.length)throw Error('sem fontes');
  const vistos=(a.fontes||[]).map(f=>f.url),novo=l.find(x=>!vistos.includes(x.url)),tinha=vistos.length>0;
  a.quando=Date.now();a.fontes=l.slice(0,5).map(x=>({url:x.url,title:x.titulo}));a.resumo=l[0].titulo;
  if(novo&&tinha){PM.n.unshift({nome:a.nome,resumo:novo.titulo,quando:a.quando});PM.n.length=Math.min(PM.n.length,15);const m='Há uma publicação nova sobre '+a.nome+': '+novo.titulo;$('resp').textContent=m;falar(m)}
 }catch(e){pmMsg='Falha: '+e.message;erro('monitor: '+e.message)}
 finally{pmOcupado=false;pmSalvar();pmDes()}};
$('pv').onclick=()=>pmVer();
})();

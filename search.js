/* J.A.R.V.I.S. SEARCH ENGINE: fala só com o seu backend; nenhuma chave de API aqui. */
window.Busca=(()=>{
const box=document.createElement('details');box.id='busca';box.style.cssText='width:100%;max-width:560px;margin:0 auto 8px;text-transform:none';
box.innerHTML='<summary>J.A.R.V.I.S. Search Engine</summary><input id="bq" placeholder="O que pesquisar?" maxlength="200"><button type="button" id="bb">Pesquisar</button> <button type="button" id="bv">Voz</button><div id="bs"></div><ul id="br" style="max-height:35vh;overflow:auto"></ul><div id="bh"></div><details><summary>Configurar backend</summary><input id="bu" placeholder="https://….workers.dev"><input id="bc" type="password" placeholder="Código de acesso"></details>';
document.querySelector('main').insertBefore(box,document.getElementById('f'));
const e=i=>document.getElementById(i),ls=(k,v)=>v===undefined?localStorage.getItem('jv_s_'+k)||'':localStorage.setItem('jv_s_'+k,v);
if(!ls('url'))ls('url','https://jarvis-busca.igordavi-yt3435.workers.dev'); // já vem configurado
e('bu').value=ls('url');e('bc').value=ls('code');
e('bu').onchange=()=>ls('url',e('bu').value.trim());e('bc').onchange=()=>ls('code',e('bc').value.trim());
let hist=[];try{hist=JSON.parse(ls('hist'))||[]}catch(x){}
function historico(){e('bh').textContent='';hist.forEach(q=>{const b=document.createElement('button');b.type='button';b.textContent=q;b.onclick=()=>pesquisar(q);e('bh').append(b)})}
let ativo=false,atualC=null;
async function pesquisar(q){
 if(ativo||!q.trim())return;
 if(!/^https:\/\//.test(ls('url'))){box.open=true;e('bs').textContent='Configure o endereço do backend.';return}
 ativo=true;box.open=true;e('br').textContent='';e('bs').textContent='Pesquisando…';$('resp').textContent='Consultando a internet, senhor.';
 const c=atualC=new AbortController(),t=setTimeout(()=>c.abort(),20000);
 try{
  const r=await fetch(ls('url'),{method:'POST',signal:c.signal,headers:{'Content-Type':'application/json','X-Jarvis-Code':ls('code')},body:JSON.stringify({q,noticia:/notícia|aconteceu|hoje/i.test(q)})});
  const d=await r.json();if(!r.ok)throw Error(d.erro);
  d.resultados.forEach(x=>{const l=document.createElement('li'),p=document.createElement('div');l.append(link(x.url,x.titulo));p.textContent=(x.data?x.data+' · ':'')+new URL(x.url).hostname+': '+x.descricao;l.append(p);e('br').append(l)});
  const n=d.resultados.length;e('bs').textContent=n+' resultado(s) · '+d.provedor+' · '+new Date().toLocaleString('pt-BR');
  const texto=!n?'Não encontrei resultados suficientes, senhor.':(d.resposta||'Pesquisa concluída, senhor. Primeiro resultado: '+d.resultados[0].titulo)+(n<2?' Há apenas uma fonte.':'');
  $('resp').textContent=texto;falar(texto);
  hist=[d.consulta,...hist.filter(h=>h!==d.consulta)].slice(0,6);ls('hist',JSON.stringify(hist));historico()
 }catch(x){e('bs').textContent=$('resp').textContent='A pesquisa falhou, senhor: '+(x.name==='AbortError'?'cancelada ou tempo esgotado':x.message)}
 finally{clearTimeout(t);ativo=false}}
e('bb').onclick=()=>pesquisar(e('bq').value);e('bq').onkeydown=k=>{if(k.key==='Enter')pesquisar(e('bq').value)};
e('bv').onclick=()=>ouvir(); // reutiliza o reconhecimento existente
historico();
function comando(txt){
 if(!ls('url'))return false; // sem backend, mantém o comportamento anterior
 const c=txt.trim().replace(/^j\.?a\.?r\.?v\.?i\.?s\.?[,!:]?\s*/i,'').replace(/[.!?]+$/,'');
 const m=c.match(/^(?:pesquis[ea]r?|procur[ea]r?|busqu?e|buscar|encontr[ea]r?)(?: na internet)?(?: sobre| por)?\s+(.+)$/i);
 const atual=/^(o que aconteceu|quais (são )?as (últimas )?notícias|notícias|previsão do tempo|cotação|preço d|compare )|\b(hoje|agora|atualmente)\b.*\b(brasil|mundo|notícia|preço|cotação)\b/i.test(c);
 const semIA=!(window.claude&&window.claude.use); // site hospedado: sem IA de conversa
 if(!m&&!atual&&!semIA)return false;
 if(/^(abr|acesse)/i.test(c))return false;
 const dizer=t=>{$('in').value='';$('resp').textContent=t;falar(t);return true};
 const tarefa=c.match(/^(?:anot[ea]r?|lembre(?:-me)? de|adicion[ea]r?)(?: a| uma)?(?: tarefa)?[:,]?\s+(.+)$/i);
 if(semIA&&tarefa){tar.push(tarefa[1].slice(0,180));salvar();listas();return dizer('Tarefa anotada, senhor.')}
 if(semIA&&/^que horas|^qual (é )?a (hora|data)|^que dia/i.test(c))return dizer(new Date().toLocaleString('pt-BR',{dateStyle:'full',timeStyle:'short'})+', senhor.');
 $('in').value='';pesquisar(/briefing/i.test(c)?'principais notícias de hoje no Brasil e em tecnologia':m?m[1]:c.slice(0,200));return true}
return{comando,cancelar(){atualC&&atualC.abort()}}})();

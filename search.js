/* A.R.T.E.M.I.S. SEARCH 2.0: o site fala só com o seu backend; nenhuma chave de API aqui. */
window.Busca=(()=>{
const box=document.createElement('details');box.id='busca';box.style.cssText='width:100%;max-width:560px;margin:0 auto;text-transform:none';
box.innerHTML=`<summary>A.R.T.E.M.I.S. Search</summary><div id="bcat"></div><input id="bq" placeholder="O que pesquisar?" maxlength="200"><button type="button" id="bb">Pesquisar</button> <button type="button" id="bv">Voz</button><label><input type="checkbox" id="bi"> Buscar em inglês/outros idiomas</label><div id="bs" aria-live="polite"></div><ul id="br"></ul><div id="bh"></div><button type="button" id="bl">Apagar histórico</button><small> Últimas 6 buscas, guardadas só neste aparelho.</small><details><summary>Configurar backend</summary><input id="bu"><input id="bc" type="password" placeholder="Código (opcional)"></details>`;
document.querySelector('main').insertBefore(box,document.getElementById('f'));
const e=i=>document.getElementById(i),ls=(k,v)=>v===undefined?localStorage.getItem('jv_s_'+k)||'':localStorage.setItem('jv_s_'+k,v);
if(!ls('url'))ls('url','https://jarvis-busca.igordavi-yt3435.workers.dev');
e('bu').value=ls('url');e('bc').value=ls('code');e('bu').onchange=()=>ls('url',e('bu').value.trim());e('bc').onchange=()=>ls('code',e('bc').value.trim());
const enc=encodeURIComponent;
// Plataformas sem API permitida: abre a busca oficial
const OFICIAL={google:q=>'https://www.google.com/search?q='+enc(q),instagram:q=>/^@?[\w.]{3,30}$/.test(q)?'https://www.instagram.com/'+q.replace('@','')+'/':'https://www.instagram.com/explore/search/keyword/?q='+enc(q),tiktok:q=>'https://www.tiktok.com/search?q='+enc(q)};
const NOMES={web:'Web',noticias:'Notícias',imagens:'Imagens',videos:'Vídeos',wikipedia:'Wikipedia',google:'Google',instagram:'Instagram',tiktok:'TikTok'};
let tipo='web',ativo=false,atualC=null,ultima='',hist=[];try{hist=JSON.parse(ls('hist'))||[]}catch(x){}
Object.entries(NOMES).forEach(([k,n])=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>{tipo=k;marcar();if(e('bq').value.trim())pesquisar(e('bq').value,k)};b.dataset.k=k;e('bcat').append(b)});
const marcar=()=>[...e('bcat').children].forEach(b=>b.style.borderColor=b.dataset.k===tipo?'#00ff88':'');marcar();
function historico(){e('bh').textContent='';hist.forEach(q=>{const b=document.createElement('button');b.type='button';b.textContent=q;b.onclick=()=>pesquisar(q,tipo);e('bh').append(b)})}
function dizer(t,fala){$('resp').textContent=t;e('bs').textContent=t;if(fala)falar(t)}
function cartao(x){const l=document.createElement('li');l.style.cssText='list-style:none;border-bottom:1px solid #00ff8822;padding:8px 0';
 if(/^https:/.test(x.imagem)){const i=document.createElement('img');i.src=x.imagem;i.alt='';i.loading='lazy';i.style.cssText='width:96px;border-radius:8px;float:right;margin-left:8px';l.append(i)}
 const p=document.createElement('div');p.textContent=new URL(x.url).hostname+(x.data?' · '+x.data:'')+' — '+x.descricao;l.append(link(x.url,x.titulo),p);e('br').append(l)}
async function wikipedia(q,sinal){const lg=e('bi').checked?'en':'pt';
 const r=await fetch(`https://${lg}.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=5&prop=extracts|pageimages|info&exintro=1&explaintext=1&exsentences=3&exlimit=5&pithumbsize=160&inprop=url&gsrsearch=${enc(q)}`,{signal:sinal});
 if(!r.ok)throw Error('Wikipedia '+r.status);const l=Object.values((await r.json()).query?.pages||{}).sort((a,b)=>a.index-b.index);
 return{provedor:'Wikipedia',resposta:l[0]?.extract||'',resultados:l.map(p=>({titulo:p.title,url:p.fullurl,descricao:(p.extract||'').slice(0,300),imagem:p.thumbnail?.source||''}))}}
async function pesquisar(q,t=tipo){
 q=q.trim();if(ativo||!q)return;tipo=t;marcar();box.open=true;e('br').textContent='';ultima=q;
 if($('nvs')&&!$('nvs').classList.contains('on'))$('nvs').click();
 if(OFICIAL[t]){e('br').append(link(OFICIAL[t](q),'Abrir “'+q+'” no '+NOMES[t]));return dizer('Toque para abrir a busca oficial no '+NOMES[t]+', senhor.',true)}
 ativo=true;dizer('Pesquisando, senhor.');mudar('analise');const c=atualC=new AbortController(),tempo=setTimeout(()=>c.abort(),25000);
 try{let d;
  if(t==='wikipedia')d=await wikipedia(q,c.signal);
  else{const r=await fetch(ls('url'),{method:'POST',signal:c.signal,headers:{'Content-Type':'application/json','X-Jarvis-Code':ls('code')},body:JSON.stringify({q,tipo:t,ingles:e('bi').checked})});d=await r.json();if(!r.ok)throw Error(d.erro)}
  d.resultados.forEach(cartao);const n=d.resultados.length;
  e('bs').textContent=n+' resultado(s) · '+d.provedor+' · '+new Date().toLocaleString('pt-BR');
  const fala=!n?'Não encontrei resultados, senhor.':d.resposta||'Encontrei '+n+' resultados. O primeiro é: '+d.resultados[0].titulo;
  $('resp').textContent=fala;mudar('espera');falar(fala.replace(/\[\d\]/g,''));
  hist=[q,...hist.filter(h=>h!==q)].slice(0,6);ls('hist',JSON.stringify(hist));historico()
 }catch(x){mudar('espera');dizer('A pesquisa falhou, senhor: '+(x.name==='AbortError'?'cancelada ou tempo esgotado':x.message));
  if(t!=='wikipedia')e('br').append(link(OFICIAL.google(q),'Tentar no Google'))}
 finally{clearTimeout(tempo);ativo=false}}
e('bb').onclick=()=>pesquisar(e('bq').value);e('bq').onkeydown=k=>{if(k.key==='Enter')pesquisar(e('bq').value)};
e('bv').onclick=()=>ouvir();e('bl').onclick=()=>{hist=[];ls('hist','[]');historico()};historico();
function comando(txt){
 const c=txt.trim().replace(/^a\.?r\.?t\.?e\.?m\.?i\.?s\.?[,!:]?\s*/i,'').replace(/[.!?]+$/,'');
 if(/^(abr|acesse|anot|lembr|adicion|que horas|que dia)/i.test(c))return false;
 const t=/wikip[eé]dia/i.test(c)?'wikipedia':/instagram/i.test(c)?'instagram':/tik ?tok/i.test(c)?'tiktok':/google/i.test(c)?'google':/\b(imagens|imagem|fotos?)\b/i.test(c)?'imagens':/\bv[ií]deos?\b/i.test(c)?'videos':/not[ií]cias|aconteceu|briefing/i.test(c)?'noticias':'web';
 const pedido=/^(pesquis|procur|busc|busqu|encontr|me mostr|mostr[ea])/i.test(c);
 const semIA=!(window.claude&&window.claude.use);
 if(!pedido&&!semIA&&t!=='noticias')return false;
 // tira o verbo, a plataforma e as palavras de ligação para sobrar o assunto
 let q=c.replace(/^(pesquis\w*|procur\w*|busc\w*|busqu\w*|encontr\w*|me mostre|mostr\w*)\s*/i,'').replace(/\b(n[oa]|em) (google|wikip[eé]dia|instagram|tik ?tok|internet|web)\b/ig,'').replace(/^\s*(as |os )?((v[ií]deos?|imagens|imagem|fotos?)\s*(sobre|de|do|da)?\s*)/i,'').replace(/^\s*(sobre|por|o perfil( d[eoa])?)\s+/i,'').trim();
 if(/\b(isso|esse assunto|esse tema|esse perfil)\b/i.test(q)||!q)q=t==='noticias'?'principais notícias de hoje':ultima||hist[0]||'';
 if(/briefing|not[ií]cias de hoje/i.test(c))q='principais notícias de hoje no Brasil';
 $('in').value='';if(!q){$('resp').textContent='O que devo pesquisar, senhor?';falar('O que devo pesquisar, senhor?');return true}
 pesquisar(q.slice(0,200),t);return true}
return{comando,cancelar(){atualC&&atualC.abort()}}})();

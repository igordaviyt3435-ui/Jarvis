/* A.R.T.E.M.I.S. SOCIAL: contatos, conversas, grupos cadastrados e perfis, sempre com confirmação. */
(()=>{
const g=i=>document.getElementById(i),N=window.JarvisNative,android=/Android/i.test(navigator.userAgent);
let atalhos={},opcoes=null;try{atalhos=JSON.parse(localStorage.getItem('art_atalhos'))||{}}catch(e){}
const sem=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const dizer=t=>{$('resp').textContent=t;falar(t)};
const destino=(web,pacote)=>android&&pacote?intent(web,pacote):web;
function abrir(o){opcoes=null;if(o.ficha){N.device('ficha',o.ficha);return dizer('Abrindo a ficha.')}if(o.discar){N.device('discar',o.discar);return dizer('Abri o discador. Toque para ligar.')}
 dizer('Abrindo.');const a=link(o.url,'Abrir '+o.nome);$('resp').append(a);a.click()}
function oferecer(lista){
 opcoes=lista;const um=lista.length===1;dizer(um?`Localizei ${lista[0].nome} (${lista[0].app}). Deseja que eu abra?`:`Encontrei ${lista.length}: `+lista.map((o,i)=>`${i+1}, ${o.nome}${o.detalhe?', final '+o.detalhe:''}`).join('; ')+'. Qual deles?');
 lista.forEach((o,i)=>{const b=document.createElement('button');b.type='button';b.textContent=(um?'Confirmar ':i+1+'. ')+o.nome;b.onclick=()=>abrir(o);$('resp').append(b)})}
function contatos(nome,acao){
 nome=atalhos['contato:'+sem(nome)]||nome;
 if(!(N&&N.device))return dizer('Ler contatos exige o aplicativo Android 5.5.');
 const r=N.device('contatos',nome);let l;try{l=JSON.parse(r)}catch(e){return dizer(r)}
 if(!l.length)return dizer('Não encontrei esse contato.');
 oferecer(l.map(c=>{const o={nome:c.n,detalhe:c.t.slice(-4),app:acao==='ligar'?'telefone':acao==='ficha'?'contatos':'WhatsApp'};let d=c.t.replace(/\D/g,'').replace(/^0+/,'');if(!c.t.startsWith('+')&&d.length<=11)d='55'+d;
  if(acao==='ligar')o.discar=c.t;else if(acao==='ficha')o.ficha=c.u;else o.url=destino('https://wa.me/'+d,'com.whatsapp');return o}))}
// Cadastro de grupos (link de convite) e apelidos
const sec=document.createElement('section');sec.style.textTransform='none';sec.innerHTML='<h2>GRUPOS E APELIDOS</h2><small>Grupo: cole o link de convite do WhatsApp. Apelido: escreva o nome salvo nos contatos.</small><input id="an" placeholder="Nome falado (ex.: tropa)"><input id="av" placeholder="Link do grupo ou nome do contato"><button type="button" id="as">Salvar</button><ul id="al2"></ul>';
g('va').append(sec);
function listar(){localStorage.setItem('art_atalhos',JSON.stringify(atalhos));g('al2').textContent='';Object.keys(atalhos).forEach(k=>{const l=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent='Excluir';b.onclick=()=>{delete atalhos[k];listar()};l.append(k.replace(':',': ')+' ',b);g('al2').append(l)})}
g('as').onclick=()=>{const n=sem(g('an').value),v=g('av').value.trim();if(!n||!v)return;const grupo=/^https:\/\/chat\.whatsapp\.com\/[\w-]+/.test(v);if(!grupo&&/^https?:/.test(v))return dizer('Use um link de convite do WhatsApp.');atalhos[(grupo?'grupo:':'contato:')+n]=v;g('an').value=g('av').value='';listar()};listar();
const antes=window.enviar;
window.enviar=q=>{const cru=String(q||'').trim().replace(/^(a\.?r\.?t\.?e\.?m\.?i\.?s\.?|ártemis)[,!:]?\s*/i,'').replace(/[.!?]+$/,''),c=cru.toLowerCase();let m;const ok=()=>{$('in').value=''};
 if(opcoes){const n=({primeiro:1,um:1,segundo:2,dois:2,terceiro:3,'três':3})[c.replace(/^(o |a |número )/,'')]||+c.replace(/\D/g,'');
  if(/^(sim|pode|abra?|confirm\w*)( abrir)?$/.test(c)&&opcoes.length===1){ok();return abrir(opcoes[0])}
  if(n&&opcoes[n-1]&&c.length<16){ok();return abrir(opcoes[n-1])}
  if(/^(não|nao|cancel\w*)$/.test(c)){ok();opcoes=null;return dizer('Cancelado.')}opcoes=null}
 m=c.match(/(?:@|\barroba )\s*([\w. ]{2,30})$/);
 if(m&&/abr|entr|procur|perfil|instagram|^@|^arroba/.test(c)){const u=m[1].replace(/\s*ponto\s*/g,'.').replace(/\s*(underline|sublinhado)\s*/g,'_').replace(/\s+/g,'');ok();if(!/^[\w.]{2,30}$/.test(u))return dizer('Não entendi o nome de usuário.');return oferecer([{nome:'@'+u,app:'Instagram; não sei se o perfil existe',url:destino('https://www.instagram.com/'+u+'/','com.instagram.android')}])}
 if(m=c.match(/^(?:abr(?:a|e|ir)|procur\w*|entr\w*)\s+(?:o |no |meu )?grupo\s+(?:da |do |de )?(.+)$/)){ok();const alvo=sem(m[1]),l=Object.keys(atalhos).filter(k=>k.startsWith('grupo:')&&(k.slice(6).includes(alvo)||alvo.includes(k.slice(6))));if(!l.length)return dizer('Não tenho esse grupo. Cadastre o link de convite em Apps, Grupos e apelidos.');return oferecer(l.map(k=>({nome:'grupo '+k.slice(6),app:'WhatsApp',url:destino(atalhos[k],'com.whatsapp')})))}
 if(m=c.match(/^(?:abr(?:a|e|ir) (?:a )?(?:minha )?conversa com|conversar com|mensagem para) (?:o |a )?(.+)$/)){ok();return contatos(m[1])}
 if(m=c.match(/^(?:ligue|ligar|liga) (?:para|pra) (?:o |a )?(.+)$/)){ok();return contatos(m[1],'ligar')}
 if(m=c.match(/^(?:procur\w*|abr(?:a|e|ir)) (?:o )?contato (?:do |da |de )?(.+)$/)){ok();return contatos(m[1],'ficha')}
 if(/(mostr\w*|abr\w*) (os )?(meus )?contatos$/.test(c)){ok();if(!(N&&N.device))return dizer('Isso exige o aplicativo Android.');return dizer(N.device('discar','contatos'))}
 return antes(q)};
})();

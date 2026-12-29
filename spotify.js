/* A.R.T.E.M.I.S. SPOTIFY INTEGRATION: Web API oficial + PKCE (sem Client Secret) */
window.Spot=(()=>{
const RED=location.origin+location.pathname,SCOPE='user-read-playback-state user-modify-playback-state playlist-read-private';
const get=k=>localStorage.getItem('sp_'+k),set=(k,v)=>localStorage.setItem('sp_'+k,v),del=k=>localStorage.removeItem('sp_'+k);
const el=(t,txt,fn)=>{const e=document.createElement(t);if(txt)e.textContent=txt;if(fn)e.onclick=fn;return e};
const box=el('section');box.id='spbox';
box.innerHTML=`<style>
#spbox{width:100%;max-width:560px;margin:0 auto 8px;padding:0;border:0;text-transform:none}
#spbox summary{display:flex;align-items:center;gap:10px;list-style:none;cursor:pointer;padding:6px 10px;border-radius:14px;background:#ffffff0a}
#spbox summary::after{content:'⌄';margin-left:auto;color:var(--c);font-size:18px}
#spbox [open] summary::after{content:'⌃'}
#spimg{width:36px;height:36px;border-radius:8px}
#spinfo{min-width:0;flex:1}#spnome,#spart{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#spart,#sppl,#spst{opacity:.6;font-size:11px}
#spbar{display:block;width:100%;height:2px;border:0;accent-color:#4effac}
#spbt{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;padding:6px 0}
#spbt button{border:0;background:none;padding:8px 14px}
#splist{max-height:30vh;overflow:auto;text-align:center}#spid{width:100%;margin-top:6px}
</style><details id="spdet"><summary><img id="spimg" alt="Capa" hidden><div id="spinfo"><div id="spnome">Spotify</div><div id="spart"></div></div></summary>
<div id="spst"></div><div id="sppl"></div><input id="spid" placeholder="Client ID do Spotify" aria-label="Client ID"><div id="spbt"></div><ul id="splist"></ul></details><progress id="spbar" max="1" value="0"></progress>`;
document.querySelector('main').insertBefore(box,document.getElementById('f'));
const q$=i=>document.getElementById(i);
const dizer=t=>{$('resp').textContent=t;falar(t)};
const status=t=>{const on=!!get('refresh');q$('spst').textContent=t||(on?'Conectado':'Desconectado');q$('spid').hidden=on;const b=q$('spbt').children;if(b[0]){b[0].hidden=on;b[1].hidden=!on}if(t&&t!=='Conectado')q$('spdet').open=true};
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const rand=()=>b64(crypto.getRandomValues(new Uint8Array(48)));
async function conectar(){
 const id=q$('spid').value.trim();if(!/^[0-9a-f]{32}$/i.test(id))return dizer('Informe um Client ID válido, senhor.');
 set('id',id);const v=rand(),st=rand();sessionStorage.setItem('sp_v',v);sessionStorage.setItem('sp_s',st);
 const c=b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));
 location.href='https://accounts.spotify.com/authorize?'+new URLSearchParams({client_id:id,response_type:'code',redirect_uri:RED,scope:SCOPE,state:st,code_challenge_method:'S256',code_challenge:c})}
async function token(dados){
 const r=await fetch('https://accounts.spotify.com/api/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:get('id'),...dados})});
 const j=await r.json();if(!r.ok){if(j.error==='invalid_grant')sair();throw Error('Autorização recusada ou expirada. Conecte novamente.')}
 set('access',j.access_token);set('exp',Date.now()+(j.expires_in-60)*1000);if(j.refresh_token)set('refresh',j.refresh_token)}
let renovando=null;
const renovar=()=>renovando||(renovando=token({grant_type:'refresh_token',refresh_token:get('refresh')}).finally(()=>renovando=null));
async function api(path,method='GET',body,repetiu){
 if(!get('refresh'))throw Error('Spotify não conectado. Toque em Conectar Spotify.');
 if(Date.now()>+get('exp'))await renovar();
 const r=await fetch('https://api.spotify.com/v1'+path,{method,headers:{Authorization:'Bearer '+get('access'),...(body&&{'Content-Type':'application/json'})},body:body&&JSON.stringify(body)});
 if(r.status===401&&!repetiu){await renovar();return api(path,method,body,true)}
 if(r.status===404&&path.startsWith('/me/player')&&!repetiu){const d=await api('/me/player/devices');const a=d&&d.devices.find(x=>!x.is_restricted);if(a)return api(path+(path.includes('?')?'&':'?')+'device_id='+encodeURIComponent(a.id),method,body,true)}
 if(r.status===404&&path.startsWith('/me/player'))throw Error('Nenhum aparelho ativo. Abra o Spotify, toque algo e tente de novo.');
 if(r.status===403)throw Error('O Spotify negou a ação. Verifique o Premium, o usuário autorizado e as permissões.');
 if(r.status===429)throw Error('Limite do Spotify atingido. Aguarde um pouco.');
 if(!r.ok)throw Error('Erro do Spotify ('+r.status+').');
 const t=await r.text();try{return t?JSON.parse(t):null}catch(e){return null}}
function sair(){window.CLIMA=null;['access','refresh','exp'].forEach(del);atual=null;q$('splist').textContent=q$('spart').textContent=q$('sppl').textContent='';q$('spnome').textContent='Spotify';q$('spimg').hidden=true;q$('spbar').value=0;status()}
let atual=null,lido=0,nomes={},generos={};
const CLIMAS={calmo:{cor:'#4fe09c',vel:.15,bpm:60,amp:.05},romântico:{cor:'#ff7fb5',vel:.2,bpm:75,amp:.09},animado:{cor:'#ffb545',vel:.7,bpm:118,amp:.15},intenso:{cor:'#ff4d5e',vel:1.3,bpm:145,amp:.22},neutro:{cor:'#35ffa1',vel:.35,bpm:95,amp:.08}};
const escolhas=()=>{try{return JSON.parse(get('climas'))||{}}catch(e){return{}}};
async function clima(i){const a=i.artists&&i.artists[0];const salvo=a&&escolhas()[a.name];if(salvo)return salvo;
 if(a&&a.id&&!(a.id in generos))generos[a.id]=await api('/artists/'+a.id).then(x=>(x.genres||[]).join(' '),()=>'');
 const t=((a&&generos[a.id])+' '+i.name+' '+(a&&a.name)).toLowerCase();
 if(/metal|rock|trap|phonk|hardcore|drill/.test(t))return'intenso';
 if(/funk|beat|dance|electro|house|pagode|samba|forr|piseiro|pop|reggaeton|remix/.test(t))return'animado';
 if(/sertanejo|romant|r&b|soul|amor|saudade|love/.test(t))return'romântico';
 if(/lo-?fi|ambient|classical|cl[aá]ssic|jazz|acoustic|ac[uú]stic|mpb|bossa|piano|sleep|calm/.test(t))return'calmo';
 return'neutro'}
async function aplicar(p){const i=p&&p.item;if(!i||!p.is_playing){window.CLIMA=null;return}const n=await clima(i);window.CLIMA={...CLIMAS[n],nome:n}}
const botao=tocando=>{const b=q$('spbt').children[3];if(b){b.textContent=tocando?'❚❚':'▶';b.setAttribute('aria-label',tocando?'Pausar':'Tocar')}};
async function volume(n,delta){if(delta){const p=await api('/me/player');if(!p||!p.device)throw Error('Nenhum aparelho ativo, senhor.');n=p.device.volume_percent+delta}n=Math.max(0,Math.min(100,Math.round(n)));await api('/me/player/volume?volume_percent='+n,'PUT');dizer('Volume em '+n+' por cento, senhor.')}
async function atualizar(){
 if(!get('refresh')||document.hidden)return;
 try{const p=await api('/me/player');atual=p;lido=Date.now();botao(!!(p&&p.is_playing));const i=p&&p.item;
  q$('spnome').textContent=i?i.name:'Nada tocando';q$('spart').textContent=i&&i.artists?i.artists.map(a=>a.name).join(', '):'';
  const img=i&&i.album&&i.album.images[0];q$('spimg').hidden=!img;if(img)q$('spimg').src=img.url;
  const c=p&&p.context;let pl='';if(c&&c.type==='playlist'){const id=c.uri.split(':').pop();if(!(id in nomes))nomes[id]=await api('/playlists/'+id+'?fields=name').then(x=>x.name,()=>'indisponível');pl='Playlist: '+nomes[id]}await aplicar(p);q$('sppl').textContent=[pl,window.CLIMA&&'Clima estimado: '+window.CLIMA.nome].filter(Boolean).join(' · ');status()
 }catch(e){status(e.message)}}
async function tocar(uri){await api('/me/player/play','PUT',uri?(uri.includes(':track:')?{uris:[uri]}:{context_uri:uri}):undefined);setTimeout(atualizar,800)}
async function passo(rota,m){await api('/me/player/'+rota,m);setTimeout(atualizar,800)}
const rodar=f=>Promise.resolve().then(f).catch(e=>dizer(e.message));
function mostrar(itens){q$('spdet').open=true;q$('splist').textContent='';itens.forEach(i=>{const l=el('li');l.append(el('button','▶ '+i.name+(i.artists?' · '+i.artists[0].name:''),()=>rodar(()=>tocar(i.uri))));q$('splist').append(l)})}
async function buscar(termo,tipo){const r=await api('/search?'+new URLSearchParams({q:termo,type:tipo,limit:5}));return r[tipo+'s'].items.filter(Boolean)}
const playlists=async()=>(await api('/me/playlists?limit=50')).items.filter(Boolean);
[['Conectar Spotify',conectar],['Desconectar',()=>{sair();dizer('Tokens apagados deste navegador, senhor.')}],['⏮',()=>passo('previous','POST')],['▶',async()=>{const p=await api('/me/player');if(p&&p.is_playing)await passo('pause','PUT');else await tocar();botao(!(p&&p.is_playing))}],['⏭',()=>passo('next','POST')],['Minhas playlists',async()=>mostrar(await playlists())]].forEach(([n,f])=>q$('spbt').append(el('button',n,()=>rodar(f))));
q$('spid').value=get('id')||'be6b1654cf71426b9e48f38671ecfb02'; // Client ID é público (PKCE)
function comando(txt){
 const c=txt.trim().replace(/^a\.?r\.?t\.?e\.?m\.?i\.?s\.?[,!:]?\s*/i,'').replace(/[.!?]+$/,'').toLowerCase();let m;
 const faz=(f,fala)=>{rodar(async()=>{await f();if(fala)dizer(fala)});$('in').value='';return true};
 if(m=c.match(/^volume (?:em |para )?(\d{1,3})\s*(?:%|por cento)?$/))return faz(()=>volume(+m[1]));
 if(m=c.match(/^(aument|diminu|abaix)\S* (?:o )?volume$/))return faz(()=>volume(0,m[1]==='aument'?10:-10));
 if(/^abr(a|e|ir) (o )?spotify$/.test(c)){$('in').value='';$('resp').textContent='Toque no link, senhor.\n';$('resp').append(link('https://open.spotify.com/','Abrir o Spotify'));return true}
 if(m=c.match(/^clima (calmo|romântico|animado|intenso|neutro|automático)$/))return faz(async()=>{const a=atual&&atual.item&&atual.item.artists[0];if(!a)throw Error('Nada tocando, senhor.');const e=escolhas();if(m[1]==='automático')delete e[a.name];else e[a.name]=m[1];set('climas',JSON.stringify(e));await atualizar();dizer('Clima ajustado, senhor.')});
 if(/^conect(ar|e) (o )?spotify$/.test(c))return faz(conectar);
 if(/^paus(a|ar|e)( (a )?música)?$/.test(c))return faz(()=>passo('pause','PUT'),'Pausado, senhor.');
 if(/^(retom(ar|e)|continu(ar|e))( (a )?(música|reprodução))?$/.test(c))return faz(()=>tocar(),'Reprodução retomada, senhor.');
 if(/^(próxima( música)?|pul(ar|e)( (a )?música)?)$/.test(c))return faz(()=>passo('next','POST'),'Avançando, senhor.');
 if(/^((música )?anterior|volt(ar|e) (a )?música)$/.test(c))return faz(()=>passo('previous','POST'),'Voltando, senhor.');
 if(/música (atual|está tocando)|o que está tocando/.test(c))return faz(async()=>{await atualizar();dizer(atual&&atual.item?'Tocando '+atual.item.name+', senhor.':'Nada está tocando, senhor.')});
 if(/minhas playlists/.test(c))return faz(async()=>mostrar(await playlists()),'Eis suas playlists, senhor.');
 if(m=c.match(/^(?:pesquis(?:ar|e)|procur(?:ar|e)|busc(?:ar|que)) (?:o |a )?(artista|álbum|música)s? (.+)$/))return faz(async()=>mostrar(await buscar(m[2],{artista:'artist','álbum':'album','música':'track'}[m[1]])),'Resultados no painel, senhor.');
 if(m=c.match(/^(?:tocar|toque|toca|coloque|coloca|reproduzir|reproduza) (?:a |minha )?playlist (.+)$/))return faz(async()=>{const p=(await playlists()).find(x=>x.name.toLowerCase().includes(m[1]))||(await buscar(m[1],'playlist'))[0];if(!p)throw Error('Não encontrei essa playlist, senhor.');await tocar(p.uri);dizer('Reproduzindo '+p.name+', senhor.')});
 if(m=c.match(/^(?:tocar|toque|toca|coloque|coloca)(?: uma?)? (.+)$/)){if(/^músicas?$/.test(m[1]))return faz(()=>tocar(),'Certamente, senhor.');
  return faz(async()=>{const clima=/^músicas /.test(m[1]);dizer(clima?'Certamente, senhor. Vou procurar uma seleção de '+m[1]+'.':'Certamente, senhor.');const [i]=await buscar(m[1],clima?'playlist':'track');if(!i)throw Error('Nada encontrado, senhor.');await tocar(i.uri)})}
 return false}
(async()=>{const p=new URLSearchParams(location.search),code=p.get('code'),erro=p.get('error');
 if(code||erro){const ok=p.get('state')&&p.get('state')===sessionStorage.getItem('sp_s'),v=sessionStorage.getItem('sp_v');sessionStorage.clear();history.replaceState(null,'',RED);
  if(!ok)dizer('Resposta de autorização inválida, senhor.');else if(erro)dizer('Autorização negada, senhor.');else await rodar(()=>token({grant_type:'authorization_code',code,redirect_uri:RED,code_verifier:v}))}
 status();atualizar()})();
setInterval(atualizar,5000);setInterval(()=>{if(atual&&atual.item)q$('spbar').value=Math.min(1,(atual.progress_ms+(atual.is_playing?Date.now()-lido:0))/atual.item.duration_ms)},1000);
return{comando}})();

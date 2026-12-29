/* A.R.T.E.M.I.S. VISION CONTROL: MediaPipe Hand Landmarker no aparelho; nenhum quadro é gravado ou enviado. */
(()=>{
const g=i=>document.getElementById(i),CDN='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODELO='https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const NOMES={palma:'Palma aberta (segure)',punho:'Mão fechada (segure)',dois:'Dois dedos (segure)'},ACOES={ativar:'Ativar interação',voltar:'Cancelar/voltar',menu:'Abrir comandos rápidos',ouvir:'Ouvir comando',musica:'Tocar/pausar música',nada:'Nada'};
let mapa={palma:'ativar',punho:'voltar',dois:'menu'};try{Object.assign(mapa,JSON.parse(localStorage.getItem('jv_gestos'))||{})}catch(e){}
const sec=document.createElement('section');sec.innerHTML='<h2>A.R.T.E.M.I.S. VISION CONTROL</h2><button type="button" id="vb">Ligar câmera</button><div id="vi" style="text-transform:none">Câmera desligada</div>';
Object.entries(NOMES).forEach(([k,n])=>{const l=document.createElement('label'),s=document.createElement('select');l.style.display='block';Object.entries(ACOES).forEach(([v,t])=>s.add(new Option(t,v)));s.value=mapa[k];s.onchange=()=>{mapa[k]=s.value;localStorage.setItem('jv_gestos',JSON.stringify(mapa))};l.append(n+' ',s);sec.append(l)});
g('vy').prepend(sec);
const cv=document.createElement('canvas');cv.width=160;cv.height=120;cv.style.cssText='position:fixed;right:8px;top:48px;z-index:30;width:104px;height:78px;border:1px solid #00ff88;border-radius:12px;touch-action:none;display:none';
const cur=document.createElement('div');cur.style.cssText='position:fixed;left:0;top:0;width:26px;height:26px;margin:-13px;border:2px solid #00ff88;border-radius:50%;box-shadow:0 0 14px #00ff88;z-index:40;pointer-events:none;display:none;transition:scale .15s';
document.body.append(cv,cur);
// arrastar a miniatura da câmera com o dedo
let pega=null;cv.onpointerdown=e=>{const r=cv.getBoundingClientRect();pega=[e.clientX-r.left,e.clientY-r.top];cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!pega)return;cv.style.right='auto';cv.style.left=Math.max(0,Math.min(innerWidth-cv.offsetWidth,e.clientX-pega[0]))+'px';cv.style.top=Math.max(0,Math.min(innerHeight-cv.offsetHeight,e.clientY-pega[1]))+'px'};
cv.onpointerup=cv.onpointercancel=()=>pega=null;const x=cv.getContext('2d');
let det,video,fluxo,ligado=false,abrindo=false,armado=0,x0=innerWidth/2,y0=innerHeight/2,ant='',quadros=0,desde=0,feito=false,pinca=false,arrasto=null,trilha=[],espera=0;
const info=t=>g('vi').textContent=t;
function desligar(){ligado=false;fluxo&&fluxo.getTracks().forEach(t=>t.stop());fluxo=null;cv.style.display=cur.style.display='none';g('vb').textContent='Ligar câmera';info('Câmera desligada')}
async function ligar(){
 if(ligado||abrindo)return;abrindo=true;info('Carregando reconhecimento…');
 try{
  if(!det){const m=await import(CDN+'/vision_bundle.mjs'),f=await m.FilesetResolver.forVisionTasks(CDN+'/wasm');det=await m.HandLandmarker.createFromOptions(f,{baseOptions:{modelAssetPath:MODELO},runningMode:'VIDEO',numHands:1})}
  fluxo=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:320,height:240}});
  video=document.createElement('video');video.muted=true;video.playsInline=true;video.srcObject=fluxo;await video.play();
  ligado=true;cv.style.display='block';g('vb').textContent='Desligar câmera';ciclo()
 }catch(e){desligar();info(e.name==='NotAllowedError'?'Permissão da câmera negada.':'Não foi possível iniciar: '+(e.message||e.name));erro('visão: '+(e.message||e.name))}
 abrindo=false}
function fazer(a){
 if(a==='ativar'){armado=Date.now()}else if(!armado)return;
 else if(a==='voltar'){speechSynthesis&&speechSynthesis.cancel();g('nvc').click()}
 else if(a==='menu')g('nva').click();else if(a==='ouvir')ouvir();
 else if(a==='musica'){const b=g('spbt')&&g('spbt').children[3];b&&b.click()}}
function aba(d){const b=[...document.querySelectorAll('#nav button')],i=b.findIndex(o=>o.classList.contains('on'));b[(i+d+b.length)%b.length].click()}
function ciclo(){
 if(!ligado)return;const agora=performance.now();
 const r=det.detectForVideo(video,agora),p=r.landmarks&&r.landmarks[0];
 x.save();x.scale(-1,1);x.drawImage(video,-160,0,160,120);x.restore();
 let gesto='';
 if(p){
  const d=(a,b)=>Math.hypot(p[a].x-p[b].x,p[a].y-p[b].y),mao=d(0,9),up=[[8,6],[12,10],[16,14],[20,18]].map(([t,j])=>d(t,0)>d(j,0)*1.15),n=up.filter(Boolean).length;
  x.strokeStyle=x.fillStyle='#00ff88';x.beginPath();[[0,1,2,3,4],[0,5,6,7,8],[0,9,10,11,12],[0,13,14,15,16],[0,17,18,19,20]].forEach(f=>f.forEach((i,k)=>x[k?'lineTo':'moveTo']((1-p[i].x)*160,p[i].y*120)));x.stroke();p.forEach(q=>x.fillRect((1-q.x)*160-1.5,q.y*120-1.5,3,3));
  gesto=d(4,8)<mao*.35&&n>0?'pinca':n===4?'palma':n===0?'punho':n===1&&up[0]?'apontar':n===2&&up[0]&&up[1]?'dois':'';
  if(armado)armado=Date.now();
  // cursor suavizado
  if(armado&&(gesto==='apontar'||gesto==='pinca')){const esc=v=>Math.min(1,Math.max(0,(v-.2)/.6));x0+=(esc(1-p[8].x)*innerWidth-x0)*.4;y0+=(esc(p[8].y)*innerHeight-y0)*.4;cur.style.display='block';cur.style.translate=x0+'px '+y0+'px'}else cur.style.display='none';
  // deslizar com a palma aberta
  if(gesto==='palma'&&armado){trilha.push([agora,1-p[9].x,p[9].y]);trilha=trilha.filter(t=>agora-t[0]<500);const dx=trilha.at(-1)[1]-trilha[0][1],dy=trilha.at(-1)[2]-trilha[0][2];
   if(agora>espera){if(Math.abs(dx)>.25){aba(dx>0?-1:1);espera=agora+1200;trilha=[]}else if(Math.abs(dy)>.2){g('views').scrollBy({top:dy>0?-300:300,behavior:'smooth'});espera=agora+900;trilha=[]}}}else trilha=[];
 }
 if(gesto===ant)quadros++;else{ant=gesto;quadros=1;desde=agora;feito=false}
 // pinça: toque rápido clica; segurar e mover arrasta o cartão
 if(gesto==='pinca'&&quadros>=3&&armado){if(!pinca){pinca=true;const el=document.elementFromPoint(x0,y0);arrasto={el,x:x0,y:y0,c:el&&el.closest('.pn,section'),moveu:false};cur.style.scale='.6'}
  else if(arrasto.c&&Math.hypot(x0-arrasto.x,y0-arrasto.y)>40){arrasto.moveu=true;arrasto.c.style.transform=`translate(${x0-arrasto.x}px,${y0-arrasto.y}px)`}}
 else if(pinca&&gesto!=='pinca'){pinca=false;cur.style.scale='1';const a=arrasto;if(a&&!a.moveu&&a.el&&agora>espera){const alvo=a.el.closest('button,a,summary,input,select');if(alvo&&alvo.id!=='clearData'&&alvo.id!=='vb'){alvo.click();espera=agora+1000}}}
 if(mapa[gesto]&&!feito&&agora-desde>(gesto==='palma'?1000:800)&&agora>espera){feito=true;fazer(mapa[gesto])}
 if(armado&&Date.now()-armado>15000)armado=0;
 info(`Gesto: ${gesto||(p?'indefinido':'nenhuma mão')} · confiança: ${p?Math.round(r.handedness[0][0].score*100)+'% (mão)':'—'} · interação: ${armado?'ativa':'mostre a palma'}`);
 setTimeout(ciclo,80)}
g('vb').onclick=()=>ligado?desligar():ligar();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ligado)desligar()});
const antes=window.enviar;window.enviar=q=>{const c=String(q).toLowerCase();if(/(desativ|deslig)\w* (a )?(visão|câmera de gestos)/.test(c))return desligar();if(/(ativ|lig)\w* (a )?(visão|câmera de gestos)/.test(c))return ligar();return antes(q)};
})();

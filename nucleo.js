/* A.R.T.E.M.I.S. HOLOGRAPHIC CORE: esfera oca com véus ondulantes (Canvas 2D). */
(()=>{
const PERFIS={economia:[18,80,120],equilibrado:[32,120,420],cinema:[48,170,800]};
const C={perfil:'',brilho:1,vel:1,ondas:1};
try{Object.assign(C,JSON.parse(localStorage.getItem('art_nucleo'))||{})}catch(e){}
if(!C.perfil)C.perfil=navigator.deviceMemory<=4?'economia':'equilibrado';
let t=0,ultimo=0,energia=0;
window.desenharNucleo=(x,W,H,T,nivel,estado,musica)=>{
 const agora=performance.now(),dt=Math.min((agora-ultimo)/1000,.1);ultimo=agora;
 const busca=estado==='analise'&&/Pesquisando/.test(document.getElementById('resp').textContent),erro=document.body.classList.contains('erro');
 const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const alvo={espera:0,ouvindo:.6,analise:.8,fala:.5}[estado]||0;energia+=((musica&&estado==='espera'?.45:alvo)-energia)*Math.min(1,dt*3);
 t+=dt*C.vel*(calmo?.15:.55+energia*1.4);
 const [linhas,pontos,poeira]=PERFIS[C.perfil],R=Math.min(W,H)*.41*(1+nivel*.07),forca=C.ondas*(.6+energia*.7+nivel*1.6);
 const luz=x.createRadialGradient(0,0,R*.55,0,0,R*1.25);luz.addColorStop(0,'#075c3b00');luz.addColorStop(.6,'#075c3b55');luz.addColorStop(1,'#075c3b00');
 x.globalAlpha=C.brilho*(erro?.35:1);x.fillStyle=luz;x.beginPath();x.arc(0,0,R*1.25,0,7);x.fill();
 x.globalCompositeOperation='lighter';
 const g=x.createLinearGradient(-R,-R,R,R);g.addColorStop(0,'#00a86b');g.addColorStop(.5,'#39e69a');g.addColorStop(1,'#8affc2');x.strokeStyle=g;x.lineWidth=.7;
 // véus: linhas entre a borda e um contorno interno que ondula
 const contorno=Array.from({length:pontos+1},(_,i)=>{const a=i/pontos*6.28319;
  const dobra=.17+.09*Math.sin(3*a+t*.9)+.06*Math.sin(5*a-t*1.3+2)+.04*Math.sin(9*a+t*.7)*forca;
  return[a,Math.max(.03,dobra*(.7+forca*.45))]});
 for(let k=0;k<linhas;k++){const f=k/(linhas-1);x.globalAlpha=C.brilho*(erro?.3:1)*(.08+.32*Math.pow(1-f,2)+(k===linhas-1?.2:0));x.beginPath();
  for(const[a,d]of contorno){const prega=Math.sin(f*3.14159)*.035*forca*Math.sin(7*a+t*1.8+f*5),r=R*(1-d*f+prega+.012*forca*Math.sin(4*a-t*1.1));x[a?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
  x.stroke()}
 x.globalAlpha=C.brilho*.9;x.lineWidth=2;x.shadowColor='#39e69a';x.shadowBlur=C.perfil==='economia'?0:18;x.beginPath();x.arc(0,0,R*1.012,0,7);x.stroke();x.shadowBlur=0;
 // poeira em profundidade no interior
 x.fillStyle='#8affc2';for(let i=0;i<poeira;i++){const y=1-2*(i+.5)/poeira,r=Math.sqrt(1-y*y),q=i*2.39996+t*.12,z=Math.sin(q)*r,k=R*(.82+.06*Math.sin(t+i));x.globalAlpha=C.brilho*(.06+.2*(z+1)/2);x.fillRect(Math.cos(q)*r*k,y*k,1.3,1.3)}
 if(estado==='ouvindo'||estado==='fala'||busca){for(let i=0;i<2;i++){const f=(t*.45+i/2)%1;x.globalAlpha=(1-f)*.5;x.lineWidth=1;x.beginPath();x.arc(0,0,R*(busca?f:1+f*.28),0,7);x.stroke()}}
 if(busca){for(let i=0;i<10;i++){const a=t*2.2+i*.628;x.globalAlpha=.9;x.fillRect(Math.cos(a)*R*.62,Math.sin(a)*R*.62,3,3)}}
 x.globalAlpha=1;x.globalCompositeOperation='source-over';
 if(erro){x.strokeStyle='#ff6b6b';x.lineWidth=1.5;x.beginPath();x.arc(0,0,R*1.08,-2,-1.1);x.stroke()}
};
const vy=document.getElementById('vy');if(!vy)return;
const sec=document.createElement('section');sec.innerHTML='<h2>NÚCLEO</h2>';
const salvar=()=>localStorage.setItem('art_nucleo',JSON.stringify(C));
const sel=document.createElement('select');Object.keys(PERFIS).forEach(k=>sel.add(new Option(k,k)));sel.value=C.perfil;sel.onchange=()=>{C.perfil=sel.value;salvar()};sec.append(sel);
[['brilho','Brilho',.4,1.4],['vel','Velocidade',.3,2],['ondas','Ondas',0,2]].forEach(([k,n,min,max])=>{const l=document.createElement('label'),i=document.createElement('input');l.style.display='block';Object.assign(i,{type:'range',min,max,step:.1,value:C[k]});i.style.width='100%';i.oninput=()=>{C[k]=+i.value;salvar()};l.append(n,i);sec.append(l)});
vy.prepend(sec);
})();

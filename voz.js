/* A.R.T.E.M.I.S. VOICE 2.0: identidade própria, sobre Web Speech API ou Android TTS (via ponte). */
(()=>{
const S=window.speechSynthesis;if(!S)return;
const P={voz:'',rate:.9,pitch:.85,volume:1,pausa:250,entonacao:.5};
try{Object.assign(P,JSON.parse(localStorage.getItem('jv_voz'))||{})}catch(e){}
const salvar=()=>{try{localStorage.setItem('jv_voz',JSON.stringify(P))}catch(e){}};
let fila=[],tocando=false,ger=0,timer=0;
const cancelar=S.cancel.bind(S);
function limpar(){ger++;fila=[];tocando=false;clearTimeout(timer);$('leg').textContent='';if(estado==='fala')mudar('espera')}
S.cancel=()=>{limpar();cancelar()}; // qualquer interrupção também esvazia a fila
const pronuncia=t=>t.replace(/https?:\/\/\S+/g,'').replace(/A\.R\.T\.E\.M\.I\.S\.?/gi,'Artemis').replace(/°C/g,' graus').replace(/%/g,' por cento').replace(/Mb\/s/gi,'megabits por segundo').replace(/(\d)\.(?=\d{3}\b)/g,'$1').replace(/[*#_`↗]/g,'');
function partes(t){const r=[];(pronuncia(t).match(/[^.!?;\n]+[.!?;]*/g)||[]).forEach(f=>{f=f.trim();while(f.length>180){let i=f.lastIndexOf(' ',180);if(i<1)i=180;r.push(f.slice(0,i));f=f.slice(i).trim()}if(f)r.push(f)});return r}
const vozes=()=>S.getVoices().filter(v=>/^(pt|en[-_]GB)/i.test(v.lang)).sort((a,b)=>/^pt[-_]BR/i.test(b.lang)-/^pt[-_]BR/i.test(a.lang));
function proxima(){
 const t=fila.shift();if(t===undefined){tocando=false;$('leg').textContent='';if(estado==='fala')mudar('espera');return}
 tocando=true;const g=ger,u=new SpeechSynthesisUtterance(t),v=vozes().find(o=>o.name===P.voz)||vozes()[0];
 if(v){u.voice=v;u.lang=v.lang}else u.lang='pt-BR';
 const alerta=/^(alerta|atenção|cuidado)/i.test(t),var_=P.entonacao*.08*(alerta?-1.5:/\?$/.test(t)?1:0);
 u.pitch=Math.max(.1,Math.min(2,P.pitch+var_));u.rate=alerta?P.rate*.95:P.rate;u.volume=P.volume;
 const fim=()=>{if(g!==ger)return;clearTimeout(timer);timer=setTimeout(proxima,P.pausa)};
 u.onstart=()=>{if(g===ger)mudar('fala')};u.onboundary=e=>{pulso=.45;$('leg').textContent=t.slice(e.charIndex).split(/\s+/)[0]};
 u.onend=fim;u.onerror=e=>{if(g!==ger||/cancel|interrupt/.test(e.error))return;erro('voz: '+e.error);fim()};
 clearTimeout(timer);timer=setTimeout(fim,8000+t.length*120); // se o motor não avisar o fim
 S.resume();S.speak(u)}
window.falar=t=>{
 if(!voz)return;const p=partes(String(t));if(!p.length)return;
 if(fila.length>20)fila=[];fila.push(...p);if(!tocando){tocando=true;bip(/^(alerta|atenção)/i.test(t));timer=setTimeout(proxima,150)}};
const antes=window.enviar;
window.enviar=q=>{if(/^(a\.?r\.?t\.?e\.?m\.?i\.?s\.?[,!]?\s*)?(para de falar|pare de falar|parar de falar|silêncio|calado)[.!]?$/i.test(String(q).trim())){S.cancel();$('in').value='';$('resp').textContent='Como desejar, senhor.';return}return antes(q)};

// Controles (substituem o seletor antigo; "Testar voz" e "Voz: ligada" continuam)
const sel=$('vs'),sec=sel.closest('section');
function encher(){const v=vozes();sel.textContent='';v.forEach(o=>sel.add(new Option(o.name+' ('+o.lang+')',o.name)));if(!v.length)sel.add(new Option('Voz padrão do aparelho',''));if(v.some(o=>o.name===P.voz))sel.value=P.voz}
encher();S.onvoiceschanged=encher;setTimeout(encher,2500);
sel.onchange=()=>{P.voz=sel.value;salvar()};sel.onfocus=()=>{if(sel.options.length<2)encher()};
[['rate','Velocidade',.6,1.4,.05],['pitch','Tom',.5,1.3,.05],['volume','Volume',.1,1,.1],['pausa','Pausas (ms)',0,800,50],['entonacao','Entonação',0,1,.1]].forEach(([k,n,min,max,step])=>{
 const l=document.createElement('label'),i=document.createElement('input'),b=document.createElement('span');l.style.display='block';
 Object.assign(i,{type:'range',min,max,step,value:P[k]});i.style.width='100%';const m=()=>b.textContent=n+': '+P[k];m();i.oninput=()=>{P[k]=+i.value;m();salvar()};l.append(b,i);sec.append(l)});
})();

/* J.A.R.V.I.S. WAKE WORD
   Uma única instância de reconhecimento; enquanto ligado, o botão "Falar" também a usa.
   Atenção: no Chrome, a Web Speech API envia o áudio ao serviço de voz do navegador (Google). */
window.Wake=(()=>{
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const box=document.createElement('div');box.style.cssText='text-align:center;text-transform:none;margin-bottom:8px';
box.innerHTML='<style>#wkd{display:inline-block;width:8px;height:8px;border-radius:50%;background:#566;margin-right:6px}#wkd.on{background:#35e0c8}#wkd.cmd{background:#ffb545;animation:wk .7s infinite alternate}@keyframes wk{to{transform:scale(2)}}@media(prefers-reduced-motion:reduce){#wkd.cmd{animation:none}}</style><div><span id="wkd"></span><span id="wks">Microfone desligado</span></div><button type="button" id="wk">Ativar "Jarvis"</button> <button type="button" id="wkx">Cancelar</button><details><summary>Opções e comandos ouvidos</summary><label><input type="checkbox" id="wkr" checked> "Jarvis" só no início da frase (menos ativações falsas)</label><ul id="wkh"></ul></details>';
document.querySelector('main').insertBefore(box,document.getElementById('f'));
const e=i=>document.getElementById(i),PALAVRA=/\b(d?j[aá]rvi[sz]?|jarves)\b[,.!?]?\s*/i;
let ligado=false,estado='standby',rec=null,prazo=0,pausa=0,falhas=0,aviso=0,hist=[];
const textos={standby:'STANDBY: aguardando "Jarvis"',listening:'LISTENING: escutando comando',processing:'PROCESSING: processando'};
function tela(t){e('wks').textContent=t||(ligado?textos[estado]:'Microfone desligado');e('wkd').className=!ligado?'':estado==='listening'?'cmd':'on';e('wk').textContent=ligado?'Desativar escuta':'Ativar "Jarvis"'}
function ir(n){estado=n;tela()}
function parar(){if(rec){const r=rec;rec=null;r.onend=r.onresult=r.onerror=null;r.abort()}}
function desligar(msg){ligado=false;parar();estado='standby';tela(msg);if($('est').textContent==='Ouvindo')mudar('espera')}
function dizer(t){$('resp').textContent=t;pausa=Date.now()+1500;parar();falar(t)}
function escutar(){ // modo comando
 ir('listening');prazo=Date.now()+9000;pulso=.6;bip(false);mudar('ouvindo')}
function cancelar(){if(ctl&&ocupado)ctl.abort();window.Busca&&Busca.cancelar&&Busca.cancelar();window.speechSynthesis&&speechSynthesis.cancel();mudar('espera');ir('standby')}
function executar(cmd){
 const c=cmd.toLowerCase().replace(/[.!?]+$/,'').trim();
 hist.unshift(c);hist.length=Math.min(hist.length,6);e('wkh').textContent='';hist.forEach(t=>{const l=document.createElement('li');l.textContent=t;e('wkh').append(l)});
 if(/^(pare|parar) de ouvir|^desativ(ar|e) (a )?escuta/.test(c)){desligar();return dizer('Escuta desativada, senhor.')}
 if(/^(cancel(a|ar|e)|pare|silêncio)$/.test(c)){cancelar();return dizer('Cancelado, senhor.')}
 ir('processing');prazo=Date.now()+2000;mudar('espera');
 if(/^que horas/.test(c))return dizer('São '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+', senhor.');
 enviar(cmd)}
function ouviu(frase){
 const m=frase.match(PALAVRA);
 if(estado==='listening'){const c=frase.replace(PALAVRA,'').trim();if(c)executar(c);return}
 if(!m||(e('wkr').checked&&m.index>4))return; // fora do modo comando, o resto é descartado
 const c=frase.slice(m.index+m[0].length).trim();
 if(estado==='processing'){if(/^(cancel|pare)/i.test(c))executar(c);return}
 if(c)executar(c);else{escutar();dizer('Às suas ordens.')}}
function iniciar(){
 const r=new SR();r.lang='pt-BR';r.continuous=true;r.interimResults=false;
 r.onresult=ev=>{falhas=0;for(let i=ev.resultIndex;i<ev.results.length;i++)if(ev.results[i].isFinal)ouviu(ev.results[i][0].transcript.trim())};
 r.onerror=ev=>{if(ev.error==='not-allowed'||ev.error==='service-not-allowed')desligar('Microfone bloqueado. Libere nas configurações do site.');else if(ev.error!=='no-speech'&&ev.error!=='aborted'){falhas++;erro('wake: '+ev.error)}};
 r.onend=()=>{rec=null;pausa=Math.max(pausa,Date.now()+400+falhas*1500);if(falhas>=5)desligar('O reconhecimento parou. Toque em Ativar para retomar.')};
 rec=r;try{r.start()}catch(x){rec=null;falhas++}}
setInterval(()=>{ // único ponto que (re)inicia o reconhecedor
 if(!ligado)return;
 if(document.hidden){parar();return tela('Suspenso: página em segundo plano')}
 if(window.speechSynthesis&&speechSynthesis.speaking){parar();pausa=Date.now()+700;if(estado==='listening')prazo=Date.now()+9000;return}
 if(estado==='listening'&&Date.now()>prazo){mudar('espera');ir('standby')}
 if(estado==='processing'&&Date.now()>prazo&&!ocupado&&!/Pesquisando/.test((e('bs')||{}).textContent||''))ir('standby');
 if(!rec&&Date.now()>pausa){iniciar();tela()}},300);
e('wk').onclick=async()=>{
 if(ligado)return desligar();
 if(!SR)return tela('Este navegador não reconhece voz. Use o Chrome.');
 if(Date.now()-aviso>10000){aviso=Date.now();return tela('Com a escuta ligada, o áudio vai ao serviço de voz do navegador (Google), mesmo antes de "Jarvis". Toque de novo para aceitar.')}
 try{(await navigator.mediaDevices.getUserMedia({audio:true})).getTracks().forEach(t=>t.stop())}catch(x){return tela('Permissão do microfone negada.')}
 ligado=true;falhas=0;pausa=0;ir('standby')};
e('wkx').onclick=()=>{cancelar();dizer('Cancelado, senhor.')};
return{get ativo(){return ligado},comandar(){window.speechSynthesis&&speechSynthesis.cancel();escutar()},desligar}})();

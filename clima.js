/* Clima real pelo Open-Meteo (sem chave). A posição vai arredondada (~10 km). */
(()=>{
const C={0:'céu limpo',1:'quase limpo',2:'parcialmente nublado',3:'nublado',45:'neblina',48:'neblina',51:'garoa',53:'garoa',55:'garoa forte',61:'chuva fraca',63:'chuva',65:'chuva forte',80:'pancadas de chuva',81:'pancadas de chuva',82:'temporal',95:'trovoadas',96:'trovoadas com granizo',99:'trovoadas com granizo'};
const json=async u=>{const r=await fetch(u);if(!r.ok)throw Error('clima '+r.status);return r.json()};
const posicao=()=>new Promise((ok,no)=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>ok([p.coords.latitude.toFixed(1),p.coords.longitude.toFixed(1)]),no,{timeout:15000,maximumAge:600000}):no(Error('sem gps')));
function mostrar(t,fala){$('clima').textContent=$('onde').textContent=t;$('resp').textContent=t;if(fala)falar(t)}
async function clima(cidade){
 try{let lat,lon,nome='na sua região';
  $('resp').textContent='Consultando o clima, senhor.';
  if(cidade){const g=await json('https://geocoding-api.open-meteo.com/v1/search?count=1&language=pt&name='+encodeURIComponent(cidade));
   const r=g.results&&g.results[0];if(!r)return mostrar('Não encontrei essa cidade, senhor.',true);lat=r.latitude;lon=r.longitude;nome='em '+r.name+(r.admin1?', '+r.admin1:'')}
  else[lat,lon]=await posicao();
  const d=await json(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=1&timezone=auto`);
  const a=d.current,n=Math.round,x=d.daily;
  mostrar(`Senhor, ${nome} faz ${n(a.temperature_2m)}°C (sensação de ${n(a.apparent_temperature)}°C), ${C[a.weather_code]||'tempo instável'}. Hoje: de ${n(x.temperature_2m_min[0])} a ${n(x.temperature_2m_max[0])}°C, chance de chuva de ${x.precipitation_probability_max[0]??'?'}%.`,true)
 }catch(e){mostrar(e.code===1?'Localização não permitida, senhor. Libere nas permissões do app ou diga "clima em" e o nome da cidade.':'Não consegui obter o clima, senhor. Tente dizer "clima em" e o nome da cidade.',true)}}
$('gps').onclick=()=>clima();
$('fc').onsubmit=e=>{e.preventDefault();clima($('cid').value.trim())};
const antes=window.enviar;
window.enviar=q=>{const c=String(q||'').toLowerCase().trim().replace(/^j\.?a\.?r\.?v\.?i\.?s\.?[,!:]?\s*/,'').replace(/[.!?]+$/,'');
 if(/^(como (está|tá|esta) o (clima|tempo)|qual (é )?(o |a )?(clima|temperatura|previsão)|previsão do tempo|vai chover|clima (em|na|no|de|hoje|agora|da minha))/.test(c)){
  const m=c.match(/(?:\bem|\bde|\bna cidade de) (?!minha\b|hoje\b|agora\b)([^,]+?)(?: hoje| agora)?$/);$('in').value='';return clima(m&&!/^(tempo|hoje)$/.test(m[1])?m[1]:'')}
 return antes(q)};
})();

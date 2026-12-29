/* A.R.T.E.M.I.S.: visual "neural" e player minimalista */
(()=>{
const g=i=>document.getElementById(i),s=document.createElement('style');
s.textContent=`
body{background:radial-gradient(70% 38% at 50% 32%,#063a22,transparent),#010a06!important}
#top{border:0;padding:14px 18px;color:#cfffe9}#nav{background:#010a06;border-color:#ffffff12}#j2 #nav button{border-top:0}#j2 #base{border:0}
#j2 #cv{height:48vh}#j2 #est{font-size:10px;color:#19e686;opacity:.8}
#j2 #resp{background:none;border:0;box-shadow:none;text-align:center;font-size:17px;font-weight:200}#j2 #resp::before{display:none}
#j2 section:has(#spbox),#j2 #spbox{border:0;background:none;box-shadow:none;padding:0}
#j2 #spbox summary{background:#0c2419;border:0;border-radius:18px;padding:8px 10px}#spbox summary::after{display:none}
#spimg{width:44px;height:44px;border-radius:10px}
#spmini{margin-left:auto;width:38px;height:38px;border-radius:50%;border:0;background:#fff;color:#000;padding:0;flex:none}
#spdet[open]{background:#0c2419;border-radius:22px;padding-bottom:6px}
#spdet[open] summary{flex-direction:column;text-align:center}#spdet[open] #spimg{width:88px;height:88px}#spdet[open] #spinfo{width:100%}#spdet[open] #spmini{margin:0}
#spbar{height:3px!important;padding:0 14px;accent-color:#fff}`;
document.head.append(s);
// painéis de dados saem da tela principal e ficam em SYSTEM
['bd','lr'].forEach(i=>g(i)&&g('vy').append(g(i).closest('.pn')));
const sum=document.querySelector('#spbox summary');
if(sum){const b=document.createElement('button'),play=()=>g('spbt').children[3];b.type='button';b.id='spmini';b.setAttribute('aria-label','Tocar ou pausar');b.textContent='▶';
 b.onclick=e=>{e.preventDefault();play().click()};sum.append(b);
 new MutationObserver(()=>b.textContent=play().textContent).observe(play(),{childList:true})}
})();

{
const API='https://script.google.com/macros/s/AKfycbwf3mlmAU_jRyBqkuJmYI19CZ88iTakmhk7YCWAqCUPEEHye8rj9IDSM4l_P8TdSlTc/exec';
const FONTES=['https://raw.githubusercontent.com/lucascdcarmo-byte/lucascdcarmo-byte.github.io/vq-dados/','https://cdn.jsdelivr.net/gh/lucascdcarmo-byte/lucascdcarmo-byte.github.io@vq-dados/'];
const $=i=>document.getElementById(i),h=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const br=d=>d?d.slice(8)+'/'+d.slice(5,7)+'/'+d.slice(0,4):'',num=n=>n.toLocaleString('pt-BR'),pl=(n,a,b)=>num(n)+' '+(n===1?a:b);
const TIPO={M:'Cosmético notificado',K:'Cosmético registrado',L:'Saneante notificado',S:'Saneante registrado',D:'Dispositivo médico',T:'Homologação Anatel'},PORTE={1:'Micro',3:'Pequena',5:'Média ou grande'};
const cn=c=>c.replace(/^(\d\d)(\d{3})(\d{3})(\d{4})(\d\d)$/,'$1.$2.$3/$4-$5'),sem=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const guarda={ler(){try{return localStorage.getItem('vq-ficha')||''}catch(e){return ''}},por(v){try{v?localStorage.setItem('vq-ficha',v):localStorage.removeItem('vq-ficha')}catch(e){}}};
let ficha=guarda.ler(),chave=null,D=null,vis=[],ate=0,hoje=new Date(Date.now()-108e5).toISOString().slice(0,10);
const pede=async o=>{const r=await fetch(API,{method:'POST',credentials:'omit',body:JSON.stringify(o)});return r.json()};
const pega=async(f,modo)=>{for(const b of FONTES){try{const r=await fetch(b+f,{cache:modo||'no-cache'});if(r.ok)return r}catch(e){}}throw Error('rede')};
const b64=t=>Uint8Array.from(atob(t),x=>x.charCodeAt(0));
const abre=async(f,modo)=>{const b=new Uint8Array(await(await pega(f,modo)).arrayBuffer());return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},chave,b.subarray(12)))};
const some=t=>{$('mesa').hidden=true;$('porta').hidden=false;$('sair').hidden=true;$('aviso').textContent=t||''};
async function carrega(){
  const c=await(await pega('chave.json')).json(),r=await pede({acao:'chave',ficha,k:c.k});
  if(r.fora){guarda.por('');ficha='';some(r.fora);return}
  if(!r.chave)throw Error(r.erro||'rede');
  chave=await crypto.subtle.importKey('raw',b64(r.chave),'AES-GCM',false,['decrypt']);
  let z;try{z=await abre('lista.bin')}catch(e){z=await abre('lista.bin','reload')}
  D=JSON.parse(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  D.g=D.emp.map((e,i)=>({i,c:e[0],n:e[1],uf:e[2],ci:e[3],po:e[4],it:[],b:sem(e[0]+' '+e[1]+' '+e[3])}));
  for(const x of D.it)D.g[x[1]].it.push(x);
  $('f-uf').innerHTML='<option value="">Todos</option>'+[...new Set(D.g.map(g=>g.uf).filter(Boolean))].sort().map(u=>`<option>${u}</option>`).join('');
  $('porta').hidden=true;$('mesa').hidden=false;$('sair').hidden=false;$('tit').textContent='Lista de '+br(D.data);filtra();
}
const dia=v=>Math.round((Date.parse(v)-Date.parse(hoje))/864e5);
const fazer=x=>{const [o,,,,,,,v,at,s,sd,de]=x;
  if(o==='M')return 'Migrar para o Solicita até '+br(v);
  if(o==='L')return de>hoje?'Declarar interesse de '+br(de)+' a '+br(v):'Declarar interesse até '+br(v);
  if(o==='T')return s==='U'?'Homologação suspensa':'Renovar o certificado até '+br(v);
  if(s==='X')return 'Renovação negada em '+br(sd);if(s==='F')return 'Pedido encerrado em '+br(sd);if(s==='E')return 'Em exigência desde '+br(sd);
  if(at<hoje)return 'Prazo de renovação encerrou em '+br(at);
  return de>hoje?'Pedir renovação de '+br(de)+' a '+br(at):'Pedir renovação até '+br(at)};
function serve(x,o,d,q){
  if(o&&x[0]!==o)return false;if(q&&!sem(x[4]+' '+x[5]+' '+x[2]+' '+x[3]).includes(q))return false;if(!d)return true;
  const R='KSD'.includes(x[0]),n=dia(x[7]);
  if(d==='J')return R?x[9]==='N'&&x[11]<=hoje&&x[8]>=hoje:x[0]!=='T'&&x[11]<=hoje&&x[7]>=hoje;
  if(d==='P')return R&&x[9]==='N'&&x[8]<hoje;
  if(d==='X')return 'XFE'.includes(x[9]);
  return n>=0&&n<=+d;
}
function filtra(){
  const q=sem($('f-q').value.trim()),qn=q.replace(/[.\-\/]/g,''),uf=$('f-uf').value,po=+$('f-po').value,o=$('f-o').value,d=$('f-d').value;vis=[];let t=0;
  for(const g of D.g){
    if(uf&&g.uf!==uf||po&&g.po!==po)continue;
    const nome=!q||g.b.includes(q)||(/^\d+$/.test(qn)&&g.c.includes(qn)),it=g.it.filter(x=>serve(x,o,d,nome?'':q));
    if(it.length){vis.push({g,it});t+=it.length}
  }
  vis.sort((a,b)=>{const p=x=>x.it.filter(y=>{const n=dia(y[7]);return n>=0&&n<=90}).length;a.p??=p(a);b.p??=p(b);return b.p-a.p||b.it.length-a.it.length});
  $('conta').textContent=vis.length?pl(vis.length,'empresa','empresas')+' e '+pl(t,'produto','produtos')+'. As que têm mais vencimento em 90 dias vêm primeiro.':'Nenhuma empresa com esses filtros. Tire um deles para ver mais.';
  $('tab').tBodies[0].innerHTML='';ate=0;segue();
}
function segue(){
  const f=vis.slice(ate,ate+50);ate+=f.length;
  $('tab').tBodies[0].insertAdjacentHTML('beforeend',f.map((v,k)=>`<tr data-k="${ate-f.length+k}"><td><button type="button" class="e" aria-expanded="false">${h(v.g.n)}</button><small>${cn(v.g.c)}</small></td><td>${h(v.g.ci||'')}${v.g.uf?(v.g.ci?', ':'')+v.g.uf:''}</td><td>${PORTE[v.g.po]||''}</td><td class="n">${num(v.it.length)}</td><td class="n">${br(v.it[0][7])}</td></tr>`).join(''));
  $('mais').hidden=ate>=vis.length;
}
$('tab').addEventListener('click',e=>{
  const b=e.target.closest('.e');if(!b)return;const tr=b.closest('tr'),x=tr.nextElementSibling;
  if(x&&x.classList.contains('det')){x.remove();b.setAttribute('aria-expanded','false');return}
  const v=vis[+tr.dataset.k];b.setAttribute('aria-expanded','true');
  tr.insertAdjacentHTML('afterend',`<tr class="det"><td colspan="5"><ul>${v.it.slice(0,300).map(y=>`<li><b>${br(y[7])}</b><div>${h(y[4]||y[5]||'Sem nome nos dados')}<br><span>${TIPO[y[0]]}${y[5]&&y[0]!=='M'?', '+h(y[5]):''}${y[6]?', classe '+h(y[6]):''}, ${y[0]==='T'?'homologação '+h(y[2].replace(/^(\d{5})(\d\d)(\d{5})$/,'$1-$2-$3'))+', certificado '+h(y[3]):(y[2]?'registro '+h(y[2])+', ':'')+'processo '+h(y[3])}</span></div><div>${fazer(y)}</div></li>`).join('')}</ul>${v.it.length>300?`<p class="nota">São os 300 primeiros. A planilha traz os ${num(v.it.length)}.</p>`:''}</td></tr>`);
});
let espera;$('filtros').addEventListener('input',()=>{clearTimeout(espera);espera=setTimeout(filtra,180)});$('filtros').addEventListener('submit',e=>e.preventDefault());
$('mais').addEventListener('click',segue);
$('sair').addEventListener('click',()=>{guarda.por('');ficha='';D=null;chave=null;some('')});
$('planilha').addEventListener('click',async()=>{
  const b=$('planilha');b.disabled=true;b.textContent='Baixando…';
  try{const z=await abre('planilha.bin'),u=URL.createObjectURL(new Blob([z],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),a=document.createElement('a');a.href=u;a.download='vence-quando-'+D.data+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4);b.textContent='Baixar planilha'}
  catch(e){b.textContent='Não baixou. Tentar de novo'}
  b.disabled=false;
});
$('entra').addEventListener('submit',async e=>{
  e.preventDefault();const b=$('ir'),email=$('email').value.trim(),codigo=$('codigo').value.trim();
  if(!email||!codigo){$('aviso').textContent='Preencha o e-mail e o código.';return}
  b.disabled=true;b.textContent='Entrando…';$('aviso').textContent='';
  try{const r=await pede({acao:'entrar',email,codigo});if(r.erro)$('aviso').textContent=r.erro;else{ficha=r.ficha;guarda.por(ficha);await carrega()}}
  catch(x){$('aviso').textContent=x.message&&x.message!=='rede'&&/\s/.test(x.message)&&!/fetch|JSON|token/i.test(x.message)?x.message:'Não consegui abrir agora. Espere um minuto e tente de novo.'}
  b.disabled=false;b.textContent='Entrar';
});
if(!('DecompressionStream' in window)||!window.crypto||!crypto.subtle)$('aviso').textContent='Este navegador é antigo demais para abrir a lista. Atualize o navegador ou use outro.';
else if(ficha){$('aviso').textContent='Abrindo a lista…';carrega().catch(()=>{$('aviso').textContent='Não consegui abrir agora. Espere um minuto e recarregue a página.'})}
}

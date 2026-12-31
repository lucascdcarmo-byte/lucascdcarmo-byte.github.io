{
const f=document.getElementById('forma'),q=document.getElementById('q'),s=document.getElementById('saida'),erro=document.getElementById('erro');
const h=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const br=d=>d.slice(8)+'/'+d.slice(5,7)+'/'+d.slice(0,4),num=n=>n.toLocaleString('pt-BR'),pl=(n,a,b)=>num(n)+' '+(n===1?a:b);
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const TIPO={M:'Cosmético notificado',K:'Cosmético registrado',L:'Saneante notificado',S:'Saneante registrado',D:'Dispositivo médico',T:'Homologação Anatel'};
const masc=v=>{const d=v.replace(/\D/g,'').slice(0,14);return d.replace(/^(\d{2})(\d)/,'$1.$2').replace(/^(\d{2}\.\d{3})(\d)/,'$1.$2').replace(/^(\d{2}\.\d{3}\.\d{3})(\d)/,'$1/$2').replace(/(\/\d{4})(\d)/,'$1-$2')};
const vale=c=>{if(!/^\d{14}$/.test(c)||/^(\d)\1+$/.test(c))return false;const dv=n=>{let t=0,p=n-7;for(let i=0;i<n;i++){t+=c[i]*p--;if(p<2)p=9}t%=11;return t<2?0:11-t};return dv(12)==c[12]&&dv(13)==c[13]};
const hoje=new Date(Date.now()-108e5).toISOString().slice(0,10);
q.addEventListener('input',()=>{const fim=q.selectionStart===q.value.length;q.value=masc(q.value);if(fim)q.setSelectionRange(q.value.length,q.value.length);erro.textContent=''});
async function abre(raiz){
  const te=new TextEncoder(),m=await crypto.subtle.importKey('raw',te.encode(raiz),'PBKDF2',false,['deriveBits']);
  const b=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('vence-quando/1'),iterations:100000},m,352));
  const i=[...b.subarray(32)].map(x=>x.toString(16).padStart(2,'0')).join('');
  const r=await fetch('c/'+i.slice(0,2)+'.json');if(!r.ok)throw Error('rede');
  const e=(await r.json())[i.slice(2,18)];if(!e)return null;
  const d=Uint8Array.from(atob(e),x=>x.charCodeAt(0)),k=await crypto.subtle.importKey('raw',b.subarray(0,32),'AES-GCM',false,['decrypt']);
  const z=await crypto.subtle.decrypt({name:'AES-GCM',iv:d.subarray(0,12)},k,d.subarray(12));
  return JSON.parse(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text());
}
const acao=([o,,,v,ate,st,de])=>{
  if(o==='M')return ['Migrar para o Solicita até '+br(v),v<hoje];
  if(o==='L')return [de>hoje?'Declarar interesse entre '+br(de)+' e '+br(v):'Declarar interesse até '+br(v),v<hoje];
  if(o==='T')return st==='U'?['Homologação suspensa',1]:['Renovar o certificado até '+br(v),v<hoje];
  if(st==='A')return ['Renovação em análise na Anvisa',0];
  if(st==='E')return ['Renovação em exigência: a Anvisa espera resposta',1];
  if(st==='P')return ['Renovação aprovada',0];
  if(st==='X')return ['Renovação negada pela Anvisa',1];
  if(st==='F')return ['Pedido de renovação encerrado',1];
  if(st==='C')return ['Cancelamento pedido pela empresa',0];
  if(ate<hoje)return ['O prazo para pedir a renovação encerrou em '+br(ate),1];
  return [de>hoje?'Pedir a renovação entre '+br(de)+' e '+br(ate):'Pedir a renovação até '+br(ate),0];
};
function mostra(d,c){
  if(!d){s.innerHTML=`<div class="m"><h2>Nada vence nos próximos doze meses para este CNPJ</h2><p class="nota">Procuramos ${h(masc(c))} nos dados abertos da Anvisa e da Anatel. Se o produto existe e não apareceu, confira se o titular da regularização é outra empresa, como a fábrica que produz para você.</p></div>`;return}
  const tot={};let n=0;for(const m in d.m)for(const o in d.m[m]){tot[o]=(tot[o]||0)+d.m[m][o];n+=d.m[m][o]}
  const ms=Object.keys(d.m).sort().map(m=>`<tr><th scope="row">${MES[+m.slice(5)-1]} de ${m.slice(0,4)}</th><td>${num(Object.values(d.m[m]).reduce((a,b)=>a+b,0))}</td><td>${Object.keys(d.m[m]).map(o=>num(d.m[m][o])+' '+TIPO[o].toLowerCase().replace('anatel','Anatel')).join(', ')}</td></tr>`).join('');
  s.innerHTML=`<div class="m"><h2>${h(d.n)}: ${pl(n,'produto','produtos')} com data próxima</h2><ul class="itens">${d.i.map(x=>{const a=acao(x);return `<li><b class="${a[1]?'ja':''}">${br(x[3])}</b><div>${h(x[2]||'Sem nome nos dados')}<br><span>${TIPO[x[0]]}, ${x[0]==='T'?'homologação '+h(x[1].replace(/^(\d{5})(\d\d)(\d{5})$/,'$1-$2-$3')):(x[0]==='M'||x[0]==='L'?'processo ':'registro ')+h(x[1])}</span></div><div>${a[0]}</div></li>`}).join('')}</ul>${n>d.i.length?`<p class="nota">São os ${d.i.length} primeiros a vencer. O total de cada mês está abaixo.</p>`:''}<div class="rola"><table><thead><tr><th scope="col">Vence em</th><th scope="col">Produtos</th><th scope="col">Quais</th></tr></thead><tbody>${ms}</tbody></table></div><p class="nota">Um pedido recente pode demorar a aparecer nos dados abertos. Antes de decidir, confira o processo no site da Anvisa ou da Anatel.</p></div>`;
}
f.addEventListener('submit',async e=>{
  e.preventDefault();const c=q.value.replace(/\D/g,'');
  if(!vale(c)){erro.textContent=c.length<14?'Faltam números: o CNPJ tem 14.':'Este CNPJ não existe. Confira os números.';q.focus();return}
  erro.textContent='';s.hidden=false;s.innerHTML='<div class="m"><p>Procurando…</p></div>';
  try{
    if(!('DecompressionStream' in window)||!window.crypto||!crypto.subtle)throw Error('velho');
    mostra(await abre(c.slice(0,8)),c);window.conta&&conta('marca-vq-consulta');
  }catch(x){s.innerHTML=`<div class="m"><p class="erro">${x.message==='velho'?'Este navegador é antigo demais para a consulta. Atualize o navegador ou abra em outro.':'Não consegui ler os dados agora. Espere um minuto e procure de novo.'}</p></div>`}
  s.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
});
}

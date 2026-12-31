{
const $=i=>document.getElementById(i),p=n=>String(n).padStart(2,'0');
const br=d=>d.slice(8)+'/'+d.slice(5,7)+'/'+d.slice(0,4),hoje=new Date(Date.now()-108e5).toISOString().slice(0,10);
const fim=(a,m)=>new Date(Date.UTC(a,m,0)).getUTCDate();
const menos=(d,n)=>{let a=+d.slice(0,4),m=+d.slice(5,7)-n;while(m<1){m+=12;a--}return a+'-'+p(m)+'-'+p(Math.min(+d.slice(8),fim(a,m)))};
const janela=(o,v)=>{
  if(o==='M')return ['',v];
  if(o==='L')return [menos(v,6),v];
  if(o==='D'){const i=menos(v.slice(0,8)+'01',12),f=menos(v.slice(0,8)+'01',6);return [i,f.slice(0,8)+p(fim(+f.slice(0,4),+f.slice(5,7)))]}
  return [menos(v,12),menos(v,6)];
};
window.janela=janela;
$('calc').addEventListener('submit',e=>{
  e.preventDefault();
  const o=$('tipo').value,v=$('venc').value,r=$('res');r.hidden=false;
  if(!/^\d{4}-\d\d-\d\d$/.test(v)||v<'1990'||v>'2100'){r.innerHTML='<p class="erro">Digite a data de vencimento, com dia, mês e ano.</p>';return}
  const [i,f]=janela(o,v),faz=o==='M'?'Migre para o Solicita até '+br(f):o==='L'?'Declare o interesse entre '+br(i)+' e '+br(f):'Peça a renovação entre '+br(i)+' e '+br(f);
  let s;
  if(f<hoje)s=o==='M'?'Essa data já passou. Sem a migração, a regularização é cancelada.':o==='L'?'Essa data já passou. Confira no site da Anvisa se a declaração foi feita.':'O prazo encerrou. Confira se o pedido foi feito antes disso.';
  else if(i&&i>hoje)s='O prazo ainda não abriu.';
  else s='O prazo está aberto. Faltam '+Math.round((Date.parse(f)-Date.parse(hoje))/864e5).toLocaleString('pt-BR')+' dias.';
  r.innerHTML='<p><b>'+faz+'.</b></p><p>'+s+'</p>';
});
}

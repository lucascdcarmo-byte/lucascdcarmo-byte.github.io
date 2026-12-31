{
const $=i=>document.getElementById(i),E=(t,p={},...f)=>{const e=document.createElement(t);for(const k in p)k==='class'?e.className=p[k]:k in e?e[k]=p[k]:e.setAttribute(k,p[k]);e.append(...f.filter(x=>x!==null&&x!==undefined&&x!==''));return e};
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' e ').replace(/[^a-z0-9]+/g,' ').trim();
const chave=s=>norm(s).replace(/\b(co|ltd|ltda|limited|inc|llc|corp|corporation|company|gmbh|sa|s a|a s|ab|bv|b v|kg|e|and|the|do brasil)\b/g,' ').replace(/\b\d{3,}\b/g,' ').replace(/\s+/g,'');
const dia=d=>d?d.slice(6)+'/'+d.slice(4,6)+'/'+d.slice(0,4):'',num=n=>n.toLocaleString('pt-BR'),pl=(n,a,b)=>num(n)+' '+(n===1?a:b),cod=n=>n.slice(0,5)+'-'+n.slice(5,7)+'-'+n.slice(7);
const TIPO={'Transceptor de Radiação Restrita':'Aparelho com Bluetooth, Wi-Fi ou rádio','Carregador para Telefone Celular':'Carregador','Carregador Indutivo para Telefone Celular':'Carregador sem fio','Acessório p/ Telefone Móvel Celular do tipo Bateria Auxiliar':'Power bank','Bateria de Lítio utilizada em Telefone Celular':'Bateria de celular','Telefone Móvel Celular':'Celular','Equipamento de Radiocomunicação de Radiação Restrita':'Brinquedo ou aparelho com controle por rádio','Estação Terminal de Acesso':'Aparelho com chip de celular','Equipamento de Rede de Dados':'Rede e internet'};
const nome=new Map(MARCAS.map(b=>[b[0],b[1]])),cache={};let FAB=null;
const mostra=(...f)=>{const s=$('saida');s.hidden=false;s.replaceChildren(E('div',{class:'miolo'},...f));s.scrollIntoView({block:'start'})};
const manda=(t,q)=>E('p',{class:'toques'},E('a',{href:'https://wa.me/?text='+encodeURIComponent(t+' '+location.origin+location.pathname+'?q='+encodeURIComponent(q)),target:'_blank',rel:'noopener nofollow',textContent:'Mandar no WhatsApp'}));
async function ano(y){if(!cache[y]){const r=await fetch('dados/'+y+'.csv');if(!r.ok)throw Error(r.status);const l=(await r.text()).split('\n');l.shift();cache[y]=l.filter(Boolean).map(x=>{const c=x.split('\t');return {n:c[0],d:c[1],b:c[2],f:c[3],mod:c[4]==='1',p:c[5],t:c[6],s:c[7],v:c[8],m:c[9],nc:c[10],pr:c[11]==='1'}})}return cache[y]}
async function fabricas(){if(!FAB)FAB=await (await fetch('dados/fabricas.json')).json();return FAB}
const elo=b=>E('a',{href:'marca/'+b+'.html',textContent:nome.get(b)||b});
const lista=bs=>bs.flatMap((b,i)=>i?[', ',elo(b)]:[elo(b)]);
function sit(r){const h=HOJE.replace(/-/g,'');
  if(r.s==='E')return !r.v?'Vale. A Anatel não informa vencimento.':r.v>=h?'Vale. O certificado vai até '+dia(r.v)+'.':'O certificado venceu em '+dia(r.v)+', mas a homologação ainda consta como emitida.';
  if(r.s==='S')return 'Suspensa'+(r.v?'. O certificado foi até '+dia(r.v)+'.':'.')+' Isso impede lote novo. O que já estava no mercado pode continuar à venda, a não ser que a Anatel mande recolher.';
  if(r.s==='C')return 'Cancelada.';if(r.s==='A')return 'Anulada.';return 'Ainda em análise na Anatel.'}
function outras(r,m=r.b){const x=!r.mod&&FAB[chave(r.f)];if(!x)return null;const bs=x.slice(1).filter(b=>b!==m),n=x[0];
  return E('div',{},bs.length?E('p',{},m?'Também faz para ':'Faz para ',...lista(bs),'.'):null,n>1?E('p',{textContent:pl(n,'empresa brasileira registrou','empresas brasileiras registraram')+' produto desta fábrica desde 2022.'}):null)}
async function porCodigo(d){
  conta('codigo');
  const n=d.padStart(12,'0'),y=n.slice(5,7);mostra(E('p',{class:'sub',textContent:'Procurando o '+cod(n)+'.'}));
  const r=ANOS.includes(y)?(await ano(y)).find(x=>x.n===n):null;await fabricas();
  if(!r)return mostra(E('h2',{textContent:'Não achei esse número'}),E('p',{class:'sub',textContent:'O '+cod(n)+' não está na lista da Anatel de '+HOJE.split('-').reverse().join('/')+'. Confira no aparelho: são 12 números, e o zero do começo às vezes some.'}));
  const l=[['Produto',[r.m,r.nc!==r.m?r.nc:''].filter(Boolean).join(', ')],['Tipo',TIPO[r.t]||r.t],['Fábrica no registro',r.f+(r.p?', '+r.p:'')],['Situação',sit(r)],['Data na lista',dia(r.d)]];
  mostra(E('h2',{textContent:'Número '+cod(n)}),r.mod?E('p',{class:'mod',textContent:'Este fabricante costuma fazer só o módulo sem fio, não o aparelho inteiro.'}):null,E('dl',{class:'ficha'},...l.flatMap(([a,b])=>b?[E('dt',{textContent:a}),E('dd',{textContent:b})]:[]),...(r.b?[E('dt',{textContent:'Marca'}),E('dd',{},elo(r.b))]:[])),r.pr?null:outras(r),manda('O registro '+cod(n)+' da Anatel'+(r.m?' ('+r.m.slice(0,60)+')':'')+' tem como fabricante a '+r.f+':',cod(n)))}
async function porModelo(t){
  conta('busca');
  const q=norm(t),ys=ANOS.filter(y=>y>='22').reverse();let L=[];
  for(const y of ys){mostra(E('p',{class:'sub',textContent:'Procurando “'+t+'” nos registros de 20'+y+'.'}));L=L.concat(await ano(y))}
  await fabricas();const j=q.replace(/ /g,'');
  const bate=(r,q,j)=>{const s=' '+norm(r.m+' '+r.nc);return q.split(' ').every(w=>s.includes(' '+w))||(j.length>4&&s.replace(/ /g,'').includes(j))};
  let a=L.filter(r=>bate(r,q,j));
  if(!a.length){const w=q.split(' '),b=MARCAS.find(b=>w.some(x=>x.length>2&&norm(b[1]+' '+b[2]).split(' ').includes(x)));if(b){const n=norm(b[1]+' '+b[2]).split(' '),x=w.filter(y=>!n.includes(y)).join(' ');if(x)a=L.filter(r=>r.b===b[0]&&bate(r,x,x.replace(/ /g,'')))}}
  if(!a.length&&j.length>3)a=L.filter(r=>norm(r.f).replace(/ /g,'').includes(j));
  a.sort((x,y)=>x.d<y.d?1:-1);
  if(!a.length)return mostra(E('h2',{textContent:'Nada com “'+t+'”'}),E('p',{class:'sub',textContent:'Essa marca ainda não está aqui, ou o registro usa outro nome. Tente o modelo ou o número da Anatel impresso no aparelho.'}));
  const g=new Map();for(const r of a){const k=chave(r.f);g.has(k)?g.get(k).push(r):g.set(k,[r])}
  const o=[...g.values()].sort((x,y)=>x[0].mod-y[0].mod||y.length-x.length);
  mostra(E('h2',{textContent:t+': '+pl(o.length,'fabricante','fabricantes')}),E('p',{class:'sub',textContent:pl(a.length,'registro','registros')+' com esse nome desde 2022.'+(o.length>20?' Aqui estão os 20 fabricantes com mais registros.':'')}),...o.slice(0,20).map(x=>{const r=x[0],v=[...new Set(x.map(z=>(z.nc||z.m).slice(0,90)))];
    return E('article',{class:'fab'},E('div',{},E('h2',{textContent:r.f}),E('p',{class:'p',textContent:[r.p,pl(x.length,'registro','registros')].filter(Boolean).join(', ')}),r.mod?E('p',{class:'mod',textContent:'Costuma fazer só o módulo sem fio, não o aparelho inteiro.'}):null,r.pr?null:outras(r,x.every(z=>z.b===r.b)?r.b:'')),E('ul',{},...v.slice(0,5).map(s=>E('li',{textContent:s})),v.length>5?E('li',{},E('span',{textContent:'e mais '+num(v.length-5)})):null))}),manda('Quem fabrica “'+t+'”, segundo os registros da Anatel:',t))}
function marca(q){const c=MARCAS.map(b=>[b[0],norm(b[1]).split(' ').concat(b[2].split(' ')),norm(b[1])]);const e=c.find(b=>b[2]===q||b[2].replace(/ /g,'')===q.replace(/ /g,''))||c.find(b=>q.split(' ').every(w=>w.length>1&&b[1].includes(w)));return e&&e[0]}
const procura=async()=>{const t=$('q').value.trim();if(!t)return $('q').focus();
  try{const d=t.replace(/[\s.\-\/]/g,'');if(/^\d{9,12}$/.test(d))return await porCodigo(d);const b=marca(norm(t));if(b){location.href='marca/'+b+'.html';return}await porModelo(t)}
  catch(x){mostra(E('p',{class:'sub',textContent:'Não consegui abrir a lista agora. Tente de novo.'}))}};
$('forma').addEventListener('submit',e=>{e.preventDefault();const t=$('q').value.trim();if(t)history.replaceState(null,'','?q='+encodeURIComponent(t));procura()});
const q0=new URLSearchParams(location.search).get('q');if(q0){$('q').value=q0.slice(0,80);procura()}
}

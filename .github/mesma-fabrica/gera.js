const fs=require('fs'),path=require('path');
const {abreZip,csv,norm,chaveFab,limpa}=require('./base.js'),MARCAS=require('./marcas.js');
const LISTA='https://www.anatel.gov.br/dadosabertos/paineis_de_dados/certificacao_de_produtos/produtos_certificados.zip';
const BASE='https://lucascdcarmo-byte.github.io/mesma-fabrica/',SAI=path.resolve(process.argv[3]||path.join(__dirname,'../../mesma-fabrica'));
const DESDE='20220101',MIN_FAB=3,MIN_REG=5;
const MODULO=/\b(tuya|ai-?link|fn-?link|gaoshengda|azurewave|espressif|quectel|fibocom|simcom|murata|u-?blox|telit|realtek|mediatek|laird|silex|nordic semi|texas instruments|cypress|infineon|ampak|bl-?link|b-link|ai-thinker|bilian|intel corp|altobeam|stmicro|telink|feasycom|broadcom|skylab|china dragon|shikun|qingdao intelligent|qingdao hisense commun|beken|jieli|bluetrum)/i;
const OUTRA=/\b(dji|hmd global|infinix|anker|razer|honor device|huawei|juniper)\b/i;
const titulo=s=>{s=s.replace(/ - \d+$/,'');return /[a-z]/.test(s)?s:s.toLowerCase().replace(/(^|[\s(\-&.,\/])([a-zà-ú])/g,(_,a,b)=>a+b.toUpperCase()).replace(/\b(Sz|Dji|Tcl|Zte|Pax|Xgd|Boe|Rgb|Usa|Hk|Jvc|Ldnio|Uab|Sia)\b/g,x=>x.toUpperCase())};
const vale=x=>/[a-z0-9]/i.test(x)&&!/^(n\/?a|n[aã]o se aplica|nenhum|sem|vide.*|-+)$/i.test(x);
const h=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const num=n=>n.toLocaleString('pt-BR'),pl=(n,a,b)=>num(n)+' '+(n===1?a:b),dia=d=>d?d.slice(6)+'/'+d.slice(4,6)+'/'+d.slice(0,4):'';
const NOMES=/^(jose|joao|maria|carlos|paulo|luiz|luis|antonio|antonia|marcos|marco|pedro|ricardo|fernando|roberto|marcelo|eduardo|rafael|felipe|bruno|andre|andrea|fabio|sergio|rodrigo|claudio|claudia|francisco|francisca|ana|adriana|adriano|alessandro|alex|alexandre|alexandra|amanda|anderson|angela|aline|arthur|artur|beatriz|camila|cesar|cristiane|cristiano|cristina|daniel|daniela|danilo|david|davi|debora|denis|diego|diogo|douglas|edson|elaine|eliane|elias|erica|erick|evandro|everton|fabiana|fabiano|fabricio|fernanda|flavio|flavia|gabriel|gabriela|gilberto|gilson|giovani|guilherme|gustavo|henrique|igor|isabel|ivan|jean|jefferson|jessica|jorge|josue|juliana|juliano|julio|karina|kelly|larissa|leandro|leonardo|leticia|lucas|luciana|luciano|lucia|marcia|marcio|mariana|mario|mateus|matheus|mauricio|mauro|michel|miguel|milton|monica|natalia|nelson|nilton|patricia|paula|priscila|rafaela|raquel|raul|regina|reginaldo|renan|renata|renato|robson|rogerio|ronaldo|rosana|rubens|samuel|sandra|sandro|sebastiao|silvia|silvio|simone|sonia|tatiana|thiago|tiago|valdir|valeria|valter|walter|vanessa|vera|victor|vitor|vinicius|viviane|wagner|wellington|wesley|william|willian|wilson|autran|valtemir|armando)\b/;
const SOBRE=/\b(silva|souza|sousa|santos|oliveira|pereira|lima|costa|ferreira|rodrigues|almeida|nascimento|alves|carvalho|araujo|ribeiro|gomes|martins|barbosa|rocha|dias|moreira|cardoso|teixeira|correia|correa|mattos|sobrinho|junior|filho|neto)\b/;
const pessoa=(f,s)=>{const x=norm(f);return /\d{11}/.test(f)||(x===norm(s)&&!/\b(industrial|industria|casa da moeda)\b/.test(x)&&(NOMES.test(x)||(SOBRE.test(x)&&!/\b(ltda|limitada|s a|sa)\b/.test(x))))};
const PAIS=[[/^hong ?kong/i,'Hong Kong'],[/^(united kingdom|reino unido)/i,'Reino Unido'],[/^estados unidos/i,'Estados Unidos'],[/^cor[eé]ia/i,'Coreia do Sul'],[/^latvia/i,'Letônia'],[/^cingapura/i,'Singapura'],[/^rep[uú]blica checa/i,'República Tcheca'],[/^rep[uú]blica eslovaca/i,'Eslováquia'],[/^belar[uú]s/i,'Belarus'],[/informado/i,'']];
const pais=x=>{const p=PAIS.find(y=>y[0].test(x));return p?p[1]:x};
const FAMA=new Set(['samsung','motorola','philco-britania','mondial','aiwa','elgin','multilaser','positivo','intelbras','jbl','lg','sony','dell','hp','lenovo','asus','wap','kabum','realme','oppo','tcl-semp','bosch','yale','tramontina','technos','mormaii','tectoy','pado','i2go','elg','leroy-merlin','baseus','goldentec']);
const SIT={'Homologação Emitida':'E','Homologação Suspensa':'S','Homologação Cancelada':'C','Homologação Anulada':'A'};

function le(buf){
  const M=new Map();let i=0;
  for(const c of csv(abreZip(buf))){
    if(!i++){if(c.length!==21||c[1]!=='Número de Homologação')throw Error('a lista mudou de formato');continue}
    if(c.length!==21||!/^\d{12}$/.test(c[1]))continue;
    let o=M.get(c[1]);
    if(!o){const d=c[0].split('/');M.set(c[1],o={n:c[1],d:d.length===3?d[2]+d[1]+d[0]:'',S:norm(c[2]),doc:c[3].replace(/\D/g,'').slice(0,8),s:c[2],v:(c[6]||'').slice(0,10).replace(/-/g,''),sit:SIT[c[10]]||'R',f:pessoa(limpa(c[11]),limpa(c[2]))?'Nome não mostrado':titulo(limpa(c[11])),T:new Map(),p:pais(limpa(c[18])),m:new Set(),nc:new Set()})}
    const ti=limpa(c[15]);o.T.set(ti,(o.T.get(ti)||0)+1);
    const m=limpa(c[12]);if(vale(m))o.m.add(m);
    for(const x of limpa(c[13]).split(/\s*[,;]\s*/))if(vale(x))o.nc.add(x);
  }
  if(M.size<80000)throw Error('lista incompleta: '+M.size);
  const cru=(a,b)=>a<b?-1:a>b?1:0;
  for(const o of M.values()){o.t=[...o.T].sort((a,b)=>b[1]-a[1]||cru(a[0],b[0]))[0][0];o.m=[...o.m].sort(cru);o.nc=[...o.nc].sort(cru)}
  return [...M.values()].sort((a,b)=>cru(a.n,b.n));
}
function cruza(L){
  const F=new Map(),R=new Map(MARCAS.map(b=>[b[0],[]]));
  for(const o of L){
    o.k=chaveFab(o.f)||'?';o.mod=MODULO.test(o.f)?1:0;o.F=norm(o.f);o.b='';
    o.pr=o.f==='Nome não mostrado'||chaveFab(o.s).slice(0,7)===o.k.slice(0,7)?1:0;
    const X=[...o.m,...o.nc].map(norm);
    for(const [s,,re,tx,pr,,so] of MARCAS)if((!so||so.test(o.S))&&((re&&re.test(o.S))||(tx&&X.some(y=>tx.test(y))))){o.b=s;o.pr=pr&&pr.test(o.F)?1:0;break}
    if(o.d<DESDE)continue;
    if(o.b)R.get(o.b).push(o);
    if(o.pr||o.k==='?')continue;
    let f=F.get(o.k);if(!f)F.set(o.k,f={k:o.k,n:o.f,e:new Set(),b:new Set(),p:o.p,mod:o.mod,r:0,ult:''});
    f.e.add(o.doc);f.r++;if(o.b)f.b.add(o.b);if(o.p&&!f.p)f.p=o.p;if(o.d>f.ult)f.ult=o.d;
  }
  return {F,R};
}
const prod=o=>[...o.nc][0]?[...o.nc].slice(0,3).join(', '):[...o.m].slice(0,3).join(', ');
const NOME=new Map(MARCAS.map(b=>[b[0],b[1]]));
const cab=(t,d,url,raiz,extra='')=>`<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>${h(t)}</title>
<meta name="description" content="${h(d)}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="Mesma Fábrica"><meta property="og:title" content="${h(t)}"><meta property="og:description" content="${h(d)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${BASE}capa.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${raiz}icone.svg">
<link rel="stylesheet" href="${raiz}estilo.css">
${extra}</head>
<body>
`;
const comoLer=`<section class="ler"><div class="miolo">
<h2>Como ler</h2>
<ul>
<li>Fabricante é quem consta no registro da Anatel. A marca pode trocar de fábrica depois.</li>
<li>Alguns fabricantes fazem só o módulo sem fio que vai dentro do aparelho. Eles aparecem com aviso.</li>
<li>Só entra o que passa pela Anatel: celular, fone, carregador, power bank e o que tem Bluetooth, Wi-Fi ou chip.</li>
<li>A conta soma registros desde 2022. Um registro pode reunir mais de um modelo.</li>
<li>Página independente, sem vínculo com a Anatel nem com as marcas. Fonte: <a href="${LISTA}">dados abertos da Anatel</a>.</li>
<li>A página conta só o número de visitas, sem cookie e sem guardar quem você é.</li>
<li>Achou erro? <a href="https://github.com/lucascdcarmo-byte/lucascdcarmo-byte.github.io/issues">Avise aqui</a>.</li>
</ul>
</div></section>`;
function paginaMarca([slug,nome,,,,,,nota],l,F,indexa,vizinhas){
  const ter=l.filter(o=>!o.pr),pro=l.length-ter.length,G=new Map();
  for(const o of ter)G.has(o.k)?G.get(o.k).push(o):G.set(o.k,[o]);
  const g=[...G].map(([k,x])=>({k,f:F.get(k)||{n:x[0].f,p:x[0].p,mod:x[0].mod,e:new Set(),b:new Set()},x:x.sort((a,b)=>b.d<a.d?-1:b.d>a.d?1:a.n<b.n?-1:1)})).sort((a,b)=>a.f.mod-b.f.mod||b.x.length-a.x.length||(a.f.n<b.f.n?-1:1));
  const meus=new Set(l.map(o=>o.doc)),url=BASE+'marca/'+slug+'.html',reais=g.filter(y=>!y.f.mod);
  const pr2=/ e /.test(nome),A=pr2?nome:'A '+nome,a=pr2?nome:'a '+nome;
  const d=g.length?`${A} ${pr2?'aparecem':'aparece'} com ${pl(g.length,'fabricante','fabricantes')} em ${pl(ter.length,'registro','registros')} da Anatel desde 2022. Veja a fábrica de cada produto e as outras marcas que usam as mesmas fábricas.`:`Na lista da Anatel, ${a} ${pr2?'aparecem':'aparece'} como fabricante dos próprios produtos.`;
  const T=reais[0];
  const lead=((g.length?`Desde 2022, ${pl(ter.length,'registro','registros')} da Anatel ${ter.length===1?'liga':'ligam'} ${a} a ${pl(g.length,'fabricante','fabricantes')}.`+(T&&T.x.length>1?` ${reais.filter(y=>y.x.length===T.x.length).length>1?'Uma das que mais aparecem':'A que mais aparece'} é a ${T.f.n}${T.f.p?' ('+T.f.p+')':''}, com ${num(T.x.length)}.`:''):'')+(pro?` Em ${g.length?(pro===1?'outro registro':'outros '+num(pro)+' registros'):pl(pro,'registro','registros')}, ${pr2?'as próprias marcas constam':'a própria marca consta'} como fabricante.`:'')).trim();
  const bl=g.map(({k,f,x})=>{
    const vis=[],s=new Set();for(const o of x){const p=prod(o).slice(0,110);if(p&&!s.has(p)){s.add(p);vis.push([p,o.d])}}
    const outras=[...f.b].filter(b=>b!==slug).sort((a,b)=>NOME.get(a).localeCompare(NOME.get(b),'pt-BR')),emp=[...f.e].filter(e=>!meus.has(e)).length;
    return `<article class="fab"><div><h2>${h(f.n)}</h2><p class="p">${[f.p,pl(x.length,'registro','registros')].filter(Boolean).map(h).join(', ')}</p>${f.mod?'<p class="mod">Costuma fazer só o módulo sem fio, não o aparelho inteiro.</p>':''}${!f.mod&&outras.length?`<p class="tb">Também faz para ${outras.map(b=>`<a href="${b}.html">${h(NOME.get(b))}</a>`).join(', ')}</p>`:''}${!f.mod&&emp?`<p class="p">${pl(emp,'outra empresa brasileira traz','outras empresas brasileiras trazem')} desta fábrica</p>`:''}</div><ul>${vis.slice(0,6).map(([p,d])=>`<li>${h(p)} <span>${dia(d)}</span></li>`).join('')}${vis.length>6?`<li><span>e mais ${num(vis.length-6)}</span></li>`:''}</ul></article>`}).join('\n');
  const ld=`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Mesma Fábrica',item:BASE},{'@type':'ListItem',position:2,name:nome,item:url}]})}</script>\n${indexa?'':'<meta name="robots" content="noindex">\n'}`;
  return cab(`Quem fabrica ${nome.replace('!','')}? A fábrica de cada produto`,d,url,'../',ld)+`<header class="fita"><div class="miolo"><a class="marca" href="../">Mesma Fábrica</a><a href="../">Procurar outra marca</a></div></header>
<main>
<section class="frente curta"><div class="miolo"><h1>Quem fabrica o que ${h(a)} ${pr2?'vendem':'vende'}</h1><p class="lead">${h(lead)}</p>${nota?`<p class="lead menor">${h(nota)}</p>`:''}<p class="toques"><a href="https://wa.me/?text=${encodeURIComponent(`Quem fabrica o que ${a} ${pr2?'vendem':'vende'}, segundo os registros da Anatel: ${url}`)}" target="_blank" rel="noopener nofollow">Mandar no WhatsApp</a></p></div></section>
${bl?`<section class="romaneio"><div class="miolo">\n${bl}\n</div></section>`:''}
<div class="onda"></div>
<section class="lista"><div class="miolo"><h2>Outras marcas</h2><p class="toques">${vizinhas.map(b=>`<a href="${b}.html">${h(NOME.get(b))}</a>`).join('')}</p></div></section>
${comoLer}
</main>
<script src="../conta.js"></script>
</body>
</html>
`;
}
function inicio(I){
  return cab('Mesma Fábrica: quem fabrica o que cada marca vende',`Digite a marca, o modelo ou o número da Anatel e veja a fábrica por trás do produto. ${I.marcas.length} marcas de eletrônicos e as fábricas que elas dividem, com dados da Anatel.`,BASE,'')+`<header class="fita"><div class="miolo"><span class="marca">Mesma Fábrica</span><span id="data">Lista da Anatel de ${I.hoje}</span></div></header>
<main>
<section class="frente"><div class="miolo">
<h1>Quem fabrica o que essa marca vende?</h1>
<form class="busca" id="forma" role="search">
<label for="q">Marca, modelo ou número da Anatel que vem no aparelho</label>
<div class="campo"><input id="q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" list="nomes" placeholder="Elgin ou ${I.ex}"><button>Procurar</button></div>
<datalist id="nomes">${I.marcas.map(b=>`<option value="${h(NOME.get(b))}">`).join('')}</datalist>
<p class="toques">${['kabum','wap','aiwa','mondial','elgin','philco-britania'].filter(b=>I.todas.includes(b)).map(b=>`<a href="marca/${b}.html">${h(NOME.get(b))}</a>`).join('')}</p>
</form>
<div class="simbolos" aria-hidden="true">
<svg viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="5"><path d="M18 46V16M8 26l10-11 10 11M42 46V16M32 26l10-11 10 11M4 54h52"/></svg>
<svg viewBox="0 0 60 60" fill="currentColor"><path d="M15 5h30l-3 20c-1 6-5 9-9 10v14h9v6H18v-6h9V35c-4-1-8-4-9-10L15 5Zm13 0-3 9 6 5-4 9 9-11-6-4 3-8h-5Z" fill-rule="evenodd"/></svg>
<svg viewBox="0 0 60 60" fill="currentColor"><path d="M30 17C16 17 7 26 6 38c4-4 9-4 12 0 3-4 7-4 10 0v11c0 3-5 3-5 0h-4c0 8 13 8 13 0V38c3-4 7-4 10 0 3-4 8-4 12 0-1-12-10-21-24-21Z"/><path d="M12 3v9M24 1v9M36 1v9M48 3v9" stroke="currentColor" stroke-width="4" fill="none"/></svg>
</div>
</div></section>
<section class="romaneio" id="saida" aria-live="polite" hidden></section>
<div class="onda"></div>
<section class="lista"><div class="miolo">
<h2>Marcas diferentes, mesma fábrica</h2>
<p>Marcas conhecidas que têm produto registrado na Anatel com o mesmo fabricante.</p>
<ul class="par">
${I.pares.map(f=>`<li><p class="toques">${f.b.map(b=>`<a href="marca/${b}.html">${h(NOME.get(b))}</a>`).join('')}</p><p>${h(f.n)}</p></li>`).join('\n')}
</ul>
</div></section>
<section class="romaneio"><div class="miolo">
<h2 class="gd">Escolha a marca</h2>
<ul class="grade">
${I.marcas.map(b=>`<li><a href="marca/${b}.html">${h(NOME.get(b))}</a> <span>${pl(I.nf.get(b),'fabricante','fabricantes')}</span></li>`).join('\n')}
</ul>
</div></section>
<section class="lista"><div class="miolo">
<h2>As fábricas mais usadas pelos importadores</h2>
<p>O número é quantas empresas brasileiras registraram produto de cada fábrica desde 2022.</p>
<ol class="rank">
${I.rank.map(f=>`<li><b>${f.e}</b><div><span>${h(f.n)}</span><i style="width:${(f.e/I.rank[0].e*100).toFixed(1)}%"></i></div></li>`).join('\n')}
</ol>
</div></section>
${comoLer}
</main>
<script>window.MARCAS=${JSON.stringify(I.todas.map(b=>[b,NOME.get(b),MARCAS.find(m=>m[0]===b)[5]]))};window.ANOS=${JSON.stringify(I.anos)};window.HOJE='${I.iso}'</script>
<script src="conta.js"></script>
<script src="busca.js"></script>
</body>
</html>
`;
}
async function main(){
  const a=process.argv[2];let buf,iso;
  if(a&&a!=='-'){buf=fs.readFileSync(a);iso=process.env.DATA}
  else{const r=await fetch(LISTA,{headers:{'user-agent':'Mozilla/5.0 (compatible; mesma-fabrica)'},signal:AbortSignal.timeout(120000)});if(!r.ok)throw Error('a Anatel respondeu '+r.status);buf=Buffer.from(await r.arrayBuffer());iso=new Date(new Date(r.headers.get('last-modified')||Date.now())-108e5).toISOString().slice(0,10)}
  const L=le(buf),{F,R}=cruza(L);
  for(const p of ['marca','dados'])fs.mkdirSync(path.join(SAI,p),{recursive:true});
  const mudou=[],grava=(n,t)=>{const p=path.join(SAI,n);if(fs.existsSync(p)&&fs.readFileSync(p,'utf8')===t)return false;fs.writeFileSync(p,t);mudou.push(n);return true};
  const nf=new Map(),forte=[],todas=[];
  for(const [s] of MARCAS){const l=R.get(s);if(l.length<3)continue;todas.push(s);const t=l.filter(o=>!o.pr),k=new Set(t.map(o=>o.k)),real=new Set(t.filter(o=>!o.mod).map(o=>o.k));nf.set(s,k.size);if(real.size>=MIN_FAB&&t.length>=MIN_REG)forte.push(s)}
  const ord=x=>x.sort((a,b)=>NOME.get(a).localeCompare(NOME.get(b),'pt-BR'));
  const anos={};for(const o of L){const y=o.n.slice(5,7);(anos[y]=anos[y]||[]).push([o.n,o.d,todas.includes(o.b)?o.b:'',o.f,o.mod,o.p,o.t,o.sit,o.v,[...o.m].slice(0,6).join(', ').slice(0,110),[...o.nc].slice(0,8).join(', ').slice(0,140),o.pr].join('\t'))}
  const guarda=Object.keys(anos).filter(y=>anos[y].length>50).sort();
  for(const y of guarda)grava('dados/'+y+'.csv','codigo\tdata\tmarca\tfabrica\tmodulo\tpais\ttipo\tsituacao\tvalidade\tmodelo\tnome\tproprio\n'+anos[y].join('\n')+'\n');
  const fj={};for(const f of [...F.values()].filter(f=>f.e.size>1||f.b.size).sort((a,b)=>a.k<b.k?-1:1))fj[f.k]=[f.e.size,...[...f.b].filter(b=>todas.includes(b)).sort()];
  grava('dados/fabricas.json','{\n'+Object.entries(fj).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n');
  for(const b of MARCAS)if(todas.includes(b[0])){
    const viz=new Set();for(const f of F.values())if(!f.mod&&f.b.has(b[0]))for(const x of f.b)if(x!==b[0]&&forte.includes(x))viz.add(x);
    for(const x of forte)if(viz.size<18&&x!==b[0])viz.add(x);
    grava('marca/'+b[0]+'.html',paginaMarca(b,R.get(b[0]),F,forte.includes(b[0]),ord([...viz].slice(0,18))))}
  for(const n of fs.readdirSync(path.join(SAI,'marca')))if(!todas.includes(n.replace('.html','')))fs.unlinkSync(path.join(SAI,'marca',n));
  const pares=[...F.values()].filter(f=>!f.mod&&!OUTRA.test(f.n)).map(f=>({n:f.n,k:f.k,b:ord([...f.b].filter(b=>forte.includes(b)))})).filter(f=>f.b.length>1).map(f=>({...f,fa:f.b.filter(b=>FAMA.has(b)).length})).sort((a,b)=>b.fa-a.fa||b.b.length-a.b.length||(F.get(b.k).r-F.get(a.k).r)||(a.n<b.n?-1:1)).slice(0,18);
  const rank=[...F.values()].filter(f=>!f.mod).map(f=>({n:f.n,e:f.e.size})).sort((a,b)=>b.e-a.e||(a.n<b.n?-1:1)).slice(0,10);
  const ex=R.get('elgin').filter(o=>!o.pr&&!o.mod&&o.sit==='E').sort((a,b)=>F.get(b.k).b.size-F.get(a.k).b.size||(a.d<b.d?1:-1))[0].n.replace(/^(\d{5})(\d\d)/,'$1-$2-');
  grava('index.html',inicio({ex,hoje:iso.split('-').reverse().join('/'),iso,marcas:ord([...forte]),todas:ord([...todas]),nf,pares,rank,anos:guarda}));
  const sm=path.join(SAI,'sitemap.xml'),ant=new Map(fs.existsSync(sm)?[...fs.readFileSync(sm,'utf8').matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)/g)].map(m=>[m[1],m[2]]):[]);
  const u=[['','index.html'],...ord([...forte]).map(b=>['marca/'+b+'.html','marca/'+b+'.html'])].map(([l,a])=>`<url><loc>${BASE+l}</loc><lastmod>${mudou.includes(a)||!ant.has(BASE+l)?iso:ant.get(BASE+l)}</lastmod></url>`);
  grava('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+u.join('\n')+'\n</urlset>\n');
  console.log(JSON.stringify({ex,lista:iso,registros:L.length,marcas:forte.length,paginas:todas.length,pares:pares.length,mudou:mudou.length}));
  if(process.env.GITHUB_ACTIONS){const urls=mudou.filter(n=>/^marca\//.test(n)&&forte.includes(n.slice(6,-5))).map(n=>BASE+n);if(urls.length)fs.writeFileSync('/tmp/urls.json',JSON.stringify({host:'lucascdcarmo-byte.github.io',key:'735cf286174869ece04a192efdae4a00',urlList:[BASE,...urls]}))}
}
main().catch(e=>{console.log((process.env.GITHUB_ACTIONS?'::warning::':'ERRO: ')+e.message+(e.cause?' / '+(e.cause.code||e.cause.message):''));process.exit(1)});

const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');
const {anvisa,anatel,soma,fimMes,mes}=require('./nucleo.js'),{planilha}=require('./xlsx.js'),{enriquece}=require('./empresas.js'),{nota}=require('./fontes.js');
const hoje=process.env.VQ_HOJE||new Date(Date.now()-3*36e5).toISOString().slice(0,10),SAI=process.argv[2]||'/tmp/vq-saida';
const TIPO={M:'Cosmético notificado',K:'Cosmético registrado',L:'Saneante notificado',S:'Saneante registrado',D:'Dispositivo médico',T:'Homologação Anatel'};
const PORTE={1:'Micro',3:'Pequena',5:'Média ou grande'};
const cru=(a,b)=>a<b?-1:a>b?1:0,br=d=>d?d.slice(8)+'/'+d.slice(5,7)+'/'+d.slice(0,4):'';
const dias=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
const MIN=new Set(['de','da','do','das','dos','e','em','para','com']);
const titulo=s=>/[a-zà-ú]/.test(s)?s:s.toLowerCase().replace(/[^\s\-\/.,&()]+/g,(w,i)=>i&&MIN.has(w)?w:w.charAt(0).toUpperCase()+w.slice(1)).replace(/\b(Ltda|Me|Epp|Eireli|Sa|S\.a|S\/a)\b\.?/gi,x=>/^ltda/i.test(x)?'Ltda.':x.toUpperCase()).replace(/\.\./g,'.');
const fazer=r=>{
  if(r.o==='M')return 'Migrar para o Solicita até o vencimento';
  if(r.o==='L')return 'Declarar interesse até o vencimento';
  if(r.o==='T')return r.s==='U'?'Suspensa: refazer a certificação':'Renovar a certificação até o vencimento';
  if(r.s==='X')return 'Renovação negada em '+br(r.sd);
  if(r.s==='F')return 'Pedido encerrado em '+br(r.sd);
  if(r.s==='E')return 'Renovação em exigência desde '+br(r.sd);
  if(r.ate<hoje)return 'Prazo de renovação encerrou em '+br(r.ate);
  if(r.de>hoje)return 'Prazo de renovação abre em '+br(r.de);
  return 'Pedir renovação até '+br(r.ate);
};
(async()=>{
  const A=await anvisa(hoje),T=await anatel(hoje);
  const todos=[...A.itens,...T.itens];
  const serve=r=>r.o==='T'||'NEXF'.includes(r.s)&&!(r.o==='S'&&r.v.slice(0,7)<=hoje.slice(0,7)&&r.v<hoje);
  const G=new Map();
  for(const r of todos){const k=r.cnpj.slice(0,8);let g=G.get(k);if(!g)G.set(k,g={k,cn:new Map(),no:new Map(),it:[]});g.cn.set(r.cnpj,(g.cn.get(r.cnpj)||0)+1);g.no.set(r.emp,(g.no.get(r.emp)||0)+1);g.it.push(r)}
  const maior=m=>[...m].sort((a,b)=>b[1]-a[1]||cru(a[0],b[0]))[0][0];
  const E=[...G.values()];for(const g of E){g.cnpj=maior(g.cn);g.nome=titulo(maior(g.no))}
  let cache={};try{cache=JSON.parse(fs.readFileSync(process.env.VQ_CACHE||'/tmp/vq-cache.json','utf8'))}catch(e){}
  const R=await enriquece(E.map(g=>g.cnpj).sort(),cache,hoje,+(process.env.VQ_LIMITE||1500)*1000);
  let fechadas=0;
  for(const g of E){const v=R.de(g.cnpj)||['','',0,0,0,''];g.uf=v[0];g.cid=titulo(v[1]);g.po=v[2];g.sit=v[3];g.nat=v[4];if(v[5]&&!/\d{8,}/.test(v[5]))g.nome=titulo(v[5]);
    g.fora=(g.sit&&g.sit!==2)||g.nat===2135||g.nat===4120?1:0;if(g.fora)fechadas++}
  const L=E.filter(g=>!g.fora);
  for(const g of L){
    g.lead=g.it.filter(serve).sort((a,b)=>cru(a.v,b.v)||cru(a.o,b.o)||cru(a.nome,b.nome));
    const q=(a,b,f)=>g.lead.filter(r=>r.o!=='T'||r.s==='V').filter(r=>{const d=dias(hoje,r.v);return d>=a&&d<=b&&(!f||f(r))}).length;
    g.d30=q(0,30);g.d90=q(31,90);g.d180=q(91,180);g.d365=q(181,480);
    g.c=g.lead.filter(r=>'MK'.includes(r.o)).length;g.l=g.lead.filter(r=>'LS'.includes(r.o)).length;g.d=g.lead.filter(r=>r.o==='D').length;g.t=g.lead.filter(r=>r.o==='T').length;
    g.ruim=g.lead.filter(r=>'KSD'.includes(r.o)&&('XF'.includes(r.s)||(r.s==='N'&&r.ate<hoje))||r.o==='T'&&r.s==='U').length;
    g.px=(g.lead.find(r=>r.v>=hoje)||{v:''}).v;
  }
  const P=L.filter(g=>g.lead.length).sort((a,b)=>(b.d30+b.d90)-(a.d30+a.d90)||b.lead.length-a.lead.length||cru(a.nome,b.nome));
  const itens=[];P.forEach((g,i)=>g.lead.forEach(r=>itens.push([r.o,i,r.n,r.p,r.nome,r.t,r.cl,r.v,r.ate,r.s,r.sd,r.de])));
  const fonte={data:hoje,anvisa:hoje,anatel:hoje};
  const lista={v:1,...fonte,emp:P.map(g=>[g.cnpj,g.nome,g.uf,g.cid,g.po]),it:itens};
  const cn=c=>c.replace(/^(\d\d)(\d{3})(\d{3})(\d{4})(\d\d)$/,'$1.$2.$3/$4-$5');
  const emp=g=>[g.nome,cn(g.cnpj),g.uf,g.cid,PORTE[g.po]||''],baseE=[['Empresa',44],['CNPJ',20],['UF',6],['Cidade',22],['Porte',15]];
  const linha=f=>P.flatMap(g=>g.lead.filter(f).map(r=>[r,g])).sort((a,b)=>cru(a[0].v,b[0].v)||cru(a[1].nome,b[1].nome));
  const leia=[
    ['Vence Quando: lista de '+br(hoje)],[''],
    ['O que é'],['Empresas com produto que vence nos próximos meses na Anvisa ou na Anatel e que, nos dados abertos, ainda não aparece renovado.'],[''],
    ['Como ler'],
    ['Cosmético notificado: o produto está no sistema antigo (SGAS) e precisa ser migrado para o Solicita dentro da validade, sob pena de cancelamento (RDC 951/2024, art. 3º).'],
    ['Saneante notificado: a empresa declara interesse em continuar nos últimos seis meses da validade de dez anos.'],
    ['Cosmético, saneante e dispositivo médico registrados: a renovação é pedida entre doze e seis meses antes do vencimento (Decreto 8.077/2013; para dispositivos, a Nota Técnica 45/2022 da Anvisa conta por mês).'],
    ['Homologação Anatel: certificados que vencem em 90 dias e homologações suspensas nos últimos 90 dias.'],[''],
    ['Limites'],
    ['Os dados da Anvisa são atualizados todo dia, mas um pedido recente pode demorar a aparecer. Confira o processo no site da Anvisa antes de falar com a empresa.'],
    ['Produto com o mesmo nome já refeito pela mesma empresa foi retirado. Produto refeito com outro nome pode continuar na lista.'],
    ['Empresa baixada ou inapta na Receita e empresário individual ficaram de fora.'],[''],
    ['Fontes: dados abertos da Anvisa e da Anatel; cadastro CNPJ da Receita Federal. O Vence Quando não tem vínculo com esses órgãos.']];
  const abas=[
    {nome:'Empresas',colunas:[...baseE,['Vence em 30 dias',11],['De 31 a 90 dias',11],['De 91 a 180 dias',11],['Depois de 180 dias',12],['Prazo perdido, negado ou suspenso',16],['Cosméticos',12],['Saneantes',12],['Dispositivos médicos',12],['Anatel',10],['Próximo vencimento',14]],linhas:P.map(g=>[...emp(g),g.d30,g.d90,g.d180,g.d365,g.ruim,g.c,g.l,g.d,g.t,g.px])},
    {nome:'Cosméticos e saneantes',colunas:[['Vence em',12],...baseE,['Tipo',22],['Produto',52],['Processo',22],['Registro',14],['O que fazer',46]],linhas:linha(r=>'MKLS'.includes(r.o)).map(([r,g])=>[r.v,...emp(g),TIPO[r.o],r.nome,r.p,r.n,fazer(r)])},
    {nome:'Dispositivos médicos',colunas:[['Vence em',12],['Pedir até',12],...baseE,['Produto',48],['Nome técnico',38],['Classe',8],['Registro',15],['Processo',22],['O que fazer',46]],linhas:linha(r=>r.o==='D').map(([r,g])=>[r.v,r.ate,...emp(g),r.nome,r.t,r.cl,r.n,r.p,fazer(r)])},
    {nome:'Anatel',colunas:[['Vence em',12],['Situação',14],...baseE,['Homologação',16],['Certificado',24],['Tipo de produto',42],['Modelos',50]],linhas:linha(r=>r.o==='T').map(([r,g])=>[r.v,r.s==='U'?'Suspensa':'Vai vencer',...emp(g),r.n.replace(/^(\d{5})(\d\d)(\d{5})$/,'$1-$2-$3'),r.p,r.t,r.nome])},
    {nome:'Leia-me',livre:true,forte:[0,2,5,11],colunas:[['',120]],linhas:leia}
  ];
  fs.mkdirSync(path.join(SAI,'c'),{recursive:true});
  const chave=crypto.randomBytes(32),pub=fs.readFileSync(path.join(__dirname,'publica.pem'));
  const fecha=(b,k,iv)=>{const c=crypto.createCipheriv('aes-256-gcm',k,iv);return Buffer.concat([iv,c.update(b),c.final(),c.getAuthTag()])};
  const X=planilha(abas,'Vence Quando, lista de '+br(hoje)),Z=zlib.gzipSync(Buffer.from(JSON.stringify(lista)),{level:9});
  fs.writeFileSync(path.join(SAI,'lista.bin'),fecha(Z,chave,crypto.randomBytes(12)));
  fs.writeFileSync(path.join(SAI,'planilha.bin'),fecha(X,chave,crypto.randomBytes(12)));
  fs.writeFileSync(path.join(SAI,'chave.json'),JSON.stringify({data:hoje,k:crypto.publicEncrypt({key:pub,padding:crypto.constants.RSA_PKCS1_OAEP_PADDING,oaepHash:'sha256'},chave).toString('base64')}));
  const S={},deriva=k=>new Promise((ok,no)=>crypto.pbkdf2(k,'vence-quando/1',100000,44,'sha256',(e,b)=>e?no(e):ok(b)));
  const um=async g=>{
    const d=await deriva(g.k),i=d.subarray(32).toString('hex');
    const v=g.it.filter(r=>r.o!=='T'||r.s==='V'||r.s==='U').sort((a,b)=>cru(a.v,b.v)||cru(a.o,b.o)||cru(a.nome,b.nome));
    const M={};for(const r of v){const m=r.v.slice(0,7);(M[m]=M[m]||{})[r.o]=(M[m][r.o]||0)+1}
    const t=Buffer.from(JSON.stringify({n:titulo(maior(g.no)),m:M,i:v.slice(0,25).map(r=>[r.o,r.n||r.p,r.nome.slice(0,90),r.v,r.ate,r.s,r.de])}));
    const z=zlib.deflateRawSync(t,{level:9}),iv=crypto.createHmac('sha256',d.subarray(0,32)).update(z).digest().subarray(0,12);
    (S[i.slice(0,2)]=S[i.slice(0,2)]||{})[i.slice(2,18)]=fecha(z,d.subarray(0,32),iv).toString('base64');
  };
  for(let i=0;i<E.length;i+=16)await Promise.all(E.slice(i,i+16).map(um));
  for(let n=0;n<256;n++){const p=n.toString(16).padStart(2,'0'),o=S[p]||{};fs.writeFileSync(path.join(SAI,'c',p+'.json'),JSON.stringify(Object.fromEntries(Object.keys(o).sort().map(k=>[k,o[k]]))))}
  fs.writeFileSync(path.join(SAI,'cnpj.json'),JSON.stringify(R.cache));
  const conta=f=>{const s=new Set();let n=0;for(const g of P)for(const r of g.lead)if(f(r)){n++;s.add(g.k)}return [n,s.size]};
  const p0=hoje.slice(8)>='25'?1:0,m6=fimMes(hoje,p0+5),m12=fimMes(hoje,p0+11);
  const setor=o=>({m6:conta(r=>o.includes(r.o)&&r.v>=hoje&&r.v<=m6),m12:conta(r=>o.includes(r.o)&&r.v>=hoje&&r.v<=m12)});
  const meses=[];for(let k=p0;meses.length<12;k++){const[a,m]=mes(hoje,k),p=a+'-'+String(m).padStart(2,'0');meses.push([p,conta(r=>r.o==='M'&&r.v.startsWith(p)),conta(r=>r.o==='L'&&r.v.startsWith(p)),conta(r=>'KSD'.includes(r.o)&&r.ate.startsWith(p)&&r.s==='N')])}
  const uf={};for(const g of P)if(g.uf&&g.lead.some(r=>r.v>=hoje&&r.v<=m6))uf[g.uf]=(uf[g.uf]||0)+1;
  const am=P.filter(g=>g.c+g.l>=8&&g.c+g.l<=70&&g.d30>=2&&g.d90>=2&&(g.po===1||g.po===3||!g.po)),mostra=[];for(const g of am){if(mostra.length<5&&!mostra.some(x=>x[0]&&x[0]===g.uf))mostra.push([g.uf,PORTE[g.po]||'',g.d30,g.d90,g.d180,Math.min(34,g.nome.length)])}
  const resumo={data:hoje,m6,m12,mostra,itens:itens.length,empresas:P.length,fechadas,setores:{cosmeticos:setor('M'),saneantes:setor('L'),registros:{aberto:conta(r=>'KSD'.includes(r.o)&&r.s==='N'&&r.de<=hoje&&r.ate>=hoje),perdido:conta(r=>'KSD'.includes(r.o)&&r.s==='N'&&r.ate<hoje),negado:conta(r=>'KSD'.includes(r.o)&&'XF'.includes(r.s)),exigencia:conta(r=>'KSD'.includes(r.o)&&r.s==='E')},anatel:{vence:conta(r=>r.o==='T'&&r.s==='V'),suspensa:conta(r=>r.o==='T'&&r.s==='U')}},meses,uf,cont:{...A.cont,...T.cont}};
  fs.writeFileSync(path.join(SAI,'resumo.json'),JSON.stringify(resumo,null,1));
  if(process.env.VQ_ABERTO){fs.writeFileSync(path.join(SAI,'aberto.xlsx'),X);fs.writeFileSync(path.join(SAI,'aberto.json'),JSON.stringify(lista))}
  nota(`Lista de ${br(hoje)}: ${itens.length} produtos de ${P.length} empresas; ${fechadas} empresas fora; planilha ${(X.length/1e6).toFixed(1)} MB, lista ${(Z.length/1e6).toFixed(1)} MB`);
})().catch(e=>{console.log('::warning::Vence Quando: '+(e.stack||e).toString().replace(/\n/g,' ').slice(0,600));fs.writeFileSync('/tmp/vq-parado','1')});

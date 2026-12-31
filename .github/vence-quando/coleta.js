const fs=require('fs'),zlib=require('zlib');
const B='https://dados.anvisa.gov.br/dados/';
const nota=t=>console.log('::notice::'+String(t).replace(/\n/g,' ').slice(0,900));
async function linhas(f,cada){
  const t0=Date.now(),r=await fetch(B+encodeURIComponent(f));
  if(!r.ok)throw Error(f+' '+r.status);
  const d=new TextDecoder('windows-1252');let s='',n=0,b=0;
  for await(const p of r.body){b+=p.length;s+=d.decode(p,{stream:true});const x=s.split('\n');s=x.pop();for(const l of x){cada(l.replace(/\r$/,''),n++)}}
  if(s)cada(s,n++);
  nota(f+': '+n+' linhas, '+(b/1e6).toFixed(1)+' MB, '+((Date.now()-t0)/1000).toFixed(0)+' s');
}
(async()=>{
  fs.mkdirSync('/tmp/vq',{recursive:true});
  const grava=(n,a)=>fs.writeFileSync('/tmp/vq/'+n,zlib.gzipSync(a.join('\n'),{level:9}));
  for(const [f,o] of [['TA_PRODUTO_SAUDE_SITE.csv','disp.csv.gz'],['TA_DA_PRODUTO_SANEANTE.CSV','san.csv.gz']]){const a=[];await linhas(f,l=>a.push(l));grava(o,a)}
  for(const [f,o] of [['CICLO_ANALISE_PETICOES_ANDAMENTO_PRODUTO_SAUDE(CORRELATOS).CSV','and-disp.csv.gz'],['CICLO_ANALISE_PETICOES_ANDAMENTO_PROD_SAUDE_IN_VITRO.CSV','and-ivd.csv.gz'],['CICLO_ANALISE_PETICOES_ANDAMENTO_SANEANTE.CSV','and-san.csv.gz'],['CICLO_ANALISE_PETICOES_PRODUTO_SAUDE(CORRELATOS).CSV','tot-disp.csv.gz'],['CICLO_ANALISE_PETICOES_PROD_SAUDE_IN_VITRO.CSV','tot-ivd.csv.gz'],['CICLO_ANALISE_PETICOES_SANEANTE.CSV','tot-san.csv.gz']]){
    const a=[];await linhas(f,(l,i)=>{if(!i||/revalida|cancelamento|transfer/i.test(l))a.push(l)});grava(o,a);
  }
  for(const u of ['https://brasilapi.com.br/api/cnpj/v1/60659463002992','https://minhareceita.org/60659463002992','https://publica.cnpj.ws/cnpj/60659463002992']){
    try{const r=await fetch(u,{headers:{'user-agent':'vence-quando/1.0'}});const t=await r.text();nota(u+' '+r.status+' '+t.slice(0,300))}catch(e){nota(u+' '+e)}
  }
})().catch(e=>{console.log('::warning::'+e);});

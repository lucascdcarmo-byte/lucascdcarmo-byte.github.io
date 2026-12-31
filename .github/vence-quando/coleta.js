const fs=require('fs'),zlib=require('zlib');
const B='https://dados.anvisa.gov.br/dados/';
const nota=t=>console.log('::notice::'+String(t).replace(/\n/g,' ').slice(0,900));
async function linhas(f,cada){
  const t0=Date.now(),r=await fetch(B+f.split('/').map(encodeURIComponent).join('/'));
  if(!r.ok)throw Error(f+' '+r.status);
  const d=new TextDecoder('windows-1252');let s='',n=0,b=0;
  for await(const p of r.body){b+=p.length;s+=d.decode(p,{stream:true});const x=s.split('\n');s=x.pop();for(const l of x){cada(l.replace(/\r$/,''),n++)}}
  if(s)cada(s,n++);
  nota(f+': '+n+' linhas, '+(b/1e6).toFixed(1)+' MB, '+((Date.now()-t0)/1000).toFixed(0)+' s');
}
(async()=>{
  fs.mkdirSync('/tmp/vq',{recursive:true});
  const grava=(n,a)=>fs.writeFileSync('/tmp/vq/'+n,zlib.gzipSync(a.join('\n'),{level:9}));
  let a=[];await linhas('CONSULTAS/PRODUTOS/TA_CONSULTA_SANEANTES.CSV',l=>a.push(l));grava('csan.csv.gz',a);
  a=[];await linhas('CONSULTAS/PRODUTOS/TA_CONSULTA_COSMETICOS.CSV',(l,i)=>{
    if(!i){a.push(l);return}
    const m=/;"?(\d\d)\/(\d\d)\/(\d{4}) [^;]*;"?[SN]"?;/.exec(l);if(!m)return;const y=+m[3];
    if((y>=2026&&y<=2028)||y>=2034)a.push(l);
  });
  const p=Math.ceil(a.length/3);for(let i=0;i<3;i++)grava('ccos'+i+'.csv.gz',a.slice(i*p,(i+1)*p));
  for(const [f,o] of [['CICLO_ANALISE_PETICOES_ANDAMENTO_COSMETICO.CSV','and-cos.csv.gz'],['CICLO_ANALISE_PETICOES_COSMETICO.CSV','tot-cos.csv.gz']]){
    a=[];await linhas(f,(l,i)=>{if(!i||/revalida|cancelamento|migra/i.test(l))a.push(l)});grava(o,a);
  }
})().catch(e=>{console.log('::warning::'+e);});

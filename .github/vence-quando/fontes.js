const fs=require('fs'),zlib=require('zlib');
const ANVISA='https://dados.anvisa.gov.br/dados/',ANATEL='https://www.anatel.gov.br/dadosabertos/paineis_de_dados/certificacao_de_produtos/produtos_certificados.zip';
const LOCAL=process.env.VQ_LOCAL;
const nota=t=>console.log('::notice::'+String(t).replace(/\s+/g,' ').slice(0,900));
const espera=ms=>new Promise(r=>setTimeout(r,ms));
async function abre(u,n=4){
  for(let i=1;;i++){
    try{const r=await fetch(u,{signal:AbortSignal.timeout(6e5)});if(r.ok)return r;throw Error(u+' '+r.status)}
    catch(e){if(i>=n)throw e;await espera(i*15000)}
  }
}
async function linhas(f,cada){
  if(LOCAL){
    const feitos=[];
    zlib.gunzipSync(fs.readFileSync(LOCAL+'/'+f.split('/').pop()+'.gz')).toString('utf8').split('\n').forEach((l,i)=>{if(l){const q=cada(l,i);if(q)feitos.push(q)}});
    feitos.forEach(q=>q());return;
  }
  for(let t=1;;t++){
    const feitos=[];
    try{
      const r=await abre(ANVISA+f.split('/').map(encodeURIComponent).join('/')),d=new TextDecoder('windows-1252');let s='',n=0;
      for await(const p of r.body){s+=d.decode(p,{stream:true});const x=s.split('\n');s=x.pop();for(const l of x){const q=cada(l.replace(/\r$/,''),n++);if(q)feitos.push(q)}}
      if(s){const q=cada(s,n++);if(q)feitos.push(q)}
      feitos.forEach(q=>q());return;
    }catch(e){if(t>=3||/mudou o formato/.test(e.message))throw e;await espera(t*20000)}
  }
}
module.exports={linhas,abre,nota,espera,ANATEL,LOCAL};

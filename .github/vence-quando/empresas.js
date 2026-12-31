const {espera,nota,LOCAL}=require('./fontes.js'),crypto=require('crypto');
const id=c=>crypto.createHash('sha256').update('vq|'+c).digest('base64url').slice(0,16);
const PORTE={'MICRO EMPRESA':1,'EMPRESA DE PEQUENO PORTE':3,'DEMAIS':5};
const FONTES=[c=>'https://minhareceita.org/'+c,c=>'https://brasilapi.com.br/api/cnpj/v1/'+c];
async function busca(c,f){
  const r=await fetch(FONTES[f](c),{headers:{'user-agent':'vence-quando (github.com/lucascdcarmo-byte)'},signal:AbortSignal.timeout(20000)});
  if(r.status===404||r.status===400)return null;
  if(!r.ok)throw Error(r.status);
  const j=await r.json();
  return [j.uf||'',j.municipio||'',j.codigo_porte||PORTE[String(j.porte||'').toUpperCase()]||0,Number(j.situacao_cadastral)||0,Number(j.codigo_natureza_juridica)||0,String(j.razao_social||'').trim()];
}
async function enriquece(lista,cache,hoje,limiteMs){
  const novo={},fila=[],velho=Date.parse(hoje)-90*864e5;
  for(const c of lista){const k=id(c),v=cache[k];if(v&&Date.parse(v[6])>velho)novo[k]=v;else fila.push(c)}
  const t0=Date.now();let ok=0,falha=0;
  if(!LOCAL){
    const anda=async f=>{
      let seguidas=0;
      while(fila.length&&Date.now()-t0<limiteMs&&seguidas<12){
        const c=fila.shift(),k=id(c),t=Date.now();
        try{const v=await busca(c,f);novo[k]=[...(v||['','',0,0,0,'']),hoje];ok++;seguidas=0}
        catch(e){falha++;seguidas++;if(cache[k])novo[k]=cache[k];else if(!c.__v)fila.push(c);await espera(3000*seguidas)}
        await espera(Math.max(0,450-(Date.now()-t)));
      }
    };
    await Promise.all([anda(0),anda(0),anda(1)]);
  }
  for(const c of fila){const k=id(c);if(cache[k]&&!novo[k])novo[k]=cache[k]}
  nota(`Cadastro das empresas: ${ok} consultadas, ${falha} falhas, ${fila.length} pendentes, ${Object.keys(novo).length} guardadas`);
  return {cache:novo,de:c=>novo[id(c)]};
}
module.exports={enriquece,id};

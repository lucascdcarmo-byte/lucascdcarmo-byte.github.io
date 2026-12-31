const {linhas,abre,ANATEL,LOCAL}=require('./fontes.js'),{abreZip,csv,limpa}=require('./base.js'),fs=require('fs');
const iso=(a,m,d)=>`${a}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
const dmy=s=>{const x=/^(\d\d)\/(\d\d)\/(\d{4})/.exec(s||'');return x?`${x[3]}-${x[2]}-${x[1]}`:''};
const mdy=s=>{const x=/^(\d\d)\/(\d\d)\/(\d{4})/.exec(s||'');return x?`${x[3]}-${x[1]}-${x[2]}`:''};
const mes=(d,k)=>{const q=+d.slice(0,4)*12+ +d.slice(5,7)-1+k;return [Math.floor(q/12),q%12+1]};
const fim=(a,m)=>iso(a,m,new Date(Date.UTC(a,m,0)).getUTCDate());
const abrePedido=v=>{const[a,m]=mes(v,-12);return iso(a,m,1)};
const fechaPedido=v=>{const[a,m]=mes(v,-6);return fim(a,m)};
const pula=(d,k)=>{const[a,m]=mes(d,k),u=new Date(Date.UTC(a,m,0)).getUTCDate();return iso(a,m,Math.min(+d.slice(8,10),u))};
const fimMes=(d,k)=>{const[a,m]=mes(d,k);return fim(a,m)};
const soma=(d,n)=>new Date(Date.parse(d+'T12:00Z')+n*864e5).toISOString().slice(0,10);
const poe=t=>String(t||'').replace(/\s+/g,' ').trim();
const FALTA=/^(n\/?a|n[aã]o informado|-+|\.)$/i;
const chave=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
const partes=l=>{
  if(!l.includes('"'))return l.split(';');
  const r=[];let c='',q=false;
  for(let i=0;i<l.length;i++){const x=l[i];if(q){if(x==='"'){if(l[i+1]==='"'){c+='"';i++}else q=false}else c+=x}else if(x==='"')q=true;else if(x===';'){r.push(c);c=''}else c+=x}
  r.push(c);return r;
};
const cnpj=s=>/^\d{14}$/.test(s);
const pessoa=(e,c)=>!cnpj(c)||/\d{11}|\d{3}\.\d{3}\.\d{3}/.test(e);

const AND=['CICLO_ANALISE_PETICOES_ANDAMENTO_PRODUTO_SAUDE(CORRELATOS).CSV','CICLO_ANALISE_PETICOES_ANDAMENTO_PROD_SAUDE_IN_VITRO.CSV','CICLO_ANALISE_PETICOES_ANDAMENTO_SANEANTE.CSV','CICLO_ANALISE_PETICOES_ANDAMENTO_COSMETICO.CSV'];
const TOT=['CICLO_ANALISE_PETICOES_PRODUTO_SAUDE(CORRELATOS).CSV','CICLO_ANALISE_PETICOES_PROD_SAUDE_IN_VITRO.CSV','CICLO_ANALISE_PETICOES_SANEANTE.CSV','CICLO_ANALISE_PETICOES_COSMETICO.CSV'];

async function pedidos(cont){
  const P=new Map();
  const guarda=(c,tipo,aberta)=>{
    let q=P.get(c[1]);if(!q)P.set(c[1],q=new Map());
    let e=q.get(c[0]);if(!e)q.set(c[0],e={tipo,sit:poe(c[6]),d:aberta?dmy(c[5]):mdy(c[5]),ini:'',aberta});
    const i=aberta?dmy(c[12]):mdy(c[14]);if(i&&(!e.ini||i<e.ini))e.ini=i;
  };
  const tipo=s=>/revalida/i.test(s)?'R':/cancelamento/i.test(s)?'C':'';
  for(const [lista,aberta,col] of [[AND,true,16],[TOT,false,18]])for(const f of lista){
    let n=0;
    await linhas(f,(l,i)=>{
      if(!i){const h=l.replace(/^#/,'').split(';');if(h.length!==col||h[1]!=='NUM_PROCESSO_PETICAO'||h[6]!=='DESC_SITUACAO_ATUAL_PETICAO')throw Error('mudou o formato: '+f);return}
      if(!/revalida|cancelamento/i.test(l))return;
      const c=l.split(';');if(c.length<col)return;n++;
      const t=tipo(c[4]);if(t)return ()=>guarda(c,t,aberta);
    });
    cont[f]=n;
  }
  return P;
}
function situacao(P,r){
  const q=P.get(r.p);if(!q)return ['N',''];
  const de=soma(abrePedido(r.v),-92),R=[...q.values()].filter(x=>x.tipo==='R'&&(x.aberta||x.ini>=de||x.d>=de)).sort((a,b)=>a.d<b.d?1:-1);
  const a=R.find(x=>x.aberta);
  if(a)return [/exig/i.test(a.sit)&&!/cumprimento/i.test(a.sit)?'E':'A',a.d];
  if(R.length){const s=R[0].sit;
    if(/indefer|n[aã]o anu/i.test(s))return ['X',R[0].d];
    if(/defer|autom/i.test(s))return ['P',R[0].d];
    return ['F',R[0].d]}
  if([...q.values()].some(x=>x.tipo==='C'&&x.aberta))return ['C',''];
  return ['N',''];
}
async function anvisa(hoje){
  const cont={},R=[],vis=new Set(),longe=soma(hoje,2550),t12=fimMes(hoje,12),t15=fimMes(hoje,15);
  const poeItem=x=>{const k=x.o+(x.n||x.p);if(vis.has(k))return;vis.add(k);R.push(x)};
  await linhas('TA_PRODUTO_SAUDE_SITE.csv',(l,i)=>{
    const c=l.split(';');
    if(!i){if(c[0]!=='NUMERO_REGISTRO_CADASTRO'||c[10]!=='VALIDADE_REGISTRO_CADASTRO')throw Error('mudou o formato: produtos para saúde');return}
    if(c.length<12)return;const k=c.length-12,v=dmy(c[10+k]);
    if(!v||!cnpj(c[5+k]))return;
    return ()=>{cont.dispositivos=(cont.dispositivos||0)+(vis.has('D'+c[0])?0:1);if(v>=hoje&&v<=t15)poeItem({o:'D',n:c[0],p:c[1],t:poe(c[2]),cl:c[3],nome:poe(c.slice(4,5+k).join(';')),cnpj:c[5+k],emp:poe(c[6+k]),v});else vis.add('D'+c[0])};
  });
  const consulta=async(f,cab,ix,data,siglas,rot)=>{
    const novo=new Map(),cand=[];let n=0;
    await linhas('CONSULTAS/PRODUTOS/'+f,(l,i)=>{
      const c=partes(l);
      if(!i){if(c.join(';')!==cab)throw Error('mudou o formato: '+f);return}
      if(c.length!==10||c[ix.st]!=='S')return;const v=data(c[ix.v]);if(!v||!cnpj(c[ix.c]))return;
      const reg=c[ix.rg]==='1',emp=poe(c[ix.e]);
      if(v>=longe&&!reg)return ()=>{n++;const r=c[ix.c].slice(0,8);let s=novo.get(r);if(!s)novo.set(r,s=new Set());s.add(chave(c[ix.n]))};
      if(v<hoje||v>(reg?t15:t12))return ()=>{n++};
      return ()=>{n++;cand.push({o:siglas[reg?1:0],n:reg?c[ix.r]:'',p:c[ix.p],t:'',cl:'',nome:poe(c[ix.n]),cnpj:c[ix.c],emp,v,reg})};
    });
    let refeitos=0;
    for(const x of cand){if(!x.reg&&(novo.get(x.cnpj.slice(0,8))||new Set()).has(chave(x.nome))){refeitos++;continue}delete x.reg;poeItem(x)}
    cont[rot]=n;cont[rot+' refeitos']=refeitos;
  };
  await consulta('TA_CONSULTA_SANEANTES.CSV','NO_PRODUTO;NU_PROCESSO;NU_CNPJ_EMPRESA;NO_RAZAO_SOCIAL_EMPRESA;ST_PRODUTO_ATIVO;NU_REGISTRO_PRODUTO;DT_VENCIMENTO_PRODUTO;IS_REGISTRADO;NU_EXPEDIENTE;DT_ATUALIZACAO',{n:0,p:1,c:2,e:3,st:4,r:5,v:6,rg:7},mdy,['L','S'],'saneantes');
  await consulta('TA_CONSULTA_COSMETICOS.CSV','NU_PROCESSO;NO_PRODUTO;NU_CNPJ_EMPRESA;NO_RAZAO_SOCIAL_EMPRESA;DT_VENCIMENTO;ST_SITUACAO_PRODUTO;NU_REGISTRO;DS_TIPO_PETICAO;ST_REGISTRADO;DT_ATUALIZACAO',{p:0,n:1,c:2,e:3,v:4,st:5,r:6,rg:8},dmy,['M','K'],'cosmeticos');
  const P=await pedidos(cont);
  const itens=R.filter(r=>!pessoa(r.emp,r.cnpj));
  for(const r of itens){
    if('DSK'.includes(r.o)){[r.s,r.sd]=situacao(P,r);r.de=r.o==='D'?abrePedido(r.v):pula(r.v,-12);r.ate=r.o==='D'?fechaPedido(r.v):pula(r.v,-6)}
    else{r.s='N';r.sd='';r.de=soma(r.v,-183);r.ate=r.v}
  }
  if(cont.dispositivos<12000||!(cont.saneantes>40000)||!(cont.cosmeticos>(LOCAL?100000:400000))||P.size<20000)throw Error('dados incompletos da Anvisa: '+JSON.stringify([cont.dispositivos,cont.saneantes,cont.cosmeticos,P.size]));
  return {itens,cont};
}
async function anatel(hoje){
  const b=LOCAL?fs.readFileSync(LOCAL+'/anatel.zip'):Buffer.from(await(await abre(ANATEL)).arrayBuffer());
  const M=new Map();let i=0;
  for(const c of csv(abreZip(b))){
    if(!i++){if(c.length!==21||c[1]!=='Número de Homologação'||c[6]!=='Data de Validade do Certificado')throw Error('mudou o formato: Anatel');continue}
    if(c.length!==21||!/^\d{12}$/.test(c[1]))continue;
    let o=M.get(c[1]);
    if(!o)M.set(c[1],o={n:c[1],emp:poe(c[2]),cnpj:c[3].replace(/\D/g,''),ce:poe(c[4]),v:(c[6]||'').slice(0,10),sit:c[10],fab:limpa(c[11]),t:poe(c[15]),mod:new Set()});
    const m=limpa(c[12]);if(m&&!FALTA.test(m))o.mod.add(m);
  }
  if(M.size<80000)throw Error('lista da Anatel incompleta: '+M.size);
  const itens=[],ate=soma(hoje,90),de=soma(hoje,-90);let fora=0,validas=0;
  for(const o of M.values()){
    const E=o.sit==='Homologação Emitida',S=o.sit==='Homologação Suspensa';
    if(E&&o.v>=hoje)validas++;
    const q=E&&o.v>=hoje&&o.v<=ate?'V':S&&o.v>=de&&o.v<hoje?'U':'';
    if(!q)continue;if(pessoa(o.emp,o.cnpj)){fora++;continue}
    const m=[...o.mod].sort();
    itens.push({o:'T',n:o.n,p:o.ce,t:o.t,cl:'',nome:m.slice(0,6).join(', ')+(m.length>6?' e mais '+(m.length-6):''),cnpj:o.cnpj,emp:o.emp,v:o.v,s:q,sd:'',de:'',ate:o.v});
  }
  return {itens,cont:{anatel:M.size,'anatel validas':validas,'anatel sem CNPJ':fora}};
}
module.exports={anvisa,anatel,abrePedido,fechaPedido,fimMes,pula,soma,iso,mes};

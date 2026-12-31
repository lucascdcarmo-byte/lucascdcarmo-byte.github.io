const MIN=new Set(['de','da','do','das','dos','e','em','para','com','por','a','o']);
const chato=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
const letras=s=>chato(s).replace(/[^A-Z]/g,'');
const ACENTO=new Map(`Comércio Comércios Indústria Indústrias Cosmético Cosméticos Cosmética Cosméticas Dermocosméticos Dermocosmética Importação Importações Exportação Exportações
Química Químicas Químico Químicos Agroquímica Bioquímica Farmoquímica Petroquímica Serviço Serviços Eletrônico Eletrônicos Eletrônica Eletrônicas Eletroeletrônicos Médico Médicos Médica Médicas
Distribuição Distribuições Solução Soluções Laboratório Laboratórios Farmacêutica Farmacêuticas Farmacêutico Farmacêuticos Recuperação Telecomunicação Telecomunicações Informática Saúde Acessório Acessórios
Amazônia Automação Automações Representação Representações Fabricação Odontológico Odontológicos Odontológica Odontológicas América Máquina Máquinas Domissanitário Domissanitários Cirúrgico Cirúrgicos Cirúrgica Cirúrgicas
Ortopédico Ortopédicos Ortopédica Sabão Sabões Elétrico Elétricos Elétrica Elétricas Gestão José João Veículo Veículos Essência Essências Diagnóstica Diagnóstico Diagnósticos Medição Fábrica Fábricas Comercialização
Plástico Plásticos Plástica Plásticas Participação Participações Terceirização Óleo Óleos Descartável Descartáveis Comunicação Comunicações Técnica Técnicas Técnico Técnicos Locação Locações Informação Informações
Científica Científicas Científico Científicos Áudio Segurança Proteção Álcool Óptico Ópticos Óptica Ópticas Ótico Óticos Ótica Óticas Tecnológica Tecnológicas Tecnológico Tecnológicos Intermediação Intermediações União
Biomédica Biomédicas Biomédico Biomédicos Aerossóis Aerosóis Goiás Negócio Negócios Higiênico Higiênicos Higiênica Três Água Águas Juá Aliança Estética Estético Estéticos Orgânico Orgânicos Orgânica Assistência Logística
Doméstico Domésticos Doméstica Eletrodoméstico Eletrodomésticos Iluminação Mídia Mídias Fragrância Fragrâncias Dentário Dentários Dentária Manutenção Manutenções Integração Fórmula Fórmulas Pérola Inovação Inovações Satélite Satélites
Veterinária Veterinárias Veterinário Veterinários Aromático Aromáticos Aromática Única Único Agrícola Agrícolas Ciência Ciências Rondônia Britânia Administração Administrações Nutracêutico Nutracêuticos Cosmecêutico Cosmecêuticos Cosmecêutica
Higienização Sustentável Sustentáveis Vestuário Calçado Calçados Precisão Manipulação Construção Construções Topográfico Topográficos Peça Peças Águia Metalúrgica Metalúrgicas Avançada Avançado Avançadas Avançados Codificação Fundação
São Hidráulico Hidráulicos Hidráulica Pneumático Pneumáticos Refrigeração Acústica Acústico Acústicos Gráfica Gráficas Gráficos Papéis Móveis Náutica Náuticos Aço Aços Café Cafés Oftálmico Oftálmicos Oftálmica Oftalmológico Oftalmológicos
Genérico Genéricos Magnético Magnéticos Magnética Eletromédico Eletromédicos Terapêutica Terapêutico Terapêuticos Fitoterápico Fitoterápicos Alimentício Alimentícios Alimentícia Consórcio Espaço Música Vídeo Vídeos Rádio Rádios Televisão
Educação Formação Promoção Promoções Criação Criações Produção Produções Operação Operações Transmissão Conexão Conexões Válvula Válvulas Sanitário Sanitários Sanitária Prótese Próteses Órtese Órteses Análise Análises Analítica Analítico Analíticos
Clínica Clínicas Clínico Clínicos Esterilização Radiológico Radiológicos Radiológica Ergonômico Ergonômicos Farmácia Farmácias Pública Público Agropecuária Agropecuário Agropecuários Pecuária Biológica Biológico Biológicos Biológicas
Dinâmica Mecânica Mecânico Mecânicos Eletromecânica Metálica Metálicas Metálico Metálicos Térmica Térmico Térmicos Elétron Eletroeletrônica Usinagem Injeção Extração Destilação Purificação Climatização Sinalização Sonorização
Ltda Reabilitação Nutrição Alimentação Medição Navegação Rastreável Comunicação Aviação Atlântico Atlântica Pacífico Pacífica Brasília Paraná Ceará Pará Maranhão Piauí Paraíba Amapá Espírito Tocantins Uberlândia Goiânia Petrópolis Niterói
Tecnologia Econômica Econômico Econômicos Histórica Período Prático Práticos Prática Rápido Rápida Básico Básicos Básica Crédito Débito Depósito Depósitos Escritório Escritórios Usuário Usuários Bebês Bebê Crianças Família Cães Pássaros
Inflável Infláveis Renovável Renováveis Biodegradável Biodegradáveis Reutilizável Reutilizáveis Implantável Implantáveis Portátil Portáteis Móvel Têxtil Têxteis Nível Fácil Ágil Útil Fértil`.split(/\s+/).map(w=>[chato(w),w]));
ACENTO.delete('ELETRON');ACENTO.delete('LTDA');ACENTO.set('JUNIOR','Júnior');for(const w of ['Falcão','Balcão','Vulcão'])ACENTO.set(chato(w),w);ACENTO.set('VIARIA','Viária');
const FIM=[[/([^L])CAO$/,'$1ção'],[/COES$/,'ções'],[/SAO$/,'são'],[/SOES$/,'sões'],[/([AI])VE(L|IS)$/,(x,a,b)=>(a==='A'?'á':'í')+'ve'+b.toLowerCase()],[/([EA])NCIA(S?)$/,(x,a,b)=>(a==='E'?'ê':'â')+'ncia'+b.toLowerCase()],[/LOGIC([OA]S?)$/,'lógic$1'],[/EDIC([OA]S?)$/,'édic$1'],[/IMIC([OA]S?)$/,'ímic$1'],[/OMIC([OA]S?)$/,'ômic$1'],[/URGIC([OA]S?)$/,'úrgic$1'],[/ECNIC([OA]S?)$/,'écnic$1'],[/ETRIC([OA]S?)$/,'étric$1'],[/EUTIC([OA]S?)$/,'êutic$1'],[/ONIC([OA]S?)$/,'ônic$1'],[/ANIC([OA]S?)$/,'ânic$1'],[/ATIC([OA]S?)$/,'átic$1'],[/ETIC([OA]S?)$/,'étic$1'],[/ITIC([OA]S?)$/,'ític$1'],[/ISTIC([OA]S?)$/,'ístic$1'],[/ASTIC([OA]S?)$/,'ástic$1'],[/ORIO(S?)$/,'ório$1'],[/ARIO(S?)$/,'ário$1']];
const CURTAS=new Set('RIO SUL BIO BEM MAX CAR ECO LAR SOL VIA LUX ANA SAN SUN BIG UNI TEC MED NEW PRO ART FOX LEE BOM MAR LUZ PAZ REI REY AIR ONE SKY RED ICE ZEN FIO COR SAL GEL MEL PET SPA BAR CAO DIA ELO FLA LIS IDE NEO NOVA MIL MIX TOP BOX MAN MEN KID KIM JOY EVA EVE LIA LEO IVO IVA ISA LIZ LUA MAE PAI VAN DEL LOS LAS THE AND FOR LTD INC IND COM CIA IMP EXP DAY WAY FIT GAS OLE PAN PAU PES POP RAY RON SEA SIM TAO TEA TOM VET VOX WAX WEB ZOO LAB LAN ERA LA LE EL AL SI PLA TRI BEL LIV AVE EPP DAN SAM JOE MAI MIA YES TEX TEK FLY ACO'.split(' '));
function palavra(w,i,t){
  const u=chato(w),l=w.toLowerCase(),antes=t.slice(0,i),depois=t.slice(i+w.length);
  if(antes.endsWith("'")&&l==='s')return l;
  if(/^(d[aeo]s?|para|por|em)$/.test(l))return i&&/[\s.]$/.test(antes)?l:w.charAt(0)+l.slice(1);
  if(/([^\s.]{2}|\se)\s$/i.test(antes)&&depois.startsWith(' ')&&!/^ (d[aeo]s?|e|.) /i.test(l.length===1&&l!=='e'?depois:'')&&MIN.has(l)&&!(l==='com'&&/(^|\s)(IND\.?|E|&)\s$/i.test(antes)&&/\bIND\b/i.test(antes)))return l;
  if(ACENTO.has(u))return ACENTO.get(u);
  if(u.length>5&&w===u)for(const [r,x] of FIM)if(r.test(u)){const y=u.replace(r,x);return y.charAt(0)+y.slice(1).toLowerCase()}
  if(/^[A-Z]{2,5}$/.test(u)&&(!/[AEIOUY]/.test(u)||u.length<4&&!CURTAS.has(u)))return u==='SR'||u==='DR'||u==='ST'?u[0]+u[1].toLowerCase():u;
  if(/\d/.test(u)&&u.length<6)return u;
  return w.charAt(0).toUpperCase()+w.slice(1).toLowerCase();
}
function empresa(s){
  s=String(s||'').trim().replace(/\s+/g,' ');
  if(/[a-zà-ú]/.test(s))return s;
  return s.replace(/[^\s\-\/.,&()'+]+/g,(w,i,t)=>palavra(w,i,t))
    .replace(/\bLtda\b\.?/gi,'Ltda.').replace(/\b(Me|Epp|Eireli)\b\.?$/i,x=>x.toUpperCase().replace('.','')).replace(/\bS[\/.]\s?A\b\.?/gi,'S.A.').replace(/\sS\s?A\.?$/i,' S.A.').replace(/\.\./g,'.');
}
const UF={};for(const [u,l] of Object.entries(require('./cidades.json')))UF[u]=new Map(l.map(n=>[letras(n),n]));
UF.RJ.set('PARATI','Paraty');
const cidade=(uf,s)=>(UF[uf]&&UF[uf].get(letras(String(s||''))))||String(s||'').toLowerCase().replace(/[^\s\-]+/g,(w,i)=>i&&/^(d[aeo]s?|e)$/.test(w)?w:w.charAt(0).toUpperCase()+w.slice(1));
module.exports={empresa,cidade,letras};

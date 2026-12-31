module.exports=(R,{num,br,mes,h,URL_,rodape})=>{
const S=R.setores,c6=S.cosmeticos.m6,RG=S.registros;
const L={
 r951:'https://anvisalegis.datalegis.net/action/ActionDatalegis.php?acao=abrirTextoAto&link=S&tipo=RDC&numeroAto=00000951&seqAto=000&valorAno=2024&orgao=RDC%2FDC%2FANVISA%2FMS&cod_modulo=310&cod_menu=8542',
 faq:'https://www.gov.br/anvisa/pt-br/assuntos/noticias-anvisa/2025/peticionamento-de-cosmeticos-isentos-de-registro-deve-ser-feito-exclusivamente-pelo-solicita-datavisa/PerguntaseRespostas_Migrao_16425.docx',
 nt45:'https://www.gov.br/anvisa/pt-br/setorregulado/regularizacao/produtos-para-saude/notas-tecnicas/nota-tecnica-ggtps-no-02-de-2008.pdf',
 disp:'https://www.gov.br/pt-br/servicos/renovar-registro-de-dispositivo-medico'
};
const casca=({arq,titulo,desc,p,perg,corpo,scripts})=>`<!DOCTYPE html>
<html lang="pt-BR" data-p="${p}">
<head>
<meta charset="utf-8">
<title>${h(titulo)}</title>
<meta name="description" content="${h(desc)}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="${URL_}${arq}">
<meta property="og:type" content="article"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="Vence Quando"><meta property="og:title" content="${h(titulo)}"><meta property="og:description" content="${h(desc)}"><meta property="og:url" content="${URL_}${arq}"><meta property="og:image" content="${URL_}capa.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#c4e6db">
<link rel="icon" href="icone.svg" type="image/svg+xml">
<link rel="preload" href="familjen.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="estilo.css">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:perg.map(([a,b])=>({'@type':'Question',name:a,acceptedAnswer:{'@type':'Answer',text:b.replace(/<[^>]+>/g,'')}}))}).replace(/</g,'\\u003c')}</script>
</head>
<body class="guia">
<header class="topo"><div class="m"><a class="nome" href="./">Vence Quando</a><nav aria-label="Páginas"><a href="./">Consultar CNPJ</a><a href="./#lista">Para consultorias</a></nav></div></header>
<main>
${corpo}
<section class="s k"><div class="m">
<h2>Perguntas</h2>
<div class="pd">${perg.map(([a,b])=>`<details><summary>${a}</summary><p>${b}</p></details>`).join('')}</div>
</div></section>
</main>
${rodape}
${scripts.map(s=>`<script src="${s}" defer></script>`).join('\n')}
</body>
</html>
`;
const consulta=(rot)=>`<form class="c" id="forma" novalidate>
<label for="q">${rot}</label>
<div class="campo"><input id="q" inputmode="numeric" autocomplete="off" placeholder="00.000.000/0000-00" aria-describedby="erro"><button>Consultar</button></div>
<p class="erro nota" id="erro" role="alert"></p>
</form>
<p class="nota">Consulta grátis e sem cadastro. Dados abertos da Anvisa lidos em ${br(R.data)}.</p>`;
const venda=(t,p)=>`<section class="venda"><div class="m"><h2>${t}</h2><p>${p}</p><p class="vai"><a class="bt" href="./#lista">Ver o que vem na lista</a></p></div></section>`;
const seis=R.meses.filter(x=>x[0]<=R.m6.slice(0,7));
const sgas=casca({
 arq:'migrar-sgas-solicita.html',p:'marca-vq-guia-sgas',scripts:['conta.js','consulta.js'],
 titulo:'Migração do SGAS para o Solicita: prazo, passo a passo e rótulo',
 desc:'Como migrar um cosmético isento de registro do SGAS para o Solicita: até quando, código de assunto, custo, validade nova e quanto tempo dá para usar o rótulo antigo.',
 perg:[
  ['A migração tem taxa?','Não. A RDC 951/2024 diz que a migração não gera cobrança da taxa de fiscalização.'],
  ['Quanto tempo vale depois de migrado?','Dez anos, contados da divulgação da migração no portal da Anvisa.'],
  ['O que acontece se o produto vencer sem migrar?','A regularização é cancelada. Para voltar a vender, a empresa precisa regularizar o produto como novo, no Solicita.'],
  ['Posso migrar bem antes do vencimento?','Pode. A norma só exige que a migração seja feita durante a validade. Quem migra até 31 de dezembro de 2028 ainda tem quatro anos para fabricar com o rótulo do número antigo.'],
  ['Cosmético registrado também migra?','Não. Esta regra é dos isentos de registro. O registro tem renovação própria, pedida entre doze e seis meses antes do vencimento. <a href="prazo-renovacao-registro-anvisa.html">Calcule a data do seu</a>.']
 ],
 corpo:`<section class="abre"><div class="m">
<h1>Como migrar um cosmético do SGAS para o Solicita</h1>
<p class="lead">A migração é feita produto por produto, até o vencimento de cada um, e não tem taxa. Quem passa da data sem migrar tem a regularização cancelada.</p>
${consulta('Veja a data dos seus produtos pelo CNPJ')}
</div></section>
<section id="saida" aria-live="polite" hidden></section>
<section class="s b" id="meses"><div class="m">
<h2>Quem precisa migrar e até quando</h2>
<div class="texto"><p>Precisa migrar todo produto de higiene pessoal, perfume ou cosmético isento de registro que está no SGAS, o sistema antigo da Anvisa. Desde 7 de abril de 2025, produto novo e alteração são feitos no Solicita.</p>
<p>Não existe uma data única. O prazo é o vencimento do próprio produto. A declaração de interesse em continuar vendendo, que antes era feita no SGAS, desde 1º de janeiro de 2026 só vale pela migração.</p>
<p>Na leitura de ${br(R.data)}, ${num(c6[0])} cosméticos de ${num(c6[1])} empresas vencem até ${br(R.m6)} e ainda não aparecem migrados.</p></div>
<div class="rola"><table><thead><tr><th scope="col">Vencem em</th><th scope="col">Cosméticos</th><th scope="col">Empresas</th></tr></thead><tbody>
${seis.map(([m,c])=>`<tr><th scope="row">${mes(m)} de ${m.slice(0,4)}</th><td><b>${num(c[0])}</b></td><td>${num(c[1])}</td></tr>`).join('\n')}
</tbody></table></div>
</div></section>
<section class="s k"><div class="m">
<h2>Passo a passo no Solicita</h2>
<ol class="passos">
<li>Separe os dados do produto. Só o nome vem do SGAS. O resto do formulário é preenchido de novo.</li>
<li>Entre no Solicita e escolha Petição Inicial.</li>
<li>Busque o código de assunto 2727, NOT. COSMÉTICOS - Migração de produto cosmético Isento de Registro.</li>
<li>Preencha o formulário. Se você quer alterar o produto, altere agora, porque a migração aceita mudança.</li>
<li>Protocole e acompanhe a divulgação no portal da Anvisa. Os dez anos de validade e o prazo do rótulo antigo contam dessa data.</li>
</ol>
<p class="nota">O Solicita dá um número de processo novo, que substitui o do SGAS. A Anvisa publica a correspondência entre os dois.</p>
</div></section>
<section class="s b"><div class="m">
<h2>Até quando usar o rótulo com o número antigo</h2>
<div class="rola"><table><thead><tr><th scope="col">Quando o produto foi migrado</th><th scope="col">Por quanto tempo dá para fabricar com o número do SGAS</th></tr></thead><tbody>
<tr><td>De 7 de abril de 2025 a 31 de dezembro de 2026</td><td><b>6 anos</b></td></tr>
<tr><td>De 1º de janeiro de 2027 a 31 de dezembro de 2028</td><td><b>4 anos</b></td></tr>
<tr><td>A partir de 1º de janeiro de 2029</td><td><b>2 anos</b></td></tr>
</tbody></table></div>
<div class="texto"><p>O prazo conta da divulgação da migração no portal da Anvisa. O que foi fabricado dentro dele pode ficar à venda até o fim da validade do produto. A regra só vale para rótulo que já atende às normas da categoria.</p>
<p class="nota">Fontes: <a href="${h(L.r951)}">RDC 951/2024</a>, com as mudanças da RDC 965/2025, e <a href="${h(L.faq)}">perguntas e respostas da Anvisa sobre a migração</a>. Conferidas em 31 de dezembro de 2026.</p></div>
</div></section>
${venda('Para consultorias: quem ainda precisa migrar',`Toda segunda-feira sai a lista com o nome, o CNPJ, a cidade e os produtos de cada uma das ${num(c6[1])} empresas.`)}`
});
const prazo=casca({
 arq:'prazo-renovacao-registro-anvisa.html',p:'marca-vq-guia-prazo',scripts:['conta.js','prazo.js'],
 titulo:'Prazo para renovar registro na Anvisa: calcule a data',
 desc:'Digite a data de vencimento e veja quando pedir a renovação do registro de dispositivo médico, cosmético ou saneante na Anvisa, com a regra de cada um.',
 perg:[
  ['O que acontece se eu pedir fora do prazo?','A Anvisa nega o pedido. Nos dispositivos médicos, a Nota Técnica 45/2022 fala em indeferimento sumário, mesmo que o registro ainda esteja valendo.'],
  ['E se a Anvisa não decidir até o vencimento?','Se o pedido foi feito dentro do prazo, o registro é considerado renovado, mesmo sem a decisão.'],
  ['Por que o dispositivo médico conta o mês inteiro?','Porque a Nota Técnica 45/2022 conta os prazos por mês. Um registro que vence em 10/10/2030 pode ter a renovação pedida de 01/10/2029 a 30/04/2030.'],
  ['Cosmético isento de registro tem renovação?','Não com esse nome. O que está no SGAS precisa ser migrado para o Solicita até o vencimento. <a href="migrar-sgas-solicita.html">Veja como migrar</a>.']
 ],
 corpo:`<section class="abre"><div class="m">
<h1>Calcule o prazo para renovar o registro na Anvisa</h1>
<p class="lead">A renovação é pedida antes do vencimento, dentro de uma janela de seis meses. Pedido feito fora dela é negado, e o registro acaba na data do vencimento.</p>
<form class="calc" id="calc" novalidate>
<label>Produto<select id="tipo"><option value="D">Dispositivo médico registrado</option><option value="K">Cosmético registrado</option><option value="S">Saneante registrado</option><option value="M">Cosmético isento de registro, no SGAS</option><option value="L">Saneante notificado</option></select></label>
<label>Vencimento<input id="venc" type="date" required></label>
<button class="bt">Calcular</button>
</form>
<div id="res" class="res" role="status" hidden></div>
</div></section>
<section class="s b"><div class="m">
<h2>A regra de cada produto</h2>
<div class="rola"><table><thead><tr><th scope="col">Produto</th><th scope="col">Quando pedir</th><th scope="col">Norma</th></tr></thead><tbody>
<tr><td>Dispositivo médico registrado</td><td>Do primeiro dia do mês do vencimento, um ano antes, até o último dia do sexto mês anterior</td><td>Nota Técnica 45/2022</td></tr>
<tr><td>Cosmético e saneante registrados</td><td>Entre doze e seis meses antes do vencimento</td><td>Decreto 8.077/2013 e RDC 250/2004</td></tr>
<tr><td>Cosmético isento de registro, no SGAS</td><td>Migração para o Solicita até o vencimento</td><td>RDC 951/2024</td></tr>
<tr><td>Saneante notificado</td><td>Declaração de interesse nos últimos seis meses da validade</td><td>RDC 313/2019</td></tr>
</tbody></table></div>
<div class="texto"><p>Na leitura de ${br(R.data)}, ${num(RG.aberto[0])} registros de ${num(RG.aberto[1])} empresas estavam com a janela aberta e sem pedido nos dados da Anvisa. Outros ${num(RG.perdido[0])}, de ${num(RG.perdido[1])} empresas, já passaram do prazo.</p>
<p>Não sabe a data? <a href="./">Consulte pelo CNPJ</a>, de graça.</p>
<p class="nota">Fontes: <a href="${h(L.nt45)}">Nota Técnica 45/2022 da Anvisa</a> e <a href="${h(L.disp)}">serviço de renovação de dispositivo médico no gov.br</a>. Conferidas em 31 de dezembro de 2026.</p></div>
</div></section>
${venda('Para consultorias: quem está com o prazo correndo','Toda segunda-feira sai a lista das empresas com registro para renovar e sem pedido, com o CNPJ, a cidade e a data de cada produto.')}`
});
return [['migrar-sgas-solicita.html',sgas],['prazo-renovacao-registro-anvisa.html',prazo]];
};

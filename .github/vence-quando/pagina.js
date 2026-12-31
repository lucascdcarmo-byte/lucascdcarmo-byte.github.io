const fs=require('fs'),path=require('path'),pontos=require('./pontos.js');
const [DE,PARA]=process.argv.slice(2),R=JSON.parse(fs.readFileSync(path.join(DE,'resumo.json'),'utf8')),AQUI=path.join(__dirname,'site');
const URL_='https://lucascdcarmo-byte.github.io/vence-quando/';
const V=JSON.parse(fs.readFileSync(path.join(__dirname,'venda.json'),'utf8'));
const num=n=>n.toLocaleString('pt-BR'),br=d=>d.slice(8)+'/'+d.slice(5,7)+'/'+d.slice(0,4);
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const mes=m=>MES[+m.slice(5)-1],h=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const S=R.setores,c6=S.cosmeticos.m6,m0=R.meses[0],maior=Math.max(...R.meses.map(x=>x[1][0]));
const cel=(x,b)=>`<td><b>${num(x[0])}</b><small>${num(x[1])} ${x[1]===1?'empresa':'empresas'}</small>${b?`<i class="barra" style="width:${Math.round(x[0]/maior*100)}%"></i>`:''}</td>`;
const tabela=R.meses.map(([m,c,l,r])=>`<tr><th scope="row">${mes(m)} de ${m.slice(0,4)}</th>${cel(c,1)}${cel(l)}${cel(r)}</tr>`).join('\n');
const mostra=(R.mostra||[]).map(x=>`<tr><td><span class="tarja" aria-hidden="true">${'x'.repeat(x[5])}</span></td><td>${h(x[0]||'')}</td><td>${h(x[1]||'')}</td><td>${num(x[2])}</td><td>${num(x[3])}</td><td>${num(x[4])}</td></tr>`).join('\n');
const jato=['VAL '+m0[0].slice(5)+'/'+m0[0].slice(0,4),num(m0[1][0]).replace(/\./g,'.')+' COSMÉTICOS',num(m0[1][1])+' EMPRESAS'];
const titulo='Quando vence o produto na Anvisa: consulte pelo CNPJ',desc=`Digite o CNPJ e veja quando vence cada cosmético, saneante, dispositivo médico e homologação da Anatel. ${num(c6[0])} cosméticos de ${num(c6[1])} empresas vencem até ${br(R.m6)}.`;
const perg=[
 ['De onde vêm os dados?',`Dos dados abertos da Anvisa e da Anatel, que qualquer pessoa pode baixar. O Vence Quando junta os arquivos, compara o vencimento com os pedidos de renovação e separa por empresa. A última leitura foi em ${br(R.data)}.`],
 ['Por que meu produto não aparece?','A consulta mostra o que vence nos próximos doze meses. O produto também some quando já foi renovado, quando foi refeito com o mesmo nome no Solicita ou quando o titular é outra empresa, como a fábrica que produz para a sua marca.'],
 ['Renovei e o produto continua na lista. Por quê?','A Anvisa atualiza os arquivos todo dia, mas um pedido recente pode demorar a entrar. Produto refeito com outro nome também continua aparecendo com a data antiga.'],
 ['A lista tem telefone e e-mail das empresas?','Não. Ela traz nome, CNPJ, cidade, estado, porte e os produtos. O contato fica por conta de quem assina.'],
 ['Este site é da Anvisa ou da Anatel?','Não. É um serviço independente, sem vínculo com nenhuma das duas. Para efeito oficial, vale a consulta no site de cada órgão.']
];
const json=JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:perg.map(([a,b])=>({'@type':'Question',name:a,acceptedAnswer:{'@type':'Answer',text:b}}))}).replace(/</g,'\\u003c');
const compra=V.link?`<a class="bt" id="assinar" href="${h(V.link)}">Assinar a lista</a><p>O pagamento é pela Hotmart, no cartão, no Pix ou no boleto, com sete dias para pedir o dinheiro de volta.</p><p>Já assina? <a href="lista/">Abrir a lista</a></p>`:'<p>As assinaturas abrem em janeiro de 2027.</p>';
const rodape=`<footer><div class="m"><p>Vence Quando, feito por Lucas Correia do Carmo. Fontes: dados abertos da Anvisa e da Anatel e cadastro CNPJ da Receita Federal.</p><p>Guias: <a href="migrar-sgas-solicita.html">migrar cosmético do SGAS para o Solicita</a> e <a href="prazo-renovacao-registro-anvisa.html">calcular o prazo para renovar o registro</a>.</p><p>Veja também a <a href="../mesma-fabrica/">Mesma Fábrica</a>, que mostra quem fabrica o eletrônico de cada marca.</p></div></footer>`;
const html=`<!DOCTYPE html>
<html lang="pt-BR" data-p="marca-vq-inicio">
<head>
<meta charset="utf-8">
<title>${titulo}</title>
<meta name="description" content="${h(desc)}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="${URL_}">
<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="Vence Quando"><meta property="og:title" content="${titulo}"><meta property="og:description" content="${h(desc)}"><meta property="og:url" content="${URL_}"><meta property="og:image" content="${URL_}capa.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#c4e6db">
<link rel="icon" href="icone.svg" type="image/svg+xml">
<link rel="preload" href="familjen.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="estilo.css">
<script type="application/ld+json">${json}</script>
</head>
<body>
<div class="dobra" role="img" aria-label="Em ${mes(m0[0])} de ${m0[0].slice(0,4)} vencem ${num(m0[1][0])} cosméticos de ${num(m0[1][1])} empresas"><div class="m">${jato.map(t=>pontos(t,'jato')).join('')}</div></div>
<header class="topo"><div class="m"><a class="nome" href="./">Vence Quando</a><nav aria-label="Seções"><a href="#meses">Mês a mês</a><a href="#lista">Para consultorias</a><a href="#regras">Prazos</a></nav></div></header>
<main>
<section class="abre"><div class="m">
<h1>Quando vence o seu produto na Anvisa?</h1>
<p class="lead">Digite o CNPJ e veja a data de cada cosmético, saneante, dispositivo médico e homologação da Anatel, com o que falta fazer.</p>
<form class="c" id="forma" novalidate>
<label for="q">CNPJ de quem registrou o produto</label>
<div class="campo"><input id="q" inputmode="numeric" autocomplete="off" placeholder="00.000.000/0000-00" aria-describedby="erro"><button>Consultar</button></div>
<p class="erro nota" id="erro" role="alert"></p>
</form>
<p class="nota">Consulta grátis e sem cadastro. Dados abertos da Anvisa e da Anatel lidos em ${br(R.data)}.</p>
</div></section>
<section id="saida" aria-live="polite" hidden></section>
<section class="s b" id="meses"><div class="m">
<h2>O que vence nos próximos doze meses</h2>
<p>Só entra na conta o que ainda não aparece renovado nos dados da Anvisa. Em registro, o mês é o do fim do prazo para pedir a renovação, que vem seis meses antes do vencimento.</p>
<div class="rola"><table><thead><tr><th scope="col">Mês</th><th scope="col">Cosméticos notificados</th><th scope="col">Saneantes notificados</th><th scope="col">Registros de cosmético, saneante e dispositivo médico</th></tr></thead><tbody>
${tabela}
</tbody></table></div>
</div></section>
<section class="venda" id="lista"><div class="m">
<h2>Para consultorias: a lista com o nome das empresas</h2>
<p>Toda segunda-feira, quem tem produto para vencer e ainda não renovou. Nesta semana são ${num(R.itens)} produtos de ${num(R.empresas)} empresas.</p>
<div class="g"><ul>
<li>Nome, CNPJ, cidade, estado e porte de cada empresa</li>
<li>Quantos produtos vencem em 30, 90 e 180 dias, e quais são</li>
<li>${num(S.registros.negado[0])} renovações negadas ou encerradas e ${num(S.registros.exigencia[0])} em exigência na Anvisa</li>
<li>${num(S.anatel.vence[0])} homologações da Anatel que vencem em 90 dias e ${num(S.anatel.suspensa[0])} suspensas nos últimos 90</li>
<li>Tela para filtrar por estado, porte e tipo, e planilha de Excel para baixar</li>
</ul><div class="preco"><strong>${V.preco}</strong><p>por mês. Você cancela quando quiser.</p>
${compra}
<p>Teste antes: consulte o CNPJ de um cliente seu no alto da página e compare com o que você já sabe dele.</p></div></div>
${mostra?`<div class="mostra rola"><table><thead><tr><th scope="col">Empresa</th><th scope="col">Estado</th><th scope="col">Porte</th><th scope="col">Vencem em 30 dias</th><th scope="col">De 31 a 90 dias</th><th scope="col">De 91 a 180 dias</th></tr></thead><tbody>
${mostra}
</tbody></table></div><p>Cinco linhas da lista desta semana, com o nome coberto. Na assinatura ele aparece.</p>`:''}
</div></section>
<section class="s k" id="regras"><div class="m">
<h2>Até quando dá para renovar</h2>
<div class="regras">
<div><h3>Cosmético notificado</h3><p>Quem ainda está no sistema antigo, o SGAS, precisa migrar para o Solicita dentro da validade do produto. Sem migrar, a regularização é cancelada. Depois da migração valem mais dez anos, e não há taxa.</p><p><a href="migrar-sgas-solicita.html">Veja como migrar</a></p><p class="f">RDC 951/2024 da Anvisa, artigos 2º a 4º.</p></div>
<div><h3>Saneante notificado</h3><p>A empresa declara que quer continuar vendendo o produto nos últimos seis meses da validade, que é de dez anos. A declaração é feita no Solicita e não tem custo.</p><p class="f">RDC 313/2019 e página do serviço no gov.br.</p></div>
<div><h3>Registro de cosmético, saneante ou dispositivo médico</h3><p>A renovação é pedida entre doze e seis meses antes do vencimento. Pedido fora dessa janela é negado. Nos dispositivos médicos, a Anvisa conta o mês inteiro.</p><p><a href="prazo-renovacao-registro-anvisa.html">Calcule a data do seu registro</a></p><p class="f">Decreto 8.077/2013, RDC 250/2004 e Nota Técnica 45/2022 da Anvisa.</p></div>
<div><h3>Homologação da Anatel</h3><p>O certificado do produto tem data de validade. Na lista da Anatel, o que passou da data sem renovação aparece como homologação suspensa.</p><p class="f">Dados abertos de certificação de produtos da Anatel.</p></div>
</div>
</div></section>
<section class="s b"><div class="m">
<h2>Perguntas</h2>
<div class="pd">
${perg.map(([a,b])=>`<details><summary>${a}</summary><p>${b}</p></details>`).join('\n')}
</div></div></section>
</main>
${rodape}
<script src="conta.js" defer></script>
<script src="consulta.js" defer></script>
</body>
</html>
`;
fs.mkdirSync(path.join(PARA,'c'),{recursive:true});fs.mkdirSync(path.join(PARA,'lista'),{recursive:true});
fs.writeFileSync(path.join(PARA,'index.html'),html);
const G=require('./guias.js')(R,{num,br,mes,h,URL_,rodape});for(const [f,t] of G)fs.writeFileSync(path.join(PARA,f),t);
for(const f of ['estilo.css','consulta.js','conta.js','prazo.js','familjen.woff2','icone.svg','capa.png','produto.png'])if(fs.existsSync(path.join(AQUI,f)))fs.copyFileSync(path.join(AQUI,f),path.join(PARA,f));
for(const f of fs.readdirSync(path.join(AQUI,'lista')))fs.copyFileSync(path.join(AQUI,'lista',f),path.join(PARA,'lista',f));
for(const f of fs.readdirSync(path.join(DE,'c')))fs.copyFileSync(path.join(DE,'c',f),path.join(PARA,'c',f));
fs.writeFileSync(path.join(PARA,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['',...G.map(g=>g[0])].map(f=>`<url><loc>${URL_}${f}</loc><lastmod>${R.data}</lastmod></url>`).join('')}</urlset>\n`);
console.log('página de',br(R.data));

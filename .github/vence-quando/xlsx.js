const zlib=require('zlib');
const T=(()=>{const t=new Int32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c}return t})();
const crc=b=>{let c=-1;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return (c^-1)>>>0};
function zip(arqs){
  const l=[],d=[];let o=0;
  for(const [nome,txt] of arqs){
    const n=Buffer.from(nome),u=Buffer.from(txt,'utf8'),c=zlib.deflateRawSync(u,{level:9}),k=crc(u),h=Buffer.alloc(30),g=Buffer.alloc(46);
    h.writeUInt32LE(0x04034b50,0);h.writeUInt16LE(20,4);h.writeUInt16LE(0x800,6);h.writeUInt16LE(8,8);h.writeUInt16LE(0x21,12);h.writeUInt32LE(k,14);h.writeUInt32LE(c.length,18);h.writeUInt32LE(u.length,22);h.writeUInt16LE(n.length,26);
    g.writeUInt32LE(0x02014b50,0);g.writeUInt16LE(20,4);g.writeUInt16LE(20,6);g.writeUInt16LE(0x800,8);g.writeUInt16LE(8,10);g.writeUInt16LE(0x21,14);g.writeUInt32LE(k,16);g.writeUInt32LE(c.length,20);g.writeUInt32LE(u.length,24);g.writeUInt16LE(n.length,28);g.writeUInt32LE(o,42);
    l.push(h,n,c);d.push(g,n);o+=30+n.length+c.length;
  }
  const t=d.reduce((s,x)=>s+x.length,0),e=Buffer.alloc(22);
  e.writeUInt32LE(0x06054b50,0);e.writeUInt16LE(arqs.length,8);e.writeUInt16LE(arqs.length,10);e.writeUInt32LE(t,12);e.writeUInt32LE(o,16);
  return Buffer.concat([...l,...d,e]);
}
const x=s=>String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const col=i=>{let s='';for(i++;i;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s};
const serie=d=>Math.round(Date.parse(d+'T00:00Z')/864e5)+25569;
function aba(a){
  const n=a.colunas.length,ult=col(n-1);
  const cel=(v,i,r)=>{
    if(v===''||v==null)return '';const p=`r="${col(i)}${r}"`;
    if(typeof v==='number')return `<c ${p} s="4"><v>${v}</v></c>`;
    if(/^\d{4}-\d\d-\d\d$/.test(v))return `<c ${p} s="3"><v>${serie(v)}</v></c>`;
    return `<c ${p} s="2" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`;
  };
  const cab=a.livre?'':`<row r="1" ht="30" customHeight="1">${a.colunas.map((c,i)=>`<c r="${col(i)}1" s="1" t="inlineStr"><is><t>${x(c[0])}</t></is></c>`).join('')}</row>`;
  const de=a.livre?1:2;
  const corpo=a.linhas.map((l,j)=>`<row r="${j+de}">${l.map((v,i)=>a.livre?(v===''?'':`<c r="${col(i)}${j+de}" s="${(a.forte||[]).includes(j)?6:5}" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`):cel(v,i,j+de)).join('')}</row>`).join('');
  const vista=a.livre?'<sheetView showGridLines="0" workbookViewId="0"/>':'<sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView>';
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:${ult}${Math.max(1,a.linhas.length+de-1)}"/><sheetViews>${vista}</sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${a.colunas.map((c,i)=>`<col min="${i+1}" max="${i+1}" width="${c[1]}" customWidth="1"/>`).join('')}</cols><sheetData>${cab}${corpo}</sheetData>${a.livre?'':`<autoFilter ref="A1:${ult}${a.linhas.length+1}"/>`}<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/></worksheet>`;
}
const ESTILO='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/></numFmts><fonts count="4"><font><sz val="10"/><name val="Arial"/></font><font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="13"/><color rgb="FF1B2A6B"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1B2A6B"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFD9DCE8"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf><xf numFmtId="3" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
function planilha(abas,titulo){
  const R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',P='http://schemas.openxmlformats.org/package/2006/';
  const filtros=abas.map((a,i)=>a.livre?'':`<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${x(a.nome)}'!$A$1:$${col(a.colunas.length-1)}$${a.linhas.length+1}</definedName>`).join('');
  return zip([
    ['[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>${abas.map((a,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="${P}relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`],
    ['docProps/core.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<cp:coreProperties xmlns:cp="${P}metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${x(titulo)}</dc:title><dc:creator>Vence Quando</dc:creator></cp:coreProperties>`],
    ['xl/workbook.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="24000" windowHeight="12000"/></bookViews><sheets>${abas.map((a,i)=>`<sheet name="${x(a.nome)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets>${filtros?`<definedNames>${filtros}</definedNames>`:''}</workbook>`],
    ['xl/_rels/workbook.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="${P}relationships">${abas.map((a,i)=>`<Relationship Id="rId${i+1}" Type="${R}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${abas.length+1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml',ESTILO],
    ...abas.map((a,i)=>[`xl/worksheets/sheet${i+1}.xml`,aba(a)])
  ]);
}
module.exports={planilha,zip,crc};

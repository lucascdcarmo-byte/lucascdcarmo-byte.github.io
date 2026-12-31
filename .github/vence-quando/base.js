const zlib=require('zlib');
function abreZip(b){
  let e=b.length-22;while(e>0&&b.readUInt32LE(e)!==0x06054b50)e--;
  const p=b.readUInt32LE(e+16),m=b.readUInt16LE(p+10),cs=b.readUInt32LE(p+20),lo=b.readUInt32LE(p+42);
  const i=lo+30+b.readUInt16LE(lo+26)+b.readUInt16LE(lo+28),d=b.subarray(i,i+cs);
  return (m===8?zlib.inflateRawSync(d,{maxOutputLength:4e8}):d).toString('utf8').replace(/^\uFEFF/,'');
}
function* csv(t){
  let l=[],c='',q=false;
  for(let i=0;i<t.length;i++){const x=t[i];
    if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=x}
    else if(x==='"')q=true;
    else if(x===';'){l.push(c);c=''}
    else if(x==='\n'){l.push(c.replace(/\r$/,''));yield l;l=[];c=''}
    else c+=x}
  if(c||l.length){l.push(c);yield l}
}
const ent=s=>s.replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).replace(/&amp;/g,'&').replace(/[\t\r\n]+/g,' ');
const limpa=s=>ent(s||'').replace(/\d{3}\.\d{3}\.\d{3}-\d{2}|\d{2}\.\d{3}\.\d{3}\/\d{4}(-\d{2})?/g,' ').replace(/\s+/g,' ').replace(/^[\s,;"]+|[\s,;"]+$/g,'').trim();
const norm=s=>limpa(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' e ').replace(/[^a-z0-9]+/g,' ').trim();
const chaveFab=s=>norm(s).replace(/\b(co|ltd|ltda|limited|inc|llc|corp|corporation|company|gmbh|sa|s a|a s|ab|bv|b v|kg|e|and|the|do brasil)\b/g,' ').replace(/\b\d{3,}\b/g,' ').replace(/\s+/g,'');
module.exports={abreZip,csv,norm,chaveFab,limpa,ent};

{
const U='https://script.google.com/macros/s/AKfycbzV9WLuPNjslL_FDzgoF88bgnDOEQGsg7w7rG9E_JvsV9W_DW2HisbNmbaSCh-04hSu/exec',c=location.pathname.split('/'),p=(c.pop()||'').replace(/\.html$/,''),m=c.pop()==='marca';
window.conta=location.hostname.endsWith('.github.io')&&!navigator.webdriver&&!/bot|crawl|spider|slurp|lighthouse|headless|preview|inspectiontool|google-|googleother/i.test(navigator.userAgent)?x=>{fetch(U+'?p='+x,{mode:'no-cors',credentials:'omit',keepalive:true,referrerPolicy:'no-referrer'}).catch(()=>{})}:()=>{};
conta(m?'marca-'+p:'inicio');
}

// CMC – lokal eingebundenes Modul. Reihenfolge siehe index.html.
/* QR- und Barcodes: nutzt den Barcode-Leser des Browsers (offline, ohne Zusatzdatei) */
const BN={qr_code:'QR-Code',ean_13:'EAN-13',ean_8:'EAN-8',upc_a:'UPC-A',upc_e:'UPC-E',code_128:'Code 128',code_39:'Code 39',code_93:'Code 93',itf:'ITF',codabar:'Codabar',data_matrix:'Data Matrix',aztec:'Aztec',pdf417:'PDF417'};
const BDHINT='Dieser Browser kann QR- und Barcodes nicht lesen. Chrome auf Android und am Computer kann es. Auf dem iPhone liest die normale Kamera-App QR-Codes.';
let BD=null;
async function bd(){if(BD!==null)return BD;try{if(!('BarcodeDetector' in window)){BD=false;return BD}const f=await BarcodeDetector.getSupportedFormats();BD=new BarcodeDetector(f&&f.length?{formats:f}:undefined)}catch(e){BD=false}return BD}
async function barRead(src){const d=await bd();if(!d)return[];try{return(await d.detect(src)).filter(x=>x.rawValue).map(x=>({fmt:x.format,raw:x.rawValue,pts:x.cornerPoints?x.cornerPoints.map(p=>[p.x,p.y]):null}))}catch(e){return[]}}
function wifiParse(x){const m=/^WIFI:(.*)$/i.exec(x);if(!m)return null;const parts=[],f={};let b='',esc=false;
for(const c of m[1]){if(esc){b+=c;esc=false}else if(c=='\\')esc=true;else if(c==';'){parts.push(b);b=''}else b+=c}if(b)parts.push(b);
parts.forEach(p=>{const i=p.indexOf(':');if(i>0)f[p.slice(0,i).toUpperCase()]=p.slice(i+1)});
return f.S?[f.S,f.P||'',(f.T||'nopass').toUpperCase()=='NOPASS'?'offen':(f.T||'WPA')]:null}
function vcardParse(x){if(!/^BEGIN:VCARD/i.test(x))return null;const g=k=>{const m=new RegExp('^'+k+'[^:\\r\\n]*:(.*)$','im').exec(x);return m?m[1].trim():''},n=g('FN')||g('N').replace(/;+/g,' ').trim();return n?[n,g('TEL'),g('EMAIL')]:null}
function gs1ok(d){let t=0;for(let i=0;i<d.length-1;i++)t+=(+d[d.length-2-i])*(i%2==0?3:1);return(10-t%10)%10==+d[d.length-1]}
function renderCode(fmt,raw){const E=x=>[...new TextEncoder().encode(x)],w=wifiParse(raw),vc=vcardParse(raw);$('#state').textContent='Gelesen ('+(BN[fmt]||fmt)+')';$('#state').className='ok';showHints([]);
if(w){render(2,E(w.join(UT)));return}if(vc){render(3,E(vc.join(UT)));return}if(linkCheck(raw)){render(1,E(raw));return}
render(0,E(raw));const o=$('#out');
if(/^(tel:[+\d\s()-]{3,}|mailto:[^\s]+)$/i.test(raw)){const b=document.createElement('button');b.textContent='Öffnen';b.style.marginTop='8px';b.onclick=()=>{location.href=raw};o.append(b)}
if(/^\d{8}$|^\d{12,13}$/.test(raw)&&/ean|upc/.test(fmt)){const d=document.createElement('div');d.textContent='Prüfziffer: '+(gs1ok(raw)?'stimmt':'stimmt nicht, der Code wurde wahrscheinlich falsch gelesen');o.append(d)}}

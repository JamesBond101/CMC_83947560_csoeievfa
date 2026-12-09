// CMC – lokal eingebundenes Modul. Reihenfolge siehe index.html.
/* Lesen */
function showHints(a){$('#hl').replaceChildren(...a.map(t=>{const l=document.createElement('li');l.textContent=t;return l}))}
function borderline(r){const cap=r.ns>>1;if(r.fixed<Math.max(1,Math.ceil(cap*.6)))return[];return['Das Foto war grenzwertig: Das Sicherheitsnetz musste '+r.fixed+' von höchstens '+cap+' Bytes je Block reparieren.'].concat(hints(r.m,null).filter(t=>!t.startsWith('Eine eindeutige'))).slice(0,3)}
function resShow(st,cls){$('#res').classList.remove('hide');$('#state').textContent=st;$('#state').className=cls||'';$('#out').replaceChildren();showHints([]);$('#kbox2').classList.add('hide')}
function fail(e){resShow('Nicht lesbar','bad');$('#out').textContent=e.message||'Das Bild konnte nicht gelesen werden.';showHints(e.hints||[])}
function linkCheck(x){let u;try{u=new URL(x)}catch(e){return null}if(!/^https?:$/.test(u.protocol))return null;const w=[],h=u.hostname;
if(u.protocol=='http:')w.push('Die Verbindung ist nicht verschlüsselt (http).');
if(/^\d+\.\d+\.\d+\.\d+$/.test(h)||h.includes(':'))w.push('Die Adresse ist eine Zahlenadresse statt eines Namens.');
if(h.includes('xn--'))w.push('Der Name enthält Sonderzeichen, die täuschen können.');
if(u.username||u.password)w.push('Vor dem @ stehen Zugangsdaten, ein häufiger Trick.');
if(/^(bit\.ly|tinyurl\.com|t\.co|goo\.gl|is\.gd|ow\.ly|buff\.ly|cutt\.ly|rebrand\.ly|t\.ly)$/.test(h))w.push('Das ist ein Kurzlink. Das echte Ziel siehst du erst nach dem Öffnen.');
if(h.split('.').length>4)w.push('Der Name hat ungewöhnlich viele Teile.');return{host:h,href:u.href,warns:w}}
function render(t,by){const o=$('#out'),s=new TextDecoder().decode(new Uint8Array(by)),v=t==0?[s]:s.split(UT),c=x=>(x||'').replace(/[\r\n]/g,' ');o.replaceChildren();
const row=(k,val,href)=>{const d=document.createElement('div');if(k){const b=document.createElement('b');b.textContent=k+': ';d.append(b)}if(href){const a=document.createElement('a');a.href=href;a.textContent=val;a.rel='noopener noreferrer';d.append(a)}else d.append(val);o.append(d)};
const act=(l,fn)=>{const b=document.createElement('button');b.textContent=l;b.onclick=fn;b.style.marginTop='8px';b.style.marginRight='8px';o.append(b)};
const file=(n,m,x)=>()=>dlFile(n,m,x),cp=x=>()=>navigator.clipboard&&navigator.clipboard.writeText(x);
if(t==1){const lc=linkCheck(v[0]);if(!lc){row('Text',v[0]);act('Kopieren',cp(v[0]))}else{const b=row('Domain',lc.host);lc.warns.forEach(w=>{const d=document.createElement('div');d.textContent='⚠ '+w;d.style.color='var(--bad)';o.append(d)});row('Adresse',lc.href);act(lc.warns.length?'Trotzdem öffnen':'Öffnen',()=>window.open(lc.href,'_blank','noopener,noreferrer'));act('Link kopieren',cp(lc.href))}}
else if(t==2){row('Netzwerk',v[0]);row('Sicherheit',v[2]||'');row('Passwort',v[1]||'(keins)');act('Passwort kopieren',cp(v[1]||''))}
else if(t==3){row('Name',v[0]);if(v[1])row('Telefon',v[1],'tel:'+v[1].replace(/[^\d+]/g,''));if(v[2])row('E-Mail',v[2],'mailto:'+encodeURIComponent(v[2]).replace('%40','@'));
act('Kontakt speichern',file('kontakt.vcf','text/vcard','BEGIN:VCARD\r\nVERSION:3.0\r\nFN:'+c(v[0])+'\r\n'+(v[1]?'TEL:'+c(v[1])+'\r\n':'')+(v[2]?'EMAIL:'+c(v[2])+'\r\n':'')+'END:VCARD\r\n'))}
else if(t==4){const d=new Date(v[1]),ok=!isNaN(d),p=x=>String(x).padStart(2,'0'),f=x=>x.getFullYear()+p(x.getMonth()+1)+p(x.getDate())+'T'+p(x.getHours())+p(x.getMinutes())+'00';
row('Termin',v[0]);row('Beginn',ok?d.toLocaleString('de-DE',{dateStyle:'full',timeStyle:'short'}):v[1]);if(v[2])row('Ort',v[2]);
if(ok)act('Termin speichern',file('termin.ics','text/calendar','BEGIN:VCALENDAR\r\nVERSION:2.0\r\nBEGIN:VEVENT\r\nSUMMARY:'+c(v[0])+'\r\nDTSTART:'+f(d)+'\r\nDTEND:'+f(new Date(+d+36e5))+(v[2]?'\r\nLOCATION:'+c(v[2]):'')+'\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n'))}
else if(t==5){row('Schlüssel',keyStr(by));row('','Der Schlüssel ist für diese Sitzung gemerkt. Scanne jetzt den verschlüsselten Code.')}
else{row('',s);act('Text kopieren',cp(s))}}
async function showContent(u){if(u.type==5){sess=keyStr(u.bytes);if(pend){await tryKey(sess,pend);return}render(5,u.bytes);return}render(u.type,u.bytes)}
async function tryKey(str,res){res=res||pend;if(!res)return;const pw=res.flags&8,sec=pw?str:keyBytes(str);
try{const u=await unpack(res,sec);pend=null;$('#kbox2').classList.add('hide');cur=res;$('#state').textContent='Gelesen';$('#state').className='ok';showHints([]);render(u.type,u.bytes)}
catch(e){$('#out').textContent=(pw?'Das Passwort passt':'Der Schlüssel passt')+' nicht, oder der Code wurde verändert.'}}
async function show(res){cur=res;resShow('Gelesen','ok');showHints(borderline(res));let u;try{u=await unpack(res,null)}catch(e){fail(new Error('Der Inhalt konnte nicht entpackt werden.'));return}
if(u.sigSkipped)showHints(['Dieser Code trägt eine Signatur, die diese App nicht mehr prüft.']);
if(u.need){pend=res;$('#kbox2').classList.remove('hide');$('#rl').textContent=u.need=='pw'?'Passwort':'Schlüssel';$('#out').textContent='Dieser Code ist verschlüsselt. Gib '+(u.need=='pw'?'das Passwort':'den Schlüssel')+' ein oder scanne den Schlüssel-Code.';if(u.need=='key'&&sess)await tryKey(sess,res);return}
await showContent(u)}
$('#dec').onclick=()=>tryKey($('#rkey').value);
function allOrThrow(c){const x=readAll(c);if(!x.ok.size){const f=x.fails[x.fails.length-1],e=new Error('Kein Code lesbar.');e.stage=f?f.stage:0;e.hints=f?hints(measure(f),f):['Es wurde kein Rahmen erkannt. Ist alles im Bild?'];throw e}return x}
function loadImg(file,ok,no){const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{try{ok(im)}finally{URL.revokeObjectURL(u)}};im.onerror=()=>{no();URL.revokeObjectURL(u)};im.src=u}
function canv(im,max){const W=im.naturalWidth||im.width,H=im.naturalHeight||im.height,sc=Math.min(1,max/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.round(W*sc);c.height=Math.round(H*sc);const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);return c}
function tryRead(im,fn){let last;try{return fn(canv(im,1800))}catch(e){last=e}if(Math.max(im.naturalWidth||im.width,im.naturalHeight||im.height)>1800){try{return fn(canv(im,2800))}catch(e2){if((e2.stage||0)>=(last.stage||0))last=e2}}throw last}
async function lesen(file){if(!file)return;resShow('Lese …','');await new Promise(r=>setTimeout(r,40));
loadImg(file,async im=>{try{const m=$('#rm').value;let bars=m!='color'?await barRead(canv(im,1800)):[];
if(bars.length){renderCode(bars[0].fmt,bars[0].raw);if(bars.length>1)showHints(['Im Bild wurden '+bars.length+' Codes erkannt. Angezeigt wird der erste. Bitte lies die weiteren Codes einzeln.']);return}
if(m=='bar')throw Object.assign(new Error((await bd())?'Kein QR- oder Barcode gefunden.':'Dieser Browser kann QR- und Barcodes nicht lesen.'),{hints:[(await bd())?'Halte den Code ganz ins Bild, scharf und gut beleuchtet.':BDHINT.split('. ').slice(1).join('. ')]});
await show(tryRead(im,c=>readPhoto(c)).res)}catch(e){fail(e)}},()=>fail(new Error('Das Bild konnte nicht geöffnet werden.')))}
$('#f1').onchange=e=>{lesen(e.target.files[0]);e.target.value=''};$('#f2').onchange=e=>{lesen(e.target.files[0]);e.target.value=''};

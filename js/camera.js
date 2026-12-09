// CMC – lokal eingebundenes Modul. Reihenfolge siehe index.html.
/* Live-Kamera: nur sichtbar, wenn der Browser sie freigibt */
const camMsg=m=>{const n=$('#camnote');n.textContent=m;n.classList.toggle('hide',!m)};let permState='';
const DENIED='Der Kamerazugriff ist blockiert. Tippe in der Adressleiste auf das Schloss- oder Einstellungssymbol, erlaube dort die Kamera für diese Seite und tippe dann erneut auf „Live-Kamera starten“. Oder nutze „Foto aufnehmen“.';
function camWhy(){if(window.self!==window.top)return'Die Seite läuft eingebettet (zum Beispiel in einer Vorschau). Dort ist die Kamera oft gesperrt. Öffne die Web-App direkt über ihre HTTPS-Adresse im Browser. „Foto aufnehmen“ funktioniert trotzdem.';
if(window.isSecureContext===false)return'Der Browser gibt die Kamera nur auf sicheren Seiten frei. Öffne die Web-App über eine HTTPS-Adresse. „Foto aufnehmen“ funktioniert trotzdem.';
return'Dieser Browser bietet keinen Kamerazugriff an. „Foto aufnehmen“ funktioniert trotzdem.'}
async function camState(){try{const p=await navigator.permissions.query({name:'camera'}),up=()=>{permState=p.state;$('#live').textContent=p.state=='denied'?'Live-Kamera (blockiert, Hilfe)':'Live-Kamera starten';camMsg(p.state=='prompt'?'Beim ersten Start fragt dein Browser, ob die Seite die Kamera nutzen darf. Tippe dann auf „Erlauben“.':p.state=='denied'?DENIED:'')};up();p.onchange=up}catch(e){}}
if(!CAM)camMsg(camWhy());else camState();
document.addEventListener('visibilitychange',()=>{if(document.hidden)scanStop()});
function scanStop(){clearTimeout(stimer);stimer=null;tor=false;if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}$('#scan').classList.add('hide');$('#live').classList.remove('hide');try{const o=$('#ov');o.getContext('2d').clearRect(0,0,o.width,o.height);$('#qf').style.width='0'}catch(e){}}
async function scanStart(){if(!CAM){camMsg(camWhy());return}if(permState=='denied'){camMsg(DENIED);return}
const hint=$('#sh2');camMsg('');$('#scan').classList.remove('hide');$('#live').classList.add('hide');hint.textContent=permState=='prompt'?'Bitte tippe im Fenster deines Browsers auf „Erlauben“ …':'Kamera wird gestartet …';
try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false});const v=$('#vd');v.srcObject=stream;await v.play();hint.textContent='Halte den ganzen Code samt weißem Rand ins Bild.';
const tr=stream.getVideoTracks()[0],cp=tr.getCapabilities?tr.getCapabilities():{};$('#tb').classList.toggle('hide',!cp.torch);$('#zr').classList.toggle('hide',!cp.zoom);
if(cp.zoom){const z=$('#zm');z.min=cp.zoom.min;z.max=cp.zoom.max;z.step=cp.zoom.step||.1;z.value=cp.zoom.min}
$('#tb').onclick=()=>{tor=!tor;tr.applyConstraints({advanced:[{torch:tor}]}).catch(()=>{})};$('#zm').oninput=e=>tr.applyConstraints({advanced:[{zoom:+e.target.value}]}).catch(()=>{});scanLoop()}
catch(e){const n=e&&e.name;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;scanStop();
camMsg(n=='NotAllowedError'||n=='PermissionDeniedError'?DENIED:n=='NotFoundError'||n=='OverconstrainedError'?'Es wurde keine Kamera gefunden. Nutze „Foto aufnehmen“.':n=='NotReadableError'?'Die Kamera wird gerade von einer anderen App benutzt. Schließe sie und versuche es erneut.':'Die Kamera konnte nicht gestartet werden. '+camWhy())}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let lastQ=0;
function drawOv(poly,col,vw,vh){const c=$('#ov');if(c.width!=vw||c.height!=vh){c.width=vw;c.height=vh}const g=c.getContext('2d');g.clearRect(0,0,vw,vh);if(!poly)return;g.lineWidth=Math.max(4,vw/160);g.lineJoin='round';g.strokeStyle=col;g.fillStyle=col+'33';g.beginPath();poly.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();g.stroke()}
function quality(m,st){if(st<1)return{s:.05,t:'Suche den Code … Halte ihn ganz mit weißem Rand ins Bild.'};
if(m.edge)return{s:.2,t:'Der Code ist am Rand abgeschnitten. Halte ihn ganz ins Bild.'};
const size=m.px?Math.min(1,m.px/9):.4,sharp=m.blur!=null?1-Math.min(1,m.blur/.8):.7,light=m.contrast!=null?Math.min(1,m.contrast/140):.7;let s=size*.45+sharp*.3+light*.25;if(st>=2)s=Math.max(s,.35);
return{s,t:size<.55?'Gehe näher heran.':sharp<.5?'Halte ruhig, die Kamera stellt scharf.':light<.5?'Mehr Licht nötig.':m.glare>.1?'Spiegelung auf dem Code: Winkel leicht ändern.':'Fast geschafft, halte ruhig.'}}
function setQ(s,t){$('#qf').style.width=Math.round(s*100)+'%';$('#qf').style.background=s<.35?'#d93a3a':s<.7?'#e0a100':'#2f9e5b';const n=Date.now();if(n-lastQ>500||s>=1){lastQ=n;$('#sh2').textContent=t}}
async function scanLoop(){if(!stream)return;const v=$('#vd');let wait=150;
if(v.videoWidth){const vw=v.videoWidth,vh=v.videoHeight,m=$('#rm').value;let done=false;
if(m!='color'){const bars=await barRead(v);if(bars.length){done=true;drawOv(bars[0].pts,'#2f9e5b',vw,vh);setQ(1,'Gelesen');await sleep(350);scanStop();resShow('Gelesen','ok');renderCode(bars[0].fmt,bars[0].raw);if(bars.length>1)showHints(['Mehrere Codes erkannt. Bitte lies die weiteren Codes einzeln.']);return}}
if(!done&&m!='bar'){const sc=Math.min(1,800/Math.max(vw,vh)),c=document.createElement('canvas');c.width=Math.round(vw*sc);c.height=Math.round(vh*sc);c.getContext('2d',{willReadFrequently:true}).drawImage(v,0,0,c.width,c.height);const up=q=>q?q.map(([x,y])=>[x/sc,y/sc]):null;
try{const r=readPhoto(c,true);drawOv(up(r.res.q),'#2f9e5b',vw,vh);setQ(1,'Gelesen');await sleep(350);scanStop();await show(r.res);return}
catch(e){drawOv(up(e.q),e.stage>=2?'#f08a24':'#e0a100',vw,vh);const qq=quality(e.m||{},e.stage||0);setQ(qq.s,qq.t)}}
else if(!done){drawOv(null,'',vw,vh);setQ(.05,(await bd())?'Suche QR- oder Barcode … Halte ihn ganz ins Bild.':BDHINT)}}
if(stream)stimer=setTimeout(scanLoop,wait)}
bd().then(d=>{if(!d){$('#bdnote').textContent=BDHINT+' Farbcodes funktionieren trotzdem.';$('#bdnote').classList.remove('hide')}});
$('#live').onclick=scanStart;$('#stop').onclick=scanStop;

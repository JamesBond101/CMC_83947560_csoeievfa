// CMC – lokal eingebundenes Modul. Reihenfolge siehe index.html.
/* Vollbild-Anzeige */
let wl=null,fsBuild=null,kgen=null;
function fsDraw(){const dpr=window.devicePixelRatio||1,avail=Math.min(window.innerWidth,window.innerHeight-60)*.98,c=$('#fsc');let g=fsBuild(2);const cell=Math.max(2,Math.floor(avail*dpr/(g.N+4)));g=fsBuild(cell);c.width=g.cv.width;c.height=g.cv.height;c.style.width=(c.width/dpr)+'px';c.style.height=(c.height/dpr)+'px';c.getContext('2d').drawImage(g.cv,0,0)}
async function fsOpen(fn){fsBuild=fn;const o=$('#fs');o.classList.remove('hide');fsDraw();try{if(navigator.wakeLock)wl=await navigator.wakeLock.request('screen')}catch(e){}try{if(o.requestFullscreen)await o.requestFullscreen()}catch(e){}}
function fsClose(){$('#fs').classList.add('hide');if(wl){wl.release().catch(()=>{});wl=null}if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
$('#fsb').onclick=()=>gen&&fsOpen(cell=>{const a=gen.args;return build(a[0],a[1],a[2],a[3],cell)});
$('#kfs').onclick=()=>kgen&&fsOpen(cell=>build(kgen.args[0],kgen.args[1],kgen.args[2],kgen.args[3],cell));
$('#fsx').onclick=fsClose;$('#fs').addEventListener('click',e=>{if(e.target.id!='fsc')fsClose()});
window.addEventListener('resize',()=>{if(!$('#fs').classList.contains('hide'))fsDraw()});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&!$('#fs').classList.contains('hide'))fsClose()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('#fs').classList.contains('hide')&&navigator.wakeLock&&!wl)navigator.wakeLock.request('screen').then(x=>wl=x).catch(()=>{})});
/* Serien-Etiketten: ein Text plus laufende Zahlen */
function serial(){const pre=$('#sp').value.replace(/\u001f/g,''),s0=Math.max(0,Math.floor(+$('#s0').value||0)),n=Math.min(500,Math.max(1,Math.floor(+$('#sn').value||1))),d=Math.min(6,Math.max(1,Math.floor(+$('#sd').value||1))),cm=Math.min(19,Math.max(1.5,+$('#sc').value||4));
return{n,cm,cap:$('#st2').checked,texts:Array.from({length:n},(_,i)=>pre+String(s0+i).padStart(d,'0'))}}
function layoutOf(o,N){const W=1240,H=1754,mg=60,gap=30,cell=Math.max(2,Math.floor(o.cm*W/21/(N+4))),w=cell*(N+4),h=w+(o.cap?40:0),cols=Math.max(1,Math.floor((W-2*mg+gap)/(w+gap))),rows=Math.max(1,Math.floor((H-2*mg+gap)/(h+gap))),per=cols*rows;return{W,H,mg,gap,cell,w,h,cols,rows,per,pages:Math.ceil(o.n/per),mm:w/W*210,cellmm:cell/W*210}}
function minNote(c){const mn=ls.get('fc_min',null);return mn?(c<mn.cellmm?' Achtung: Dein Drucktest brauchte mindestens '+mn.cellmm.toFixed(2)+' mm. Drucke größer.':' Dein Drucktest verlangt mindestens '+mn.cellmm.toFixed(2)+' mm. Das passt.'):' Mache den Drucktest, um deine Mindestgröße zu erfahren.'}
async function sePreview(){const o=serial(),info=$('#si');try{const p=await prepare(0,[o.texts[0]],{}),g=build(0,p.payload,p.flags,.3,10),c=$('#sv');c.width=g.cv.width;c.height=g.cv.height;c.getContext('2d').drawImage(g.cv,0,0);c.classList.remove('hide');
const L=layoutOf(o,g.N);info.textContent='Beispiel: '+o.texts[0]+(o.n>1?', '+o.texts[1]+(o.n>2?' … '+o.texts[o.n-1]:''):'')+'. '+o.n+' Codes, '+L.per+' pro Seite, '+L.pages+' Seite(n), Zellen '+L.cellmm.toFixed(2)+' mm.'+minNote(L.cellmm)}catch(e){$('#sv').classList.add('hide');info.textContent=e.message}}
let tse;['sp','s0','sn','sd','sc','st2'].forEach(id=>['input','change'].forEach(ev=>$('#'+id).addEventListener(ev,()=>{clearTimeout(tse);tse=setTimeout(sePreview,200)})));
$('#sprint').onclick=async()=>{const o=serial(),out=$('#sw');out.textContent='Erzeuge Codes …';await sleep(30);
try{const pr=[];let N=0;for(const t of o.texts){const p=await prepare(0,[t],{});pr.push(p);N=Math.max(N,build(0,p.payload,p.flags,.3,2).N)}
const L=layoutOf(o,N);if(L.pages>30)throw new Error('Das wären '+L.pages+' Seiten. Wähle weniger Codes oder kleinere Codes.');
const pa=$('#pa');pa.querySelectorAll('.xp').forEach(x=>x.remove());
for(let k=0;k<L.pages;k++){const c=k==0?$('#pc'):document.createElement('canvas');if(k)c.className='xp';c.width=L.W;c.height=L.H;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,L.W,L.H);g.imageSmoothingEnabled=false;
for(let j=0;j<L.per;j++){const i=k*L.per+j;if(i>=o.n)break;const b=build(0,pr[i].payload,pr[i].flags,.3,L.cell),x=L.mg+(j%L.cols)*(L.w+L.gap),y=L.mg+Math.floor(j/L.cols)*(L.h+L.gap);g.drawImage(b.cv,x,y);
if(o.cap){let fs=Math.min(26,Math.floor(L.w/9));g.font='bold '+fs+'px sans-serif';while(g.measureText(o.texts[i]).width>L.w&&fs>10){fs--;g.font='bold '+fs+'px sans-serif'}g.fillStyle='#000';g.textAlign='center';g.textBaseline='top';g.fillText(o.texts[i],x+L.w/2,y+L.w+6)}}
if(k)pa.append(c)}
out.textContent=o.n+' Codes auf '+L.pages+' Seite(n), je '+L.mm.toFixed(0)+' mm breit, Zellen '+L.cellmm.toFixed(2)+' mm.'+minNote(L.cellmm);printNow()}catch(e){out.textContent=e.message}};
/* Selbsttest */
$('#st').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f||!gen)return;const out=$('#str');out.textContent='Prüfe …';
loadImg(f,im=>{try{const r=tryRead(im,c=>readPhoto(c)).res,same=JSON.stringify(r.payload)==JSON.stringify(gen.args[1]),cap=Math.max(1,r.ns>>1),used=r.fixed/cap;
out.textContent=!same?'Gelesen, aber es ist ein anderer Code als der erstellte.':used<.25?'Sicher lesbar. Nur '+r.fixed+' von '+cap+' reparierbaren Bytes je Block genutzt.':used<.6?'Lesbar, aber mit wenig Reserve ('+r.fixed+' von '+cap+'). Drucke etwas größer oder nimm besseres Licht.':'Nur knapp lesbar ('+r.fixed+' von '+cap+'). Drucke den Code größer.';
if(same&&used>=.25)out.textContent+=' '+hints(r.m,null).filter(t=>!t.startsWith('Eine eindeutige')).join(' ')}catch(er){out.textContent='Nicht lesbar. '+((er.hints||[]).join(' '))}},()=>{out.textContent='Das Bild konnte nicht geöffnet werden.'})};
/* Druck-Test */
const TT={GROSS:640,MITTEL:380,KLEIN:220},tby=l=>[...new TextEncoder().encode('TESTBOGEN '+l+' – Farbcode Druck-Test 1234567890')],tcell=l=>Math.max(2,Math.floor(TT[l]/(build(0,tby(l),0,.3,2).N+4)));
function sheet(){const W=1240,H=1754,c=$('#sheet');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#000';g.font='bold 36px sans-serif';g.fillText('Farbcode-Testbogen',60,90);g.font='24px sans-serif';g.fillText('In 100 % drucken (nicht auf Seite anpassen), dann den Ausdruck fotografieren.',60,135);
const put=(lab,x,y)=>{const b=build(0,tby(lab),0,.3,tcell(lab));g.imageSmoothingEnabled=false;g.drawImage(b.cv,x,y);g.fillStyle='#000';g.font='22px sans-serif';g.fillText(lab,x,y+b.cv.height+30)};
put('GROSS',300,200);put('MITTEL',100,960);put('KLEIN',700,960);
g.font='20px sans-serif';NM.forEach((n,i)=>{const x=60+i*145;g.fillStyle='rgb('+P8[i]+')';g.fillRect(x,1450,120,120);g.strokeStyle='#000';g.lineWidth=2;g.strokeRect(x,1450,120,120);g.fillStyle='#000';g.fillText(n,x,1600)});
$('#sheetBox').classList.remove('hide');$('#pr').classList.remove('hide')}
$('#mk3').onclick=sheet;$('#pr').onclick=()=>{const sh=$('#sheet'),c=$('#pc');c.width=sh.width;c.height=sh.height;c.getContext('2d').drawImage(sh,0,0);printNow()};window.addEventListener('afterprint',prClean);
const li=t=>{const l=document.createElement('li');l.textContent=t;$('#rep').append(l)};
function report(x){$('#rep').replaceChildren();const CM={GROSS:'etwa 11 cm',MITTEL:'etwa 6,5 cm',KLEIN:'etwa 3,7 cm'},ord=['GROSS','MITTEL','KLEIN'],got={};
for(const[t,r]of x.ok){const l=ord.find(o=>t.includes(o));if(l)got[l]=r}
ord.forEach(l=>{const r=got[l];li(r?l+' ('+CM[l]+'): gelesen, '+Math.round(r.m.px)+' Pixel pro Zelle, Sicherheitsnetz '+r.fixed+' von '+(r.ns>>1)+' Bytes genutzt.':l+' ('+CM[l]+'): nicht lesbar.')});
const sm=[...ord].reverse().find(l=>got[l]);li(sm?'Kleinster lesbarer Code: '+sm+'. Drucke Codes mindestens '+CM[sm]+' groß (bei 100 %).':'Kein Code war lesbar.');
if(sm){const mm=tcell(sm)/1240*210*1.25;ls.set('fc_min',{cellmm:mm,label:sm});li('Gespeichert: Zellen mindestens '+mm.toFixed(2)+' mm (mit 25 % Reserve). Die Erstellen-Seite warnt jetzt bei zu kleinem Druck.')}
const ref=got.GROSS||got.MITTEL||got.KLEIN;
if(ref){const m=ref.m;li('Farbtrennung im Ausdruck: '+Math.round(m.sep*100)+' % vom Ideal'+(m.pair?' (am engsten: '+NM[m.pair[0]]+' und '+NM[m.pair[1]]+')':'')+(m.sep<.5?'. Riskant: Prüfe Druckerfarben und Licht.':m.sep<.7?'. Geht, aber mit wenig Reserve.':'. Gut.'));
if(m.blur>.7||m.glare>.1||m.uneven>.18||m.skew>1.5)hints(m,null).forEach(t=>li('Hinweis: '+t))}
if(x.fails.length&&!(got.GROSS&&got.MITTEL&&got.KLEIN)){const f=x.fails[x.fails.length-1];hints(measure(f),f).slice(0,2).forEach(t=>li('Zum nicht lesbaren Code: '+t))}}
function diag(file){if(!file)return;$('#rep').replaceChildren();li('Werte aus …');setTimeout(()=>loadImg(file,im=>{try{report(tryRead(im,allOrThrow))}catch(e){$('#rep').replaceChildren();li('Kein Code lesbar.');(e.hints||[]).forEach(t=>li('Hinweis: '+t))}},()=>{$('#rep').replaceChildren();li('Das Bild konnte nicht geöffnet werden.')}),40)}
$('#g1').onchange=e=>{diag(e.target.files[0]);e.target.value=''};$('#g2').onchange=e=>{diag(e.target.files[0]);e.target.value=''};
drawFields();

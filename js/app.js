// CMC – lokal eingebundenes Modul. Reihenfolge siehe index.html.
/*UI*/
const $=s=>document.querySelector(s),CAM=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia),TN=TY.slice(0,5);
let gen=null,cur=null,pend=null,timer,seq=0,stream=null,stimer=null,lastHint=0,sess='',tor=false;
function tab(n){[1,2].forEach(i=>{const active=i===n;$('#p'+i).classList.toggle('hide',!active);$('#t'+i).classList.toggle('on',active);$('#t'+i).setAttribute('aria-selected',String(active))});if(n!==2)scanStop()}
[1,2].forEach(n=>$('#t'+n).onclick=()=>tab(n));
const later=()=>{clearTimeout(timer);timer=setTimeout(make,150)};
TN.forEach((t,i)=>{const o=document.createElement('option');o.value=i;o.textContent=t.n;$('#typ').append(o)});
for(const[v,t]of[['se','Serien-Etiketten (Text + Zahlen)'],['dt','Drucktest (Testbogen)']]){const o=document.createElement('option');o.value=v;o.textContent=t;$('#typ').append(o)}
function drawFields(){const md=$('#typ').value,dt=md=='dt',se=md=='se';['cf','oc'].forEach(i=>$('#'+i).classList.toggle('hide',dt||se));$('#dt').classList.toggle('hide',!dt);$('#se').classList.toggle('hide',!se);if(dt||se){$('#exp').classList.add('hide');if(se)sePreview();return}const t=TN[+$('#typ').value];$('#flds').replaceChildren(...t.f.map(([lab,kind,opt],i)=>{const w=document.createElement('div'),l=document.createElement('label');l.textContent=lab;l.htmlFor='f'+i;let el;
if(kind=='area'){el=document.createElement('textarea');el.maxLength=2000}else if(kind=='sel'){el=document.createElement('select');opt.forEach(o=>{const x=document.createElement('option');x.textContent=o;el.append(x)})}else{el=document.createElement('input');el.type=kind||'text'}
el.id='f'+i;el.addEventListener('input',later);el.addEventListener('change',later);w.append(l,el);return w}));make()}
const vals=t=>TN[t].f.map((_,i)=>($('#f'+i).value||'').replace(/\u001f/g,'').trim());
const FW=[[2,'komprimiert'],[4,'Kurzlink'],[9,'verschlüsselt']];
async function make(){if(['dt','se'].includes($('#typ').value))return;const my=++seq,t=+$('#typ').value,v=vals(t),err=check(t,v),info=$('#info'),cv=$('#orig'),em=$('#encm').value,ecc=$('#ecc').value/100;
$('#eccv').textContent=Math.round(ecc*100)+' %';$('#keybox').classList.toggle('hide',!em);$('#kl').textContent=em=='pw'?'Passwort':'Schlüssel';$('#nk').classList.toggle('hide',em!='key');$('#kcb').classList.toggle('hide',em!='key');$('#kc').classList.add('hide');$('#kfs').classList.add('hide');
$('#kn').textContent=em=='pw'?'Mindestens 6 Zeichen. Wer es nicht kennt, kann den Inhalt nicht lesen. Die App speichert es nicht.':'Ohne diesen Schlüssel kann niemand den Inhalt lesen. Gib ihn getrennt vom Code weiter. Die App speichert ihn nicht.';
const none=m=>{['orig','dl','sh','fsb','exp'].forEach(i=>$('#'+i).classList.add('hide'));info.textContent=m;gen=null};
if(err)return none(err);
const sec=em=='key'?keyBytes($('#key').value):$('#key').value;
if(em=='key'&&!sec.length)return none('Der Schlüssel ist ungültig. Er braucht 26 Zeichen (A–Z, 2–7).');
if(em=='pw'&&sec.length<6)return none('Das Passwort braucht mindestens 6 Zeichen.');
try{const p=await prepare(t,v,{enc:em,secret:sec});if(my!=seq)return;const g=build(p.type,p.payload,p.flags,ecc,14);gen=g;g.src={t,v,em};
cv.width=g.cv.width;cv.height=g.cv.height;cv.getContext('2d').drawImage(g.cv,0,0);cv.classList.remove('hide');$('#dl').classList.remove('hide');$('#fsb').classList.remove('hide');$('#sh').classList.toggle('hide',!navigator.canShare);$('#exp').classList.remove('hide');
const fw=FW.filter(([m])=>p.flags&m).map(x=>x[1]);
info.textContent=g.N+' × '+g.N+' Zellen, '+g.L+' Bytes'+(fw.length?' ('+fw.join(', ')+')':'')+', '+g.B+(g.B>1?' Blöcke':' Block')+', Sicherheitsnetz '+g.ns+' Bytes je Block. Format Version 1.';minWarn()}
catch(e){none(e.message)}}
['ecc','key'].forEach(i=>$('#'+i).addEventListener('input',later));$('#typ').onchange=drawFields;$('#encm').onchange=()=>{const v=$('#encm').value;if(v=='key')newKey();if(v=='pw')$('#key').value='';make()};
const newKey=()=>{$('#key').value=keyStr([...crypto.getRandomValues(new Uint8Array(16))])};
if(!CR){$('#encm').disabled=true}
$('#nk').onclick=()=>{newKey();make()};$('#ck').onclick=()=>navigator.clipboard&&navigator.clipboard.writeText($('#key').value);
$('#kcb').onclick=async()=>{const kb=keyBytes($('#key').value);if(!kb.length)return;const p=await prepare(5,kb,{}),g=build(5,p.payload,p.flags,.3,14),c=$('#kc');c.width=g.cv.width;c.height=g.cv.height;c.getContext('2d').drawImage(g.cv,0,0);c.classList.remove('hide');kgen=g;$('#kfs').classList.remove('hide')};
try{localStorage.removeItem('fc_h')}catch(e){}
/* Export */
function minWarn(){if(!gen)return;const cm=+$('#cm').value||5,cell=cm*10/(gen.N+4),mn=ls.get('fc_min',null);
$('#mw').textContent='Zellgröße bei '+cm+' cm: '+cell.toFixed(2)+' mm. '+(mn?(cell<mn.cellmm?'Achtung: Dein Druck-Test brauchte mindestens '+mn.cellmm.toFixed(2)+' mm. Drucke größer.':'Dein Druck-Test verlangt mindestens '+mn.cellmm.toFixed(2)+' mm. Das passt.'):'Mache den Drucktest (Erstellen, Inhalt: Drucktest), um deine Mindestgröße zu erfahren.')}
$('#cm').addEventListener('input',minWarn);
function toSvg(g,cm){const n=g.N+4,by={};g.cells.forEach(([x,y,i])=>{if(i!=1)(by[i]=by[i]||[]).push('M'+(x+2)+' '+(y+2)+'h1v1h-1z')});
return'<svg xmlns="http://www.w3.org/2000/svg" width="'+cm+'cm" height="'+cm+'cm" viewBox="0 0 '+n+' '+n+'" shape-rendering="crispEdges"><rect width="'+n+'" height="'+n+'" fill="#fff"/>'+Object.entries(by).map(([i,d])=>'<path fill="rgb('+P8[i]+')" d="'+d.join('')+'"/>').join('')+'</svg>'}
const dlFile=(n,m,x)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([x],{type:m}));a.download=n;a.click()};
$('#svg').onclick=()=>{if(!gen)return;dlFile('farbcode.svg','image/svg+xml',toSvg(gen,Math.min(19,Math.max(1,+$('#cm').value||5))))};
const prClean=()=>{document.body.classList.remove('pr');$('#pa').querySelectorAll('.xp').forEach(x=>x.remove())};
const printNow=()=>{document.body.classList.add('pr');window.print();setTimeout(prClean,120000)};
$('#lab').onclick=()=>{if(!gen)return;const cm=Math.min(19,Math.max(1,+$('#cm').value||5)),W=1240,H=1754,a=gen.args,cell=Math.max(2,Math.floor(cm*W/21/(gen.N+4))),b=build(a[0],a[1],a[2],a[3],cell),w=b.cv.width,gap=40,mg=60,cols=Math.max(1,Math.floor((W-2*mg+gap)/(w+gap))),rows=Math.max(1,Math.floor((H-2*mg+gap)/(w+gap))),n=Math.min(Math.max(1,+$('#cn').value||1),cols*rows),c=$('#pc');
c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);g.imageSmoothingEnabled=false;for(let i=0;i<n;i++)g.drawImage(b.cv,mg+(i%cols)*(w+gap),mg+Math.floor(i/cols)*(w+gap));
$('#mw').textContent='Gedruckt: '+n+' Code(s), je '+(w/W*210).toFixed(0)+' mm breit (höchstens '+cols*rows+' passen auf den Bogen).';printNow()};
function png(cb){const a=gen.args;build(a[0],a[1],a[2],a[3],28).cv.toBlob(cb,'image/png')}
$('#dl').onclick=()=>gen&&(png(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='farbcode.png';a.click()}));
$('#sh').onclick=()=>gen&&(png(b=>{const f=new File([b],'farbcode.png',{type:'image/png'});if(navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(()=>{})}));

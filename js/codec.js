// CMC – lokal eingebundenes Modul. Reihenfolge siehe index.html.
const P8=[[0,0,0],[255,255,255],[255,0,0],[0,255,0],[0,0,255],[0,255,255],[255,0,255],[255,255,0]];
const EXP=new Array(512),LOG=new Array(256);
(()=>{let x=1;for(let i=0;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=285}for(let i=255;i<512;i++)EXP[i]=EXP[i-255]})();
const gm=(a,b)=>a&&b?EXP[LOG[a]+LOG[b]]:0,gi=a=>EXP[255-LOG[a]],gd=(a,b)=>a?EXP[(LOG[a]+255-LOG[b])%255]:0;
function rsEnc(msg,ns){let g=[1];for(let i=0;i<ns;i++){const n=new Array(g.length+1).fill(0);g.forEach((c,j)=>{n[j]^=c;n[j+1]^=gm(c,EXP[i])});g=n}
const o=msg.concat(new Array(ns).fill(0));for(let i=0;i<msg.length;i++){const c=o[i];if(c)for(let j=1;j<g.length;j++)o[i+j]^=gm(g[j],c)}return msg.concat(o.slice(msg.length))}
const pe=(p,x)=>{let y=p[0];for(let i=1;i<p.length;i++)y=gm(y,x)^p[i];return y};
function rsDec(blk,ns){const m=blk.slice(),n=m.length,S=[];for(let i=0;i<ns;i++)S.push(pe(m,EXP[i]));
if(!S.some(v=>v))return[m.slice(0,n-ns),0];
let C=[1],B=[1],L=0,mm=1,b=1;
for(let k=0;k<ns;k++){let d=S[k];for(let i=1;i<=L;i++)if(i<C.length)d^=gm(C[i],S[k-i]);
if(!d){mm++;continue}
const T=C.slice(),cf=gd(d,b),sh=new Array(mm).fill(0).concat(B.map(x=>gm(cf,x))),sz=Math.max(C.length,sh.length);
C=Array.from({length:sz},(_,i)=>(C[i]||0)^(sh[i]||0));
if(2*L<=k){L=k+1-L;B=T;b=d;mm=1}else mm++}
if(2*L>ns)throw 0;
const pos=[];for(let p=0;p<n;p++){const x=EXP[(255-p)%255];let v=0,xp=1;for(const c of C){v^=gm(c,xp);xp=gm(xp,x)}if(!v)pos.push(p)}
if(pos.length!=L)throw 0;
const X=pos.map(p=>EXP[p%255]),A=[];for(let j=0;j<L;j++)A.push(X.map(x=>EXP[(LOG[x]*j)%255]).concat(S[j]));
for(let c=0;c<L;c++){let pv=-1;for(let r=c;r<L;r++)if(A[r][c]){pv=r;break}if(pv<0)throw 0;[A[c],A[pv]]=[A[pv],A[c]];
const iv=gi(A[c][c]);A[c]=A[c].map(x=>gm(iv,x));
for(let r=0;r<L;r++)if(r!=c&&A[r][c]){const f=A[r][c];A[r]=A[r].map((x,i)=>x^gm(f,A[c][i]))}}
pos.forEach((p,i)=>m[n-1-p]^=A[i][L]);
for(let i=0;i<ns;i++)if(pe(m,EXP[i]))throw 0;
return[m.slice(0,n-ns),L]}
const b2b=bs=>bs.flatMap(b=>[...Array(8)].map((_,i)=>b>>(7-i)&1));
const bits2bytes=bits=>{const r=[];for(let i=0;i<bits.length;i+=8){let v=0;for(let j=0;j<8;j++)v=v*2+(bits[i+j]||0);r.push(v)}return r};
const b2s=bits=>{const r=[];for(let i=0;i<bits.length;i+=3){let v=0;for(let j=0;j<3;j++)v=v*2+(bits[i+j]||0);r.push(v)}return r};
const s2b=s=>s.flatMap(v=>[v>>2&1,v>>1&1,v&1]);
function mask(n){let s=2024,o=[];for(let i=0;i<n;i++){s=(s^(s<<13))>>>0;s=(s^(s>>>17))>>>0;s=(s^(s<<5))>>>0;o.push((s>>>8)&7)}return o}
function ringPos(N){const a=1,b=N-2,p=[];for(let x=a;x<=b;x++)p.push([x,a]);for(let y=a+1;y<=b;y++)p.push([b,y]);for(let x=b-1;x>=a;x--)p.push([x,b]);for(let y=b-1;y>a;y--)p.push([a,y]);return p}
function framePos(N){const p=[];for(let x=0;x<N;x++)p.push([x,0],[x,N-1]);for(let y=1;y<N-1;y++)p.push([0,y],[N-1,y]);return p}
const dpos=(N,i)=>[2+i%(N-4),2+Math.floor(i/(N-4))],HC=19;
function locate(cv){const w=cv.width,h=cv.height,d=cv.getContext('2d').getImageData(0,0,w,h).data,gray=new Float32Array(w*h);
for(let i=0;i<w*h;i++)gray[i]=(d[4*i]+d[4*i+1]+d[4*i+2])/3;
const so=Float32Array.from(gray).sort(),black=so[Math.floor(.02*so.length)],paper=so[Math.floor(.99*so.length)],thr=black+.25*(paper-black),mid=black+.5*(paper-black);
const rows=new Int32Array(h),cols=new Int32Array(w);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(gray[y*w+x]<thr){rows[y]++;cols[x]++}
let y0=-1,y1=-1,x0=-1,x1=-1;for(let y=0;y<h;y++)if(rows[y]>=5){if(y0<0)y0=y;y1=y}for(let x=0;x<w;x++)if(cols[x]>=5){if(x0<0)x0=x;x1=x}
if(y0<0||x0<0)throw new Error('Kein Code gefunden.');
const S=((y1-y0+1)+(x1-x0+1))/2,br=v=>(v[0]+v[1]+v[2])/3;
const samp=(cx,cy,cell)=>{const px=Math.round(x0+(cx+.5)*cell),py=Math.round(y0+(cy+.5)*cell),r=Math.min(4,Math.max(1,Math.floor(cell*.25))),ch=[[],[],[]];
for(let y=Math.max(0,py-r);y<=py+r&&y<h;y++)for(let x=Math.max(0,px-r);x<=px+r&&x<w;x++)for(let c=0;c<3;c++)ch[c].push(d[4*(y*w+x)+c]);
return ch.map(a=>{a.sort((p,q)=>p-q);return a[a.length>>1]})};
const mean=(a,k)=>a.reduce((s,v)=>s+v[k],0)/a.length,med=(a,k)=>{const s=a.map(v=>v[k]).sort((p,q)=>p-q);return s[s.length>>1]};
const score=N=>{const c=S/N,fr=framePos(N).map(([x,y])=>samp(x,y,c)),nd=fr.filter(v=>br(v)>mid).length/fr.length,ring=ringPos(N).map(([x,y])=>samp(x,y,c));
let tot=1e-9,win=0;for(let g=0;g<7;g++){const m=ring.filter((_,i)=>i%7==g);if(!m.length)continue;for(let k=0;k<3;k++){const mu=mean(m,k);m.forEach(v=>win+=(v[k]-mu)**2)}}
for(let k=0;k<3;k++){const mu=mean(ring,k);ring.forEach(v=>tot+=(v[k]-mu)**2)}
return nd*10+win/tot+(br(ring[0])>mid?0:1)};
let N=14,bs=1e18;for(let n=14;n<130;n++){const s=score(n);if(s<bs){bs=s;N=n}}
const cell=S/N,fr=framePos(N).map(([x,y])=>samp(x,y,cell)),ring=ringPos(N).map(([x,y])=>samp(x,y,cell));
const ref=[[0,1,2].map(k=>med(fr,k))];for(let g=0;g<7;g++){const m=ring.filter((_,i)=>i%7==g);ref.push([0,1,2].map(k=>med(m,k)))}
const read=i=>{const[x,y]=dpos(N,i),c=samp(x,y,cell);let b=0,bd=1e18;for(let j=0;j<8;j++){const q=(ref[j][0]-c[0])**2+(ref[j][1]-c[1])**2+(ref[j][2]-c[2])**2;if(q<bd){bd=q;b=j}}return b};
let win=0;for(let g=0;g<7;g++){const m=ring.filter((_,i)=>i%7==g);for(let k=0;k<3;k++){const mu=mean(m,k);m.forEach(v=>win+=(v[k]-mu)**2)}}
return{N,read,fit:bs,black,paper,ref,uneven:Math.sqrt(win/(ring.length*3))/Math.max(1,paper-black)}}
const HC2=24,UT='\u001f';
const plan=(L,ns)=>{const k=255-ns,B=Math.ceil(L/k),b=Math.floor(L/B),r=L%B;return Array.from({length:B},(_,i)=>b+(i<r?1:0))};
const weave=bl=>{const mx=Math.max(...bl.map(b=>b.length)),o=[];for(let j=0;j<mx;j++)for(const b of bl)if(j<b.length)o.push(b[j]);return o};
const unweave=(by,sz,ns)=>{const bl=sz.map(()=>[]),mx=Math.max(...sz)+ns;let p=0;for(let j=0;j<mx;j++)sz.forEach((n,i)=>{if(j<n+ns&&p<by.length)bl[i].push(by[p++])});return bl};
function build(type,payload,flags,ecc,cell){const L=payload.length;if(L<1)throw new Error('Kein Inhalt.');if(L>2000)throw new Error('Zu viel Inhalt (höchstens etwa 2000 Bytes).');
const ns=Math.max(6,Math.min(100,Math.ceil(Math.min(L,160)*ecc))),sizes=plan(L,ns);let off=0;
const blocks=sizes.map(n=>{const d=payload.slice(off,off+n);off+=n;return rsEnc(d,ns)});
const plain=b2s(b2b(rsEnc([0,0x81,0],4))).concat(b2s(b2b(rsEnc([type,flags,L>>8,L&255,ns],4))),b2s(b2b(weave(blocks))));
const M=Math.max(10,Math.ceil(Math.sqrt(plain.length))),N=M+4,syms=plain.concat(new Array(M*M-plain.length).fill(0)),mk=mask(M*M);
const cv=document.createElement('canvas'),Z=(N+4)*cell;cv.width=cv.height=Z;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,Z,Z);
const cl=[],put=(x,y,c)=>{cl.push([x,y,P8.indexOf(c)]);g.fillStyle='rgb('+c+')';g.fillRect((x+2)*cell,(y+2)*cell,cell,cell)};
framePos(N).forEach(([x,y])=>put(x,y,P8[0]));ringPos(N).forEach(([x,y],j)=>put(x,y,P8[1+j%7]));
syms.forEach((v,i)=>{const[x,y]=dpos(N,i);put(x,y,P8[v^mk[i]])});
return{cv,N,ns,L,B:sizes.length,used:plain.length,total:M*M,cells:cl,args:[type,payload,flags,ecc]}}
const bad=(m,st)=>Object.assign(new Error(m),{st});
function decode(loc){const{N,read}=loc,M=N-4,mk=mask(M*M),R3=(a,n)=>{const o=[];for(let i=a;i<a+n;i++)o.push(read(i)^mk[i]);return o},dh=(a,n,k)=>{try{return rsDec(bits2bytes(s2b(R3(a,n)).slice(0,k)),4)[0]}catch(e){throw bad('Kopfzeile nicht lesbar.',2)}};
const h1=dh(0,HC,56);
if(h1[1]&0x80){const v=h1[1]&0x7f;if(v!=1)throw bad('Dieser Code gehört zur Formatversion '+v+'. Diese App kennt nur Version 1.',3);
const[type,flags,lh,ll,ns]=dh(HC,HC2,72),L=lh*256+ll;if(L<1||ns<6||ns>127)throw bad('Kein gültiger Code.',3);
const sizes=plan(L,ns),nb=L+sizes.length*ns,nc=Math.ceil(nb*8/3);if(HC+HC2+nc>M*M)throw bad('Kein gültiger Code.',3);
const by=bits2bytes(s2b(R3(HC+HC2,nc)).slice(0,nb*8)),bl=unweave(by,sizes,ns);let pay=[],fx=0;
try{bl.forEach(b=>{const[d,f]=rsDec(b,ns);pay=pay.concat(d);fx=Math.max(fx,f)})}catch(e){throw bad('Zu viele Fehler beim Lesen der Farben.',4)}
return{v:1,type,flags,payload:pay,fixed:fx,ns,B:sizes.length,N}}
const ns=h1[0]&127,n=h1[1]*256+h1[2],nb=n+ns,nc=Math.ceil(nb*8/3);
if(h1[0]>>7||HC+nc>M*M)throw bad('Kein gültiger 8-Farben-Code.',3);
let r;try{r=rsDec(bits2bytes(s2b(R3(HC,nc)).slice(0,nb*8)),ns)}catch(e){throw bad('Zu viele Fehler beim Lesen der Farben.',4)}
return{v:0,type:0,flags:0,payload:r[0],fixed:r[1],ns,B:1,N}}
const B32='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567',CR=!!(globalThis.crypto&&crypto.subtle);
const keyStr=b=>{const bits=b.flatMap(x=>[...Array(8)].map((_,i)=>x>>(7-i)&1));let s='';for(let i=0;i<bits.length;i+=5){let v=0;for(let j=0;j<5;j++)v=v*2+(bits[i+j]||0);s+=B32[v]}return s.match(/.{1,5}/g).join('-')};
const keyBytes=s=>{const bits=[];for(const c of s.toUpperCase().replace(/[^A-Z2-7]/g,'')){const v=B32.indexOf(c);for(let j=4;j>=0;j--)bits.push(v>>j&1)}return bits.length<128?[]:bits2bytes(bits.slice(0,128))};
const ck=b=>crypto.subtle.importKey('raw',new Uint8Array(b),'AES-GCM',false,['encrypt','decrypt']);
const CS=typeof CompressionStream!='undefined';
async function pipe(by,m){const st=new Blob([new Uint8Array(by)]).stream().pipeThrough(m=='c'?new CompressionStream('deflate-raw'):new DecompressionStream('deflate-raw')),b=await new Response(st).arrayBuffer();if(b.byteLength>100000)throw new Error('zu groß');return[...new Uint8Array(b)]}
const LP=['https://www.','https://','http://www.','http://'];
const packLink=u=>{const i=LP.findIndex(p=>u.startsWith(p));return i<0?null:[i,...new TextEncoder().encode(u.slice(LP[i].length))]};
const unpackLink=by=>LP[by[0]]+new TextDecoder().decode(new Uint8Array(by.slice(1)));
async function aesKey(sec,mode,salt){if(mode=='pw'){const b=await crypto.subtle.importKey('raw',new TextEncoder().encode(sec),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:new Uint8Array(salt),iterations:150000,hash:'SHA-256'},b,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}return ck(sec)}
async function seal(by,mode,sec){const salt=mode=='pw'?[...crypto.getRandomValues(new Uint8Array(16))]:[],iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await aesKey(sec,mode,salt),new Uint8Array(by)));return[...salt,...iv,...ct]}
async function unseal(by,mode,sec){const sl=mode=='pw'?16:0,u=new Uint8Array(by);return[...new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(sl,sl+12)},await aesKey(sec,mode,[...u.slice(0,sl)]),u.slice(sl+12)))]}
const ls={get:(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
/* Flags: 1 Schlüssel, 2 komprimiert, 4 Kurzlink, 8 Passwort (16 war eine Signatur und wird nicht mehr unterstützt) */
async function prepare(t,v,o){let by=t==5?v:packF(t,v),fl=0;
if(t==1){const pk=packLink(v[0]);if(pk){by=pk;fl|=4}}
if(CS&&by.length>24){try{const c=await pipe(by,'c');if(c.length<by.length-2){by=c;fl|=2}}catch(e){}}
if(o.enc=='key'){by=await seal(by,'key',o.secret);fl|=1}else if(o.enc=='pw'){by=await seal(by,'pw',o.secret);fl|=8}
return{type:t,payload:by,flags:fl}}
async function unpack(res,sec){let by=res.payload.slice(),fl=res.flags,out={type:res.type,sig:null};
if(fl&16){by=by.slice(129);out.sigSkipped=true}
if(fl&9){if(sec==null||sec.length==0)return Object.assign(out,{need:fl&8?'pw':'key'});by=await unseal(by,fl&8?'pw':'key',sec)}
if(fl&2)by=await pipe(by,'d');
if((fl&4)&&res.type==1)by=[...new TextEncoder().encode(unpackLink(by))];
out.bytes=by;return out}
const TY=[{n:'Text',f:[['Text','area']]},{n:'Link',f:[['Adresse (https://…)','url']]},{n:'WLAN',f:[['Netzwerkname'],['Passwort'],['Sicherheit','sel',['WPA','WEP','offen']]]},{n:'Kontakt',f:[['Name'],['Telefon','tel'],['E-Mail','email']]},{n:'Termin',f:[['Titel'],['Beginn','datetime-local'],['Ort']]},{n:'Schlüssel',f:[]}];
function check(t,v){if(t==0)return v[0]?'':'Tippe einen Text ein.';
if(t==1){try{if(!/^https?:$/.test(new URL(v[0]).protocol))throw 0}catch(e){return'Bitte eine gültige Adresse mit https:// eingeben.'}return''}
if(t==2)return!v[0]?'Der Netzwerkname fehlt.':(v[2]!='offen'&&!v[1])?'Das Passwort fehlt (oder wähle „offen“).':'';
if(t==3)return!v[0]?'Der Name fehlt.':(!v[1]&&!v[2])?'Gib Telefon oder E-Mail an.':(v[1]&&!/^[+()\d\s\/-]{3,}$/.test(v[1]))?'Die Telefonnummer sieht ungültig aus.':(v[2]&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v[2]))?'Die E-Mail-Adresse sieht ungültig aus.':'';
if(t==4)return!v[0]?'Der Titel fehlt.':(!v[1]||isNaN(new Date(v[1])))?'Bitte Datum und Uhrzeit wählen.':'';return''}
const packF=(t,v)=>[...new TextEncoder().encode(t==0?v[0]:v.join(UT))];

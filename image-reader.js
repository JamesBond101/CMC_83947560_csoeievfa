// CMC – lokal eingebundenes Modul. Reihenfolge siehe index.html.
/*FOTO*/
function otsu(g){const h=new Float64Array(256);for(let i=0;i<g.length;i++)h[g[i]|0]++;let tot=g.length,sum=0;for(let i=0;i<256;i++)sum+=i*h[i];
let wb=0,sb=0,best=0,t=128;for(let i=0;i<256;i++){wb+=h[i];if(!wb)continue;const wf=tot-wb;if(!wf)break;sb+=i*h[i];const mb=sb/wb,mf=(sum-sb)/wf,v=wb*wf*(mb-mf)**2;if(v>best){best=v;t=i}}return t}
function findQuads(g,w,h,t){const m=new Uint8Array(w*h);for(let i=0;i<w*h;i++)m[i]=g[i]<t?1:0;
const lab=new Uint8Array(w*h),st=new Int32Array(w*h),out=[];
for(let s=0;s<w*h;s++){if(!m[s]||lab[s])continue;let sp=0,cnt=0,x0=w,x1=0,y0=h,y1=0,mnS=1e9,mxS=-1e9,mnD=1e9,mxD=-1e9;const P=[null,null,null,null];
st[sp++]=s;lab[s]=1;
while(sp){const p=st[--sp],x=p%w,y=(p/w)|0;cnt++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
const su=x+y,df=x-y;if(su<mnS){mnS=su;P[0]=[x,y]}if(df>mxD){mxD=df;P[1]=[x,y]}if(su>mxS){mxS=su;P[2]=[x,y]}if(df<mnD){mnD=df;P[3]=[x,y]}
if(x>0&&m[p-1]&&!lab[p-1]){lab[p-1]=1;st[sp++]=p-1}if(x<w-1&&m[p+1]&&!lab[p+1]){lab[p+1]=1;st[sp++]=p+1}
if(y>0&&m[p-w]&&!lab[p-w]){lab[p-w]=1;st[sp++]=p-w}if(y<h-1&&m[p+w]&&!lab[p+w]){lab[p+w]=1;st[sp++]=p+w}}
const bw=x1-x0+1,bh=y1-y0+1,asp=bw/bh,fill=cnt/(bw*bh);if(bw<28||bh<28||fill>.82||asp<.5||asp>2)continue;out.push({a:bw*bh,P,e:x0<=1||y0<=1||x1>=w-2||y1>=h-2})}
return out.sort((a,b)=>b.a-a.a).slice(0,5).map(o=>{o.P.edge=o.e;return o.P})}
function homog(dst,src){const A=[];dst.forEach(([u,v],i)=>{const[x,y]=src[i];A.push([u,v,1,0,0,0,-u*x,-v*x,x],[0,0,0,u,v,1,-u*y,-v*y,y])});
for(let c=0;c<8;c++){let p=c;for(let r=c+1;r<8;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];
for(let r=0;r<8;r++)if(r!=c){const f=A[r][c]/A[c][c];for(let k=c;k<9;k++)A[r][k]-=f*A[c][k]}}
return A.map((r,i)=>r[8]/r[i])}
const R=900,MG=40;
function warp(cv,q){const w=cv.width,h=cv.height,sd=cv.getContext('2d').getImageData(0,0,w,h).data,S=R-2*MG;
const H=homog([[MG,MG],[MG+S,MG],[MG+S,MG+S],[MG,MG+S]],q),o=document.createElement('canvas');o.width=o.height=R;const g=o.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,R,R);
const im=g.getImageData(0,0,R,R),d=im.data;
for(let v=MG-2;v<MG+S+2;v++)for(let u=MG-2;u<MG+S+2;u++){const z=H[6]*u+H[7]*v+1,x=(H[0]*u+H[1]*v+H[2])/z,y=(H[3]*u+H[4]*v+H[5])/z;
if(x<0||y<0||x>=w-1||y>=h-1)continue;const xi=x|0,yi=y|0,fx=x-xi,fy=y-yi,i=4*(yi*w+xi),j=4*(v*R+u);
for(let c=0;c<3;c++)d[j+c]=(sd[i+c]*(1-fx)+sd[i+4+c]*fx)*(1-fy)+(sd[i+4*w+c]*(1-fx)+sd[i+4*w+4+c]*fx)*fy}
g.putImageData(im,0,0);return o}
function rot90(cv){const o=document.createElement('canvas');o.width=o.height=R;const g=o.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,R,R);
const a=cv.getContext('2d').getImageData(0,0,R,R).data,im=g.getImageData(0,0,R,R),b=im.data;
for(let y=0;y<R;y++)for(let x=0;x<R;x++){const i=4*(y*R+x),j=4*(x*R+(R-1-y));b[j]=a[i];b[j+1]=a[i+1];b[j+2]=a[i+2];b[j+3]=255}
g.putImageData(im,0,0);return o}
const NM=['Schwarz','Weiß','Rot','Grün','Blau','Cyan','Magenta','Gelb'];
function edgeP(cv,q,cp){const w=cv.width,h=cv.height,d=cv.getContext('2d').getImageData(0,0,w,h).data,L=Math.max(6,Math.round(cp*.8)),G=j=>(d[j]+d[j+1]+d[j+2])/3;let tot=0,cnt=0;
const px=(x,y)=>{if(x<0||y<0||x>=w-1||y>=h-1)return null;const xi=x|0,yi=y|0,fx=x-xi,fy=y-yi,i=4*(yi*w+xi);return(G(i)*(1-fx)+G(i+4)*fx)*(1-fy)+(G(i+4*w)*(1-fx)+G(i+4*w+4)*fx)*fy};
const cx=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,cy=(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4;
for(let s=0;s<4;s++){const A=q[s],B=q[(s+1)%4],dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy);if(len<10)continue;let nx=dy/len,ny=-dx/len;if((A[0]-cx)*nx+(A[1]-cy)*ny<0){nx=-nx;ny=-ny}
const p=new Float32Array(2*L+1);let n=0,bad=false;for(let t=.2;t<=.8&&!bad;t+=.02){n++;for(let k=-L;k<=L;k++){const v=px(A[0]+dx*t-nx*k,A[1]+dy*t-ny*k);if(v==null){bad=true;break}p[k+L]+=v}}
if(bad)continue;let lo=1e9,hi=-1e9;for(let k=0;k<p.length;k++){p[k]/=n;lo=Math.min(lo,p[k]);hi=Math.max(hi,p[k])}if(hi-lo<20)continue;
let a=-1,b=-1;for(let k=0;k<p.length;k++){const v=(p[k]-lo)/(hi-lo);if(a<0&&v<.9)a=k;if(v<.1){b=k;break}}if(a>=0&&b>=0){tot+=b-a;cnt++}}
return cnt?tot/cnt/cp:null}
function measure(a){const m={},q=a.q;
if(q){const D=(i,j)=>Math.hypot(q[i][0]-q[j][0],q[i][1]-q[j][1]),sd=[D(0,1),D(1,2),D(2,3),D(3,0)];m.side=sd.reduce((x,y)=>x+y)/4;m.skew=Math.max(...sd)/Math.max(1,Math.min(...sd));m.edge=!!q.edge}
const l=a.loc;if(l){m.N=l.N;m.fit=l.fit;m.px=m.side/l.N;{const M=l.N-4,wh=new Uint8Array(M*M),seen=new Uint8Array(M*M);for(let i=0;i<M*M;i++)wh[i]=l.read(i)==1?1:0;let big=0;for(let i=0;i<M*M;i++){if(!wh[i]||seen[i])continue;let c=0;const st=[i];seen[i]=1;while(st.length){const p=st.pop();c++;const x=p%M,y=(p/M)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=M||Y>=M)continue;const q=Y*M+X;if(wh[q]&&!seen[q]){seen[q]=1;st.push(q)}}}if(c>big)big=c}m.glare=big/(M*M)}{const G=v=>(v[0]+v[1]+v[2])/3;m.paper=G(l.ref[1]);m.contrast=G(l.ref[1])-G(l.ref[0])}m.uneven=l.uneven;
let md=1e9,pr=null;for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const dd=Math.hypot(l.ref[i][0]-l.ref[j][0],l.ref[i][1]-l.ref[j][1],l.ref[i][2]-l.ref[j][2]);if(dd<md){md=dd;pr=[i,j]}}
m.sep=md/Math.max(1,m.contrast);m.pair=pr;if(q&&a.cv)m.blur=edgeP(a.cv,q,m.px)}
return m}
function hints(m,dg){const H=[];
if(m.edge)H.push('Der Code ist wahrscheinlich am Bildrand abgeschnitten. Halte ihn ganz mit weißem Rand ins Bild.');
else if(m.fit>1)H.push('Im gefundenen Bereich ist kein Farbcode zu erkennen. Vielleicht ist es ein anderer dunkler Rahmen, oder der Code ist zu klein.');
else{
if(m.px&&m.px<5)H.push('Der Code ist im Bild sehr klein (etwa '+Math.round(m.px)+' Pixel pro Zelle). Gehe näher heran.');
else{const unsh=m.blur!=null&&m.blur>.7;
if(unsh)H.push('Das Bild ist wahrscheinlich unscharf oder verwackelt. Halte die Kamera ruhig und lass sie scharf stellen.');
if(m.glare>.1)H.push('Auf dem Code liegt wahrscheinlich eine Spiegelung (ein großer heller Fleck). Kippe das Papier oder Handy leicht, bis sie weg ist.');
if(!unsh&&m.contrast!=null&&(m.contrast<110||m.paper<120))H.push('Das Bild ist wahrscheinlich zu dunkel oder kontrastarm. Nimm es mit mehr Licht auf.');
if(m.sep!=null&&m.sep<.5&&m.pair)H.push('Die Farben '+NM[m.pair[0]]+' und '+NM[m.pair[1]]+' sind im Bild schwer zu unterscheiden. Besseres, neutrales Licht kann helfen.');
if(m.uneven>.18)H.push('Möglicherweise ist das Licht ungleichmäßig. Beleuchte den Code gleichmäßig, ohne Schatten.');
if(m.skew>1.5)H.push('Der Code ist sehr schräg fotografiert. Halte die Kamera möglichst gerade über den Code.')}}
if(dg&&dg.stage==0&&dg.gc<90)H.push('Das ganze Bild hat wenig Kontrast. Wahrscheinlich ist es zu dunkel.');
if(dg&&dg.stage==3)H.push('Der Code wurde gelesen, ist aber kein 8-Farben-Code dieser App (vielleicht ein älterer Testcode).');
if(!H.length)H.push(dg&&dg.stage==0?'Es wurde kein Rahmen erkannt. Ist der ganze Code samt weißem Rand im Bild, groß genug, und der Hintergrund hell genug?':'Eine eindeutige Ursache ließ sich nicht feststellen. Versuche: näher heran, gerade von oben, mehr Licht, ruhig halten.');
return H.slice(0,3)}
const MSG=['Kein Code im Bild gefunden.','Ein Rahmen wurde gefunden, aber das Raster ließ sich nicht lesen.'];
function readPhoto(cv,fast){const w=cv.width,h=cv.height,d=cv.getContext('2d').getImageData(0,0,w,h).data,g=new Uint8Array(w*h),hs=new Uint32Array(256);
for(let i=0;i<w*h;i++){g[i]=d[4*i]*.3+d[4*i+1]*.59+d[4*i+2]*.11;hs[g[i]]++}
const pc=p=>{let s=0;for(let i=0;i<256;i++){s+=hs[i];if(s>=p*w*h)return i}return 255};
const t0=otsu(g),dg={stage:0,w,h,gc:pc(.99)-pc(.02)};
for(const f of fast?[1]:[1,.8,1.2])for(const q of findQuads(g,w,h,t0*f).slice(0,fast?2:5)){let rc;try{rc=warp(cv,q)}catch(e){continue}
if(dg.stage<1)dg.stage=1;
for(let r=0;r<4;r++){let loc=null;try{loc=locate(rc);const res=decode(loc);res.m=measure({q,loc,rc,cv});res.q=q;return{res,rc}}
catch(e){const st=e.st||1;if(st>=dg.stage)Object.assign(dg,{stage:st,q,loc,rc,err:e,cv})}
rc=rot90(rc)}}
const m=dg.q?measure(dg):{},e=new Error(dg.stage>=2?dg.err.message:MSG[dg.stage]);e.stage=dg.stage;e.hints=hints(m,dg);e.m=m;e.q=dg.q;throw e}
const txt=r=>new TextDecoder().decode(new Uint8Array(r.payload));
function readAll(cv){const w=cv.width,h=cv.height,d=cv.getContext('2d').getImageData(0,0,w,h).data,g=new Uint8Array(w*h);
for(let i=0;i<w*h;i++)g[i]=d[4*i]*.3+d[4*i+1]*.59+d[4*i+2]*.11;
const t0=otsu(g),ok=new Map();let fails=[];
for(const f of [1,.8,1.2]){if(ok.size>=3)break;fails=[];for(const q of findQuads(g,w,h,t0*f)){let rc;try{rc=warp(cv,q)}catch(e){continue}
const dg={stage:1,w,h,gc:0};let hit=false;
for(let r=0;r<4&&!hit;r++){try{const loc=locate(rc),res=decode(loc);res.m=measure({q,loc,rc,cv});if(!ok.has(txt(res)))ok.set(txt(res),res);hit=true}
catch(e){const st=e.st||1;if(st>=dg.stage)Object.assign(dg,{stage:st,q,loc:null,rc,err:e,cv})}rc=rot90(rc)}
if(!hit&&dg.q)fails.push(dg)}}
return{ok,fails}}

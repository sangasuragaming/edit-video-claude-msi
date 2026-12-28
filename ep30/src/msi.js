// The low-poly 3D model of Masjid Saujana Impian supplied for this episode (Masjid_Saujana_Impian_3D.html).
// The geometry below is that model, copied as it is; only the wrapper at the end is new. Unit = metre. x-: parking and porch, x+: school, z+: mihrab and main road.
import { THREE } from '../../src/lib.js';
const C={ // [warna, kasar, logam]
 roof:['#b4584f',.85],ridge:['#e2a596',.8],roofD:['#8f3b4b',.8],roofM:['#ac5b66',.8],roofO:['#cf6a48',.8],
 cream:['#f6e3c0',.9],peach:['#e9ad78',.9],drum:['#f3dcc8',.9],white:['#f7f5f0',.8],grey:['#c9cdd2',.9],
 gold:['#eebb3e',.36,.18],goldL:['#fdf0c0',.5,.05],green:['#5fa58a',.6],glass:['#3d4452',.35],cglass:['#333a48',.3],dark:['#3a3034',.95],
 asph:['#9a9ca3',1],lane:['#8b8d95',1],road:['#6a6d77',1],way:['#747884',1],zinc:['#b9c0c6',.55],line:['#f4f4f0',1],yell:['#f0bd45',1],
 grass:['#86b35a',1],grassD:['#6f9f4c',1],soil:['#a9805a',1],soilD:['#8a6547',1],
 leaf:['#5a9447',1],leafL:['#7bb254',1],leafD:['#437a3d',1],trunk:['#8a6a4c',1],
 tank:['#2f3238',.6],solar:['#27365c',.35],red:['#c23b3b',.5],silver:['#cfd4da',.45],black:['#2e3138',.45],tile:['#cf8a56',.9],star:['#1f5a5c',.8],blue:['#3c6fb4',.7]};
function buildMSI(T){
 const B={},V=(x,y,z)=>new T.Vector3(x,y,z);
 const tri=(k,a,b,c)=>{const n=b.clone().sub(a).cross(c.clone().sub(a));if(n.length()<1e-5)return;n.normalize();
  const o=B[k]||(B[k]={p:[],n:[]});for(const v of[a,b,c]){o.p.push(v.x,v.y,v.z);o.n.push(n.x,n.y,n.z)}};
 const face=(k,ps,ctr)=>{for(let i=1;i<ps.length-1;i++){let a=ps[0],b=ps[i],c=ps[i+1];const n=b.clone().sub(a).cross(c.clone().sub(a));
  if(ctr&&n.dot(a.clone().add(b).add(c).divideScalar(3).sub(ctr))<0)[b,c]=[c,b];tri(k,a,b,c)}};
 const geo=(k,g,m)=>{g=g.index?g.toNonIndexed():g;if(m)g.applyMatrix4(m);const p=g.attributes.position;
  for(let i=0;i<p.count;i+=3)tri(k,...[0,1,2].map(j=>V(p.getX(i+j),p.getY(i+j),p.getZ(i+j))))};
 // hull antara dua segi empat [x0,x1,z0,z1]
 const loft=(k,a,y0,b,y1,kt)=>{const q=(r,y)=>[V(r[0],y,r[2]),V(r[1],y,r[2]),V(r[1],y,r[3]),V(r[0],y,r[3])],l=q(a,y0),u=q(b,y1);
  const c=V(0,0,0);[...l,...u].forEach(v=>c.add(v));c.divideScalar(8);
  for(let i=0;i<4;i++){const j=(i+1)%4;face(k,[l[i],l[j],u[j],u[i]],c)}face(kt||k,u,c);face(k,l,c)};
 const box=(k,x0,x1,y0,y1,z0,z1)=>loft(k,[x0,x1,z0,z1],y0,[x0,x1,z0,z1],y1);
 const prism=(k,pts,y0,y1,kt)=>{const n=pts.length,c=V(0,(y0+y1)/2,0);pts.forEach(p=>{c.x+=p[0]/n;c.z+=p[1]/n});
  pts.forEach((p,i)=>{const q=pts[(i+1)%n];face(k,[V(p[0],y0,p[1]),V(q[0],y0,q[1]),V(q[0],y1,q[1]),V(p[0],y1,p[1])],c)});
  face(kt||k,pts.map(p=>V(p[0],y1,p[1])),c)};
 const beam=(k,a,b,w,h)=>{const d=b.clone().sub(a),L=d.length(),m=new T.Matrix4().lookAt(a,b,V(0,1,0));m.setPosition(a.clone().add(b).multiplyScalar(.5));geo(k,new T.BoxGeometry(w,h||w,L),m)};
 const cyl=(k,r1,r0,h,n,x,y,z,rot)=>{const g=new T.CylinderGeometry(r1,r0,h,n);if(rot)g.rotateY(rot);g.translate(x,y+h/2,z);geo(k,g)};
 const R=(x,y,z,ry)=>new T.Matrix4().makeRotationY(ry).setPosition(x,y,z);
 const arch=(w,h)=>{const s=new T.Shape(),r=w/2;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,Math.PI,false);s.lineTo(-r,0);return new T.ShapeGeometry(s,5)};
 // tingkap melengkung: arah ry, bingkai putih
 const win=(x,y,z,ry,w,h,k,fr)=>{const o=(d)=>[x+Math.sin(ry)*d,z+Math.cos(ry)*d];let p=o(.04);
  geo(fr||'white',arch(w+.36,h+.24),R(p[0],y-.1,p[1],ry));p=o(.09);geo(k||'glass',arch(w,h),R(p[0],y,p[1],ry));
  p=o(.13);const m=R(p[0],y,p[1],ry);geo(fr||'white',new T.PlaneGeometry(.1,h).translate(0,h/2,0),m);geo(fr||'white',new T.PlaneGeometry(w,.1).translate(0,h*.52,0),m)};
 // bumbung limas dengan perabung cerah
 const hip=(a,y0,b,y1,k)=>{k=k||'roof';box('peach',a[0]+.25,a[1]-.25,y0-.32,y0,a[2]+.25,a[3]-.25);loft(k,a,y0,b,y1);
  [[0,2],[1,2],[1,3],[0,3]].forEach(([i,j])=>beam('ridge',V(a[i],y0+.06,a[j]),V(b[i],y1+.06,b[j]),.34,.22));
  if(b[0]===b[1]||b[2]===b[3])beam('ridge',V(b[0],y1+.08,b[2]),V(b[1],y1+.08,b[3]),.38,.24)};

/* ---- tapak ---- */
 const rr=(x0,x1,z0,z1,r)=>{const o=[];[[x1-r,z1-r,0],[x0+r,z1-r,1],[x0+r,z0+r,2],[x1-r,z0+r,3]].forEach(([x,z,q])=>{for(let i=0;i<=4;i++){const t=(q+i/4)*Math.PI/2;o.push([x+r*Math.cos(t),z+r*Math.sin(t)])}});return o};
 prism('soil',rr(-82,66,-66,49,5),-3.2,-.55);prism('soilD',rr(-79,63,-63,46,5),-5.4,-3.2);prism('grass',rr(-82,66,-66,49,5),-.55,0);
 const UP=V(0,-900,0),pad=(k,pts,y)=>T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(p[0],p[1])),[]).forEach(t=>face(k,t.map(i=>V(pts[i][0],y,pts[i][1])),UP));
 const as=[[-66,-46.6],[-30,-46.6],[-29,-45.2],[46,-45.2],[46,-36],[40,-36],[40,20.5],[31.4,21.5],[31.4,28.8],[24.8,28.8],[24.8,11],[15,11],[15,15],[-15,15],[-15,13.4],[-21,14],[-23.5,19.4]];
 for(let i=1;i<=8;i++){const t=i/8;as.push([(1-t)**2*-23.5+2*t*(1-t)*-59+t*t*-63,(1-t)**2*19.4+2*t*(1-t)*17+t*t*-6])}as.push([-64.5,-20],[-66,-32]);
 pad('asph',as,.12);box('lane',39,64,0,.13,-37,20);
 box('grassD',33.4,38.8,.12,.42,-30,-12);box('grassD',33.4,38.8,.12,.42,-7,11);
 for(const q of[-1,1])box('grassD',Math.min(q*4.7,q*16.4),Math.max(q*4.7,q*16.4),.12,.34,-37.8,-35.6);
 const ln=(x0,x1,z0,z1)=>box('line',x0,x1,.12,.17,z0,z1);
 for(const cx of[-51.5,-35.5]){ln(cx-.08,cx+.08,-29,6);for(let z=-29;z<=6.1;z+=2.9)ln(cx-5,cx+5,z-.08,z+.08)}
 for(let z=-34;z<10;z+=2.85)ln(29.9,33.2,z,z+.16);

 /* ---- jalan sehala: pintu masuk, belakang masjid, sisi sekolah, depan mihrab, parkir ---- */
 const way=(pts,w)=>{const c=new T.CatmullRomCurve3(pts.map(p=>V(p[0],0,p[1])),false,'centripetal'),n=90,at=(i,o,y)=>{const p=c.getPointAt(i/n),t=c.getTangentAt(i/n);return V(p.x-t.z*o,y,p.z+t.x*o)};
  const strip=(k,a,b,y)=>{for(let i=0;i<n;i++)face(k,[at(i,a,y),at(i+1,a,y),at(i+1,b,y),at(i,b,y)],UP)};strip('way',-w/2,w/2,.17);for(const q of[-1,1])strip('line',q*(w/2-.2),q*(w/2-.38),.21);return c};
 const arrow=(x,z,dx,dz,L=5.4)=>{const l=Math.hypot(dx,dz);dx/=l;dz/=l;const q=(f,o)=>V(x+dx*f-dz*o,.24,z+dz*f+dx*o);face('line',[q(-L/2,-.27),q(L*.1,-.27),q(L*.1,.27),q(-L/2,.27)],UP);face('line',[q(L*.08,-1.05),q(L/2,0),q(L*.08,1.05)],UP)};
 const wayA=way([[-81.8,-35],[-66,-36.4],[-50,-38.4],[-28,-41],[0,-41.7],[17,-41.5],[24,-39.4],[26.9,-34],[27,-24],[27,-4],[26.9,6]],5.2),wayB=way([[27,2],[26.2,9.5],[21.5,16],[12.5,20.6],[2,22.9],[-8,22.3],[-17,19.4],[-25,15.6],[-35,11.6]],4.4);
 const flow=(c,us,L)=>{for(const u of us){const p=c.getPointAt(u),t=c.getTangentAt(u);arrow(p.x,p.z,t.x,t.z,L)}};flow(wayA,[.17,.3,.43,.56,.78,.93]);flow(wayB,[.27,.45,.62,.92],4.6);
 // bonggol belang kuning putih, seperti dalam gambar dron
 const bump=(x,z,dx,dz,w)=>{const l=Math.hypot(dx,dz);dx/=l;dz/=l;for(let i=0;i<6;i++){const a=-w/2+i*w/6,b=a+w/6,q=(f,o)=>V(x+dx*f-dz*o,.3,z+dz*f+dx*o);face(i%2?'yell':'line',[q(-.75,a),q(.75,a),q(.75,b),q(-.75,b)],UP)}};
 bump(-74.5,-35.6,1,-.08,5);bump(-21.2,17.4,-1,-.5,4.2);
 // jalan besar dan longkang
 box('road',-82,66,-.05,.1,36.2,48.2);for(let x=-78;x<64;x+=4.4)loft('yell',[x,x+.8,37.2,41.8],.1,[x,x+.8,37.2,41.8],.14);
 for(let x=-77;x<62;x+=9)ln(x,x+4,44.8,45.05);box('road',25.6,30.6,0,.14,28.6,36.3);box('dark',-81,25,0,.06,32.4,33.1);box('dark',31.2,65,0,.06,32.4,33.1);
 // pagar
 const fence=(x0,x1,z)=>{box('cream',x0,x1,0,.75,z-.15,z+.15);box('trunk',x0,x1,1.0,1.65,z-.06,z+.06);for(let x=x0;x<=x1+.1;x+=(x1-x0)/Math.round((x1-x0)/3.7)){box('peach',x-.3,x+.3,0,2,z-.3,z+.3);box('cream',x-.38,x+.38,2,2.2,z-.38,z+.38)}};
 fence(-48,24.4,29);fence(31.8,64,29);fence(-28,46,-55.6);
 for(let x=-44;x<22;x+=5.2)geo('leaf',new T.IcosahedronGeometry(.95,0).translate(x,.75,27.4+(x%3)*.1));

 /* ---- pintu masuk utama ---- */
 {const X=-66.4,post=(z,h)=>{box('peach',X-.55,X+.55,0,h,z-.55,z+.55);box('cream',X-.68,X+.68,h,h+.28,z-.68,z+.68)};post(-40.2,3);post(-32.4,3);
  // pagar gelangsar dalam keadaan terbuka
  box('dark',X-.1,X+.1,.12,.2,-40.2,-32.4);for(let i=0;i<7;i++)box('white',X+.7,X+.84,.5+i*.3,.68+i*.3,-47.4,-40.6);for(const z of[-47.4,-44,-40.7])box('peach',X+.68,X+.9,.2,2.6,z-.1,z+.1);
  box('cream',X-.2,X+.2,0,2.1,-48,-40.7);post(-48,2.3);box('cream',X-.2,X+.2,0,2.1,-31.9,-27.6);post(-27.4,2.3)}

 /* ---- deretan kedai di sebelah pintu masuk ---- */
 {hip([-63.4,-50.4,-55.6,-45.4],3.6,[-59.5,-54.5,-51.5,-51.5],5.9);for(const x of[-62.6,-57,-51.2])for(const z of[-46.2,-54.8])box('cream',x-.28,x+.28,0,3.5,z-.28,z+.28);box('dark',-62.4,-51.4,.1,3.3,-55,-54.4);box('tile',-63,-50.6,0,.16,-55.4,-45.7);
  box('cream',-50.4,-31.6,0,3.7,-57.6,-49.4);loft('roofD',[-51,-31,-58.6,-52.4],4.4,[-51,-31,-56,-55.8],6);box('cream',-51,-31,3.6,4.5,-58.2,-52.6);
  for(const[y,o,k]of[[0,-90,'roof'],[-.14,90,'dark']])face(k,[V(-50.8,4.3+y,-52.5),V(-31,4.3+y,-52.5),V(-31,3.1+y,-46.6),V(-50.8,3.1+y,-46.6)],V(-40,o,-49));
  for(let i=0;i<5;i++){const x=-49.8+i*3.7;box(['roofO','white','blue','yell','white'][i],x,x+3.2,2.35,2.95,-49.4,-49.2);box('glass',x+.1,x+3.1,.2,2.3,-49.4,-49.3)}for(let i=0;i<=5;i++){const x=-50+i*3.7;box('cream',x-.12,x+.12,0,3.1,-46.9,-46.7)}
  for(let i=0;i<8;i++)ln(-49.8+i*2.7,-49.64+i*2.7,-46.2,-42.6-i*.12)}

 /* ---- stor MSI (dua bangunan) ---- */
 {hip([-25.6,-5.8,-53.6,-45.2],3.5,[-21.5,-9.8,-49.4,-49.4],5.7);box('cream',-24.8,-15.6,0,3.3,-52.9,-46);box('peach',-24.95,-15.5,0,1.1,-53,-45.9);box('cream',-15.6,-6.5,0,3.3,-52.9,-52.6);box('dark',-15.6,-6.5,.1,3.2,-52.6,-52.4);
  for(const x of[-23.6,-20.3])box('white',x,x+2.6,.12,2.6,-45.95,-45.84);for(const x of[-15.4,-11,-6.7])box('peach',x-.28,x+.28,0,3.4,-46.4,-45.9);
  for(const[y,o,k]of[[0,-90,'roofO'],[-.06,90,'dark']])face(k,[V(-24.6,3+y,-46),V(-19,3+y,-46),V(-19,2.5+y,-44.6),V(-24.6,2.5+y,-44.6)],V(-22,o,-45));
  box('cream',-28.3,-26.2,0,2.5,-50.6,-47.6);loft('roof',[-28.6,-26,-50.9,-47.3],2.5,[-28.6,-26,-50.9,-50.7],3.1);box('blue',-27.9,-26.6,.1,2.1,-47.6,-47.5);
  box('zinc',-4.6,8.6,0,2.9,-51,-46);loft('roof',[-5.2,9.2,-51.7,-45],2.95,[-5.2,9.2,-51.7,-51.5],4.3);box('dark',-4.3,.4,.15,2.7,-46.05,-45.9);for(let i=0;i<=4;i++)box('zinc',-4.35+i*1.17,-4.25+i*1.17,.15,2.7,-45.95,-45.84);for(const x of[3,5.8])box('white',x,x+.08,.1,2.8,-46.02,-45.9)}

 /* ---- dewan utama ---- */
 box('cream',-14.6,14.6,0,4.5,-18,16.6);box('peach',-14.75,14.75,0,1.55,-18,16.75);
 hip([-16.2,16.2,-18.4,18],4.6,[-10.4,10.4,-10.6,10.6],7.7);
 box('cream',-10.4,10.4,6.9,9.6,-10.6,10.6);
 for(const s of[-1,1]){for(let i=0;i<3;i++){win(s*(4.4+i*1.75),7.85,10.6,0,.85,1.35);win(s*(4.4+i*1.75),7.85,-10.6,Math.PI,.85,1.35)}
  for(let i=0;i<10;i++)win(s*10.4,7.85,-8.6+i*1.91,s*Math.PI/2,.85,1.35)}
 hip([-12.5,12.5,-12.7,12.7],9.7,[-5.6,5.6,-5.6,5.6],13.4);
 // tambur segi lapan
 const O=Math.PI/8;cyl('drum',6.9,6.9,2.2,8,0,12.4,0,O);cyl('drum',7.9,7.15,1.5,8,0,14.6,0,O);cyl('dark',7.35,7.35,.05,8,0,16.1,0,O);cyl('white',7.98,7.98,.18,8,0,14.5,0,O);
 for(let f=0;f<8;f++){const a=f*Math.PI/4,ap=6.9*Math.cos(O);for(let j=-1;j<=1;j++){const t=j*1.6;win(Math.sin(a)*ap+Math.cos(a)*t,12.9,Math.cos(a)*ap-Math.sin(a)*t,a,1.15,1.45,'green')}}
 // kubah emas
 const pr=[[5.9,0],[6.4,.9],[6.6,1.9],[6.42,3],[5.8,4.2],[4.75,5.3],[3.3,6.25],[1.75,6.95],[.7,7.4],[.28,8],[0,8.3]];
 geo('gold',new T.LatheGeometry(pr.map(p=>new T.Vector2(p[0],p[1])),24).translate(0,15.9,0));
 const on=(r,y,i,n)=>V(Math.sin(i/n*2*Math.PI)*r,15.9+y,Math.cos(i/n*2*Math.PI)*r);
 for(let i=0;i<24;i++){for(const d of[-.5,.5]){beam('goldL',on(5.98,.1,i,24),on(6.62,1.2,i+d,24),.11);beam('goldL',on(6.62,1.2,i+.5,24),on(6.56,2.35,i+.5+d,24),.11)}beam('goldL',on(6.55,2.4,i,24),on(6.55,2.4,i+1,24),.13)}
 for(const[r,y]of[[.52,24.3],[.36,25.1],[.24,25.7]])geo('gold',new T.IcosahedronGeometry(r,1).translate(0,y,0));cyl('gold',.02,.12,1.9,6,0,25.5,0);
 cyl('goldL',.05,.09,17,5,-6.2,9,-11.6);geo('gold',new T.IcosahedronGeometry(.22,0).translate(-6.2,26.1,-11.6));

 /* ---- muka mihrab (z+) ---- */
 const F=16.6;for(const[x,k]of[[-13,'glass'],[-9.4,'green'],[-7.4,'green'],[7.4,'green'],[9.4,'green']])win(x,1.75,F+.02,0,1.3,1.9,k);
 const mh=[[-2.8,F],[-2.8,17.7],[0,20],[2.8,17.7],[2.8,F]];prism('cream',mh,0,4.35,'white');prism('peach',mh.map(([x,z])=>[x*1.04,z===F?z:z+.12]),0,1.7);prism('dark',mh.map(([x,z])=>[x*.84,z===F?z:z-.42]),4.3,4.38);
 const ma=Math.atan2(2.3,2.8);for(const s of[-1,1])for(const t of[.3,.7])win(s*2.8*(1-t),2.6,17.7+2.3*t,s*ma*1.0,.72,1.15,'dark','cream');
 box('blue',11.7,13.6,2.85,3.05,F,F+1.1);box('white',12,13.3,0,2.6,F,F+.12);
 for(const[x,y]of[[-11.4,2.5],[-5,2.5],[5,2.7],[-11.9,.2]])box('white',x-.5,x+.5,y,y+.8,F,F+.55);

 /* ---- anjung utama (x-) dan sayap kanan (x+) ---- */
 for(const s of[-1,1]){const m=r=>s<0?r:[-r[1],-r[0],r[2],r[3]];
  hip(m([-24.6,-11,-5.6,5.6]),4.95,s<0?[-20,-10.6,0,0]:[10.6,20,0,0],8.5);
  // bumbung sisi
  const car=(z0,z1,k,x0)=>{const a=s*(x0||15.4),b=s*23.6,c=V((a+b)/2,3.3,(z0+z1)/2),q=(x,y,z)=>V(x,y,z);
   const P=[q(a,4.25,z0),q(b,3.25,z0),q(b,3.25,z1),q(a,4.25,z1)],Q=P.map(p=>p.clone().setY(p.y-.16));face(k,P,c.clone().setY(-50));face('dark',Q,c.clone().setY(50));
   for(let i=0;i<4;i++)face(k,[P[i],P[(i+1)%4],Q[(i+1)%4],Q[i]],c);
   for(let z=z0+.3,n=Math.max(1,Math.round((z1-z0)/4)),i=0;i<=n;i++)box('dark',b-s*.35-.09,b-s*.35+.09,0,3.2,z0+.2+i*(z1-z0-.4)/n-.09,z0+.2+i*(z1-z0-.4)/n+.09)};
  car(-17.6,-5.7,'roofO');car(-26.2,-17.7,'roofM');if(s<0)car(-34.6,-26.3,'roofD',16.1);car(5.7,s<0?11.8:10.4,'roofD');
  // dinding sisi, jalur tingkap gelap dan dua tingkap melengkung hujung
  for(const[z0,z1]of[[-16.8,-6],[6,11]])box('dark',s*14.6-.08,s*14.6+.08,1.8,4,z0,z1);
  for(const z of[13,15])win(s*14.62,1.75,z,s*Math.PI/2,1.25,1.9)}
 // anjung: tiang, lantai bintang, pintu
 box('tile',-25,-14.6,.12,.36,-4.9,4.9);box('dark',-14.9,-14.5,.36,4.3,-3.9,3.9);
 for(const z of[-4.7,4.7])for(const x of[-23.7,-15.4]){box('peach',x-.55,x+.55,.1,1.6,z-.55,z+.55);box('cream',x-.48,x+.48,1.6,4.65,z-.48,z+.48)}
 box('cream',-24.1,-14.8,3.75,4.66,4.35,5);box('cream',-24.1,-14.8,3.75,4.66,-5,-4.35);box('glass',-24,-23.8,3.85,4.6,-4.2,4.2);
 for(const a of[0,Math.PI/4])geo('star',new T.BoxGeometry(2.7,.05,2.7),R(-20.6,.4,0,a));geo('goldL',new T.BoxGeometry(1.35,.05,1.35),R(-20.6,.44,0,Math.PI/8));
 for(const z of[-2.6,0,2.6])win(-14.95,.36,z,-Math.PI/2,1.9,3.2,'glass','peach');
 for(const z of[-3.5,3.5]){cyl('peach',.42,.3,.6,7,-24.6,.12,z);geo('leafL',new T.IcosahedronGeometry(.62,0).translate(-24.6,1.15,z))}
 for(let z=-5;z<8;z+=2.4)cyl('yell',.08,.22,.75,6,-27,.12,z);
 // sayap kanan bertutup
 box('cream',14.6,22.8,0,4.7,-4.5,4.5);box('peach',14.6,22.95,0,1.55,-4.65,4.65);box('dark',22.75,22.9,2.3,3.9,-3.6,3.6);for(const z of[-2,1.2])box('white',22.9,23.4,1.2,2,z,z+1);

 /* ---- bahagian belakang (z-) ---- */
 box('cream',-15.4,15.4,0,4.3,-26.6,-18);hip([-15.8,15.8,-26.4,-18],4.4,[-8,8,-23,-21.4],6);
 loft('roofO',[-6.4,6.4,-24.2,-20.2],6,[-6.4,6.4,-22.3,-22.1],6.9);
 for(const s of[-1,1]){const a=Math.min(s*3.9,s*16),b=Math.max(s*3.9,s*16);box('cream',a,b,0,4.7,-35.4,-26.4);box('peach',a-.1,b+.1,0,1.9,-35.5,-26.4);box('white',a-.12,b+.12,4.6,4.95,-35.55,-26.4);box('grey',a+.35,b-.35,4.9,4.99,-35.1,-26.8);
  for(let i=0;i<4;i++){cyl('tank',.95,.95,1.35,9,s*(5.8+i*2.4),4.99,-29.3);cyl('tank',.35,.95,.3,9,s*(5.8+i*2.4),6.34,-29.3)}
  for(const x of[6,8.5,12.5])box('glass',s*x-.45,s*x+.45,2.5,3.2,-35.62,-35.5)}
 // bumbung tebar layar pintu belakang
 {const Z0=-37.4,Z1=-26,c=V(0,4,-32),y=4.75,t=6.9;for(const s of[-1,1])face('roofM',[V(0,t,Z0),V(0,t,Z1),V(s*4.6,y,Z1),V(s*4.6,y,Z0)],c);beam('ridge',V(0,t+.05,Z0),V(0,t+.05,Z1),.36,.22);
  face('cream',[V(-3.9,4.6,-36.4),V(3.9,4.6,-36.4),V(0,6.6,-36.4)],c);box('cream',-3.9,-3.2,0,4.7,-36.4,-35);box('cream',3.2,3.9,0,4.7,-36.4,-35);box('cream',-3.9,3.9,3.7,4.7,-36.4,-36);box('dark',-3.2,3.2,.1,3.7,-35.6,-35.4);box('tile',-4,4,0,.25,-38.2,-35.4);
  face('roofD',[V(-3.9,3.7,-36.4),V(3.9,3.7,-36.4),V(3.9,3,-38.3),V(-3.9,3,-38.3)],V(0,-20,-30));face('roofD',[V(-3.9,3.6,-36.4),V(3.9,3.6,-36.4),V(3.9,2.9,-38.3),V(-3.9,2.9,-38.3)],V(0,50,-30));for(const x of[-3.6,3.6])box('dark',x-.1,x+.1,0,3,-38.1,-37.9)}

 /* ---- sekolah agama ---- */
 {const x0=48.5,x1=58.5,z0=-28,z1=16;box('peach',x0+2,x1,0,7.4,z0,z1);box('cream',x0,x1+.1,3.35,3.95,z0,z1);box('cream',x0,x1,7,7.5,z0,z1);box('cream',x0,x0+.18,3.9,4.85,z0,z1);box('dark',x0+1.95,x0+2.02,.3,3.3,z0+1,z1-1);box('dark',x0+1.95,x0+2.02,4.1,6.9,z0+1,z1-1);
  for(let i=0;i<=10;i++){const z=z0+.35+i*(z1-z0-.7)/10;box('peach',x0,x0+.6,0,7.4,z-.32,z+.32);if(i<10)for(const y of[.3,4.1])box('cream',x0+1.9,x0+1.94,y,y+2.9,z+1.2,z+2.3)}
  loft('roofD',[x0-1.6,x1+1.4,z0-1.5,z1+1.5],7.5,[x0+3.4,x0+5.6,z0-1.5,z1+1.5],9.6);box('roof',x0+3.6,x0+5.4,9.3,10.5,z0,z1);loft('roofD',[x0+2.4,x0+6.2,z0-.6,z1+.6],10.5,[x0+3.4,x0+5.6,z0-.6,z1+.6],10.9);
  const sl=(9.6-7.5)/(x1+1.4-x0-5.6);for(let i=0;i<9;i++)for(let j=0;j<2;j++){const xa=x0+6.6+j*2.4,xb=xa+2.15,z=z0+1.5+i*4.7,y=x=>7.5+(x1+1.4-x)*sl+.12;face('solar',[V(xa,y(xa),z),V(xb,y(xb),z),V(xb,y(xb),z+4.3),V(xa,y(xa),z+4.3)],V(55,-90,0))}
  hip([47,60,-37.5,-30.4],4,[50.5,56.5,-34,-34],6.3,'roofD');for(const x of[47.8,59.2])for(const z of[-36.7,-31.2])box('peach',x-.3,x+.3,0,4,z-.3,z+.3)}

 /* ---- pokok ---- */
 const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(28);
 const tree=(x,z,s)=>{cyl('trunk',.16*s,.26*s,2.1*s,5,x,.1,z);for(let i=0;i<4;i++){const a=i*1.7+rnd()*2,g=new T.IcosahedronGeometry((1.25+rnd()*.5)*s,0);g.rotateY(rnd()*3);g.rotateX(rnd());g.scale(1,.78,1);g.translate(x+Math.cos(a)*(i?.95:0)*s,(2.6+rnd()*.9+(i?0:.7))*s,z+Math.sin(a)*(i?.95:0)*s);geo(['leafL','leaf','leaf','leafD'][i],g)}};
 for(const x of[-54.6,-48.4,-38.6,-32.4])for(const z of[-31,7.6])if(!(x<-54&&z>0))tree(x,z,1.05+rnd()*.25);
 const palm=(x,z,h)=>{cyl('trunk',.2,.34,h,6,x,0,z);for(let i=0;i<9;i++){const a=i/9*6.283,d=(r,y,w)=>V(x+Math.cos(a)*r-Math.sin(a)*w,h+y,z+Math.sin(a)*r+Math.cos(a)*w),k=i%2?'leaf':'leafL';
   for(const s of[1,-1]){const A=[d(0,0,0),d(1.5,.75,0),d(1.5,.45,s*.55)],D=[d(1.5,.75,0),d(3,-.35,0),d(1.5,.45,s*.55)];for(const t of[A,D]){tri(k,...t);tri(k,t[0],t[2],t[1])}}}};
 palm(-13.4,25.8,5);palm(14.4,25.8,4.6);palm(61.5,19,6);palm(-11,-59.5,7.5);
 for(const[x,z,s]of[[36,-21,1.5],[36,2,1.2],[-70.5,-26.6,2.1],[-69,-14,1.7],[-68.5,1,1.6],[-63,13,1.8],[-54,20.5,1.5],[-72,12,1.4],[-62,25,1.3],[-76,-53,1.4],[-71,-60,1.8],[-27,-59.8,1.5],[-20,-60.5,1.6],[-1,-59.8,1.4],[9,-60.5,1.7],[14,-50.5,1.9],[22,-51,1.6],[30,-59,1.5],[40,-51,1.5],[52,-46,1.6],[60,-52,1.7],[62.5,-20,1.4],[62,4,1.5],[45,25,1.1],[-33,24.4,1]])tree(x,z,s);

 /* ---- kereta ---- */
 const car3=(k,x,z,r,pick)=>{const S=Object.assign({},B);const st={};for(const q in B)st[q]=B[q].p.length;
  box(k,-2.15,2.15,.38,1.02,-.88,.88);loft('cglass',pick?[-.9,1,-.8,.8]:[-1.7,1.25,-.8,.8],1.02,pick?[-.6,.45,-.66,.66]:[-1.25,.55,-.66,.66],1.62);const t=pick?[-.6,.45]:[-1.25,.55];box(k,t[0],t[1],1.6,1.68,-.66,.66);
  for(const a of[-1.35,1.35])for(const b of[-.86,.86]){const g=new T.CylinderGeometry(.36,.36,.24,8);g.rotateX(Math.PI/2);g.translate(a,.36,b);geo('dark',g)}
  const c=Math.cos(r),s=Math.sin(r);for(const q in B)for(let i=st[q]||0;i<B[q].p.length;i+=3){for(const[A,o]of[[B[q].p,1],[B[q].n,0]]){const X=A[i],Z=A[i+2];A[i]=X*c+Z*s+o*x;A[i+2]=-X*s+Z*c+o*z;if(o)A[i+1]+=.1}}};
 car3('red',-33,-15.3,0);car3('black',-49,-27.6,0,1);car3('silver',-54,1.7,0,1);car3('white',-38,-24,0);car3('white',-19.6,-20.5,Math.PI);car3('silver',-19.6,-12,Math.PI);
 car3('white',-30,43.6,0);car3('black',12,46.6,0);car3('red',38,43.6,0);car3('black',-13,-44.4,0);car3('silver',-45.6,-44.2,Math.PI/2);car3('white',-59.8,-47.2,Math.PI/2);car3('red',-21,-40.9,.03);

 /* ---- jadi mesh ---- */
 const g=new T.Group(),M={};for(const k in B){const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(B[k].p,3));b.setAttribute('normal',new T.Float32BufferAttribute(B[k].n,3));
  const[c,r,m]=C[k];M[k]=new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:r,metalness:m||0});const s=new T.Mesh(b,M[k]);s.castShadow=!/asph|lane|line|yell|road|way|grass$|soil/.test(k);s.receiveShadow=true;s.name=k;g.add(s)}
 g.userData={mats:M,tris:Object.values(B).reduce((a,b)=>a+b.p.length/9,0)};return g}
// The model was written for three r128, where a hex colour had to be turned linear by hand; the r170 of this series already does that.
class Warna extends THREE.Color { convertSRGBToLinear() { return this; } }
export const modelMSI = () => buildMSI({ ...THREE, Color: Warna });

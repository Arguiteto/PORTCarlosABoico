// boneco: monta a malha com ossos, planeja os passos e alcanca os alvos. Medidas em metros, z para cima
window.Boneco=function(T,S,luzU){
const V=(x,y,z)=>new T.Vector3(x,y,z),D=window.CORPO,PI=Math.PI,un=(s,C)=>{const b=atob(s),u=new Uint8Array(b.length);for(let k=0;k<b.length;k++)u[k]=b.charCodeAt(k);return new C(u.buffer)};
const NO=D.ossos,JU={},B={};NO.forEach(n=>{JU[n]=V(...D.juntas[n]);const b=new T.Bone();b.matrixAutoUpdate=false;B[n]=b});const ossos=NO.map(n=>B[n]),inv=NO.map(n=>new T.Matrix4().makeTranslation(-JU[n].x,-JU[n].y,-JU[n].z)),esq=new T.Skeleton(ossos,inv);esq.computeBoneTexture&&esq.computeBoneTexture();
const G=new T.Group();S.add(G);
const VS=`varying vec3 vN,vP;
#include <common>
#include <skinning_pars_vertex>
void main(){vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
vec3 transformed=position;
#include <skinning_vertex>
vN=normalize(mat3(modelMatrix)*objectNormal);vec4 w=modelMatrix*vec4(transformed,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`uniform vec3 cor;uniform float uDia,uLed,alfa;varying vec3 vN,vP;
void main(){vec3 n=normalize(vN);vec3 v=normalize(cameraPosition-vP);if(dot(n,v)<0.)n=-n;vec3 j=vec3(1.35,-.1,1.7)-vP;float d=length(j);float f=max(0.,dot(n,j/d)*.75+.25)*1.9/(1.+d*d*.35);
float ch=smoothstep(-.1,.9,vP.z)*.35+.65;vec3 l=(vec3(.40,.41,.42)+vec3(.20,.19,.17)*n.z+f*vec3(1.,.99,.96))*ch*uDia+(vec3(.26,.23,.19)+vec3(.20,.18,.15)*n.z+.22*max(0.,n.x)*vec3(1.,.9,.78))*uLed*1.15;
float r=pow(1.-max(0.,dot(n,v)),3.);vec3 c=cor*l+(vec3(.10,.11,.11)*uDia+vec3(.07,.06,.05)*uLed)*r;c=mix(c,.5+.5*(1.-exp(-(c-.5)/.5)),step(.5,c));
gl_FragColor=vec4(mix(1.055*pow(max(c,0.),vec3(1./2.4))-.055,12.92*c,step(c,vec3(.0031308))),alfa);}`;
const alfa={value:1},mat=(h,sk)=>new T.ShaderMaterial({uniforms:{cor:{value:new T.Color(h).convertSRGBToLinear()},uDia:luzU.uDia,uLed:luzU.uLed,alfa},vertexShader:VS,fragmentShader:FS,skinning:sk,side:T.DoubleSide,transparent:false});
const geo=o=>{const g=new T.BufferGeometry(),p=un(o.p,Int16Array),q=new Float32Array(p.length);for(let i=0;i<p.length;i++)q[i]=p[i]/o.e;g.setAttribute('position',new T.BufferAttribute(q,3));g.setAttribute('normal',new T.BufferAttribute(un(o.n,Int8Array),4,true));g.setAttribute('skinIndex',new T.BufferAttribute(un(o.k,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(un(o.w,Uint8Array),4,true));g.setIndex(new T.BufferAttribute(un(o.i,Uint16Array),1));return g};
const gs={corpo:geo(D.corpo),tenis:geo(D.tenis),sola:geo(D.sola)},ME={};
for(const[k,h]of[['corpo',0x4f6660],['tenis',0xc6987c],['sola',0xece6da]]){const m=ME[k]=new T.SkinnedMesh(gs[k],mat(h,true));m.frustumCulled=false;m.bindMode='detached';m.bind(esq,new T.Matrix4());G.add(m)}
const solto=new T.Group();for(const[k,h]of[['tenis',0xc6987c],['sola',0xece6da]]){const m=new T.Mesh(gs[k],mat(h,false));solto.add(m)}S.add(solto);
const lapis=new T.Group();{const c=new T.Mesh(new T.CylinderGeometry(.0042,.0042,.135,12),mat(0x2b2d30,false));c.geometry.translate(0,.0745,0);const p=new T.Mesh(new T.CylinderGeometry(.0042,.0008,.012,12),c.material);p.geometry.translate(0,.002,0);lapis.add(c,p);S.add(lapis);lapis.visible=false}
// ---- contas
const q0=new T.Quaternion(),mt=new T.Matrix4(),base=(a,b)=>{const x=a.clone().normalize(),z=x.clone().cross(b).normalize(),y=z.clone().cross(x);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))},leva=(a,b,c,d)=>base(c,d).multiply(base(a,b).invert());
const poe=(n,p,q)=>{B[n].matrix.compose(p,q,V(1,1,1));B[n].matrixWorld.copy(B[n].matrix);B[n].p=p;B[n].q=q};
const REPB={},LB=[],LP=[];for(const l of'ED'){const a=JU['braco'+l],b=JU['ante'+l],c=JU['mao'+l];REPB[l]={b:b.clone().sub(a),a:c.clone().sub(b),n:b.clone().sub(a).cross(c.clone().sub(b)).normalize()};LB.push(REPB[l].b.length(),REPB[l].a.length());const p=JU['coxa'+l],q=JU['canela'+l],r=JU['pe'+l];LP.push(q.distanceTo(p),r.distanceTo(q))}
const dobra=(a,b,l1,l2,dir)=>{const d=b.clone().sub(a);const L=Math.max(Math.abs(l1-l2)+.02,Math.min(d.length(),(l1+l2)*.9995));d.normalize();const p=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-p*p)),n=dir.clone().addScaledVector(d,-dir.dot(d)).normalize();return[a.clone().addScaledVector(d,p).addScaledVector(n,h),a.clone().addScaledVector(d,L)]};
const lis=u=>{u=Math.min(1,Math.max(0,u));return u*u*u*(u*(u*6-15)+10)};
// ---- passos: cada pe fica parado no chao ate o corpo pedir um passo
let R=null;
function planeja(r){R=r;const dt=1/60,N=Math.ceil(r.fim/dt)+1,casa=(i,t)=>{t=Math.min(r.fim,Math.max(0,t));const[x,y]=r.pos(t),a=r.rumo(t),s=i?-1:1,v=r.avanco(t),q=r.quadril(t)<.7?.095:.083;return[x+Math.cos(a)*v+Math.sin(a)*q*s,y+Math.sin(a)*v-Math.cos(a)*q*s,a]};
 const pe=[0,1].map(i=>({l:[{t0:-1,t1:0,a:casa(i,0),b:casa(i,0)}],at:casa(i,0),fim:0})),T0=.40;let ult=0;
 for(let k=0;k<N;k++){const t=k*dt,e=[0,1].map(i=>{const c=casa(i,t+.10),p=pe[i].at;return Math.hypot(c[0]-p[0],c[1]-p[1])+Math.abs(c[2]-p[2])*.14});if(pe[0].fim>t||pe[1].fim>t){const j=pe[0].fim>t?0:1,o=1-j;if(!(pe[j].fim-t<.05&&e[o]>.10))continue;if(pe[o].fim>t)continue}
  const calma=(()=>{const a=casa(0,t),b=casa(0,t+.5);return Math.hypot(a[0]-b[0],a[1]-b[1])+Math.abs(a[2]-b[2])<.01})(),li=calma?.022:.085;let i=e[0]>e[1]?0:1;if(ult!==1-i&&e[1-i]>li&&e[i]-e[1-i]<.10)i=1-i;if(e[i]<li)continue;
  const b=casa(i,t+T0*1.5);{const s={t0:t,t1:t+T0,a:pe[i].at,b};if(r.quadril(t)<.62&&r.quadril(t+T0)<.62)s.c=r.pos(t);pe[i].l.push(s)};pe[i].at=b;pe[i].fim=t+T0;ult=i}
 r.pe=pe.map(p=>p.l)}
function peEm(i,t){const l=R.pe[i];let a=0,b=l.length-1;while(a<b){const m=(a+b+1)>>1;if(l[m].t0<=t)a=m;else b=m-1}const s=l[a],u=Math.min(1,(t-s.t0)/(s.t1-s.t0)),w=lis(u),L=Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1]),g=Math.sin(PI*Math.min(1,u));let X=s.a[0]+(s.b[0]-s.a[0])*w,Y=s.a[1]+(s.b[1]-s.a[1])*w;if(s.c){const p=(q)=>[Math.hypot(q[0]-s.c[0],q[1]-s.c[1]),Math.atan2(q[1]-s.c[1],q[0]-s.c[0])],A=p(s.a),B=p(s.b);let d=B[1]-A[1];d=Math.atan2(Math.sin(d),Math.cos(d));const r=A[0]+(B[0]-A[0])*w+.04*g,h=A[1]+d*w;X=s.c[0]+r*Math.cos(h);Y=s.c[1]+r*Math.sin(h)}return{x:X,y:Y,r:s.a[2]+(s.b[2]-s.a[2])*w,z:u<1?g*(.018+.11*Math.min(.6,L)):0,inc:u<1?Math.min(1,L/.5)*(.55*Math.sin(PI*Math.min(1,u*1.6))*(1-u)-.30*Math.sin(PI*u)*u):0}}
// ---- pose
const FR={palma:[V(0,0,1),V(0,0,1)]};let oclu=[];
function pose(t){const r=R,[x,y]=r.pos(t),a=r.rumo(t),inc=r.inclina(t),f=V(Math.cos(a),Math.sin(a),0),d=V(Math.sin(a),-Math.cos(a),0),e=d.clone().negate(),cima=V(0,0,1);
 const P=[peEm(0,t),peEm(1,t)],med=(P[0].x+P[1].x)/2,av=[0,1].map(i=>(P[i].x-x)*f.x+(P[i].y-y)*f.y),pas=av[0]-av[1],anda=Math.min(1,Math.abs(pas)/.3);let h=r.quadril(t);const sent=lis((.80-h)/.2);h-=.030*Math.min(1,(pas/.55)**2)*(1-sent);
 const apoio=((P[1].z>0)-(P[0].z>0)),bal=.016*(P[0].z-P[1].z)/.05*(1-sent);// peso vai para o pe de apoio
 const quad=V(x,y,h+.025).addScaledVector(d,-Math.max(-.022,Math.min(.022,bal)));
 const giro=(ax,g)=>new T.Quaternion().setFromAxisAngle(ax,g),yaw=giro(cima,a),pel=giro(d,-inc*.42).multiply(giro(cima,Math.max(-.22,Math.min(.22,pas*.32))*(1-sent))).multiply(yaw);
 poe('quadril',quad,pel);const filho=(n,p,q)=>poe(n,JU[n].clone().sub(JU[p]).applyQuaternion(B[p].q).add(B[p].p),q),tor=-Math.max(-.2,Math.min(.2,pas*.30))*(1-sent),res=Math.sin(t*1.5)*.008;
 filho('lombar','quadril',giro(d,-inc*.72-res*.4).multiply(giro(cima,tor*.3)).multiply(yaw));filho('peito','lombar',giro(d,-inc*1.0-res).multiply(giro(cima,tor+r.torce(t))).multiply(yaw));
 // maos: alvos do momento
 const alvo=[null,null];for(let i=0;i<2;i++){let w=0,p=V(0,0,0),dm=V(0,0,0),pl=V(0,0,0);for(const m of r.mao){if(m.i!==i)continue;const e0=m.e||.55,e1=m.s||.55;if(t<m.t0-e0||t>m.t1+e1)continue;const k=Math.min(lis((t-m.t0+e0)/e0),lis((m.t1+e1-t)/e1));if(k<=0)continue;const q=m.f(Math.min(m.t1+e1,Math.max(m.t0-e0,t)));p.addScaledVector(q.p,k);dm.addScaledVector(q.d||f,k);pl.addScaledVector(q.n||e.clone().multiplyScalar(i?-1:1),k);w+=k}if(w>0)alvo[i]={p:p.multiplyScalar(1/w),d:dm.multiplyScalar(1/w),n:pl.multiplyScalar(1/w),w:Math.min(1,w)}}
 // olhar
 const ol=r.olha(t),cabP=JU.cabeca.clone().sub(JU.peito).applyQuaternion(B.peito.q).add(B.peito.p),olho=f.clone().multiplyScalar(1.6).add(V(0,0,-.35)).add(cabP),mv=ol.w>0?olho.lerp(ol.p,ol.w):olho,dl=mv.clone().sub(cabP).normalize();let ya=Math.atan2(dl.y,dl.x)-a;ya=Math.atan2(Math.sin(ya),Math.cos(ya));ya=Math.max(-1,Math.min(1,ya))*.85;const pi=Math.max(-.5,Math.min(.75,-Math.asin(dl.z)));
 const qc=(k,b)=>giro(d,-(inc*b+(pi)*k)).multiply(giro(cima,ya*k+tor*(1-k))).multiply(yaw);
 filho('pescoco','peito',qc(.45,.45));filho('cabeca','pescoco',qc(.95,.05));
 oclu.length=0;const ponto=(v,r)=>oclu.push(v.x,v.y,v.z,r);ponto(quad,.15);ponto(B.peito.p,.14);ponto(B.cabeca.p.clone().add(V(0,0,.07)),.10);
 const res2={mao:[],alvo};
 for(let i=0;i<2;i++){const l=i?'E':'D',s=i?-1:1,o=JU['coxa'+l].clone().sub(JU.quadril).applyQuaternion(B.quadril.q).add(quad),q=P[i],fp=V(Math.cos(q.r),Math.sin(q.r),0),dp=V(Math.sin(q.r),-Math.cos(q.r),0);
  // tornozelo; se a perna nao alcanca, o calcanhar sobe
  let g=q.inc,tz;const chao=V(q.x,q.y,q.z);for(let k=0;k<14;k++){const c=Math.cos(g),n=Math.sin(g),bx=g>0?.105:-.03;const ax=-.012-bx,az=.075;tz=chao.clone().addScaledVector(fp,bx+ax*c+az*n).add(V(0,0,az*c-ax*n));if(o.distanceTo(tz)<LP[0]+LP[1]-.004||g>.95)break;g=Math.max(g,0)+.07}
  const[j,t2]=dobra(o,tz,LP[0],LP[1],fp.clone().multiplyScalar(.8).add(f.clone().multiplyScalar(.4)).addScaledVector(d,.10*s*(1+sent)));const rc=JU['canela'+l].clone().sub(JU['coxa'+l]),rn=JU['pe'+l].clone().sub(JU['canela'+l]),fx=V(1,0,0),dc=j.clone().sub(o),dn=t2.clone().sub(j),fr=v=>{const u=fp.clone().addScaledVector(v,-fp.dot(v)/v.lengthSq());return u.lengthSq()<.02?V(0,0,1).addScaledVector(v,-v.z/v.lengthSq()):u};
  const qp=giro(dp,-g).multiply(giro(cima,q.r));
  // referencia da frente do joelho: a direcao que dobra
  const frJ=v=>{const m=dn.clone().normalize().negate().add(dc.clone().normalize());const u=m.lengthSq()>.01?m:fp.clone();const z=u.addScaledVector(v,-u.dot(v)/v.lengthSq());const y=fr(v);return y.normalize().lerp(z.normalize(),Math.min(1,m.length()*1.2)).normalize()};
  poe('coxa'+l,o,leva(rc,fx,dc,frJ(dc)));poe('canela'+l,j,leva(rn,fx,dn,frJ(dn)));poe('pe'+l,t2,qp);const pt=JU['ponta'+l].clone().sub(JU['pe'+l]).applyQuaternion(qp).add(t2);poe('ponta'+l,pt,g>0?giro(dp,-g*.12).multiply(giro(cima,q.r)):qp);
  ponto(j,.065);ponto(V(t2.x,t2.y,Math.max(.045,t2.z-.03)).addScaledVector(fp,.04),.062);
  // braco
  const om=JU['braco'+l].clone().sub(JU.peito).applyQuaternion(B.peito.q).add(B.peito.p),bal2=(av[1-i])*.55*anda*(1-sent);let pm=om.clone().addScaledVector(d,(.055+.03*sent)*s).addScaledVector(f,.045+bal2+sent*.20);pm.z-=.485-Math.abs(bal2)*.12-sent*.16;let dm=f.clone().multiplyScalar(.25+Math.max(0,bal2)*1.2+sent*.8).add(V(0,0,-1+sent*.55)),nm=d.clone().multiplyScalar(-s).add(V(0,0,-.6*sent));const A=alvo[i];
  if(A){const dd=A.d.clone().normalize(),pu=A.p.clone().addScaledVector(dd,-.088).addScaledVector(A.n.clone().normalize(),-.020);const arco=Math.sin(PI*A.w)*.04;pm.lerp(pu,A.w);pm.addScaledVector(d,arco*s);dm.normalize().lerp(dd,A.w);nm.normalize().lerp(A.n.clone().normalize(),A.w)}
  const polo=V(0,0,-1).addScaledVector(f,-.55).addScaledVector(d,.42*s),[co,pu]=dobra(om,pm,LB[0],LB[1],polo),db=co.clone().sub(om),da=pu.clone().sub(co),nb=db.clone().cross(da);const E=REPB[l];if(nb.lengthSq()<1e-6)nb.copy(d);nb.normalize();
  poe('braco'+l,om,leva(E.b,E.n,db,nb));dm.normalize();
  // mao: direcao dos dedos e palma; o antebraco gira metade
  const rd=E.a,rp=V(0,i?-1:1,0).addScaledVector(rd,-(V(0,i?-1:1,0).dot(rd))/rd.lengthSq()).normalize();const lim=dm.angleTo(da);if(lim>1.25)dm.lerp(da.clone().normalize(),(lim-1.25)/lim).normalize();
  const qm=leva(rd,rp,dm,nm),qa=leva(E.a,E.n,da,nb),qa2=leva(rd,rp,da,nm);poe('ante'+l,co,qa.slerp(qa2,.55));poe('mao'+l,pu,qm);
  const palma=pu.clone().addScaledVector(dm,.088).addScaledVector(nm.clone().addScaledVector(dm,-nm.dot(dm)).normalize(),.020);res2.mao.push(palma);ponto(palma,.045)}
 esq.update();return res2}
return{G,ME,solto,lapis,planeja,pose,oclu,B,peEm,alfa,V,ossoFixo:NO}}

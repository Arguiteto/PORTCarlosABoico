// quarto em 3D, volta de 360 graus e o dia a dia. Metros nos eixos do SketchUp: x da cama para a porta, y da janela para a cabeceira, z para cima
{const $=i=>document.getElementById(i),T=THREE,PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z),cv=$('cena'),lis=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)};
const IM=window.IMAGENS||{fotos:{},pano:{}},PN=Object.assign({camera:[1.52,1.38,1.50],giro:0,espelha:false},window.PANO_AJUSTE||{});
let R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'high-performance'})}catch(e){}
if(!R){$('carga').textContent='Este aparelho não abriu o 3D. Veja as folhas na aba Pranchas.';window.quarto=null}else{
R.outputEncoding=T.LinearEncoding;R.setClearColor(0xd5ddd8);R.autoClear=false;const MAXA=Math.min(8,R.capabilities.getMaxAnisotropy());
const cam=new T.PerspectiveCamera(32,1,.08,40);cam.up.set(0,0,1);const O=new T.OrbitControls(cam,cv);O.enablePan=false;O.minDistance=.5;O.maxDistance=11;O.maxPolarAngle=1.75;O.enableDamping=true;O.rotateSpeed=.75;
const luzU={uDia:{value:1},uLed:{value:0},uW:{value:V(0,1,0)},uJan:{value:0},corte:{value:new T.Vector4(0,0,0,1)}},ocl={value:Array.from({length:14},()=>new T.Vector4(0,0,-9,.01))},janE={value:new T.Vector4(.6,2.1,1.06,2.06)};
const branco=(()=>{const t=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1,T.RGBAFormat);t.needsUpdate=true;return t})();
// ---- textura de imagem embutida
const tex=(src,rep,mip=true)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=new T.Texture(i);t.flipY=false;t.format=T.RGBAFormat;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=mip;t.minFilter=mip?T.LinearMipmapLinearFilter:T.LinearFilter;t.anisotropy=mip?MAXA:1;t.needsUpdate=true;ok(t)};i.onerror=no;i.src=src});
// ---- material do quarto: luz ja calculada, mais o brilho da janela e a sombra de quem anda
const VS=`attribute vec2 uv2;attribute vec4 cor;attribute vec4 dia;attribute vec4 led;attribute vec4 man;varying vec2 vU,vL;varying vec4 vC,vD;varying vec3 vE,vM,vN,vP;
void main(){vU=uv;vL=uv2;vC=cor;vD=dia;vE=led.rgb;vM=man.rgb;vN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const COM=`vec3 L2(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,step(c,vec3(.04045)));}
vec3 fim(vec3 c){c=mix(c,.55+.45*(1.-exp(-(c-.55)/.45)),step(.55,c));return mix(1.055*pow(max(c,0.),vec3(1./2.4))-.055,12.92*c,step(c,vec3(.0031308)));}`;
const FS=`uniform sampler2D mapa,mDia,mLed,mMan,mSol;uniform float uDia,uLed,brilho,uJan;uniform vec3 uW;uniform vec4 ocl[14],corte;varying vec2 vU,vL;varying vec4 vC,vD;varying vec3 vE,vM,vN,vP;
${COM}
float fx(float x,float a,float b,float w){return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
// desenho do sol: caixilho, vidro e grade projetados no quarto
float solJ(){vec3 s=vec3(.20,-1.,.55);float a=vP.y+.06;vec2 p=vP.xz+s.xz*a;float w=.003+.0045*max(a,0.);float ab=fx(p.x,.64,2.06,w)*fx(p.y,1.10,2.02,w);
float j=1.328-uJan,v1=fx(p.x,j,j+.732,w),q1=v1*(1.-fx(p.x,j+.045,j+.687,w)*fx(p.y,1.145,1.975,w)),v2=fx(p.x,.64,1.373,w),q2=v2*(1.-fx(p.x,.685,1.328,w)*fx(p.y,1.145,1.975,w));
vec2 g=vP.xz+s.xz*(vP.y+.121);float z=abs(fract((g.y-1.185)/.125+.5)-.5)*.125,b=1.-.92*(1.-smoothstep(.006-w,.006+w,z))*min(1.,.012/(w*1.7)),m=1.-.92*fx(g.x,1.343,1.358,w)*min(1.,.015/(w*1.7));
return ab*(1.-q1)*(1.-q2)*(1.-.10*v1)*(1.-.10*v2)*b*m;}
void main(){if(dot(vP,corte.xyz)+corte.w<0.)discard;vec3 n=normalize(vN);vec3 vv=cameraPosition-vP;vec3 v=normalize(vv);if(dot(n,v)<0.)n=-n;vec3 a=L2(vC.rgb);
#ifdef COLORIDO
a*=L2(texture2D(mapa,vU).rgb);
#endif
#ifdef TRAMA
float g=texture2D(mapa,vU).r/.784;a*=g*g;
#endif
float k=step(.5,vC.a);vec3 l=vec3(0.),x;float so=0.;
if(uW.x>.002){x=mix(vM,texture2D(mMan,vL).rgb,k);l+=x*x*4.*1.12*uW.x;so=mix(vD.a,texture2D(mSol,vL).r,k)*uW.x;if(so>.004)so*=solJ();}
if(uW.y+uW.z>.002){x=mix(vD.rgb,texture2D(mDia,vL).rgb,k);l+=x*x*4.*(.90*uW.y+vec3(.10,.115,.155)*uW.z);}
if(uLed>.002){x=mix(vE,texture2D(mLed,vL).rgb,k);l+=x*x*1.3333*uLed;}
vec3 ch=vec3(.66,.58,.52)*uW.x+vec3(.62)*uW.y+vec3(.07,.085,.12)*uW.z+vec3(.30,.295,.28)*uLed;
float fo=0.;if(n.x<-.5&&vP.x<.15||n.y>.5&&vP.y>2.68||n.x>.5&&vP.x>2.6||n.y<-.5&&vP.y<.04||n.z>.5&&(vP.z>2.45||vP.z<.03&&(vP.x<0.||vP.y>2.8||vP.x>2.7||vP.y<0.)))fo=1.;
l=mix(sqrt(l*l+ch*ch*.055),max(l,ch),fo);
float oc=1.;for(int i=0;i<14;i++){vec3 q=ocl[i].xyz-vP;float d2=dot(q,q),r=ocl[i].w;float c=max(0.,dot(n,q)*inversesqrt(d2));float s=min(1.,r*r/d2);oc*=1.-.62*c*s;}
l=l*oc+vec3(1.,.70,.42)*2.7*so*oc;vec3 c=a*l;
#ifdef BRILHO
vec3 r=reflect(-v,n);float fr=.03+.30*pow(1.-max(0.,dot(n,v)),5.);if(r.y<-.02){float t=-vP.y/r.y;vec3 h=vP+r*t;float b=.05+t*brilho;float s=smoothstep(.6-b,.6+b,h.x)*(1.-smoothstep(2.1-b,2.1+b,h.x))*smoothstep(1.06-b,1.06+b,h.z)*(1.-smoothstep(2.06-b,2.06+b,h.z));c+=fr*s*vec3(1.5,1.6,1.7)*uDia*(1.-.6*uW.z)*oc*min(1.,.5/b);}
#endif
gl_FragColor=vec4(fim(c),1.);}`;
const CLA={cor:[],mdf:['COLORIDO','BRILHO'],piso:['COLORIDO','BRILHO'],arte:['COLORIDO'],linho:['TRAMA'],veludo:['TRAMA']};
const simples=(fr,un)=>new T.ShaderMaterial({uniforms:Object.assign({uDia:luzU.uDia,uLed:luzU.uLed,uW:luzU.uW,corte:luzU.corte},un||{}),vertexShader:'varying vec2 vU;varying vec3 vP;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'uniform float uDia,uLed;uniform vec3 uW;uniform vec4 corte;varying vec2 vU;varying vec3 vP;'+COM+fr,side:T.DoubleSide});
// ---- tela de desenho
const lona=document.createElement('canvas');lona.width=1060;lona.height=580;const tTela=new T.CanvasTexture(lona);tTela.flipY=false;tTela.minFilter=T.LinearFilter;tTela.generateMipmaps=false;
const RIS=[['#99aba6',26,[[330,85],[350,60],[385,62],[400,92],[380,120],[345,118],[330,90],[365,90]]],['#acb090',30,[[70,250],[130,150],[180,230],[240,120],[310,250],[400,190],[470,250],[80,255]]],['#7a573d',5,[[60,262],[150,140],[200,215],[250,105],[330,235],[400,180],[480,262]]],['#2b2620',4,[[250,105],[250,80],[262,70],[250,80],[236,66]]]];
const risca=u=>{let p=[265,150];const L=[];RIS.forEach(([cor,w,q],i)=>{const a=Math.min(1,Math.max(0,u*RIS.length-i))*(q.length-1);if(a<=0)return;const l=[q[0]];for(let j=1;j<q.length;j++){const f=Math.min(1,a-j+1);if(f<=0)break;p=[q[j-1][0]+(q[j][0]-q[j-1][0])*f,q[j-1][1]+(q[j][1]-q[j-1][1])*f];l.push(p)}L.push([cor,w,l])});return[p,L]};
const pinta=u=>{const c=lona.getContext('2d');c.setTransform(2,0,0,2,0,0);c.fillStyle='#fbf8f1';c.fillRect(0,0,530,290);c.fillStyle='#3b3d42';c.fillRect(0,0,530,12);c.fillRect(0,0,22,290);c.fillStyle='#b9bcc2';for(let i=0;i<9;i++){c.beginPath();c.arc(11,30+i*26,4.5,0,7);c.fill()}['#7a8f86','#acb090','#99aba6','#7a573d','#2b2620'].forEach((k,i)=>{c.fillStyle=k;c.fillRect(498,28+i*26,20,20)});c.lineCap=c.lineJoin='round';for(const[cor,w,l]of risca(u)[1]){c.strokeStyle=cor;c.lineWidth=w;c.beginPath();l.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));if(l.length===1)c.lineTo(...l[0]);c.stroke()}tTela.needsUpdate=true};
// ---- passos do dia
const PASSOS=[[0,'Entrar',['Entra pela porta de correr','Entra e a porta para no batente'],[-3.6,4.6,3.9],[1.75,1.55,.95],34],[5.4,'Vestidos','Abre o guarda-roupa',[.35,2.65,2.05],[2.0,.5,1.15],46],[13.4,'Gavetas','Pega a roupa na torre com gavetas',[2.55,2.35,1.95],[.75,.38,1.02],46],[23.8,'Sapatos','Puxa o puff e calça a sapatilha',[.55,-1.5,1.75],[1.65,1.1,.55],42],[39,'Desenhar','Senta no puff e desenha com o LED aceso',[.15,3.35,2.05],[2.1,1.0,.85],40],[50.6,'Sair','Guarda o puff, sai e fecha a porta',[-3.2,4.2,3.6],[1.8,1.6,.95],34]];
// ---- moveis que abrem com um toque: caixa de toque, ponto, camera, mira, lente, etiquetas
const itens=op=>{const B=op==='abrir',d=B?.075:0;return[
 {n:'Guarda-roupa',a:['porta1'],c:[2.15,0,.15,2.7,.54,2.53],p:[2.15,.27,1.75],f:54,o:[.55,1.95,1.7],m:[2.2,.3,1.32],e:[['Maleiro',2.35,.27,2.38],['Cabideiro',2.3,.27,2.2],['Vestidos longos',2.25,.27,.95]]},
 {n:'Torre com gavetas',a:['porta2'],c:[0,0,.965,.5,.53,2.53],p:[.5,.26,1.95],f:54,o:[2.3,1.95,1.95],m:[.35,.3,1.55],e:[['Prateleiras',.45,.26,1.95],['Roupa dobrada',.45,.26,1.18]]},
 {n:'Gavetas',a:['g0','g1','g2','g3'],c:[0,0,.152,.5,.53,.963],p:[.5,.26,.6],f:50,o:[2.05,1.25,2.0],m:[.62,.28,.55],e:[['4 gavetas',.75,.26,1.03]]},
 {n:'Janela',a:['jan1'],c:[.6,-.14,1.06,2.1,.03,2.06],p:[1.35,.0,1.22],f:52,o:[1.55,2.35,1.62],m:[1.35,0,1.50],e:[]},
 {n:'Ganchos',a:[],c:[0,.528,1.24,.5,.62,1.84],p:[.27,.58,1.62],f:44,o:[1.55,2.35,1.75],m:[.25,.55,1.55],e:[['Bolsas à mão',.25,.6,1.9]]},
 {n:'Nichos com LED',a:[],c:[2.32+d,.54,2,2.62+d,1.9,2.53],p:[2.32+d,1.22,2.26],f:50,o:[.35,1.75,1.75],m:[2.5,1.22,2.16],e:[['Livros e materiais',2.32+d,.86,2.40],['LED em cada vão',2.32+d,1.55,2.45]]},
 {n:'Bancada',a:[],c:[2.15,.54,.65,2.62+d,1.9,.92],p:[2.2,1.45,.77],f:48,o:[.75,2.35,1.6],m:[2.35,1.12,.82],e:[['Tomada e interruptor do LED',2.61+d,.75,1.13],['Passa-fio',2.55+d,1.33,.83],['Ponta arredondada',2.2,1.86,.70]]},
 {n:'Puff sapateira',a:['tampa'],c:[2.15,1.1,0,2.62+d,1.87,.46],p:[2.17+d,1.6,.27],f:48,o:[.55,2.35,1.45],m:[1.98,1.48,.33],e:[['Três pares de sapatos',1.80+d,1.48,.50],['Corre em rodízios',1.88+d,1.82,.04]]},
 {n:'Nicho da cama',a:['gn'],c:[.99,2.5,.56,1.39,2.8,.95],p:[1.19,2.5,.72],f:44,o:[1.75,1.35,1.35],m:[1.2,2.62,.76],e:[['Tomada dupla 20A',1.30,2.78,1.04],['Gaveta',1.19,2.30,.56]]},
 B?{n:'Porta de abrir',a:['folha'],c:[2.64,2.03,0,2.75,2.68,2.1],p:[2.66,2.3,1.35],f:54,o:[.35,1.35,1.55],m:[2.4,2.35,1.05],e:[['Abre para dentro',2.40,2.62,1.7],['Espelho nas costas da porta',2.25,2.68,1.25]]}
  :{n:'Porta de correr',a:['folha'],c:[2.62,1.95,0,2.75,2.78,2.15],p:[2.64,2.3,1.3],f:54,o:[.35,1.75,1.6],m:[2.5,2.05,1.1],e:[['Some atrás da parede falsa',2.62,1.72,1.45]]},
 ...(B?[{n:'Batente de piso',a:['folha'],c:[2.05,2.67,0,2.2,2.8,.1],p:[2.135,2.72,.10],f:40,o:[1.47,2.70,.42],m:[2.2,2.735,.07],e:[['A porta para antes da parede',2.135,2.72,.17]]}]
  :[{n:'Espelho',a:[],c:[1.96,2.77,.3,2.46,2.8,2],p:[2.21,2.77,.62],f:50,o:[1.25,.95,1.55],m:[2.15,2.7,1.12],e:[['0,50 x 1,70 m',2.21,2.77,2.08]]}]),
 {n:'Cabeceira',a:[],c:[0,.56,.75,.1,2.8,1.13],p:[.06,1.4,.92],f:56,o:[2.05,1.15,1.6],m:[.3,1.8,.88],e:[['Estofado verde',.06,1.4,.90],['LED em cima da moldura',.06,2.1,1.2]]},
 {n:'Gesso solto',a:[],c:[.4,.64,2.44,1.86,2.53,2.48],p:[1.13,1.58,2.44],f:62,o:[1.75,.45,.75],m:[1.15,1.75,2.3],e:[['LED em toda a volta',1.75,1.9,2.44]]}]};
// ---- estado
// ---- horario: comeco do dia, dia e noite. No passeio ele anda sozinho, ate alguem escolher
const HO={manha:[1,0,0],dia:[0,1,0],noite:[0,0,1]};let hora='dia',hM=[0,1,0],hAuto=true,lAuto=true;
let op=!(IM.pano&&IM.pano.correr)&&IM.pano&&IM.pano.abrir?'abrir':'correr',modo=null,t=0,toca=false,livre=true,ativa=false,suja=true,sel=null,luzT=0,luzM=0,camAlvo=null,fovA=34,fovM=34,Q=null,ITENS=itens(op),cxs=[],bp=[],et=[];const M={},Mt={};
const LQ={},LP={};
const script=s=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=no;document.body.append(e)});
let TX=null;const texturas=()=>TX||(TX=script('texturas.js').then(async()=>{const X=window.TEXTURAS,r={};await Promise.all(Object.keys(X).map(async k=>r[k]=await tex(X[k],k!=='arte')));window.TEXTURAS=null;return r}));
// ---- monta uma opcao
const EX=['porta1','porta2','g0','g1','g2','g3','gn','puff','tampa','par','folha','porta','jan','jan1'];
// giro maximo medido no modelo: guarda-roupa livre ate 90,5 graus, torre ate 90,2; param em 88. Porta de abrir para em 90 no batente
const LIM={porta1:88*PI/180,porta2:88*PI/180,porta:PI/2},CURSO=.688;
const carrega=o=>LQ[o]||(LQ[o]=(async()=>{const[X]=await Promise.all([texturas(),script('quarto_'+o+'.js')]);const D=window.QUARTO[o];window.QUARTO[o]=null;const LZ=await Promise.all([D.dia,D.led,D.man,D.sol].map(x=>tex(x,false))),[dia,led,man,sol]=LZ;LZ.forEach(x=>x.anisotropy=2);D.dia=D.led=D.man=D.sol=null;
 const b=atob(D.b),u=new Uint8Array(b.length);for(let k=0;k<b.length;k++)u[k]=b.charCodeAt(k);D.b=null;const S=new T.Scene(),P={},dx=o==='abrir'?.075:0,mat={},pv={porta1:[2.152,.005,0],porta2:[.498,.002,0],tampa:[2.170+dx,0,.152],porta:[2.696,2.67,0]};S.background=null;
 const mk=c=>mat[c]||(mat[c]=c==='led'?simples('void main(){if(dot(vP,corte.xyz)+corte.w<0.)discard;vec3 c=vec3(.92,.91,.88)*uDia*.75+vec3(1.5,1.46,1.38)*min(1.2,uLed*1.3);gl_FragColor=vec4(fim(c),1.);}'):c==='tela'?simples('uniform sampler2D mapa;void main(){gl_FragColor=vec4(texture2D(mapa,vU).rgb*(.55+.45*uDia),1.);}',{mapa:{value:tTela}}):new T.ShaderMaterial({defines:Object.fromEntries((CLA[c]||[]).map(k=>[k,1])),uniforms:{mapa:{value:X[c]||branco},mDia:{value:dia},mLed:{value:led},mMan:{value:man},mSol:{value:sol},uW:luzU.uW,uJan:luzU.uJan,corte:luzU.corte,uDia:luzU.uDia,uLed:luzU.uLed,ocl,brilho:{value:c==='piso'?.10:.17}},vertexShader:VS,fragmentShader:FS,side:T.DoubleSide}));
 for(const g of D.g){let q=g.o;const n=g.n,G=new T.BufferGeometry(),at=(nm,A,k,norm,by)=>{G.setAttribute(nm,new T.BufferAttribute(new A(u.buffer.slice(q,q+n*by)),k,norm));q+=n*by};at('position',Uint16Array,4,true,8);at('normal',Int8Array,4,true,4);at('uv',Float32Array,2,false,8);at('uv2',Uint16Array,2,true,4);at('cor',Uint8Array,4,true,4);at('dia',Uint8Array,4,true,4);at('led',Uint8Array,4,true,4);at('man',Uint8Array,4,true,4);G.setIndex(new T.BufferAttribute(g.t===2?new Uint16Array(u.buffer.slice(q,q+g.i*2)):new Uint32Array(u.buffer.slice(q,q+g.i*4)),1));
  const p=pv[g.p]||[0,0,0],m=new T.Mesh(G,g.c==='espelho'?null:mk(g.c));m.scale.setScalar(g.s);m.position.set(g.lo[0]-p[0],g.lo[1]-p[1],g.lo[2]-p[2]);G.boundingSphere=new T.Sphere(V(.5,.5,.5),.87);if(!P[g.p]){P[g.p]=new T.Group();P[g.p].position.set(...p);P[g.p].rotation.order='ZYX';S.add(P[g.p])}
  if(g.c==='espelho'){m.material=espM;m.userData.esp=o==='abrir'?{p:[-.008,-.236,1.1],n:[-1,0,0]}:{p:[2.21,2.774,1.15],n:[0,-1,0]};P.esp=m}P[g.p].add(m)}
 // corredor atras da porta e ceu da janela
 const co=new T.Mesh(new T.PlaneGeometry(1.7,2.4),simples('void main(){vec3 c=vec3(.62,.62,.60)*(.35+.65*uDia+.2*uLed);float a=1.-smoothstep(.55,1.55,vP.x-2.85);gl_FragColor=vec4(mix(vec3(.80,.835,.81)*(.30+.70*uDia),fim(c),a),1.);}'));co.position.set(3.70,2.3,-.002);S.add(co);P.co=co;
 const ce=new T.Mesh(new T.PlaneGeometry(9,5),simples('void main(){float h=clamp((vP.z+.2)/3.6,0.,1.);vec3 m=mix(vec3(1.,.80,.56),vec3(.72,.82,.90),smoothstep(.15,.95,h));vec2 q=(vP.xz-vec2(1.95,1.72));m+=vec3(.5,.36,.18)*exp(-dot(q,q)*2.6)+vec3(.5)*smoothstep(.13,.10,length(q));vec3 d=mix(vec3(.93,.97,1.),vec3(.52,.76,.95),h);vec3 n=mix(vec3(.10,.13,.22),vec3(.035,.05,.11),h);gl_FragColor=vec4(m*uW.x+d*uW.y+n*uW.z,1.);}'));ce.rotation.x=PI/2;ce.position.set(1.35,-1.6,1.7);S.add(ce);P.ceu=ce;
 const no=(k)=>{if(!P[k]){P[k]=new T.Group();S.add(P[k])}return P[k]};EX.forEach(no);
 const vd=new T.ShaderMaterial({uniforms:{uDia:luzU.uDia,uW:luzU.uW},transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying vec3 vP;varying vec2 u;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'uniform float uDia;uniform vec3 uW;varying vec3 vP;varying vec2 u;void main(){float d=u.x*.62+u.y;float f=smoothstep(.52,.56,d)*(1.-smoothstep(.78,.82,d))+.7*smoothstep(.88,.90,d)*(1.-smoothstep(.95,.97,d));vec3 c=mix(vec3(.86,.93,.93),vec3(1.,.9,.78),uW.x)*(.25+.75*uDia);gl_FragColor=vec4(c,.13+.16*f);}'});
 for(const[k,x,y]of[['jan',1.0065,-.0675],['jan1',1.694,-.0375]]){const m=new T.Mesh(new T.PlaneGeometry(.643,.83),vd);m.rotation.x=PI/2;m.position.set(x,y,1.56);m.renderOrder=3;P[k].add(m)}P.puffG=[P.puff,P.tampa,P.par];
 const bo=window.Boneco(T,S,luzU),ro=window.Roteiro(T,o);let cp=[265,150];ro.poePonta(t=>risca(ro.K.risco(t))[0]);bo.planeja(ro);return{o,S,P,bo,ro,dx}})());
// ---- espelho de verdade: a cena vista do outro lado
const espR=new T.WebGLRenderTarget(1280,1280,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthTexture:new T.DepthTexture(1280,1280,T.UnsignedIntType)}),espC=new T.PerspectiveCamera(),espMt=new T.Matrix4(),espM=new T.ShaderMaterial({uniforms:{m:{value:espR.texture},x:{value:espMt},uDia:luzU.uDia,ok:{value:0}},vertexShader:'uniform mat4 x;varying vec4 q;void main(){vec4 w=modelMatrix*vec4(position,1.);q=x*w;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'uniform sampler2D m;uniform float uDia,ok;varying vec4 q;void main(){vec2 u=q.xy/q.w;vec3 l=vec3(.78,.84,.83)*(.25+.75*uDia);if(ok>.5&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)l=texture2D(m,u).rgb*vec3(.95,.97,.965);gl_FragColor=vec4(l,1.);}'});
function espelha(){espM.uniforms.ok.value=0;cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();const e=Q.P.esp;if(!e||!e.parent.visible)return;const p=V(...e.userData.esp.p).applyMatrix4(e.parent.matrixWorld),n=V(...e.userData.esp.n).transformDirection(e.parent.matrixWorld),v=p.clone().sub(cam.position);if(v.dot(n)>-.02)return;const pr=p.clone().project(cam);if(pr.z>1||Math.abs(pr.x)>9||Math.abs(pr.y)>9)return;
 const vp=v.reflect(n).negate().add(p);cam.updateMatrixWorld();const rot=new T.Matrix4().extractRotation(cam.matrixWorld),olha=V(0,0,-1).applyMatrix4(rot).add(cam.position),tg=p.clone().sub(olha).reflect(n).negate().add(p);espC.position.copy(vp);espC.up.set(0,1,0).applyMatrix4(rot).reflect(n);espC.lookAt(tg);espC.far=cam.far;espC.updateMatrixWorld();espC.projectionMatrix.copy(cam.projectionMatrix);espMt.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(espC.projectionMatrix).multiply(espC.matrixWorldInverse);
 const vis=paredes(espC.position,true);e.visible=false;luzU.corte.value.set(n.x,n.y,n.z,-n.dot(p)-.004);espC.near=.02;const pm=espC.projectionMatrix;pm.elements[10]=-(40+.05)/(40-.05);pm.elements[14]=-2*40*.05/(40-.05);R.setRenderTarget(espR);R.clear();R.render(Q.S,espC);R.setRenderTarget(null);e.visible=true;luzU.corte.value.set(0,0,0,1);espM.uniforms.ok.value=1;vis.forEach(([g,v])=>g.visible=v)}
// cada parede some quando a camera passa para o lado de fora
const FORA={w0:c=>c.x<.02,w1:c=>c.y>2.78,w2:c=>c.x>2.68,w3:c=>c.y<.02,jan:c=>c.y<.02,jan1:c=>c.y<.02,w4:c=>c.z>2.44};
function paredes(c,tudo){const r=[];for(const k in FORA){const g=Q.P[k];if(g){r.push([g,g.visible]);g.visible=tudo||!FORA[k](c)}}r.push([Q.P.co,Q.P.co.visible]);Q.P.co.visible=tudo||c.x<2.68||c.z>.5&&c.x>2.68&&t>0;Q.P.ceu.visible=tudo||c.y>.02;r.push([Q.P.ceu,true]);return r}
// ---- pose do quarto e do boneco no instante t
let ultR=-1,ultimo=null;
function pose(){const{P,ro,bo,dx}=Q,K=ro.K,a=k=>M[k]||0,p1=Math.min(LIM.porta1,K.porta1(t)+a('porta1')*LIM.porta1),p2=Math.min(LIM.porta2,K.porta2(t)+a('porta2')*LIM.porta2),gv=Math.max(K.gaveta(t)*.30,a('g3')*.13),pf=K.puff(t),tp=Math.max(K.tampa(t),a('tampa')),fo=Math.min(1,Math.max(K.folha(t),a('folha'))),rs=K.risco(t);
 P.porta1.rotation.z=p1;P.porta2.rotation.z=-p2;P.g3.position.x=gv;[0,1,2].forEach(i=>P['g'+i].position.x=[.36,.29,.21][i]*a('g'+i));P.gn.position.y=-.19*a('gn');P.jan1.position.x=-CURSO*lis(a('jan1'));luzU.uJan.value=CURSO*lis(a('jan1'));const px=pf[0]-.32*a('tampa');P.puff.position.set(px,pf[1],0);const eixo=2.170+dx;P.tampa.position.set(eixo+px,pf[1],.152);P.tampa.rotation.y=-PI/6*tp;
 // par do meio: gira junto com a frente enquanto esta na gaveta
 P.par.rotation.y=-PI/6*tp;{const c=Math.cos(-PI/6*tp),s=Math.sin(-PI/6*tp),x=-eixo,z=-.152;P.par.position.set(eixo+px+x*c+z*s,pf[1],.152-x*s+z*c)}
 if(P.folha&&op==='correr')P.folha.position.y=ro.folhaA(t)-.66*a('folha')*(1-K.folha(t));if(op==='abrir')P.porta.rotation.z=-LIM.porta*fo;
 if(Math.abs(rs-ultR)>.0015||rs===0&&ultR!==0){pinta(t===0?1:rs);ultR=rs}
 const gente=t>0;bo.G.visible=gente;P.par.visible=t<ro.tira||!gente;const cal=t>=ro.calca;bo.solto.visible=gente&&t>=ro.tira&&!cal;bo.ME.tenis.visible=bo.ME.sola.visible=cal;
 if(gente){ultimo=bo.pose(t);if(bo.solto.visible){const q=ro.par(t);bo.solto.position.copy(q.p);bo.solto.rotation.set(0,-q.inc,q.g,'ZYX')}
  bo.lapis.visible=t>41.9&&t<49.9;if(bo.lapis.visible){const p=ultimo.mao[0].clone(),d=t>42.4&&t<49.4?ro.ds(t):p.clone().add(V(.045,.012,-.05));bo.lapis.position.copy(d);bo.lapis.quaternion.setFromUnitVectors(V(0,1,0),p.clone().add(V(-.03,-.01,.055)).sub(d).normalize())}}else bo.lapis.visible=false;
 ocl.value.forEach((v,i)=>{if(gente&&i<bo.oclu.length/4)v.set(bo.oclu[i*4],bo.oclu[i*4+1],bo.oclu[i*4+2],bo.oclu[i*4+3]);else v.set(0,0,-9,.001)});
 // o puff puxado leva a propria sombra
 if(Math.abs(px)+Math.abs(pf[1])>.02){const c=[eixo+px+.2,1.48+pf[1]];ocl.value[12].set(c[0],c[1]-.18,.17,.19);ocl.value[13].set(c[0],c[1]+.18,.17,.19)}
 luzU.uW.value.set(...hM);luzU.uDia.value=.84*hM[0]+hM[1]+.12*hM[2];luzU.uLed.value=luzM*(.75+1.55*hM[2])}
// ---- 360
const S360=new T.Scene();let pan=null,az=0,el=-.05,azV=0,elV=0,fov360=72;const DIR=(x,y,z)=>{const c=PN.camera,d=V(x-c[0],y-c[1],z-c[2]).normalize();return d};
const carregaPano=o=>LP[o]||(LP[o]=script('pano_'+o+'.js').then(async()=>{const D=window.PANOS[o];window.PANOS[o]=null;const g=new T.Group(),NC=D.nx,NL=D.ny;await Promise.all(D.t.map(async(s,k)=>{const x=await tex(s,false,false),i=k%NC,j=(k/NC)|0,u0=i/NC,u1=(i+1)/NC,v0=j/NL,v1=(j+1)/NL,N=16,p=[],q=[],I=[],b=D.borda;for(let a=0;a<=N;a++)for(let c=0;c<=N;c++){const u=u0+(u1-u0)*c/N,v=v0+(v1-v0)*a/N,h=(u-.5)*2*PI*(PN.espelha?1:-1)+PN.giro*PI/180,e=(.5-v)*PI;p.push(10*Math.cos(e)*Math.cos(h),10*Math.cos(e)*Math.sin(h),10*Math.sin(e));q.push((b+(1-2*b)*c/N),(b+(1-2*b)*a/N));if(a<N&&c<N){const w=a*(N+1)+c;I.push(w,w+1,w+N+2,w,w+N+2,w+N+1)}}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('uv',new T.Float32BufferAttribute(q,2));G.setIndex(I);g.add(new T.Mesh(G,new T.MeshBasicMaterial({map:x,side:T.DoubleSide,depthWrite:false})))}));return g}));
// ---- toques
const raio=new T.Raycaster(),pts=$('pontos');function monteItens(){ITENS=itens(op);cxs=ITENS.map(i=>{const[a,b,c,d,e,f]=i.c,m=new T.Mesh(new T.BoxGeometry(d-a,e-b,f-c));m.position.set((a+d)/2,(b+e)/2,(c+f)/2);m.updateMatrixWorld();return m});pts.innerHTML=ITENS.map((i,k)=>`<button class="pt" aria-label="Abrir: ${i.n}"><span>${i.n}</span></button>`).join('')+'<div class="et" hidden></div>'.repeat(4);bp=[...pts.querySelectorAll('.pt')];et=[...pts.querySelectorAll('.et')];bp.forEach((b,k)=>b.onclick=()=>toca1(k));for(const k in M)delete M[k];for(const k in Mt)delete Mt[k];ITENS.forEach(i=>i.a.forEach(a=>M[a]=Mt[a]=0))}
const fecha=()=>{for(const a in Mt)Mt[a]=0};
async function toca1(k){if(modo==='pano')await entra3d();toca=false;zera();const i=ITENS[k];if(sel===k)return solta1();fecha();i.a.forEach(a=>Mt[a]=1);sel=k;livre=false;mira(i.o,i.m,i.f);et.forEach((d,j)=>{d.hidden=!i.e[j];if(i.e[j])d.textContent=i.e[j][0]});suja=true;rotulo()}
function zera(){if(t>0){t=0;if(hAuto)hora='dia';if(lAuto)luzT=hora==='noite'?1:0}}
function larga(){sel=null;fecha();et.forEach(d=>d.hidden=true)}
function solta1(){larga();zera();livre=false;miraP(0);suja=true;rotulo()}
{let d=null;const X=new Map();let pin=0;cv.addEventListener('pointerdown',e=>{d=[e.clientX,e.clientY];X.set(e.pointerId,[e.clientX,e.clientY]);pin=0;if(modo==='pano'){try{cv.setPointerCapture(e.pointerId)}catch(x){}azV=elV=0}});
 cv.addEventListener('pointermove',e=>{const a=X.get(e.pointerId);if(!a||modo!=='pano')return;if(X.size===1){const k=fov360/cv.clientHeight*PI/180*1.05;azV=(e.clientX-a[0])*k;elV=(e.clientY-a[1])*k;az+=azV;el+=elV;suja=true}else{const o=[...X].find(q=>q[0]!==e.pointerId)[1],l=Math.hypot(e.clientX-o[0],e.clientY-o[1]);if(pin)fov360=Math.min(85,Math.max(38,fov360*pin/l));pin=l;suja=true}X.set(e.pointerId,[e.clientX,e.clientY])});
 const fim=e=>{X.delete(e.pointerId);pin=0;if(e.type==='pointerup'&&d&&Math.hypot(e.clientX-d[0],e.clientY-d[1])<8&&!toca&&modo==='3d'){const r=cv.getBoundingClientRect();raio.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);const v=cxs.filter((c,k)=>k<ITENS.length&&!(cam.position.z>2.44&&k===ITENS.length-1)),h=raio.intersectObjects(v)[0];if(h)toca1(cxs.indexOf(h.object))}};cv.addEventListener('pointerup',fim);cv.addEventListener('pointercancel',fim);cv.addEventListener('wheel',e=>{if(modo==='pano'){e.preventDefault();fov360=Math.min(85,Math.max(38,fov360*Math.exp(e.deltaY*.0008)));suja=true}},{passive:false})}
const vp=V(0,0,0),poeP=(d,x,y,z)=>{if(modo==='pano')vp.copy(DIR(x,y,z)).multiplyScalar(5);else vp.set(x,y,z);const c=modo==='pano'?c360:cam;vp.project(c);const w=cv.clientWidth,h=cv.clientHeight,on=vp.z<1&&Math.abs(vp.x)<1.05&&Math.abs(vp.y)<1.05;d.style.visibility=on?'':'hidden';if(!on)return;let X=(vp.x+1)/2*w,Y=(1-vp.y)/2*h;if(d.className==='et'){const l=d.offsetWidth/2+8;X=Math.min(w-l,Math.max(l,X));Y=Math.min(h-80,Math.max(76,Y))}d.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`+(d.className==='et'?' translate(-50%,-50%) scale(var(--z,1))':'')};
// bolinhas e etiquetas encolhem junto com o zoom, para nao tapar o que esta dentro do movel
const perto=(a,b,min)=>Math.max(min,Math.min(1,a/b)),escala=()=>{let z;if(modo==='pano')z=perto(Math.tan(fov360*PI/360),Math.tan(72*PI/360),.4);else{const p=sel===null?[PASSOS[0][3],PASSOS[0][4]]:[ITENS[sel].o,ITENS[sel].m],d=V(...p[0]).distanceTo(V(...p[1]));z=perto(cam.position.distanceTo(O.target),d*.97,sel===null?.35:.55)}z=z.toFixed(2);if(pts.dataset.z!==z){pts.dataset.z=z;pts.style.setProperty('--z',z);pts.classList.toggle('longe',z<.72)}};
const etiquetas=()=>{escala();const m=modo==='pano'||!toca&&t===0&&sel===null;bp.forEach((b,k)=>{const i=ITENS[k],v=m&&!(modo==='3d'&&(k===ITENS.length-1&&cam.position.z>2.44||i.n==='Batente de piso'));b.style.display=v?'':'none';if(v)poeP(b,...i.p)});if(sel!==null&&modo==='3d')ITENS[sel].e.forEach((e,j)=>poeP(et[j],e[1],e[2],e[3]))};
// ---- camera
const c360=new T.PerspectiveCamera(72,1,.1,40);c360.up.set(0,0,1);
const lente=f=>{cam.fov=2*Math.atan(Math.tan(f*PI/360)*Math.max(1,1.5/cam.aspect))*180/PI;cam.updateProjectionMatrix()},mira=(o,a,f,ja)=>{fovA=f||34;camAlvo=[V(...o),V(...a)];if(ja){cam.position.copy(camAlvo[0]);O.target.copy(camAlvo[1]);fovM=fovA;lente(fovM);O.update()}},miraP=(i,ja)=>mira(PASSOS[i][3],PASSOS[i][4],PASSOS[i][5],ja),qual=t=>{let i=0;PASSOS.forEach((p,k)=>{if(t>=p[0])i=k});return i};
let PRM=1.5;const tam=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;R.setPixelRatio(Math.min(devicePixelRatio||1,PRM,Math.sqrt(2.1e6/(w*h))));R.setSize(w,h,false);cam.aspect=c360.aspect=w/h;c360.updateProjectionMatrix();lente(fovM);suja=true};
O.addEventListener('start',()=>{if(modo==='3d'){livre=true;camAlvo=null}});O.addEventListener('change',()=>suja=true);new ResizeObserver(tam).observe(cv);
// ---- botoes
const temPano=o=>!!(IM.pano&&IM.pano[o]);const HB={manha:'h0',dia:'h1',noite:'h2'},poeHora=(h,pessoa)=>{hora=h;if(pessoa){hAuto=false;lAuto=false;luzT=h==='noite'?1:0}rotulo();suja=true};
// no passeio: comeca de manha, segue de dia e anoitece quando ela senta para desenhar
const horaT=t=>t<13.4?'manha':t<40.8?'dia':'noite',aceso=()=>lAuto&&t>0?Q&&Q.ro.K.noite(t)>.02?1:0:luzT;
function rotulo(){const p=modo==='pano';$('hora').hidden=$('luz').hidden=p||modo===null;$('volta').hidden=p||modo===null||!temPano(op);$('dia').hidden=modo===null;const A=aceso();$('luz').textContent=A?'Apagar LED':'Acender LED';$('luz').setAttribute('aria-pressed',!!A);const F=Q?Q.ro.fim:99,L=$('legenda');$('dia').textContent=toca?'Pausar':p||sel!==null||t===0||t>=F?'Passeio':'Continuar';
 if(!p&&sel!==null){L.hidden=false;L.innerHTML=ITENS[sel].n+'<b aria-hidden="true">×</b>';L.setAttribute('aria-label','Fechar: '+ITENS[sel].n)}else{L.removeAttribute('aria-label');L.hidden=p||t===0;const x=PASSOS[qual(t)][2],s=Array.isArray(x)?x[op==='abrir'?1:0]:x;if(L.textContent!==s)L.textContent=s}
 for(const o of['correr','abrir'])$('op_'+o).setAttribute('aria-pressed',o===op);for(const h in HB)$(HB[h]).setAttribute('aria-pressed',h===hora);window.vidro&&vidro.move()}
const espera=async p=>{let n=setTimeout(()=>$('carga').hidden=false,120);try{return await p}finally{clearTimeout(n);$('carga').hidden=true}},erro=e=>{console.error(e);$('carga').hidden=false;$('carga').textContent='Não abriu. Confira a internet e recarregue a página.'};
async function entra3d(){const o=op;let q;try{q=await espera(carrega(o))}catch(e){erro(e);return}if(o!==op)return;const novo=modo!=='3d'||!Q;Q=q;modo='3d';O.enabled=true;ultR=-1;if(novo)miraP(qual(t),true);tam();rotulo();suja=true}
async function entraPano(){const o=op;let g;try{g=await espera(carregaPano(o))}catch(e){console.error(e);IM.pano[o]=null;return entra3d()}if(o!==op)return;if(pan)S360.remove(pan);pan=g;S360.add(g);modo='pano';toca=false;larga();t=0;O.enabled=false;tam();rotulo();suja=true;setTimeout(()=>carrega(o).catch(()=>{}),900)}
async function troca(o){if(o===op)return;op=o;larga();toca=false;t=0;monteItens();rotulo();if(modo==='pano'&&temPano(o))return entraPano();livre=false;await entra3d();miraP(0)}
$('op_correr').onclick=()=>troca('correr');$('op_abrir').onclick=()=>troca('abrir');$('volta').onclick=()=>entraPano();$('legenda').onclick=()=>{if(sel!==null)solta1()};$('luz').onclick=()=>{luzT=aceso()?0:1;lAuto=false;rotulo();suja=true};for(const h in HB)$(HB[h]).onclick=()=>poeHora(h,true);
$('dia').onclick=async()=>{if(modo==='pano'){await entra3d();t=0}if(!Q)return;if(toca)toca=false;else{larga();if(t>=Q.ro.fim)t=0;if(t===0){t=.01;hAuto=lAuto=true;hora='manha'}toca=true;livre=false;miraP(qual(t))}rotulo();suja=true};
const comeca=()=>{if(modo||comeca.ja)return;comeca.ja=true;temPano(op)?entraPano():entra3d()};
addEventListener('aba',e=>{ativa=e.detail===1;suja=true;if(ativa)comeca();else if(toca){toca=false;rotulo()}});monteItens();rotulo();
// ---- laco
const rel=new T.Clock();let lant=0,rq=0,lento=0;
// ritmo: se cair, primeiro baixa a resolucao do 3D, depois o vidro dos botoes menores
const FQ={n:0,s:0,fps:0},conta=d=>{FQ.n++;FQ.s+=Math.min(.5,d);if(FQ.s>1){FQ.fps=FQ.n/FQ.s;FQ.n=FQ.s=0;lento=FQ.fps<36?lento+1:0;if(lento>1&&PRM>1){PRM=PRM>1.25?1.25:1;lento=0;tam()}else window.vidro&&vidro.ritmo(FQ.fps)}};(function anda(){requestAnimationFrame(anda);rq=rel.getDelta();const dt=Math.min(.05,rq);if(!modo||!ativa||document.hidden)return;
 if(modo==='pano'){if(Math.abs(azV)+Math.abs(elV)>1e-5&&!suja){az+=azV;el+=elV;azV*=.93;elV*=.93;suja=true}if(!suja)return;suja=false;el=Math.max(-1.35,Math.min(1.35,el));c360.fov=fov360;c360.updateProjectionMatrix();c360.lookAt(Math.cos(el)*Math.cos(az),Math.cos(el)*Math.sin(az),Math.sin(el));c360.updateMatrixWorld();R.clear();R.render(S360,c360);etiquetas();if(Math.abs(azV)+Math.abs(elV)>1e-5)setTimeout(()=>suja=suja,0);return}
 if(!Q)return;if(toca){conta(rq);const a=qual(t);t+=dt;if(t>=Q.ro.fim){t=Q.ro.fim;toca=false}const b=qual(t);if(b!==a){if(!livre)miraP(b);rotulo()}if(!toca)rotulo();suja=true}
 if(t>0&&hAuto){const h=horaT(t);if(h!==hora){hora=h;rotulo()}}{const H=HO[hora];let m=0;for(let i=0;i<3;i++)m=Math.max(m,Math.abs(H[i]-hM[i]));if(m>.003){const u=1-Math.exp(-dt*2.2);hM=hM.map((v,i)=>v+(H[i]-v)*u);suja=true}else if(m){hM=[...H];suja=true}}
 const lA=aceso();if(lA!==lant){lant=lA;rotulo()}
 for(const a in M){const d=Mt[a]-M[a];if(a==='jan1'){if(d){M[a]=d>0?Math.min(1,M[a]+dt):Math.max(0,M[a]-dt);suja=true}continue}if(Math.abs(d)>.001){M[a]+=d*(1-Math.exp(-dt*4.2));suja=true}else if(d){M[a]=Mt[a];suja=true}}if(Math.abs(lA-luzM)>.004){luzM+=(lA-luzM)*(1-Math.exp(-dt*(t>0&&lAuto?1.6:4)));suja=true}else if(luzM!==lA){luzM=lA;suja=true}
 if(Math.abs(fovA-fovM)>.05){fovM+=(fovA-fovM)*(1-Math.exp(-dt*2));lente(fovM);suja=true}
 if(camAlvo&&!livre){const u=1-Math.exp(-dt*2);const d=cam.position.distanceTo(camAlvo[0]);if(d>.003){cam.position.lerp(camAlvo[0],u);O.target.lerp(camAlvo[1],u);suja=true}}
 O.update();if(!suja)return;suja=false;desenha()})();
function desenha(){pose();Q.S.updateMatrixWorld();espelha();paredes(cam.position,false);R.setClearColor(new T.Color(.80,.835,.81).multiplyScalar(.30+.70*luzU.uDia.value));R.clear();R.render(Q.S,cam);etiquetas()}
// uso nos testes
window.quarto={T,estado:()=>({op,modo,t,toca,sel}),troca,entra3d,entraPano,abre:k=>{sel=null;return toca1(k).then(()=>{Object.assign(M,Mt);const i=ITENS[k];mira(i.o,i.m,i.f,true);hM=[...HO[hora]];luzM=aceso();desenha()})},solta:()=>{solta1();Object.assign(M,Mt);miraP(0,true)},vai:(s,o,a,f)=>{larga();Object.assign(M,Mt);t=s;toca=false;if(hAuto)hora=t>0?horaT(t):hora;hM=[...HO[hora]];luzM=aceso();livre=!!o;o?mira(o,a,f,true):miraP(qual(s),true);desenha();rotulo()},q:()=>Q,pose:s=>{t=s;pose();return ultimo},itens:()=>ITENS,gira:(a,e)=>{az=a;el=e;suja=true},info:()=>R.info,hora:h=>{poeHora(h,true);hM=[...HO[h]];luzM=luzT;if(Q)desenha()},led:v=>{luzT=v;lAuto=false;luzM=v;rotulo();desenha()},solto:()=>{hAuto=lAuto=true},fps:()=>[FQ.fps,PRM],desenha:()=>desenha(),LIM,CURSO};
}}

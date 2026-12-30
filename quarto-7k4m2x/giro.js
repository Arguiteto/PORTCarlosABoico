// movimento do aparelho: iPhone pede permissao num toque, Android liga sozinho. So funciona em https
window.Giro=(()=>{
const E=window.DeviceOrientationEvent,pede=!!E&&typeof E.requestPermission==='function';let on=false,d=null,ult=0,ouve=false;
const le=e=>{if(e.beta===null||e.gamma===null||e.alpha===null)return;d=[e.alpha,e.beta,e.gamma];ult=performance.now()};
const escuta=()=>{if(!ouve){ouve=true;addEventListener('deviceorientation',le)}on=true};
return{pede,existe:!!E,
 // devolve true quando chega leitura do sensor
 async liga(){if(!E)return false;if(pede){let r;try{r=await E.requestPermission()}catch(e){return false}if(r!=='granted')return false}escuta();for(let i=0;i<12;i++){if(d&&performance.now()-ult<600)return true;await new Promise(r=>setTimeout(r,100))}return false},
 desliga(){on=false},ativo:()=>on&&!!d&&performance.now()-ult<2500,
 // orientacao da camera num mundo com z para cima
 quat(T,q){const g=Math.PI/180,o=(screen.orientation&&typeof screen.orientation.angle==='number'?screen.orientation.angle:window.orientation||0)*g;return q.setFromEuler(new T.Euler(d[1]*g,d[2]*g,d[0]*g,'ZXY')).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-o))},
 teste:v=>{on=true;ouve=true;d=v;ult=performance.now()}}})();
// olhar com o aparelho: o dedo so acerta a direcao (quem esta no comodo alinha com a parede de verdade)
window.Olhar=T=>{const q=new T.Quaternion(),s=new T.Quaternion(),z=new T.Vector3(0,0,1),r=new T.Quaternion(),f=new T.Vector3();let off=null;
 const rumo=k=>{f.set(0,0,-1).applyQuaternion(k);if(Math.abs(f.z)>.95){const c=f.z<0?1:-1;f.set(0,1,0).applyQuaternion(k).multiplyScalar(c)}return Math.atan2(f.y,f.x)};
 return{solta:()=>off=null,arrasta:v=>{if(off!==null)off+=v},off:v=>v===undefined?off:off=v,
 // aplica na camera e devolve o rumo atual
 aplica(cam,az,dt){Giro.quat(T,q);if(off===null){off=az-rumo(q);s.copy(q)}else s.slerp(q,1-Math.exp(-dt*16));cam.quaternion.copy(r.setFromAxisAngle(z,off)).multiply(s);return rumo(cam.quaternion)}}};

// vidro liquido: refracao na borda (mapa de deslocamento em SVG) no Chrome do tablet; fosco simples como reserva
window.vidro=(()=>{
const raiz=document.documentElement,N='http://www.w3.org/2000/svg',ua=navigator.userAgent,forca=/[?&]fosco/.test(location.search);
const cromo=/Chrom(e|ium)\//.test(ua)&&!/iPhone|iPad|CriOS|Firefox/.test(ua)&&CSS.supports('backdrop-filter','url(#a) blur(1px)');
const menosT=/[?&](vidro|fosco)/.test(location.search)?{matches:false,addEventListener(){}}:matchMedia('(prefers-reduced-transparency:reduce)');   // ?vidro mostra o vidro mesmo com a transparencia desligada no aparelho
let nivel=forca||!cromo?1:0;   // 0 refracao em todos os paineis; .5 so na pilula das abas; 1 fosco
const svg=document.createElementNS(N,'svg');svg.setAttribute('width',0);svg.setAttribute('height',0);svg.setAttribute('aria-hidden','true');svg.style.cssText='position:absolute;pointer-events:none';document.body.append(svg);
const BORDA=18,ALT=15,IOR=1.5,perfil=t=>Math.pow(1-Math.pow(1-t,4),.25);
// desvio do raio em cada distancia da borda, pela lei de Snell
const TB=[];let MX=0;for(let i=0;i<=64;i++){const t=Math.max(.012,i/64),d=(perfil(Math.min(1,t+.004))-perfil(t-.004))/.008*ALT/BORDA,a=Math.atan(Math.max(0,d)),b=Math.asin(Math.sin(a)/IOR),v=perfil(t)*ALT*Math.tan(a-b);TB.push(i===64?0:v);MX=Math.max(MX,v)}
const ESC=Math.min(26,MX*1.6);
function mapa(w,h,r){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),I=x.createImageData(w,h),D=I.data;r=Math.min(r,w/2,h/2);const bd=Math.min(BORDA,h/2);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const px=i+.5-w/2,py=j+.5-h/2,qx=Math.abs(px)-(w/2-r),qy=Math.abs(py)-(h/2-r);let nx,ny,d;if(qx>0&&qy>0){const l=Math.hypot(qx,qy)||1;d=r-l;nx=qx/l*Math.sign(px);ny=qy/l*Math.sign(py)}else if(qx>qy){d=r-qx;nx=Math.sign(px);ny=0}else{d=r-qy;nx=0;ny=Math.sign(py)}
  const t=Math.min(1,Math.max(0,d/bd)),m=TB[Math.round(t*64)]/MX,k=(j*w+i)*4;D[k]=128-nx*m*127;D[k+1]=128-ny*m*127;D[k+2]=128;D[k+3]=255}
 x.putImageData(I,0,0);return c.toDataURL()}
let id=0;const L=new Map();
function poe(e){const w=e.offsetWidth,h=e.offsetHeight;if(!w||!h)return;const q=L.get(e)||{};L.set(e,q);const usa=nivel===0||nivel===.5&&e.id==='abas';if(!usa||menosT.matches){e.style.removeProperty('--vf');e.classList.remove('refrata');return}
 if(q.w!==w||q.h!==h){q.w=w;q.h=h;const u=mapa(w,h,parseFloat(getComputedStyle(e).borderTopLeftRadius)||h/2);if(q.f)q.f.remove();const n='vd'+(++id);svg.insertAdjacentHTML('beforeend',`<filter id="${n}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="1.4" result="b"/><feImage href="${u}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feDisplacementMap in="b" in2="m" scale="${ESC*2}" xChannelSelector="R" yChannelSelector="G"/></filter>`);q.f=svg.lastChild;q.n=n}
 e.style.setProperty('--vf',`url(#${q.n}) saturate(1.4)`);e.classList.add('refrata')}
const ro=new ResizeObserver(l=>l.forEach(i=>poe(i.target)));
const liga=()=>document.querySelectorAll('.vd').forEach(e=>{if(!L.has(e)){L.set(e,{});ro.observe(e)}}),todos=()=>[...L.keys()].forEach(poe);
// o vidro claro da escolha ativa desliza de um botao para o outro
const move=()=>document.querySelectorAll('.desl').forEach(g=>{const a=g.querySelector('[aria-selected=true],[aria-pressed=true]');let i=g.querySelector('i.gota');if(!i){i=document.createElement('i');i.className='gota';g.prepend(i)}if(!a||!a.offsetWidth){i.style.opacity=0;return}i.style.opacity=1;i.style.width=a.offsetWidth+'px';i.style.height=a.offsetHeight+'px';i.style.transform=`translate(${a.offsetLeft}px,${a.offsetTop}px)`});
// abaixo de 30 quadros por segundo: botoes menores viram fosco; depois as abas; por fim sem desfoque nas etiquetas
let ruim=0;const ritmo=f=>{if(document.hidden)return;ruim=f<30?ruim+1:0;if(ruim<2)return;ruim=0;if(nivel===0)nivel=.5;else if(nivel===.5)nivel=1;else raiz.classList.add('leve');todos()};
const classe=()=>raiz.classList.toggle('opaco',menosT.matches);menosT.addEventListener('change',()=>{classe();todos()});classe();
const obsG=new ResizeObserver(move);obsG.observe(document.body);document.querySelectorAll('.desl,.desl button').forEach(e=>obsG.observe(e));
return{liga:()=>{liga();move()},move,ritmo,nivel:v=>{if(v!==undefined){nivel=v;todos()}return nivel},cromo}})();

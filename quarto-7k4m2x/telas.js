{ // abas, amostras meio a meio, pranchas e tela cheia
const $=i=>document.getElementById(i),telas=$('telas'),IM=window.IMAGENS,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const PR=IM.pranchas||[],FO=IM.fotos||[],NA=IM.amostras||{};
if(!PR.length){$('projeto').remove();$('n3').remove()}
if(!FO.length){$('t2').remove();$('n2').remove()}
const abas=[...$('abas').querySelectorAll('button')],sec=[...telas.children];
// ---- passar de tela
let atual=0,trava=0;const marca=i=>{if(i===atual||!sec[i])return;const de=atual;atual=i;abas.forEach((b,k)=>b.setAttribute('aria-selected',k===i));vidro.move();dispatchEvent(new CustomEvent('aba',{detail:i,de}))};
const vai=i=>{if(!sec[i])return;const b=calmo||document.hidden||Math.abs(i-atual)>1?'auto':'smooth';trava=performance.now()+900;marca(i);telas.scrollTo({left:i*telas.clientWidth,behavior:b});setTimeout(()=>{if(atual===i)telas.scrollLeft=i*telas.clientWidth},900)};
window.passa=d=>vai(Math.max(0,Math.min(sec.length-1,atual+d)));
abas.forEach((b,i)=>b.onclick=()=>vai(i));document.querySelectorAll('.ir').forEach(b=>sec[+b.dataset.v]?b.onclick=()=>vai(+b.dataset.v):b.remove());
telas.addEventListener('scroll',()=>{if(performance.now()>trava)marca(Math.round(telas.scrollLeft/telas.clientWidth))},{passive:true});new ResizeObserver(()=>{telas.scrollLeft=atual*telas.clientWidth}).observe(telas);
// arrastar em cima das abas tambem passa; com o mouse, arrastar as telas 2 e 3
var arrastou=false;telas.addEventListener('dragstart',e=>e.preventDefault());
{let m=null;const ini=e=>{const n=e.target.closest('#abas'),t=e.target.closest('.tela');m=n||e.pointerType==='mouse'&&t&&!t.querySelector('.palco')?[e.clientX,e.clientY]:null};addEventListener('pointerdown',ini);
 addEventListener('pointerup',e=>{if(m){const dx=e.clientX-m[0],dy=e.clientY-m[1];if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)){arrastou=true;passa(dx<0?1:-1);setTimeout(()=>arrastou=false,80)}}m=null});$('abas').addEventListener('click',e=>{if(arrastou){e.stopPropagation();e.preventDefault()}},true)}
addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;if($('cheia').open)mostra(n+d);else passa(d)});
// ---- amostras: o render de um lado, os materiais dele do outro
const arq=k=>`am_${k}.webp`,arq4=k=>`am_${k}_4k.webp`;let LA=[],LF=FO.map(f=>[f[0],f[1],f[0]]),fi=-1;
const poePainel=()=>{const l=FO[fi][2];LA=l.map(k=>[arq4(k),NA[k],arq(k)]);$('painel').innerHTML=l.map((k,i)=>`<button class="am ${k}" data-i="${i}" aria-label="Ampliar: ${NA[k]}" style="background-image:url(${arq(k)})"><span class="vd">${NA[k]}</span></button>`).join('');$('painel').querySelectorAll('.am').forEach(b=>b.onclick=()=>arrastou||abre(LA,+b.dataset.i))};
const foto=i=>{if(i===fi||!FO[i])return;const prim=fi<0;fi=i;[...$('bolas').children].forEach((b,k)=>b.classList.toggle('v',k===i));if(prim||calmo)return poePainel();$('painel').classList.add('troca');setTimeout(()=>{poePainel();$('painel').classList.remove('troca')},180)};
if(FO.length){const f=$('fotos');$('bolas').innerHTML='<i></i>'.repeat(FO.length);f.innerHTML=FO.map((x,i)=>`<button class="foto" aria-label="Ampliar: ${x[1]}"><img src="${x[0]}" alt="${x[1]}" loading="${i?'lazy':'eager'}"></button>`).join('');[...f.children].forEach((b,i)=>b.onclick=()=>arrastou||abre(LF,i));
 f.addEventListener('scroll',()=>foto(Math.round(f.scrollTop/f.clientHeight)),{passive:true});new ResizeObserver(()=>{f.scrollTop=Math.max(0,fi)*f.clientHeight}).observe(f);foto(0)}
// ---- pranchas: folha inteira, uma embaixo da outra; a imagem grande so vem ao ampliar
let qi=-1;const LP=PR.map((p,i)=>[p.replace('.webp','_g.webp'),`Folha ${i+1}`,p]);
if(PR.length){const f=$('fita'),folha=i=>{if(i===qi||!PR[i])return;qi=i;[...$('bolas2').children].forEach((b,k)=>b.classList.toggle('v',k===i));$('fundo').style.backgroundImage=`url(${PR[i].replace('.webp','_p.webp')})`};$('bolas2').innerHTML='<i></i>'.repeat(PR.length);f.innerHTML=PR.map((p,i)=>`<button class="quadro" aria-label="Ampliar folha ${i+1}"><img src="${p}" alt="Folha ${i+1} do projeto" loading="lazy"></button>`).join('');[...f.children].forEach((b,i)=>b.onclick=()=>arrastou||abre(LP,i));
 f.addEventListener('scroll',()=>folha(Math.round(f.scrollTop/f.clientHeight)),{passive:true});new ResizeObserver(()=>{f.scrollTop=Math.max(0,qi)*f.clientHeight}).observe(f);folha(0)}
// ---- tela cheia
const L=$('lupa'),im=L.querySelector('img');let LI=[],n=0,k=1,x=0,y=0,kmin=1,IW=1,IH=1,vez=0;
const poe=()=>{const w=L.clientWidth,h=L.clientHeight,W=IW*k,H=IH*k;x=W<=w?(w-W)/2:Math.min(0,Math.max(w-W,x));y=H<=h?(h-H)/2:Math.min(0,Math.max(h-H,y));im.style.transform=`translate(${x}px,${y}px) scale(${k})`};
const base=()=>(LI===LA?Math.max:Math.min)(L.clientWidth/IW,L.clientHeight/IH),cabe=()=>{k=kmin=base();x=(L.clientWidth-IW*k)/2;y=(L.clientHeight-IH*k)/2;poe()};
const zoom=(f,cx=L.clientWidth/2,cy=L.clientHeight/2)=>{const q=Math.min(Math.max(LI===LP?1.6:2.2,kmin*3),Math.max(kmin,k*f));x=cx-(cx-x)*q/k;y=cy-(cy-y)*q/k;k=q;poe()};
function mostra(i){n=(i+LI.length)%LI.length;const v=++vez,a=LI[n];$('titulo').textContent=a[1];im.alt=a[1];const poeI=(s,prim)=>{const t=new Image();t.onload=()=>{if(v!==vez)return;const r=IW*k,jx=x,jy=y;im.src=s;IW=t.naturalWidth;IH=t.naturalHeight;im.style.width=IW+'px';im.style.height=IH+'px';if(prim)cabe();else{k=r/IW;kmin=base();x=jx;y=jy;poe()}if(prim&&a[0]!==a[2])poeI(a[0],false)};t.src=s};poeI(a[2],true)}
function abre(l,i){if($('cheia').open)return;LI=l;im.removeAttribute('src');$('cheia').showModal();mostra(i)}
$('fecha').onclick=()=>$('cheia').close();L.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
const P=new Map();let ini=null,tq=0;L.addEventListener('pointerdown',e=>{try{L.setPointerCapture(e.pointerId)}catch(x){}P.set(e.pointerId,[e.clientX,e.clientY]);ini=[e.clientX,e.clientY,P.size]});
L.addEventListener('pointermove',e=>{const a=P.get(e.pointerId);if(!a)return;if(P.size===1){x+=e.clientX-a[0];y+=e.clientY-a[1];poe()}else{const o=[...P].find(p=>p[0]!==e.pointerId)[1],d0=Math.hypot(a[0]-o[0],a[1]-o[1]),d1=Math.hypot(e.clientX-o[0],e.clientY-o[1]);zoom(d1/(d0||1),(e.clientX+o[0])/2,(e.clientY+o[1])/2)}P.set(e.pointerId,[e.clientX,e.clientY])});
const solta=e=>{if(P.size===1&&ini&&ini[2]===1&&e.type==='pointerup'){const d=e.clientX-ini[0],v=e.clientY-ini[1];if(k<=kmin*1.02&&Math.abs(d)>70&&Math.abs(d)>Math.abs(v))mostra(n+(d<0?1:-1));else if(Math.hypot(d,v)<8){const g=performance.now();if(g-tq<320){k>kmin*1.3?cabe():zoom(2.4,e.clientX,e.clientY);tq=0}else tq=g}}P.delete(e.pointerId)};L.addEventListener('pointerup',solta);L.addEventListener('pointercancel',solta);new ResizeObserver(()=>$('cheia').open&&cabe()).observe(L);
vidro.liga();dispatchEvent(new CustomEvent('aba',{detail:0}));
const h={'#dentro':1,'#amostras':2,'#pranchas':3}[location.hash];if(h)vai(h);
}

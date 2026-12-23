{ // abas, amostras, imagens do projeto e tela cheia
const MARCENARIA=false; // folhas de marcenaria fora ate a conferencia das cotas
const $=i=>document.getElementById(i),telas=$('telas'),abas=[0,1,2].map(i=>$('n'+i)),IM=window.IMAGENS||{fotos:{}};
// amostra: arquivo, nome, onde vai, colunas, linhas
const AM=[['mdf','MDF amadeirado escuro','Marcenaria',4,2],['linho','Linho verde','Cabeceira',3,1],['sage','Sálvia costeira','Pintura',2,1],['creme','Creme','Paredes e teto',3,1],['espelho','Espelho','',2,1],['led','LED 4000K','Gesso, nichos e cabeceira',4,1],['tomada','Tomada','Tramontina branca',2,1],['piso','Piso branco','',6,1],['preto','Preto fosco','Mão francesa, ganchos e base da cama',6,1]];
$('painel').innerHTML=AM.map((a,i)=>`<button class="am" data-i="${i}" aria-label="Ampliar: ${a[1]}" style="background-image:url(am_${a[0]}.webp);grid-column:span ${a[3]};grid-row:span ${a[4]}"><span class="vd"><b>${a[1]}</b>${a[2]}</span></button>`).join('');
const LA=AM.map(a=>['am_'+a[0]+'_4k.webp',a[1],'am_'+a[0]+'.webp']);document.querySelectorAll('.am').forEach(b=>b.onclick=()=>arrastou||abre(LA,+b.dataset.i));
// abas
let atual=0,trava=0;const marca=i=>{if(i===atual)return;atual=i;abas.forEach((b,k)=>b.setAttribute('aria-selected',k===i));vidro.move();dispatchEvent(new CustomEvent('aba',{detail:i}))};
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,vai=i=>{const b=calmo||document.hidden||Math.abs(i-atual)>1?'auto':'smooth';marca(i);trava=performance.now()+900;telas.scrollTo({left:i*telas.clientWidth,behavior:b});setTimeout(()=>{if(atual===i)telas.scrollLeft=i*telas.clientWidth},900)};
abas.forEach((b,i)=>b.onclick=()=>vai(i));telas.addEventListener('scroll',()=>{if(performance.now()>trava)marca(Math.round(telas.scrollLeft/telas.clientWidth))},{passive:true});new ResizeObserver(()=>{telas.scrollLeft=atual*telas.clientWidth}).observe(telas);
var arrastou=false;telas.addEventListener('dragstart',e=>e.preventDefault());
{let m=null;const alvo=e=>e.target.closest('#fita')?$('fita'):e.target.closest('#tela3d')?null:telas;telas.addEventListener('pointerdown',e=>{const a=alvo(e);m=e.pointerType==='mouse'&&a?[e.clientX,a]:null});addEventListener('pointerup',e=>{if(m&&Math.abs(e.clientX-m[0])>70){arrastou=true;const d=e.clientX<m[0]?1:-1;m[1]===telas?vai(Math.max(0,Math.min(abas.length-1,atual+d))):passaQ(d);setTimeout(()=>arrastou=false,60)}m=null})}
// imagens do projeto, abaixo das amostras: so o que ja existe
const F=IM.fotos||{},NM={bancada:'Bancada',porta:'Porta',cama:'Cama',cabeceira:'Cabeceira',teto:'Teto',janela:'Janela'},src=(o,n)=>`foto_${o}_${n}.webp`,GR=[['correr','Porta de correr'],['abrir','Porta de abrir']].filter(g=>(F[g[0]]||[]).length);
$('fotos').innerHTML=GR.map(g=>`<h2>${g[1]}</h2><section>${F[g[0]].map((n,i)=>`<button class="foto" data-o="${g[0]}" data-i="${i}" aria-label="Ampliar: ${NM[n]||n}"><img src="${src(g[0],n)}" alt="${NM[n]||n}, ${g[1].toLowerCase()}" loading="lazy"><span class="vd">${NM[n]||n}</span></button>`).join('')}</section>`).join('');
$('fotos').querySelectorAll('.foto').forEach(b=>b.onclick=()=>arrastou||abre(F[b.dataset.o].map(n=>[src(b.dataset.o,n),NM[n]||n,src(b.dataset.o,n)]),+b.dataset.i));
$('mais0').hidden=!GR.length;$('fotos').hidden=!GR.length;$('painel').classList.toggle('so',!GR.length);$('mais0').onclick=()=>$('rola').scrollTo({top:$('fotos').offsetTop,behavior:calmo?'auto':'smooth'});$('rola').addEventListener('scroll',()=>$('mais0').classList.toggle('fim',$('rola').scrollTop>60),{passive:true});
// pranchas: folha inteira; a imagem grande so e carregada ao ampliar
const PR=IM.pranchas||[],fita=$('fita');let qi=0;
const passaQ=d=>{const i=Math.max(0,Math.min(PR.length-1,qi+d));fita.scrollTo({left:i*fita.clientWidth,behavior:calmo?'auto':'smooth'})},nomeia=()=>{$('nome').textContent=`Folha ${qi+1} de ${PR.length}`;$('antes').hidden=qi===0;$('depois').hidden=qi>=PR.length-1;$('fundo').style.backgroundImage=`url(${PR[qi].replace('.webp','_p.webp')})`},LP=PR.map((p,i)=>[p.replace('.webp','_g.webp'),`Folha ${i+1}`,p]);
if(PR.length){fita.innerHTML=PR.map((p,i)=>`<button class="quadro" data-i="${i}" aria-label="Ampliar folha ${i+1}"><img src="${p}" alt="Folha ${i+1} do projeto" loading="lazy"></button>`).join('');fita.querySelectorAll('.quadro').forEach(b=>{b.onclick=()=>arrastou||abre(LP,+b.dataset.i);b.addEventListener('touchstart',e=>{if(e.touches.length===2){e.preventDefault();abre(LP,+b.dataset.i)}},{passive:false})});$('antes').onclick=()=>passaQ(-1);$('depois').onclick=()=>passaQ(1);nomeia();
 fita.addEventListener('scroll',()=>{const i=Math.round(fita.scrollLeft/fita.clientWidth);if(i!==qi&&PR[i]){qi=i;nomeia()}},{passive:true});new ResizeObserver(()=>{fita.scrollLeft=qi*fita.clientWidth}).observe(fita)}
else{$('projeto').remove();abas[2].remove();abas.length=2}
const larguraAbas=()=>document.documentElement.style.setProperty('--la',$('abas').offsetWidth+'px');new ResizeObserver(larguraAbas).observe($('abas'));larguraAbas();
$('flut')&&($('flut').hidden=!MARCENARIA);
addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;if($('cheia').open)mostra(n+d);else if(atual===2)passaQ(d)});
// tela cheia
const L=$('lupa'),im=L.querySelector('img');let LI=[],n=0,k=1,x=0,y=0,kmin=1,IW=1,IH=1,vez=0;
const poe=()=>{const w=L.clientWidth,h=L.clientHeight,W=IW*k,H=IH*k;x=W<=w?(w-W)/2:Math.min(0,Math.max(w-W,x));y=H<=h?(h-H)/2:Math.min(0,Math.max(h-H,y));im.style.transform=`translate(${x}px,${y}px) scale(${k})`};
const cabe=()=>{const a=L.clientWidth/IW,b=L.clientHeight/IH;kmin=Math.min(a,b);k=LI===LA?Math.max(a,b):kmin;if(LI===LA)kmin=k;x=(L.clientWidth-IW*k)/2;y=(L.clientHeight-IH*k)/2;poe()};
const zoom=(f,cx=L.clientWidth/2,cy=L.clientHeight/2)=>{const q=Math.min(Math.max(LI===LP?1.6:2.2,kmin*3),Math.max(kmin,k*f));x=cx-(cx-x)*q/k;y=cy-(cy-y)*q/k;k=q;poe()};
function mostra(i){n=(i+LI.length)%LI.length;const v=++vez,a=LI[n];$('titulo').textContent=a[1];im.alt=a[1];const poeI=(s,prim)=>{const t=new Image();t.onload=()=>{if(v!==vez)return;const r=IW*k,jx=x,jy=y;im.src=s;IW=t.naturalWidth;IH=t.naturalHeight;im.style.width=IW+'px';im.style.height=IH+'px';if(prim)cabe();else{const f=r/IW;kmin=LI===LA?Math.max(L.clientWidth/IW,L.clientHeight/IH):Math.min(L.clientWidth/IW,L.clientHeight/IH);k=f;x=jx;y=jy;poe()}if(prim&&a[0]!==a[2])poeI(a[0],false)};t.src=s};poeI(a[2],true)}
function abre(l,i){if($('cheia').open)return;LI=l;im.removeAttribute('src');$('cheia').showModal();mostra(i)}
$('fecha').onclick=()=>$('cheia').close();$('mais').onclick=()=>zoom(1.6);$('menos').onclick=()=>zoom(1/1.6);L.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
const P=new Map();let ini=null,tq=0;L.addEventListener('pointerdown',e=>{try{L.setPointerCapture(e.pointerId)}catch(x){}P.set(e.pointerId,[e.clientX,e.clientY]);ini=[e.clientX,e.clientY,P.size]});
L.addEventListener('pointermove',e=>{const a=P.get(e.pointerId);if(!a)return;if(P.size===1){x+=e.clientX-a[0];y+=e.clientY-a[1];poe()}else{const o=[...P].find(p=>p[0]!==e.pointerId)[1],d0=Math.hypot(a[0]-o[0],a[1]-o[1]),d1=Math.hypot(e.clientX-o[0],e.clientY-o[1]);zoom(d1/(d0||1),(e.clientX+o[0])/2,(e.clientY+o[1])/2)}P.set(e.pointerId,[e.clientX,e.clientY])});
const solta=e=>{if(P.size===1&&ini&&ini[2]===1&&e.type==='pointerup'){const d=e.clientX-ini[0],v=e.clientY-ini[1];if(k<=kmin*1.02&&Math.abs(d)>70&&Math.abs(d)>Math.abs(v))mostra(n+(d<0?1:-1));else if(Math.hypot(d,v)<8){const g=performance.now();if(g-tq<320){k>kmin*1.3?cabe():zoom(2.4,e.clientX,e.clientY);tq=0}else tq=g}}P.delete(e.pointerId)};L.addEventListener('pointerup',solta);L.addEventListener('pointercancel',solta);new ResizeObserver(()=>$('cheia').open&&cabe()).observe(L);
vidro.liga();
}

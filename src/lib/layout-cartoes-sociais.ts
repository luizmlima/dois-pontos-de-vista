const BG='#F5F0E8', INK='#312E2B', MUTED='#71685F', GREEN='#53675A', WINE='#884C55', RULE='#D8CCBE';
export type Args={titulo:string;autor:string;subtitulo:string;tipo:'opiniao'|'livro'|'site';nota?:number|null;nome?:string;notaEle?:number|null;notaEla?:number|null;capa?:string;formato?:'og'|'feed'|'story'};
const esc=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
const domain='dois-pontos-de-vista.pages.dev';
const font='DejaVu Serif, Georgia, serif', sans='DejaVu Sans, Arial, sans-serif';
// Conservative width estimate, with smaller type for exceptionally long words.
function width(s:string,size:number){return [...s].reduce((n,c)=>n+(/[ilIíì.,:;!| ]/.test(c)?.32:/[MW@%]/.test(c)?.99:/[A-ZÁÉÍÓÚÃÕÇ]/.test(c)?.79:.66),0)*size;}
function wrap(s:string,maxWidth:number,size:number){const out:string[]=[];let line='';for(const word of s.trim().split(/\s+/).filter(Boolean)){const next=line?line+' '+word:word;if(line&&width(next,size)>maxWidth){out.push(line);line=word;}else line=next;}if(line)out.push(line);return out;}
function fit(s:string,w:number,preferred:number,maxLines:number){let size=preferred;let lines=wrap(s,w,size);while(size>18&&(lines.length>maxLines||lines.some(l=>width(l,size)>w))){size--;lines=wrap(s,w,size);}if(lines.length>maxLines||lines.some(l=>width(l,size)>w)){lines=lines.slice(0,maxLines);let end=lines[lines.length-1];while(end&&width(end+'…',size)>w)end=end.slice(0,-1);lines[lines.length-1]=end+'…';}return {size,lines,step:Math.ceil(size*1.18)};}
function text(s:string,x:number,y:number,size:number,color=INK,center=false,family=sans,weight=400){return `<text x="${x}" y="${y}" text-anchor="${center?'middle':'start'}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${color}">${esc(s)}</text>`;}
function title(s:string,x:number,y:number,w:number,size:number,max:number,center=false){const f=fit(s,w,size,max);return {svg:f.lines.map((l,i)=>text(l,x,y+i*f.step,f.size,INK,center,font)).join(''),bottom:y+(f.lines.length-1)*f.step};}
function star(cx:number,cy:number,r:number){return Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.46:r;return `${i?'L':'M'}${cx+Math.cos(a)*d} ${cy+Math.sin(a)*d}`}).join(' ')+' Z';}
function rating(n:number,x:number,y:number,color:string,center=false){const r=16, gap=37;const first=center?x-74:x+r;let svg='';for(let i=0;i<5;i++){const cx=first+i*gap,d=star(cx,y,r),v=Math.max(0,Math.min(1,n-i));const id=`s${Math.round(x)}-${Math.round(y)}-${i}`;svg+=`<path d="${d}" fill="#E4DACB"/><clipPath id="${id}"><rect x="${cx-r}" y="${y-r}" width="${2*r*v}" height="${2*r}"/></clipPath><path d="${d}" fill="#B68A56" clip-path="url(#${id})"/>`;}return svg+text(n.toFixed(1).replace('.',',')+' / 5',center?x:x+204,center?y+55:y+9,27,color,center,sans,700);}

export function dimensoesImagem(a:Args){
  const og=(a.formato??'og')==='og', story=a.formato==='story';
  return a.tipo==='site'?{width:og?380:490,height:og?255:280}:{width:og?260:story?510:425,height:og?390:story?730:545};
}
export function svgCapaAlternativa(a:Args,w:number,h:number){
const f=fit(a.tipo==='opiniao'?a.autor:a.titulo,w-42,32,4);return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="${GREEN}"/><rect x="12" y="12" width="${w-24}" height="${h-24}" fill="none" stroke="${BG}"/>${f.lines.map((s,i)=>text(s,w/2,h/2-(f.lines.length-1)*f.step/2+i*f.step,f.size,BG,true,font)).join('')}</svg>`;}

export function montarCartao(a:Args, iw:number, ih:number){
const fmt=a.formato??'og', og=fmt==='og', story=fmt==='story', W=og?1200:1080,H=og?630:story?1920:1350;
const accent=a.tipo==='opiniao'&&a.nome?.toLowerCase().includes('helo')?WINE:a.tipo==='opiniao'?GREEN:WINE;
let s=`<rect width="${W}" height="${H}" fill="${BG}"/><rect x="18" y="18" width="${W-36}" height="${H-36}" rx="12" fill="none" stroke="${RULE}" stroke-width="2"/>`;
let ix:number,iy:number;
if(a.tipo==='site'){
  ix=og?64+Math.round((390-iw)/2):Math.round((W-iw)/2);iy=og?Math.round((H-ih)/2):story?300:160;
  const x=og?510:W/2, y=og?176:story?810:560, c=!og;
  s+=text('ENSAIOS LITERÁRIOS',x,y-57,22,WINE,c,sans,700);
  s+=text('dois pontos',x,y+30,og?82:100,INK,c,font)+text('de vista',x,y+(og?115:140),og?82:100,INK,c,font);
  const yy=y+(og?182:230);s+=text('Luiz Anselmo e Heloísa Marques',x,yy,og?26:33,GREEN,c,sans,700);
  s+=text('Livros, opiniões e leituras a dois',x,yy+51,og?25:32,MUTED,c);
  const fy=og?555:story?1620:1220;s+=`<path d="M${og?510:100} ${fy-36}H${W-100}" stroke="${RULE}" stroke-width="2"/>`+text(domain,x,fy,og?23:29,MUTED,c);
}else{
  const label=a.tipo==='livro'?'LIVRO':accent===WINE?'PONTO DE VISTA DELA':'PONTO DE VISTA DELE';
  const cw=og?260:story?510:425,ch=og?390:story?730:545;
  ix=og?72+Math.round((cw-iw)/2):Math.round((W-iw)/2);iy=og?120+Math.round((ch-ih)/2):(story?230:112)+Math.round((ch-ih)/2);
  s+=`<rect x="${ix+12}" y="${iy+14}" width="${iw}" height="${ih}" rx="6" fill="#3c3024" opacity=".11"/>`;
  const x=og?390:W/2,c=!og,tw=og?730:900;
  s+=`<circle cx="70" cy="70" r="10" fill="${GREEN}"/><circle cx="98" cy="70" r="10" fill="${WINE}"/>`;
  s+=text(label,x,og?110:story?174:82,og?20:23,accent,c,sans,700);
  const t=title(a.tipo==='opiniao'?`“${a.titulo}”`:a.titulo,x,og?181:story?1065:735,tw,og?55:story?72:60,2,c);s+=t.svg;
  let y=t.bottom+(og?68:story?65:57);
  const line=(value:string,size:number,color=MUTED,weight=400)=>{const f=fit(value,tw,size,2);for(const l of f.lines){s+=text(l,x,y,f.size,color,c,sans,weight);y+=f.step;}y+=og?8:12;};
  if(a.tipo==='opiniao'){
    line(a.autor,og?26:story?37:30);line(a.subtitulo,og?22:story?31:25);line('Por '+(a.nome??''),og?23:story?34:28,accent,700);
    if(a.nota!=null){y+=og?6:15;s+=rating(a.nota,x,y,INK,c);}else line('Sem avaliação',og?22:28);
  }else{
    line(a.autor,og?28:story?38:32);
    if(og)line('Opiniões, avaliações e perspectivas sobre esta leitura.',21);
    if(a.notaEle!=null || a.notaEla!=null){line('Luiz · '+(a.notaEle==null?'Sem avaliação':a.notaEle.toFixed(1).replace('.',',')+' / 5'),og?23:31,GREEN,700);line('Heloísa · '+(a.notaEla==null?'Sem avaliação':a.notaEla.toFixed(1).replace('.',',')+' / 5'),og?23:31,WINE,700);}else line('Ainda sem avaliações',og?22:28);
  }
  const fy=og?580:story?1655:1280;
  s+=`<path d="M${og?390:100} ${fy-34}H${W-92}" stroke="${RULE}" stroke-width="2"/>`+text(domain,x,fy,og?20:28,MUTED,c);
  if(story)s+=text('Leia no site',W/2,1510,31,accent,true,sans,700);
}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${s}</svg>`;
return {svg, x:ix, y:iy, width:W, height:H};
}

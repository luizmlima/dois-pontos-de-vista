import { dimensoesImagem, montarCartao, svgCapaAlternativa, type Args } from '../lib/layout-cartoes-sociais';

function carregar(src:string):Promise<HTMLImageElement>{
  return new Promise((resolve,reject)=>{
    const img=new Image();
    img.onload=()=>resolve(img);
    img.onerror=()=>reject(new Error('Não foi possível carregar a imagem.'));
    img.src=src;
  });
}
async function carregarSvg(svg:string){
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
  try{return await carregar(url);}finally{URL.revokeObjectURL(url);}
}
function canvas(w:number,h:number){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d');if(!ctx)throw Error('Este navegador não suporta a criação de imagens.');
  return {c,ctx};
}

/** Nenhuma imagem vertical é persistida no servidor; apenas o card solicitado é criado. */
export async function gerarInstagram(dados:Args, formato:'feed'|'story', filename:string):Promise<File>{
  const a={...dados,formato};
  const d=dimensoesImagem(a);
  let img:HTMLImageElement;
  try{
    const src=a.tipo==='site'?'/imagens/logo-dois-pontos-de-vista.png':a.capa;
    if(!src)throw Error('Sem capa');
    const url=new URL(src,location.origin);
    if(url.origin!==location.origin)throw Error('Capa externa');
    img=await carregar(url.href);
  }catch{
    if(a.tipo==='site')throw Error('Logomarca indisponível.');
    img=await carregarSvg(svgCapaAlternativa(a,d.width,d.height));
  }
  // Recorta as margens transparentes da logomarca, como no gerador estático.
  let sx=0,sy=0,sw=img.naturalWidth,sh=img.naturalHeight;
  if(a.tipo==='site'){
    const {c,ctx}=canvas(sw,sh);
    try{
      ctx.drawImage(img,0,0);
      const pixels=ctx.getImageData(0,0,sw,sh).data;
      let l=sw,r=-1,t=sh,b=-1;
      for(let y=0;y<sh;y++)for(let x=0;x<sw;x++)if(pixels[(y*sw+x)*4+3]>8){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
      if(r>=l&&b>=t){sx=l;sy=t;sw=r-l+1;sh=b-t+1;}
    }finally{c.width=c.height=0;}
  }
  const scale=Math.min(d.width/sw,d.height/sh);
  const w=Math.max(1,Math.round(sw*scale)),h=Math.max(1,Math.round(sh*scale));
  const l=montarCartao(a,w,h);
  const {c,ctx}=canvas(l.width,l.height);
  try{
    const base=await carregarSvg(l.svg);
    ctx.drawImage(base,0,0);
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(img,sx,sy,sw,sh,l.x,l.y,w,h);
    const blob=await new Promise<Blob>((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('Não foi possível gerar o card.')),'image/png'));
    return new File([blob],filename,{type:'image/png'});
  }finally{c.width=c.height=0;}
}

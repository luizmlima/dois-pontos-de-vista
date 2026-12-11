import sharp from 'sharp';
import path from 'node:path';
import { dimensoesImagem, montarCartao, svgCapaAlternativa, type Args } from './layout-cartoes-sociais';
const publicDir=path.resolve(process.cwd(),'public');
export async function gerarCartaoSocial(a:Args):Promise<Uint8Array>{
  const {width:w,height:h}=dimensoesImagem(a);
  let image:Buffer;
  if(a.tipo==='site'){
    image=await sharp(path.join(publicDir,'imagens/logo-dois-pontos-de-vista.png')).trim().resize(w,h,{fit:'inside'}).png().toBuffer();
  }else{
    try{
      if(!a.capa) throw Error('Sem capa');
      const p=path.resolve(publicDir,a.capa.replace(/^\/+/,''));
      if(!p.startsWith(publicDir+path.sep)) throw Error('Caminho inválido');
      image=await sharp(p).rotate().resize(w,h,{fit:'inside'}).png().toBuffer();
    }catch{ image=await sharp(Buffer.from(svgCapaAlternativa(a,w,h))).png().toBuffer(); }
  }
  const m=await sharp(image).metadata();
  const l=montarCartao(a,m.width!,m.height!);
  return sharp(Buffer.from(l.svg)).composite([{input:image,left:l.x,top:l.y}]).png({compressionLevel:9,adaptiveFiltering:true}).toBuffer();
}

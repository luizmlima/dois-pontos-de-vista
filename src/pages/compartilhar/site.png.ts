import type { APIRoute } from 'astro';
import { gerarCartaoSocial } from '../../lib/cartoes-sociais';

export const GET: APIRoute = async () => {
  const png = await gerarCartaoSocial({
    tipo: 'site',
    titulo: 'Dois Pontos de Vista',
    autor: 'Ensaios literários, leituras e perspectivas',
    subtitulo: 'Um site para reunir opiniões completas sobre livros, leituras a dois e descobertas literárias.',
    formato: 'og',
  });

  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};

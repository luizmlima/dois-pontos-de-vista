import type { APIRoute } from 'astro';
import { catalogo } from '../../../data/livros';
import { gerarCartaoSocial } from '../../../lib/cartoes-sociais';

export function getStaticPaths() {
  return catalogo.map((livro) => ({ params: { id: livro.id }, props: { livro } }));
}

export const GET: APIRoute = async ({ props }) => {
  const { livro } = props;
  const png = await gerarCartaoSocial({
    tipo: 'livro',
    titulo: livro.titulo,
    autor: livro.autor,
    subtitulo: 'Opiniões, avaliações e perspectivas sobre esta leitura.',
    notaEle: livro.notaEle,
    notaEla: livro.notaEla,
    capa: livro.capa,
    formato: 'og',
  });

  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};

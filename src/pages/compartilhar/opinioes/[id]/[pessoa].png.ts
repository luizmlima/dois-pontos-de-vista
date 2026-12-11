import type { APIRoute } from 'astro';
import { livros, opinioes } from '../../../../data/livros';
import { gerarCartaoSocial } from '../../../../lib/cartoes-sociais';

export function getStaticPaths() {
  return opinioes.map((opiniao) => ({
    params: { id: opiniao.livroId, pessoa: opiniao.pessoa },
    props: { opiniao, livro: livros.find((l) => l.id === opiniao.livroId)! },
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const { opiniao, livro } = props;
  const png = await gerarCartaoSocial({
    tipo: 'opiniao',
    titulo: opiniao.titulo,
    autor: livro.titulo,
    subtitulo: livro.autor,
    nome: opiniao.pessoa === 'ele' ? 'Luiz Anselmo' : 'Heloísa Marques',
    nota: opiniao.nota,
    capa: livro.capa,
    formato: 'og',
  });

  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};

import type { LucideIcon } from 'lucide-react';
import { Footprints, Layers, Shirt, Volleyball } from 'lucide-react';

export type Produto = {
  slug: string;
  nome: string;
  descricao: string;
  detalhes: string[];
  icone: LucideIcon;
};

/**
 * ⚠ PENDENTE: fotos reais das bolas, chuteiras e meiões em estoque.
 * Até lá, cada produto é representado pelo ícone de traço fino sobre a
 * cartela da marca — nunca por imagem genérica de banco de imagens.
 */
export const produtos: Produto[] = [
  {
    slug: 'uniformes',
    nome: 'Uniformes personalizados',
    descricao:
      'Camisa, calção e meião com o escudo, as cores, o nome e o número de cada jogador do seu time.',
    detalhes: [
      'Kit completo ou peças avulsas',
      'Nome e numeração por jogador',
      'Arte digital antes da produção',
    ],
    icone: Shirt,
  },
  {
    slug: 'bolas',
    nome: 'Bolas de futebol',
    descricao:
      'Bolas de campo, society e futsal para treino e jogo, disponíveis na loja em Taboão da Serra.',
    detalhes: ['Campo, society e futsal', 'Modelos de treino e de jogo', 'Retirada imediata na loja'],
    icone: Volleyball,
  },
  {
    slug: 'chuteiras',
    nome: 'Chuteiras',
    descricao:
      'Chuteiras de campo, society e futsal. Vale a pena passar na loja para experimentar a numeração.',
    detalhes: ['Trava, society e futsal', 'Numeração adulto e infantil', 'Experimente antes de levar'],
    icone: Footprints,
  },
  {
    slug: 'meioes',
    nome: 'Meiões de futebol',
    descricao:
      'Meiões lisos ou na cor do uniforme, avulsos ou fechando o kit completo do time.',
    detalhes: ['Cores lisas e combinadas', 'Avulso ou dentro do kit', 'Tamanho adulto e infantil'],
    icone: Layers,
  },
];

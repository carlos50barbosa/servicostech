import type { LucideIcon } from 'lucide-react';
import { Briefcase, Footprints, Layers, Shirt, ShoppingBag, Volleyball } from 'lucide-react';

export type Produto = {
  slug: string;
  nome: string;
  descricao: string;
  detalhes: string[];
  icone: LucideIcon;
  /** true = produzido sob medida; false = produto de prateleira da loja. */
  personalizado: boolean;
  /** Para onde o card leva quando existe uma página com mais detalhe. */
  href?: string;
};

/**
 * As categorias da loja, na ordem que o dono definiu:
 * o nicho principal é uniforme esportivo, depois artigos de prateleira,
 * e a categoria à parte de uniforme corporativo para empresas.
 *
 * ⚠ PENDENTE: fotos reais de cada categoria. Até lá, cada produto é
 * representado pelo ícone de traço fino sobre a cartela da marca —
 * nunca por imagem genérica de banco de imagens.
 */
export const produtos: Produto[] = [
  {
    slug: 'uniformes-esportivos',
    nome: 'Uniformes esportivos',
    descricao:
      'O carro-chefe da loja: camisa, shorts e meião com o escudo, as cores, o nome e o número de cada jogador do seu time.',
    detalhes: [
      'Kit completo ou peças avulsas',
      'Nome e numeração por jogador',
      'Campo, society e futsal',
    ],
    icone: Shirt,
    personalizado: true,
    href: '/uniformes',
  },
  {
    slug: 'agasalhos',
    nome: 'Agasalhos esportivos',
    descricao:
      'Jaqueta e calça de agasalho na identidade do time, para o aquecimento, a viagem e o frio da beira do campo.',
    detalhes: [
      'Conjunto completo ou peça avulsa',
      'Escudo, nome do time e nome do atleta',
      'Tamanhos infantil ao adulto',
    ],
    icone: Layers,
    personalizado: true,
    href: '/uniformes',
  },
  {
    slug: 'bermudas',
    nome: 'Bermudas de passeio',
    descricao:
      'Bermuda para usar fora de campo, na mesma identidade do uniforme ou no modelo liso.',
    detalhes: ['Modelo liso ou personalizado', 'Pedido avulso ou junto com o kit', 'Vários tamanhos'],
    icone: ShoppingBag,
    personalizado: true,
    href: '/uniformes',
  },
  {
    slug: 'corporativo',
    nome: 'Uniformes corporativos',
    descricao:
      'Categoria à parte, para empresas: camisa e camiseta com a marca do seu negócio, para a equipe, a loja ou o evento.',
    detalhes: [
      'Logo da empresa aplicado',
      'Nome do funcionário e do setor',
      'Reposição de peças depois',
    ],
    icone: Briefcase,
    personalizado: true,
    href: '/uniformes#corporativo',
  },
  {
    slug: 'bolas',
    nome: 'Bolas de futebol',
    descricao:
      'Bolas de campo, society e futsal para treino e jogo, disponíveis na loja em Taboão da Serra.',
    detalhes: ['Campo, society e futsal', 'Modelos de treino e de jogo', 'Retirada imediata na loja'],
    icone: Volleyball,
    personalizado: false,
  },
  {
    slug: 'chuteiras-tenis',
    nome: 'Chuteiras e tênis',
    descricao:
      'Chuteiras de campo, society e futsal, além de tênis esportivo. Vale passar na loja para experimentar a numeração.',
    detalhes: ['Trava, society e futsal', 'Tênis esportivo', 'Numeração infantil e adulto'],
    icone: Footprints,
    personalizado: false,
  },
];

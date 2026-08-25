/**
 * Uniformes já produzidos pela loja.
 *
 * Para adicionar um time novo, basta uma linha neste array.
 *
 * ⚠ As cores abaixo são uma reconstrução vetorial dos uniformes (não há fotos
 * finais no projeto ainda). Quando o cliente enviar as fotos das pranchas em
 * boa resolução, preencha `foto` e o card passa a usar a imagem automaticamente.
 *
 * ⚠ Atenção jurídica: só publique artes com escudo próprio do time amador.
 * Mockups que reproduzem escudos de clubes profissionais são marca registrada
 * de terceiros — não subir sem recorte/desfoque do escudo.
 */

/**
 * Mostrar ou não o nome do time em cada prancha do portfólio.
 *
 * Recomendação: manter `true`. O nome do time é a prova social da galeria —
 * sem ele o card vira um desenho genérico e a seção perde a razão de existir.
 *
 * ⚠ Mas: enquanto as fotos reais não chegarem, o uniforme desenhado é uma
 * RECONSTRUÇÃO aproximada das cores. Publicar o nome do time ao lado de um
 * uniforme que não é exatamente o dele é o único risco real aqui — por isso a
 * prioridade é receber as fotos, não esconder os nomes.
 *
 * Vire para `false` e a galeria passa a identificar cada prancha só pela
 * modalidade, sem citar time nenhum.
 */
export const mostrarNomeDosTimes = true;

export type PadraoCamisa = 'listras' | 'solido' | 'faixa' | 'ombro';

export type Uniforme = {
  slug: string;
  time: string;
  /** Modalidade, mostrada como legenda discreta no card. Curta: divide a linha com o botão. */
  contexto: string;
  padrao: PadraoCamisa;
  cores: {
    /** Cor de base da camisa. */
    base: string;
    /** Listra, faixa ou ombro. */
    detalhe: string;
    /** Cor do número e do nome nas costas. */
    numero: string;
    /** Contorno do número e do nome. Obrigatório em camisa listrada, senão o número some. */
    contorno?: string;
    /** Cor do shorts (calção). */
    shorts: string;
  };
  numero: string;
  nomeJogador: string;
  /** Opcional: quando as fotos reais chegarem. */
  foto?: {
    frente: string;
    costas: string;
  };
};

export const portfolio: Uniforme[] = [
  {
    slug: 'santa-isabel',
    time: 'Santa Isabel',
    contexto: 'Futebol de campo',
    padrao: 'listras',
    cores: { base: '#F4F5F3', detalhe: '#0F7A33', numero: '#FFFFFF', contorno: '#08351A', shorts: '#0F7A33' },
    numero: '10',
    nomeJogador: 'Santa Isabel',
  },
  {
    slug: 'gremio-cacimbinha',
    time: 'Grêmio Cacimbinha',
    contexto: 'Futebol de campo',
    padrao: 'listras',
    cores: { base: '#12233F', detalhe: '#3E8FD6', numero: '#FFFFFF', contorno: '#0A1526', shorts: '#12233F' },
    numero: '07',
    nomeJogador: 'Cacimbinha',
  },
  {
    slug: 'serraria',
    time: 'Serraria',
    contexto: 'Society',
    padrao: 'faixa',
    cores: { base: '#14181B', detalhe: '#E1251B', numero: '#C9A24A', shorts: '#14181B' },
    numero: '09',
    nomeJogador: 'Serraria',
  },
];

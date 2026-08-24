/**
 * Fonte única de verdade de contato, endereço e redes.
 * Nenhum componente pode ter telefone, endereço ou link de rede social escrito à mão.
 */

export const site = {
  nome: 'Seven Sport',
  nomeCompleto: 'Seven Sport — Artigos Esportivos',
  descricaoCurta:
    'Uniformes esportivos e corporativos personalizados, agasalhos, bermudas, bolas de futebol, chuteiras e tênis em Taboão da Serra/SP.',
  // Publicado como rota do site da ServiçosTech (static export sob /seven-sport).
  // Se o cliente registrar domínio próprio, troque aqui e no basePath do next.config.mjs
  // + src/lib/base-path.ts.
  url: 'https://servicostech.com.br/seven-sport',

  telefone: {
    // Único lugar onde o número existe. Alterou aqui, alterou no site inteiro.
    e164: '+5511995852948',
    digitos: '5511995852948',
    formatado: '(11) 99585-2948',
  },

  endereco: {
    rua: 'R. José Vaz de Oliveira, 65',
    bairro: 'Parque Pinheiros',
    cidade: 'Taboão da Serra',
    estado: 'SP',
    cep: '06767-190',
    pais: 'BR',
    get linhaUnica() {
      return `${this.rua} — ${this.bairro}, ${this.cidade}/${this.estado}, ${this.cep}`;
    },
  },

  mapa: {
    // Busca por endereço: não depende de Place ID nem de chave de API.
    rota: 'https://www.google.com/maps/dir/?api=1&destination=R.+Jos%C3%A9+Vaz+de+Oliveira%2C+65+-+Parque+Pinheiros%2C+Tabo%C3%A3o+da+Serra+-+SP%2C+06767-190',
    embed:
      'https://www.google.com/maps?q=R.+Jos%C3%A9+Vaz+de+Oliveira%2C+65+-+Parque+Pinheiros%2C+Tabo%C3%A3o+da+Serra+-+SP%2C+06767-190&output=embed',
  },

  redes: {
    instagram: {
      usuario: '@seeven.sport',
      url: 'https://www.instagram.com/seeven.sport',
    },
    threads: {
      usuario: '@seeven.sport',
      url: 'https://www.threads.net/@seeven.sport',
    },
  },

  /**
   * ⚠ PENDENTE DE CONFIRMAÇÃO COM O CLIENTE antes de publicar.
   * Enquanto `confirmado` for false, o site mostra o aviso "confirme o horário pelo WhatsApp"
   * em vez de anunciar um horário que pode estar errado.
   */
  horarios: {
    confirmado: false,
    lista: [
      { dias: 'Segunda a sexta', horario: '09h às 18h' },
      { dias: 'Sábado', horario: '09h às 14h' },
      { dias: 'Domingo', horario: 'Fechado' },
    ],
  },

  /** ⚠ PENDENTE: CNPJ e razão social a confirmar com o cliente. */
  empresa: {
    razaoSocial: '',
    cnpj: '',
  },

  regioesAtendidas: [
    'Taboão da Serra',
    'Embu das Artes',
    'Itapecerica da Serra',
    'Cotia',
    'São Paulo',
  ],

  desenvolvidoPor: {
    nome: 'ServiçosTech',
    url: 'https://servicostech.com.br',
  },
} as const;

/** Mensagens de WhatsApp por contexto. Cada CTA tem a sua. */
export const mensagens = {
  hero: 'Olá, Seven Sport! Vi o site e quero um orçamento de uniforme personalizado para o meu time.',
  flutuante: 'Olá, Seven Sport! Quero falar sobre uniformes personalizados.',
  header: 'Olá, Seven Sport! Quero pedir um orçamento de uniforme.',
  galeria:
    'Olá, Seven Sport! Vi os uniformes no site e quero um parecido para o meu time. Podemos conversar?',
  processo: 'Olá, Seven Sport! Quero começar a arte digital do uniforme do meu time.',
  produtos:
    'Olá, Seven Sport! Quero saber sobre os produtos da loja (bolas, chuteiras e tênis).',
  uniformes: 'Olá, Seven Sport! Quero um orçamento de uniforme completo (camisa, shorts e meião).',
  agasalhos:
    'Olá, Seven Sport! Quero um orçamento de agasalho esportivo personalizado para o meu time.',
  corporativo:
    'Olá, Seven Sport! Quero um orçamento de uniforme corporativo para a minha empresa.',
  localizacao: 'Olá, Seven Sport! Quero confirmar o horário de atendimento da loja.',
  contato: 'Olá, Seven Sport! Estou entrando em contato pelo site.',
} as const;

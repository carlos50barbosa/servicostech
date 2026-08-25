/**
 * Fonte única de verdade de contato, endereço e redes.
 * Nenhum componente pode ter telefone, endereço ou link de rede social escrito à mão.
 */

export const site = {
  nome: 'Seven Sport',
  nomeCompleto: 'Seven Sport — Artigos Esportivos',
  descricaoCurta:
    'Uniformes esportivos e corporativos personalizados, agasalhos, bermudas, bolas de futebol, chuteiras e tênis em Taboão da Serra/SP.',
  /**
   * ⚠ DOMÍNIO AINDA NÃO REGISTRADO. Verificado no Registro.br em 25/08/2026
   * (API de disponibilidade + RDAP oficial + DNS, com controles):
   *
   *   sevensport.com.br            LIVRE  ← registrar este, é o principal
   *   seevensport.com.br           LIVRE  ← registrar junto, redirecionando
   *   sevensportuniformes.com.br   LIVRE
   *   sevensportoficial.com.br     LIVRE
   *   uniformessevensport.com.br   LIVRE
   *   sevensportesportes.com.br    LIVRE
   *
   * `seevensport` é defesa: o Instagram é @seeven.sport, com dois "e", e quem
   * vier de lá vai digitar assim. Não deve ser o endereço principal — soletrar
   * "s-e-e-v-e-n" por telefone é exatamente o problema a evitar.
   *
   * Disponibilidade é foto do momento e não reserva nada. Registrar direto no
   * registro.br.
   *
   * Enquanto nenhum deles for registrado, o site vive como rota do
   * servicostech.com.br (static export sob /seven-sport) — e a `url` abaixo
   * precisa apontar para onde ele está NO AR: canonical, sitemap, OG e JSON-LD
   * saem daqui, e apontá-los para um domínio que ainda não resolve tira o site
   * do índice em vez de prepará-lo.
   *
   * Ao registrar o domínio, troque esta linha para 'https://sevensport.com.br'
   * e, no mesmo passo, o `basePath` do next.config.mjs e o `BASE_PATH` de
   * src/lib/base-path.ts (para '') — ver a seção "Domínio próprio" do README.
   */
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

  /**
   * Condições comerciais. Mudou aqui, mudou no site inteiro:
   * página de uniformes, cards de produto, processo e validação do formulário.
   *
   * ⚠ CONFIRMAR COM O DONO: o mínimo de 10 vale por produto PERSONALIZADO
   * (camisa, shorts, meião, agasalho, bermuda, corporativo). Bola, chuteira e
   * tênis são de prateleira e não têm mínimo — é assim que o site diz hoje.
   */
  comercial: {
    pedidoMinimo: 10,
    unidade: 'unidades',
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
  corporativo:
    'Olá, Seven Sport! Quero um orçamento de uniforme corporativo para a minha empresa.',
  localizacao: 'Olá, Seven Sport! Quero confirmar o horário de atendimento da loja.',
  contato: 'Olá, Seven Sport! Estou entrando em contato pelo site.',
} as const;

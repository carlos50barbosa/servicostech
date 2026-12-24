// Modelos do portfólio (/portfolio e /portfolio/:slug), alinhados aos sites
// demonstrativos em demos/ e aos cards da página inicial (mesma ordem).
// Os slugs antigos foram mantidos para não quebrar links já indexados.
// category: saude | servicos | beleza | gastronomia (mesmos filtros da home).

const projects = [
  {
    slug: "site-para-advogado",
    segment: "Advocacia",
    category: "servicos",
    name: "Mendes & Associados",
    demo: "/demos/advocacia.html",
    screenshot: "/assets/portfolio/advocacia.webp",
    screenshotMobile: "/assets/portfolio/advocacia-mobile.webp",
    ogImage: "/assets/portfolio/advocacia-og.jpg",
    accentColor: "#B08D57",
    title: "Site para advogados e escritórios de advocacia",
    subtitle:
      "Visual sóbrio, áreas de atuação bem explicadas e um caminho direto para o cliente agendar a consulta.",
    description: "Site institucional sóbrio, com áreas de atuação, autoridade e captação por WhatsApp.",
    features: ["Áreas de atuação", "Página para cada área", "História do escritório", "Formulário de consulta", "Política de privacidade"],
    presentation: {
      title: "Autoridade antes do primeiro contato",
      text:
        "Quem procura um advogado quer sentir segurança logo na primeira tela. O modelo combina azul-marinho, dourado e tipografia clássica para transmitir seriedade, e leva o visitante até o agendamento sem rodeios."
    },
    idealFor: [
      "Escritórios com várias áreas do Direito",
      "Advogados que atendem por conta própria",
      "Bancas que atendem empresas e pessoas físicas"
    ],
    sections: [
      { title: "Abertura com credibilidade", description: "Título forte, ano de fundação e a trajetória do escritório logo na primeira tela." },
      { title: "Áreas de atuação", description: "Cível, trabalhista, empresarial, família, tributário e consultoria preventiva, cada uma com um resumo claro." },
      { title: "Sobre o escritório", description: "A história da banca e os valores que guiam o atendimento." },
      { title: "Diferenciais", description: "Atendimento personalizado, experiência, transparência e discrição em destaque." },
      { title: "Depoimentos", description: "Relatos de clientes que reforçam a confiança antes do contato." },
      { title: "Agendamento de consulta", description: "Formulário e WhatsApp para marcar a consulta inicial." }
    ],
    differentials: [
      "Transmite seriedade sem parecer distante",
      "Explica cada área de atuação em linguagem simples",
      "Leva o visitante direto para o agendamento",
      "Funciona bem no celular"
    ]
  },
  {
    slug: "site-para-dentista",
    segment: "Odontologia",
    category: "saude",
    name: "Sorriso Vivo",
    demo: "/demos/dentista.html",
    screenshot: "/assets/portfolio/dentista.webp",
    screenshotMobile: "/assets/portfolio/dentista-mobile.webp",
    ogImage: "/assets/portfolio/dentista-og.jpg",
    accentColor: "#5B47E0",
    title: "Site para dentistas e clínicas odontológicas",
    subtitle:
      "Agendamento na primeira tela, tratamentos explicados sem jargão e um comparador de antes e depois que prende a atenção.",
    description: "Agendamento em dois cliques, tratamentos em abas e comparador de antes e depois.",
    features: ["Agendamento rápido", "Tratamentos em abas", "Página de tratamentos", "Antes e depois", "Mapa de localização"],
    presentation: {
      title: "Menos medo, mais agendamentos",
      text:
        "Muita gente adia o dentista por receio. O modelo usa um visual leve e acolhedor, apresenta a equipe com CRO e deixa o agendamento a um clique, com a mensagem já pronta para o WhatsApp."
    },
    idealFor: [
      "Consultórios odontológicos",
      "Clínicas com várias especialidades",
      "Dentistas que querem a agenda mais cheia"
    ],
    sections: [
      { title: "Agendamento na primeira tela", description: "O paciente escolhe o tratamento e o período, e a mensagem já sai pronta para o WhatsApp." },
      { title: "Tratamentos em abas", description: "Estética, ortodontia, implantes e prevenção, cada um com foto e explicação simples." },
      { title: "Antes e depois interativo", description: "O visitante arrasta o controle e compara o resultado na mesma imagem." },
      { title: "Equipe com CRO", description: "Foto, especialidade e registro de cada dentista, para gerar confiança." },
      { title: "Pagamento e convênios", description: "Parcelamento e convênios aceitos, respondendo a dúvida mais comum antes do contato." },
      { title: "Avaliações, dúvidas e mapa", description: "Avaliações de pacientes, perguntas frequentes e como chegar à clínica." }
    ],
    differentials: [
      "Agendamento sem formulário longo",
      "Recurso interativo que mostra o resultado",
      "Responde preço e convênio antes da ligação",
      "Visual acolhedor para quem tem medo de dentista"
    ]
  },
  {
    slug: "site-para-restaurante",
    segment: "Restaurante",
    category: "gastronomia",
    name: "Fogo & Brasa Trattoria",
    demo: "/demos/restaurante.html",
    screenshot: "/assets/portfolio/restaurante.webp",
    screenshotMobile: "/assets/portfolio/restaurante-mobile.webp",
    ogImage: "/assets/portfolio/restaurante-og.jpg",
    accentColor: "#9B2226",
    title: "Site para restaurantes, bares e cafés",
    subtitle:
      "Fotos que dão fome, cardápio fácil de consultar no celular e reserva de mesa sem precisar ligar.",
    description: "Site com cardápio, ambiente, reservas e pedidos concentrados em um só lugar.",
    features: ["Cardápio com fotos", "Cardápio completo", "Reserva de mesa", "Galeria do ambiente", "Horários e mapa"],
    presentation: {
      title: "O clima da casa antes da primeira visita",
      text:
        "Restaurante se escolhe pelos olhos. O modelo abre com a foto do salão, mostra os pratos da casa com descrição e preço e deixa a reserva sempre à mão, do topo ao rodapé."
    },
    idealFor: [
      "Restaurantes e trattorias",
      "Bares, cafés e hamburguerias",
      "Casas que trabalham com reserva"
    ],
    sections: [
      { title: "Abertura com o clima da casa", description: "Foto do salão, frase de impacto e o botão de reserva em destaque." },
      { title: "Pratos em destaque", description: "Os pratos da casa com foto, descrição e preço." },
      { title: "A história da casa", description: "Quem está por trás da cozinha e o que torna o lugar especial." },
      { title: "Galeria do ambiente", description: "Fotos do salão, da cozinha e dos detalhes que fazem o cliente querer ir." },
      { title: "Reserva de mesa", description: "Formulário de reserva e WhatsApp, sem precisar ligar." },
      { title: "Horários e localização", description: "Dias e horários de funcionamento, endereço e mapa." }
    ],
    differentials: [
      "Cardápio fácil de consultar no celular",
      "Fotos que valorizam pratos e ambiente",
      "Reserva a um clique em qualquer parte do site",
      "Ajuda a aparecer nas buscas da região"
    ]
  },
  {
    slug: "site-para-contador",
    segment: "Contabilidade",
    category: "servicos",
    name: "Saldo Certo",
    demo: "/demos/contador.html",
    screenshot: "/assets/portfolio/contador.webp",
    screenshotMobile: "/assets/portfolio/contador-mobile.webp",
    ogImage: "/assets/portfolio/contador-og.jpg",
    accentColor: "#1E7A55",
    title: "Site para contadores e escritórios de contabilidade",
    subtitle:
      "Planos com preço, simulador de imposto e um passo a passo da troca de contador que tira as objeções do caminho.",
    description: "Planos com preço, simulador de impostos do Simples Nacional e dúvidas frequentes.",
    features: ["Planos com preço", "Simulador do Simples", "Página de serviços", "Troca de contador", "Dúvidas frequentes"],
    presentation: {
      title: "Um escritório contábil com cara de produto digital",
      text:
        "Empresário quer saber quanto vai pagar e quanto trabalho vai dar. O modelo mostra os planos com preço, simula o imposto do Simples Nacional e explica a troca de contador em poucos passos."
    },
    idealFor: [
      "Escritórios de contabilidade",
      "Contadores que atendem MEI e Simples Nacional",
      "Contabilidades online"
    ],
    sections: [
      { title: "Painel na primeira tela", description: "Um painel ilustrativo com faturamento, imposto do mês e tarefas mostra como é o atendimento." },
      { title: "Planos com preço", description: "MEI, Simples Nacional e Lucro Presumido, com o que está incluso em cada um." },
      { title: "Simulador do Simples Nacional", description: "O visitante informa o faturamento e vê a alíquota e o imposto estimados." },
      { title: "Serviços", description: "Abertura de empresa, contabilidade mensal, departamento pessoal, impostos e planejamento tributário." },
      { title: "Troca de contador em 3 passos", description: "Mostra como a mudança é simples e quem cuida de cada etapa." },
      { title: "Depoimentos, dúvidas e proposta", description: "Prova social, perguntas frequentes e formulário para pedir proposta." }
    ],
    differentials: [
      "Preço claro gera contatos mais qualificados",
      "Simulador interativo mantém o visitante no site",
      "Quebra a principal objeção: o trabalho de trocar de contador",
      "Visual moderno que foge do padrão do setor"
    ]
  },
  {
    slug: "site-para-estetica",
    segment: "Estética",
    category: "beleza",
    name: "Studio Lumière",
    demo: "/demos/estetica.html",
    screenshot: "/assets/portfolio/estetica.webp",
    screenshotMobile: "/assets/portfolio/estetica-mobile.webp",
    ogImage: "/assets/portfolio/estetica-og.jpg",
    accentColor: "#B1767A",
    title: "Site para clínicas de estética e espaços de beleza",
    subtitle:
      "Uma página elegante para apresentar tratamentos, mostrar o espaço e receber agendamentos de avaliação.",
    description: "Landing page elegante com tratamentos, resultados e agendamento de avaliação.",
    features: ["Tratamentos", "Página de cada protocolo", "Depoimentos", "Avaliação gratuita", "Agendamento pelo WhatsApp"],
    presentation: {
      title: "Delicadeza que vende",
      text:
        "Estética é sobre confiança e cuidado. O modelo usa tons suaves, tipografia refinada e fotos do espaço para criar desejo, e conduz a cliente até o agendamento da avaliação."
    },
    idealFor: [
      "Clínicas de estética",
      "Esteticistas e biomédicas",
      "Espaços de beleza e bem-estar"
    ],
    sections: [
      { title: "Abertura acolhedora", description: "Frase de impacto, foto de atendimento e botão para agendar avaliação." },
      { title: "Tratamentos", description: "Limpeza de pele, massagem modeladora, drenagem, microagulhamento, sobrancelha e peeling." },
      { title: "Diferenciais", description: "Os cuidados que tornam o atendimento único, apresentados com leveza." },
      { title: "Sobre o espaço", description: "A história do studio, a equipe de esteticistas e biomédicas e o ambiente." },
      { title: "Depoimentos", description: "O que as clientes dizem sobre os resultados e o atendimento." },
      { title: "Agendamento de avaliação", description: "Endereço, horários e botões para agendar pelo WhatsApp ou ligar." }
    ],
    differentials: [
      "Visual delicado sem perder objetividade",
      "Valoriza tratamentos e benefícios",
      "Facilita o agendamento da avaliação",
      "Combina com campanhas no Instagram"
    ]
  },
  {
    slug: "site-para-barbearia",
    segment: "Barbearia",
    category: "beleza",
    name: "Navalha Barbearia Club",
    demo: "/demos/barbearia.html",
    screenshot: "/assets/portfolio/barbearia.webp",
    screenshotMobile: "/assets/portfolio/barbearia-mobile.webp",
    ogImage: "/assets/portfolio/barbearia-og.jpg",
    accentColor: "#C8962A",
    title: "Site para barbearias",
    subtitle:
      "Visual com atitude, serviços com preço, galeria de cortes e agendamento rápido com o barbeiro preferido.",
    description: "Landing page com atitude: serviços, preços, galeria e agendamento rápido.",
    features: ["Serviços com preço", "Clube de assinatura", "Galeria de cortes", "Escolha do barbeiro", "Agendamento rápido"],
    presentation: {
      title: "Personalidade de barbearia de bairro, presença de marca grande",
      text:
        "Barbearia vende estilo e recorrência. O modelo aposta em preto e dourado, tipografia forte e fotos reais de cortes, com o botão de agendamento sempre por perto."
    },
    idealFor: [
      "Barbearias de bairro",
      "Barbearias com vários barbeiros",
      "Studios masculinos"
    ],
    sections: [
      { title: "Abertura com atitude", description: "Título forte, números da casa e agendamento logo no topo." },
      { title: "Serviços com preço", description: "Corte, barba, combos, acabamento, sobrancelha e química, com valores claros." },
      { title: "Galeria de cortes", description: "Fotos dos trabalhos para o cliente escolher o estilo." },
      { title: "Sobre a casa", description: "A história e o clima da barbearia." },
      { title: "Escolha seu barbeiro", description: "Cada barbeiro com foto e especialidade." },
      { title: "Horários e localização", description: "Funcionamento, endereço e contato rápido." }
    ],
    differentials: [
      "Mostra o estilo da barbearia logo de cara",
      "Preço claro evita perguntas repetidas no WhatsApp",
      "Valoriza os trabalhos em galeria",
      "Agendamento fácil pelo celular"
    ]
  },
  {
    slug: "site-para-clinica",
    segment: "Clínica & Saúde",
    category: "saude",
    name: "Clínica Vida Plena",
    demo: "/demos/clinica.html",
    screenshot: "/assets/portfolio/clinica.webp",
    screenshotMobile: "/assets/portfolio/clinica-mobile.webp",
    ogImage: "/assets/portfolio/clinica-og.jpg",
    accentColor: "#0E9AA1",
    title: "Site para clínicas médicas e consultórios",
    subtitle:
      "Especialidades, corpo clínico, convênios e agendamento em poucos passos, com visual limpo e acolhedor.",
    description: "Site institucional com especialidades, equipe e agendamento direto pelo WhatsApp.",
    features: ["Especialidades", "Página por especialidade", "Corpo clínico", "Convênios", "Mapa de localização"],
    presentation: {
      title: "Uma clínica organizada também na internet",
      text:
        "O paciente quer saber se a clínica atende o que ele precisa, quem vai atendê-lo e se aceita o convênio. O modelo responde tudo isso em uma página clara, que termina no agendamento."
    },
    idealFor: [
      "Clínicas médicas com várias especialidades",
      "Consultórios",
      "Centros de saúde e de exames"
    ],
    sections: [
      { title: "Especialidades", description: "Clínica geral, cardiologia, pediatria, dermatologia, ginecologia e ortopedia." },
      { title: "Agendamento em 3 passos", description: "Escolha a especialidade, defina data e horário e venha à clínica." },
      { title: "Corpo clínico", description: "Foto, especialidade e registro de cada profissional." },
      { title: "Estrutura", description: "Exames no local, salas de espera confortáveis e resultados digitais." },
      { title: "Convênios", description: "Os planos de saúde aceitos, em destaque." },
      { title: "Contato e mapa", description: "Endereço, telefone, WhatsApp, e-mail e horário de funcionamento." }
    ],
    differentials: [
      "Visual limpo e confiável para a área da saúde",
      "Responde as dúvidas mais comuns antes da ligação",
      "Valoriza a equipe e a estrutura",
      "Agendamento simples pelo celular"
    ]
  },
  {
    slug: "site-para-consultoria",
    segment: "Consultoria",
    category: "servicos",
    name: "Nexo Consultoria",
    demo: "/demos/consultoria.html",
    screenshot: "/assets/portfolio/consultoria.webp",
    screenshotMobile: "/assets/portfolio/consultoria-mobile.webp",
    ogImage: "/assets/portfolio/consultoria-og.jpg",
    accentColor: "#1D4ED8",
    title: "Site para consultorias e empresas B2B",
    subtitle:
      "Serviços, resultados em números e uma metodologia clara para gerar reuniões comerciais qualificadas.",
    description: "Site corporativo orientado a resultado, com serviços, metodologia e prova social.",
    features: ["Serviços", "Página de serviços", "Resultados em números", "Metodologia", "Agendamento de reunião"],
    presentation: {
      title: "Conhecimento transformado em reuniões",
      text:
        "Antes de marcar uma reunião, o decisor quer entender o método e ver resultados. O modelo organiza serviços, números e etapas de trabalho em uma página objetiva, com chamada para diagnóstico."
    },
    idealFor: [
      "Consultorias empresariais",
      "Empresas de serviços B2B",
      "Profissionais especializados que vendem projetos"
    ],
    sections: [
      { title: "Abertura orientada a resultado", description: "Proposta de valor clara, chamada para falar com um especialista e clientes atendidos." },
      { title: "Serviços", description: "Planejamento estratégico, gestão financeira, processos, expansão comercial e dados." },
      { title: "Resultados em números", description: "Indicadores que mostram o impacto do trabalho." },
      { title: "Metodologia em 4 etapas", description: "Diagnóstico, plano, execução e acompanhamento." },
      { title: "Sobre a consultoria", description: "O sócio-fundador, a experiência do time e a forma de trabalhar." },
      { title: "Agendamento de reunião", description: "Formulário para solicitar diagnóstico ou reunião." }
    ],
    differentials: [
      "Comunica autoridade sem excesso de texto",
      "Explica o método em etapas simples",
      "Ajuda a qualificar os contatos",
      "Funciona bem para vendas B2B"
    ]
  }
];

function getProjectBySlug(slug) {
  return projects.find((project) => project.slug === slug);
}

module.exports = {
  projects,
  getProjectBySlug
};

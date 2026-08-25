# Seven Sport — site institucional

Site institucional de página única (mais três rotas de apoio) para a **Seven Sport — Artigos Esportivos**, em Taboão da Serra/SP.

**Categorias, na ordem definida pelo dono:**

| Categoria | Como aparece no site |
|---|---|
| **Uniformes esportivos** (nicho principal): camisa, shorts, meião | Sob medida — `/uniformes` |
| **Agasalhos esportivos** | Sob medida — `/uniformes` |
| **Bermudas de passeio** | Sob medida — `/uniformes` |
| **Uniformes corporativos para empresas** | Categoria à parte — `/uniformes#corporativo` |
| **Bolas de futebol, chuteiras e tênis** | Pronta entrega — `/produtos` |

O vocabulário do site usa **shorts** (palavra do dono); "calção" aparece uma vez em `/uniformes` e nas keywords, porque o público busca pelos dois termos.

**Pedido mínimo: 10 unidades por produto personalizado** (`site.comercial`). Vale para camisa, shorts, meião, agasalho, bermuda e corporativo. Bola, chuteira e tênis são de prateleira e não têm mínimo. O número aparece nos cards de produto, na página de uniformes e na validação do formulário — mudou em `site.comercial.pedidoMinimo`, mudou nos quatro lugares.

O site **não vende**: ele existe para transformar visitante em conversa qualificada no WhatsApp. Todo CTA abre `wa.me` com uma mensagem pré-preenchida diferente conforme o contexto.

---

## Stack

| Item | Escolha |
|---|---|
| Framework | Next.js 15 (App Router) + TypeScript |
| Estilo | Tailwind CSS 3 — tokens em `tailwind.config.ts` |
| Fontes | `next/font/google` (self-hosted, sem CDN em runtime) |
| Ícones | `lucide-react` |
| Animação | CSS + `IntersectionObserver` próprio (sem framer-motion) |
| Backend | nenhum — `output: 'export'`, servido como rota estática do `servicostech.com.br/seven-sport` |

Zero dependência externa em runtime. A única requisição a terceiros é o `iframe` do Google Maps, com `loading="lazy"`.

---

## Rodar localmente

```bash
npm install
npm run dev      # http://localhost:3000/seven-sport
npm run build    # gera o out/ (static export)
```

Para conferir o resultado como ele será servido em produção, rode o `server.js`
da raiz do repositório e abra `http://localhost:3000/seven-sport/`.
(`npm start` não se aplica: com `output: 'export'` não há servidor Next.)

---

## Onde mexer

### Dados de contato — `src/data/site.ts`
**Fonte única de verdade.** Telefone, endereço, mapa, redes, horários e CNPJ vivem só aqui.
Nenhum componente tem telefone ou endereço escrito à mão — alterou aqui, alterou no site inteiro (header, hero, footer, JSON-LD, sitemap, metadados).

Também ficam aqui as **mensagens de WhatsApp por contexto** (`mensagens`): a do hero é diferente da do formulário, da galeria, do botão flutuante etc.

### Portfólio — `src/data/portfolio.ts`

`mostrarNomeDosTimes` (topo do arquivo) liga e desliga o nome dos times na galeria.
**Recomendação: manter `true`.** O nome do time é a prova social da seção — sem ele o card vira
desenho genérico e a galeria perde a razão de existir. Com `false`, cada prancha passa a se
identificar só pela modalidade, sem citar time nenhum.

Para adicionar um time, basta uma linha no array:

```ts
{
  slug: 'novo-time',
  time: 'Novo Time',
  contexto: 'Futsal · kit completo',
  padrao: 'listras',            // listras | solido | faixa | ombro
  cores: { base: '#FFFFFF', detalhe: '#1B8F3A', numero: '#FFFFFF', contorno: '#08351A', shorts: '#1B8F3A' },
  numero: '10',
  nomeJogador: 'Novo Time',
}
```

`contorno` é opcional, mas **obrigatório em camisa listrada**: sem ele o número fica da mesma cor da listra e some.

Quando as fotos reais das pranchas chegarem, adicione o campo `foto` e o card troca o vetor pela imagem automaticamente:

```ts
foto: { frente: '/uniformes/novo-time-frente.webp', costas: '/uniformes/novo-time-costas.webp' }
```

### Tecidos e escudos — `src/data/acabamentos.ts`
As cinco malhas e as quatro formas de aplicar o escudo, exibidas em `/uniformes#tecidos` e
`/uniformes#escudos`. Cada uma tem uma amostra desenhada em SVG (`ui/Amostras.tsx`): o retalho
de tecido mostra a textura, e o escudete mostra o acabamento.

Os termos vieram escritos de ouvido pelo dono e foram conferidos contra catálogos de malharia
antes de virar texto publicado:

| Escrito pelo dono | Publicado como | Status |
|---|---|---|
| `jacar` | **Jacquard** | Confirmado — o comércio têxtil usa as duas grafias no mesmo anúncio |
| `preium` | **Premium** | Confirmado — mas é nome de linha, não de tecido: virou selo nos dois tecidos premium |
| `patch D3` | **Patch 3D** | Confirmado |
| `shipa` | **Chimpa** (helanca flanelada) | ⚠ Alta confiança, **falta o dono confirmar** |

### Produtos — `src/data/produtos.ts`
As seis categorias da loja. Cada uma tem `personalizado: true | false` — isso decide se o card
mostra o selo **Sob medida** (vermelho) ou **Pronta entrega**, e `href` opcional para a página
com mais detalhe.

Para criar uma categoria nova, acrescente um item ao array e escolha um ícone do `lucide-react`.
A grade de `/produtos` é de 3 colunas: múltiplos de 3 fecham a última linha certinho.

---

## Estrutura

```
src/
  app/
    layout.tsx            fontes, metadata global, JSON-LD SportingGoodsStore
    page.tsx              home (todas as seções)
    uniformes/page.tsx
    produtos/page.tsx
    contato/page.tsx
    not-found.tsx
    sitemap.ts  robots.ts
    opengraph-image.tsx   OG 1200×630 gerada com next/og
    icon.tsx              favicon gerado com next/og
  components/
    layout/   Header · Footer · WhatsAppFloat
    sections/ Hero · Servicos · Galeria · Processo · Diferenciais · Orcamento · Localizacao
    ui/       MockupBoard (assinatura) · KitSvg · DesenhoProduto · Amostras
              Logo · Button · SectionTitle · Reveal · Icons
  data/       site.ts · portfolio.ts · produtos.ts · acabamentos.ts
  lib/        whatsapp.ts · base-path.ts
```

---

## Decisões que fogem do briefing original

1. **`Big Shoulders Display` não existe mais** com esse nome no Google Fonts — foi renomeada para **`Big Shoulders`** (mesmo desenho, agora com eixo óptico). O projeto usa `Big_Shoulders`. Como o Next ainda não tem métricas dessa família, `adjustFontFallback` está desligado e o fallback aponta para condensadas locais (Impact / Arial Narrow).

2. **`Archivo Expanded` também não existe** como família separada. Carregamos `Archivo` variável com o eixo `wdth` e criamos a classe utilitária `.font-expanded` (`font-variation-settings: 'wdth' 125`) para os numerais `01…07`. Uma família, um download.

3. **Todos os desenhos do site são vetores nossos**, não foto de banco de imagens:
   `KitSvg` (a prancha do portfólio), `DesenhoProduto` (camisa, shorts, meião, agasalho, bermuda,
   polo, bola, chuteira — usados na home, em `/produtos` e em `/uniformes`) e `Amostras`
   (retalhos de tecido e escudetes). Todos compartilham a mesma silhueta de camisa exportada
   por `KitSvg`, então a peça desenhada é literalmente a mesma peça em todo o site.
   A `MockupBoard` desenha o kit em **SVG vetorial** parametrizado por cores, padrão e número. Isso resolve três coisas de uma vez: não usa imagem genérica de banco de imagens, não reproduz escudo de clube profissional (risco de marca registrada) e mantém o LCP mínimo. Quando as fotos chegarem, o componente troca para `next/image` sozinho (campo `foto`).

4. **Logo em vetor** (`src/components/ui/Logo.tsx`) enquanto o arquivo em alta não chega. Quando chegar, salve em `public/logo-seven-sport.png` e troque o componente por um `<Image />`.

5. **Deploy como `output: 'export'`** (e não `next start` sob PM2, como pedia o briefing): o site é publicado como rota do `servicostech.com.br`, servido pelo `server.js` central a partir de `out/`. Sem Node em produção para este site. Ver "Deploy" abaixo.

---

## Deploy — rota do servicostech.com.br

O site é publicado como **static export sob o subcaminho `/seven-sport`**, servido
pelo `server.js` central do repositório `servicostech` (mesmo padrão de
`rodolfo-souza`, `luiz-gustavo-personal-trainer` e `academia-romanos`).
Não há Node, PM2 nem Nginx próprios para este site.

**Como funciona**

- `next.config.mjs`: `output: 'export'`, `basePath: '/seven-sport'`, `trailingSlash: true`,
  `images.unoptimized: true`.
- `src/lib/base-path.ts`: `withBasePath()`. O Next prefixa o basePath sozinho nos
  links internos e nos assets de `_next`, mas **não** em referências diretas a
  `/public` (`next/image` com `src` de `/public`, `background-image` inline, favicon).
  Toda referência desse tipo passa por `withBasePath()`.
- `server.js` (repo raiz): a linha `{ prefix: '/seven-sport', dir: 'seven-sport', label: 'seven' }`
  em `STATIC_EXPORT_SITES` mapeia o prefixo inteiro para `seven-sport/out/`.
- O `out/` é **versionado** — o servidor não roda build.

**Publicar uma alteração**

```bash
npm run build            # dentro de seven-sport/, regenera out/
git add -A && git commit # o out/ vai junto no commit
git push
```

Na VPS, `git pull` em `/var/www/servicostech.com.br`. Sem `npm ci`, sem build e sem
`pm2 restart`: o `server.js` lê o `out/` do disco a cada requisição. (Só quando o
próprio `server.js` muda é que o processo precisa ser reiniciado.)

**Rotas de metadados**: `icon.tsx` e `opengraph-image.tsx` (next/og) exigem
`export const dynamic = 'force-static'` sob `output: 'export'`, e são exportadas
como arquivos **sem extensão** (`out/icon`, `out/opengraph-image`) — o `server.js`
responde `image/png` para elas.

**Ao editar metadados**: `metadataBase` é **só a origem** — o Next já acrescenta o
basePath ao resolver o `og:image`, e com o subcaminho ali ele sairia duplicado.
Em compensação, `alternates.canonical` **não** recebe o basePath: os canonicais são
escritos absolutos (`${site.url}/rota/`).

### Domínio próprio

Os domínios estão livres mas ainda **não foram registrados** — por isso `site.url`
aponta para `https://servicostech.com.br/seven-sport`, que é onde o site está no ar.
Apontar canonical/sitemap/OG para um domínio que não resolve tira o site do índice.

Ao registrar `sevensport.com.br`, mude os três de uma vez:

1. `site.url` em `src/data/site.ts` → `'https://sevensport.com.br'`
2. `basePath` em `next.config.mjs` → remover
3. `BASE_PATH` em `src/lib/base-path.ts` → `''`

Depois rode `npm run build` e sirva o `out/` pelo Nginx com
`try_files $uri $uri.html $uri/index.html =404;` — ou mantenha o `server.js`
central respondendo pelo novo host.

---

## Antes de publicar — pendências com o cliente

- [ ] **Horário de funcionamento** — hoje `site.horarios.confirmado` está `false`, e a seção "Onde estamos" mostra "confirme pelo WhatsApp" em vez de anunciar um horário possivelmente errado. Confirme e mude para `true`.
- [ ] **CNPJ e razão social** — `site.empresa`. O encanamento já está pronto: preencheu, aparece no rodapé e entra no JSON-LD como `taxID` / `legalName`. Enquanto estiver vazio, o site simplesmente omite os dois, sem quebrar nada.
- [ ] **Domínio — VERIFICADO EM 25/08/2026, todos livres.** Registrar `sevensport.com.br` (principal) e `seevensport.com.br` (defesa, redirecionando — o Instagram é `@seeven.sport` com dois "e" e é assim que o cliente vai digitar). Checado por API do Registro.br + RDAP oficial + DNS, com controles. Registrar direto no registro.br. Detalhes e as outras quatro opções estão no comentário de `site.url`. Até lá o site está no ar em `servicostech.com.br/seven-sport`; ver "Domínio próprio" na seção de deploy para o que trocar.
- [ ] **`shipa` = chimpa?** Uma pergunta fecha: *"o shipa é aquele que por fora é lisinho e por dentro é felpudo?"*. Se sim, o texto publicado está certo. Pergunte junto se a bermuda usa a mesma chimpa do agasalho ou uma versão mais leve — muda o texto do produto.
- [ ] **Patch 3D x emborrachado são a mesma coisa na loja?** Se forem, junte os dois num item só em `acabamentos.ts`: melhor três técnicas verdadeiras que quatro confusas.
- [ ] **A loja faz transfer/DTF e silk?** São comuns em várzea e não estavam na lista do dono. Se faz, é só acrescentar em `escudos`.
- [ ] **Pedido mínimo** — o site diz "10 unidades por produto personalizado" e que prateleira não tem mínimo. Confirmar se é isso mesmo.
- [ ] **6 a 10 fotos de uniformes produzidos** em boa resolução (frente e costas separadas), para `public/uniformes/*.webp` → campo `foto` em `portfolio.ts`.
  ⚠ **Atenção jurídica:** priorizar artes com escudo próprio dos times amadores. Mockups que reproduzem escudos de clubes profissionais são marca registrada de terceiros — não publicar sem recorte ou desfoque do escudo.
- [ ] **Fotos por categoria**: agasalhos esportivos, bermudas de passeio, uniformes corporativos, bolas, chuteiras e tênis. Hoje cada categoria é um ícone de traço fino na cartela da marca.
- [ ] **Detalhes do uniforme corporativo**: tipos de peça (polo, camiseta, manga longa), se a aplicação do logo é bordado, estampa ou os dois, e se há pedido mínimo. O texto atual em `/uniformes#corporativo` é conservador — confirme antes de publicar.
- [ ] **Logo em alta** → `public/logo-seven-sport.png`.
- [ ] **Confirmar envio para todo o Brasil** e o prazo médio de produção (hoje o texto afirma que sim, conforme o briefing).
- [ ] **Cores reais dos uniformes do portfólio** — as do vetor são uma reconstrução aproximada.

---

## Cores e contraste — leia antes de mexer na paleta

A paleta tem **três pares**, e trocar um pelo outro quebra WCAG AA:

| Token | Hex | Onde pode usar |
|---|---|---|
| `verde` | `#1B8F3A` | Ícone, gráfico, área grande, título grande. **Não** para texto pequeno nem como fundo de botão com texto branco (dá 4,17:1). |
| `verde-forte` | `#15722F` | Texto verde sobre fundo claro **e** fundo de botão com texto branco. 6,0:1 nos dois sentidos. |
| `vermelho` | `#E1251B` | Fundo de botão com texto branco (4,69:1). **Não** para texto pequeno sobre fundo claro (4,28:1). |
| `vermelho-escuro` | `#B81C14` | Texto vermelho sobre fundo claro (5,98:1) — é o do marcador de seção. |
| `dourado` | `#C9A24A` | **Só sobre fundo escuro** (6,18:1 no verde-fundo). No claro reprova feio (2,19:1). |
| `dourado-escuro` | `#8A6B1F` | Dourado para texto sobre fundo claro (5,0:1 no branco). |

Todos os valores foram medidos no navegador, sobre a cor de fundo realmente pintada, não estimados.

## Acessibilidade e performance

- Foco de teclado visível em tudo que é interativo (vermelho no claro, dourado no escuro).
- `prefers-reduced-motion` respeitado: sem reveal, sem flip — a prancha mostra frente e costas lado a lado.
- A prancha é operável por teclado pelo botão "Ver as costas" (`aria-pressed`), não só por hover.
- Link "Pular para o conteúdo" no topo.
- Toda imagem/gráfico tem `alt` específico ("Uniforme personalizado do time Santa Isabel, frente da camisa com calção e meião").
- Sem CDN de fonte, sem jQuery, sem biblioteca de carrossel.

---

Desenvolvido por **ServiçosTech**.

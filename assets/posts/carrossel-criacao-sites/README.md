# Carrossel Instagram — Criação de Sites (1080×1350)

Carrossel de 6 slides reaproveitando o fundo (fitas de seda), a paleta e as fontes
do `assets/posts/criacao-sites.png`.

## Slides (sem valores)
1. **Capa** — Criação de Sites / "Arraste para o lado"
2. **Por que ter um site** — 4 motivos (pesquisa no Google, credibilidade, 24h, não depender de rede social)
3. **O que criamos** — site institucional, blog/portal, landing page, projetos sob medida
4. **O que vem incluso** — responsivo, painel, SEO, SSL, WhatsApp + suporte
5. **CTA** (fundo navy) — WhatsApp (11) 91515-5349

## Como editar e regerar
1. Edite os textos no array de slides em `build.mjs`.
2. Gere os HTML:
   ```
   node assets/posts/carrossel-criacao-sites/build.mjs
   ```
3. Renderize os PNG (usa Chrome/Edge headless já instalado):
   ```
   node assets/posts/carrossel-criacao-sites/render.mjs
   ```

Saída: `slide-1.png` … `slide-5.png` (1080×1350, 4:5). Publique na ordem no Instagram.

## Capa de Reels (9:16)
Versão do slide 1 em 1080×1920 para usar como capa quando postar como Reels:
```
node assets/posts/carrossel-criacao-sites/build-capa-reels.mjs
```
Gera `capa-reels.png`. O conteúdo fica centralizado na faixa central (zona segura que
aparece na miniatura do perfil); o fundo de fitas estende em cima/embaixo.

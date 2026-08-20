// Gera os slides do CARROSSEL "Criação de Sites" (Instagram, 1080x1350 / 4:5).
// Reaproveita o fundo (fitas de seda), a paleta e as fontes do criacao-sites.png.
//
// Uso:  node assets/posts/carrossel-criacao-sites/build.mjs
// Depois renderize os PNGs com o Chrome headless (ver README ou render.sh).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', '..', '..'); // .../servicostech

const dataUri = (rel) =>
  `data:image/png;base64,${readFileSync(resolve(root, rel)).toString('base64')}`;

const LOGO_AZUL = dataUri('assets/logo-azul.png');
const LOGO_BRANCA = dataUri('assets/logo-branca.png');

const TOTAL = 5;

/* ---------- Ícones (linha azul, estilo do post original) ---------- */
const IC = {
  browser: `<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><circle cx="6.5" cy="6.5" r=".6"/><circle cx="9" cy="6.5" r=".6"/></svg>`,
  doc: `<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>`,
  news: `<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M21 16l-5-5L5 20"/></svg>`,
  target: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/></svg>`,
  layers: `<svg viewBox="0 0 24 24"><path d="M12 2 3 7l9 5 9-5-9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 17l9 5 9-5"/></svg>`,
  search: `<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>`,
  star: `<svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.2l1-5.8L3.5 9.2l5.9-.9z"/></svg>`,
  clock: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>`,
  anchor: `<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2.5"/><path d="M12 7.5V21"/><path d="M5 13a7 7 0 0 0 14 0"/><path d="M3 13h4M17 13h4"/></svg>`,
  responsive: `<svg viewBox="0 0 24 24"><rect x="2" y="4" width="14" height="11" rx="1.5"/><rect x="16" y="9" width="6" height="11" rx="1.5"/><path d="M2 18h9"/></svg>`,
  panel: `<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/></svg>`,
  seo: `<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/><path d="M8.5 11.5l2 2 3.5-4"/></svg>`,
  shield: `<svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4.5"/></svg>`,
  support: `<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 16 0"/><rect x="3" y="12" width="4" height="6" rx="1.5"/><rect x="17" y="12" width="4" height="6" rx="1.5"/><path d="M20 18a4 4 0 0 1-4 4h-2"/></svg>`,
};
const WA = `<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.2 1.1-1.7 1.2-.4.1-1 .1-1.6-.1-.4-.1-.9-.3-1.5-.6-2.7-1.2-4.4-3.9-4.5-4.1-.1-.2-1.1-1.4-1.1-2.7 0-1.3.7-1.9 .9-2.2.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5.2.5.7 1.8.8 1.9.1.1.1.3 0 .5-.1.2-.2.4-.3.5l-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.6-.1.2-.2.7-.8.9-1.1.2-.3.4-.2.6-.1.2.1 1.5.7 1.7.9.2.1.4.2.4.3.1.1.1.6-.1 1.2z"/></svg>`;

/* ---------- Página (wrapper com estilos + fundo de fitas) ---------- */
function page(n, theme, inner) {
  const navy = theme === 'navy';
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
<style>
  :root{
    --primary:#0F2A3D; --secondary:#1E88E5; --dark:#111827; --light:#F5F7FA;
    --white:#FFFFFF; --slate:#5C6B7A; --line:#E2E8F0;
  }
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:1080px;height:1350px}
  body{
    font-family:"Inter","Segoe UI",Arial,sans-serif;
    color:${navy ? '#EAF2F9' : 'var(--dark)'};
    position:relative; overflow:hidden;
    background:${navy
      ? 'linear-gradient(180deg,#14384F 0%,#0F2A3D 55%,#0A1E2C 100%)'
      : 'linear-gradient(180deg,#FFFFFF 0%,#F5F7FA 100%)'};
  }
  body::before{content:"";position:absolute;left:0;top:0;width:1080px;height:8px;background:var(--secondary);z-index:5}
  .bg-lines{position:absolute;inset:0;width:1080px;height:1350px;z-index:0}
  .glow{
    position:absolute;z-index:1;left:50%;top:70px;width:900px;height:520px;transform:translateX(-50%);
    background:radial-gradient(60% 60% at 50% 40%, ${navy
      ? 'rgba(30,136,229,0.16) 0%, rgba(30,136,229,0.05) 45%, rgba(30,136,229,0) 75%'
      : 'rgba(245,247,250,0.92) 0%, rgba(245,247,250,0.55) 45%, rgba(245,247,250,0) 75%'});
    pointer-events:none;
  }
  .poster{
    position:relative;z-index:2;width:1080px;height:1350px;
    padding:150px 84px;display:flex;flex-direction:column;justify-content:center;
  }

  /* selo de contagem */
  .chip{
    position:absolute;top:58px;right:84px;z-index:4;
    font-family:"Montserrat";font-weight:700;font-size:24px;letter-spacing:1px;
    color:${navy ? '#9FC6E6' : 'var(--slate)'};
    background:${navy ? 'rgba(255,255,255,0.08)' : 'rgba(15,42,61,0.05)'};
    border:1px solid ${navy ? 'rgba(159,198,230,0.35)' : 'rgba(15,42,61,0.1)'};
    padding:8px 18px;border-radius:999px;
  }
  .brand{position:absolute;top:58px;left:84px;z-index:4;height:46px;width:auto}

  .eyebrow{
    font-family:"Montserrat";font-weight:700;font-size:26px;letter-spacing:5px;
    text-transform:uppercase;color:var(--secondary);margin-bottom:16px;
  }
  h2{
    font-family:"Montserrat";font-weight:800;font-size:56px;line-height:1.05;
    letter-spacing:.3px;color:${navy ? '#FFFFFF' : 'var(--primary)'};
  }

  /* ---- capa ---- */
  .logo{height:82px;width:auto;margin-bottom:30px}
  h1{
    font-family:"Montserrat";font-weight:800;font-size:112px;line-height:.92;
    letter-spacing:.5px;color:var(--primary);text-transform:uppercase;
  }
  .subtitle{
    margin-top:30px;font-size:32px;font-weight:400;line-height:1.4;color:var(--slate);max-width:800px;
  }
  .swipe{
    display:flex;align-items:center;gap:16px;margin-top:50px;
    font-family:"Montserrat";font-weight:700;font-size:30px;color:var(--secondary);
  }
  .swipe .arrow{
    display:inline-flex;align-items:center;justify-content:center;width:64px;height:64px;border-radius:50%;
    background:var(--secondary);color:#fff;font-size:36px;box-shadow:0 14px 30px rgba(30,136,229,.4);
  }

  .head{margin-bottom:28px}

  /* ---- lista de motivos (compacta, cabe tudo na área segura) ---- */
  .reasons{display:flex;flex-direction:column;gap:18px;margin-top:16px;margin-bottom:180px}
  .reason{
    display:flex;gap:26px;align-items:center;background:var(--white);
    border:1px solid var(--line);border-radius:22px;padding:26px 30px;
    box-shadow:0 14px 34px rgba(15,42,61,.06);
  }
  .reason .ic{
    flex:0 0 auto;width:64px;height:64px;border-radius:16px;background:rgba(30,136,229,.12);
    display:flex;align-items:center;justify-content:center;
  }
  .reason .ic svg{width:34px;height:34px;stroke:var(--secondary);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
  .reason h3{font-family:"Montserrat";font-weight:700;font-size:31px;color:var(--primary);line-height:1.12;margin-bottom:6px}
  .reason p{font-size:24px;line-height:1.3;color:#42525F;font-weight:400}

  /* ---- grid de cards ---- */
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:6px;margin-bottom:140px}
  .card{
    background:var(--white);border:1px solid var(--line);border-radius:24px;padding:28px 30px;
    display:flex;flex-direction:column;box-shadow:0 14px 34px rgba(15,42,61,.06);min-height:236px;
  }
  .card .ic{width:70px;height:70px;border-radius:18px;background:rgba(30,136,229,.12);
    display:flex;align-items:center;justify-content:center;margin-bottom:22px}
  .card .ic svg{width:38px;height:38px;stroke:var(--secondary);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
  .card .label{font-family:"Montserrat";font-weight:600;font-size:33px;line-height:1.16;color:var(--primary)}
  .card .desc{margin-top:12px;font-size:24px;line-height:1.3;color:var(--slate)}

  /* ---- lista de itens inclusos ---- */
  .incl{display:flex;flex-direction:column;gap:16px;margin-top:14px;margin-bottom:120px}
  .incl li{
    list-style:none;display:flex;gap:24px;align-items:center;background:var(--white);
    border:1px solid var(--line);border-radius:20px;padding:22px 30px;
    box-shadow:0 12px 30px rgba(15,42,61,.05);
  }
  .incl .ic{flex:0 0 auto;width:62px;height:62px;border-radius:16px;background:rgba(30,136,229,.12);
    display:flex;align-items:center;justify-content:center}
  .incl .ic svg{width:36px;height:36px;stroke:var(--secondary);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
  .incl .txt{font-family:"Montserrat";font-weight:600;font-size:33px;color:var(--primary);line-height:1.12}
  .incl .txt small{display:block;font-family:"Inter";font-weight:400;font-size:24px;color:var(--slate);margin-top:4px}

  /* ---- CTA ---- */
  .cta{display:flex;flex-direction:column;align-items:center;text-align:center}
  .cta .logo{height:96px;width:auto;margin-bottom:30px}
  .cta h2{max-width:840px}
  .cta .lead{margin-top:24px;font-size:31px;line-height:1.4;color:#AFC6D8;max-width:760px}
  .pill{
    display:inline-flex;align-items:center;gap:14px;margin-top:34px;
    padding:15px 32px;border-radius:999px;font-family:"Montserrat";font-weight:600;font-size:29px;color:#DCEAF8;
    background:rgba(30,136,229,.16);border:1px solid rgba(127,182,232,.5);
  }
  .pill svg{width:26px;height:26px;fill:#7FB6E8}
  .cta-btn{
    display:inline-flex;align-items:center;gap:22px;margin-top:32px;
    padding:28px 54px;border-radius:999px;background:var(--secondary);color:#fff;
    font-family:"Montserrat";font-weight:800;font-size:42px;letter-spacing:.5px;
    box-shadow:0 22px 50px rgba(30,136,229,.5);
  }
  .cta-btn svg{width:50px;height:50px;fill:#fff}
  .contact{margin-top:34px;font-size:31px;font-weight:600;color:#9FB3C4;letter-spacing:.5px}

  /* rodapé leve (slides claros) */
  .foot{margin-top:auto;padding-top:26px;display:flex;align-items:center;justify-content:space-between;
    border-top:1px solid var(--line);font-size:24px}
  .foot .site{font-family:"Montserrat";font-weight:700;color:var(--primary);letter-spacing:.3px}
  .foot .wpp{display:flex;align-items:center;gap:10px;color:var(--slate);font-weight:600}
  .foot .wpp svg{width:26px;height:26px;fill:#25D366}
</style>
</head>
<body data-theme="${theme}">
  <svg class="bg-lines" id="lines" viewBox="0 0 1080 1350" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"></svg>
  <div class="glow"></div>
  <div class="poster">
    <span class="chip">${n} / ${TOTAL}</span>
${inner}
  </div>
  <script>
  (function(){
    var NS="http://www.w3.org/2000/svg", svg=document.getElementById("lines");
    var W=1080,H=1350, PI=Math.PI, x0=-90, x1=W+90;
    var navy=document.body.dataset.theme==="navy";
    var colors=navy?["#1E4A66","#245A70","#2C6488"]:["#9FB2C2","#AEC0CE","#C6D1DB"];
    function addPath(d,w,o,c){var p=document.createElementNS(NS,"path");p.setAttribute("d",d);
      p.setAttribute("fill","none");p.setAttribute("stroke",c);p.setAttribute("stroke-width",w);
      p.setAttribute("opacity",o);svg.appendChild(p);}
    function ribbon(cfg){
      for(var li=0;li<cfg.N;li++){
        var s=(li/(cfg.N-1))*2-1, d="";
        for(var x=x0;x<=x1;x+=4){
          var t=(x-x0)/(x1-x0);
          var sy=cfg.spineY+cfg.ampEspinha*Math.sin(2*PI*cfg.freq*t+cfg.fase);
          var w=cfg.halfWidth*(1+0.06*Math.sin(2*PI*0.8*t+cfg.wph));
          var tw=cfg.base*t+cfg.A1*Math.sin(cfg.k1*t+cfg.p1)+cfg.A2*Math.sin(cfg.k2*t+cfg.p2)+cfg.tw0;
          var y=sy+s*w*Math.cos(tw);
          d+=(d===""?"M":"L")+x.toFixed(1)+","+y.toFixed(1)+" ";
        }
        var col=colors[li%colors.length];
        var op=cfg.opBase+(li%3)*0.05+0.04*Math.sin(li*1.7);
        if(op<0.30)op=0.30; if(op>0.55)op=0.55;
        if(navy){op*=0.85;}
        var wd=cfg.wBase+0.18*Math.sin(li*0.9+cfg.fase);
        if(wd<0.6)wd=0.6; if(wd>1.1)wd=1.1;
        addPath(d.trim(),wd.toFixed(2),op.toFixed(2),col);
      }
    }
    // topo
    ribbon({spineY:300,ampEspinha:40,freq:1.15,fase:0.6,halfWidth:210,wph:0.4,
      base:11.0,A1:2.6,k1:5.3,p1:0.9,A2:1.3,k2:11.7,p2:2.3,tw0:0.2,N:28,opBase:0.42,wBase:0.95});
    // meio (sutil)
    ribbon({spineY:700,ampEspinha:28,freq:0.95,fase:1.5,halfWidth:150,wph:1.1,
      base:9.5,A1:2.2,k1:6.7,p1:1.4,A2:1.1,k2:10.5,p2:1.0,tw0:0.6,N:18,opBase:0.24,wBase:0.80});
    // base
    ribbon({spineY:1140,ampEspinha:50,freq:0.85,fase:2.4,halfWidth:220,wph:1.9,
      base:13.0,A1:3.0,k1:4.1,p1:2.0,A2:1.6,k2:9.3,p2:0.5,tw0:1.1,N:30,opBase:0.43,wBase:1.00});
  })();
  </script>
</body>
</html>`;
}

/* ================= CONTEÚDO DOS SLIDES ================= */

// 1 — Capa
const slide1 = page(1, 'light', `
    <div style="margin-bottom:330px">
      <img class="logo" src="${LOGO_AZUL}" alt="Serviços Tech" />
      <div class="eyebrow">Serviços Tech</div>
      <h1>Criação<br>de Sites</h1>
      <p class="subtitle">O guia rápido para colocar o seu negócio online com um site profissional.</p>
      <div class="swipe"><span class="arrow">→</span> Arraste para o lado</div>
    </div>
`);

// 2 — Por que ter um site
const slide2 = page(2, 'light', `
    <div class="head">
      <div class="eyebrow">Por que investir</div>
      <h2>Por que sua empresa<br>precisa de um site?</h2>
    </div>
    <div class="reasons">
      <div class="reason"><div class="ic">${IC.search}</div><div><h3>Todo mundo pesquisa antes</h3><p>Seu cliente procura você no Google antes de fechar negócio. Sem site, você simplesmente não aparece.</p></div></div>
      <div class="reason"><div class="ic">${IC.star}</div><div><h3>Credibilidade na hora</h3><p>Um site profissional passa a confiança que só um endereço próprio transmite.</p></div></div>
      <div class="reason"><div class="ic">${IC.clock}</div><div><h3>Aberto 24 horas</h3><p>Ele informa, atende e capta clientes para você — inclusive enquanto você dorme.</p></div></div>
      <div class="reason"><div class="ic">${IC.anchor}</div><div><h3>Não dependa de aluguel</h3><p>O perfil é da rede social. O seu site é seu de verdade — ninguém tira do ar.</p></div></div>
    </div>
`);

// 3 — O que criamos
const slide3 = page(3, 'light', `
    <div class="head">
      <div class="eyebrow">O que fazemos</div>
      <h2>Sites sob medida<br>para o seu negócio</h2>
    </div>
    <div class="grid">
      <div class="card"><div class="ic">${IC.browser}</div><div class="label">Site institucional</div><div class="desc">Sua empresa apresentada de forma profissional e responsiva.</div></div>
      <div class="card"><div class="ic">${IC.news}</div><div class="label">Blog / Portal de notícias</div><div class="desc">Publique conteúdo e apareça mais no Google.</div></div>
      <div class="card"><div class="ic">${IC.target}</div><div class="label">Landing page de vendas</div><div class="desc">Página focada em converter visitantes em clientes.</div></div>
      <div class="card"><div class="ic">${IC.layers}</div><div class="label">Projetos sob medida</div><div class="desc">Sistemas e integrações feitos para a sua operação.</div></div>
    </div>
`);

// 4 — O que vem incluso
const slide4 = page(4, 'light', `
    <div class="head">
      <div class="eyebrow">Tudo incluído</div>
      <h2>O que vem<br>com o seu site</h2>
    </div>
    <ul class="incl">
      <li><div class="ic">${IC.responsive}</div><div class="txt">Design moderno e responsivo<small>Perfeito no celular, tablet e computador</small></div></li>
      <li><div class="ic">${IC.panel}</div><div class="txt">Painel administrativo<small>Você mesmo edita textos e imagens</small></div></li>
      <li><div class="ic">${IC.seo}</div><div class="txt">Otimização para o Google<small>Estrutura pronta para ser encontrada (SEO)</small></div></li>
      <li><div class="ic">${IC.shield}</div><div class="txt">Segurança com SSL<small>Cadeado de site seguro (https)</small></div></li>
      <li><div class="ic">${IC.support}</div><div class="txt">WhatsApp integrado + suporte<small>Botão de contato direto e ajuda quando precisar</small></div></li>
    </ul>
`);

// 5 — CTA
const slide5 = page(5, 'navy', `
    <div class="cta">
      <img class="logo" src="${LOGO_BRANCA}" alt="Serviços Tech" />
      <h2>Vamos criar o site<br>do seu negócio?</h2>
      <p class="lead">Me chame no WhatsApp e receba um orçamento sem compromisso.</p>
      <div class="pill">${WA} Condição especial para novos projetos</div>
      <a class="cta-btn">${WA} (11) 91515-5349</a>
      <div class="contact">servicostech.com.br</div>
    </div>
`);

/* ================= ESCREVE OS ARQUIVOS ================= */
const outDir = here;
mkdirSync(outDir, { recursive: true });
const slides = [slide1, slide2, slide3, slide4, slide5];
slides.forEach((html, i) => {
  const dest = resolve(outDir, `slide-${i + 1}.html`);
  writeFileSync(dest, html, 'utf8');
  console.log('OK ->', `slide-${i + 1}.html`, `(${(html.length / 1024).toFixed(0)} KB)`);
});
console.log(`\n${slides.length} slides gerados em ${outDir}`);

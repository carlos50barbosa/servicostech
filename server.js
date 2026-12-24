const http = require("node:http");
const fs = require("node:fs/promises");
const fsSync = require("node:fs");
const path = require("node:path");
const { projects, getProjectBySlug } = require("./projects");

// Carrega o .env ANTES de exigir o blog-app, que le BLOG_ADMIN_* no require.
loadEnvFile(path.join(__dirname, ".env"));

const blogApp = require("./blog-app");
const opsPanel = require("./ops/panel");

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = __dirname;
const LOG_STATIC = process.env.LOG_STATIC === "true";
let requestSequence = 0;

// Sites Next.js exportados estaticamente (output: 'export' + basePath),
// servidos a partir de <pasta>/out/ pelo helper serveStaticExport. Para
// publicar outro, gere o out/ (npm run build) e adicione uma linha aqui.
const LUIZ_PREFIX = "/luiz-gustavo-personal-trainer";
const RODOLFO_PREFIX = "/rodolfo-souza";
const ACADEMIA_PREFIX = "/academia-romanos";
const STATIC_EXPORT_SITES = [
  { prefix: LUIZ_PREFIX, dir: "luiz-gustavo-personal-trainer", label: "luiz" },
  { prefix: RODOLFO_PREFIX, dir: "rodolfo-souza", label: "rodolfo" },
  { prefix: ACADEMIA_PREFIX, dir: "academia-romanos", label: "academia" }
];

// As rotas de imagem de metadados do Next (app/icon.tsx, app/opengraph-image.tsx)
// sao exportadas SEM extensao no nome; sem este mapa o sendFile responderia
// application/octet-stream e o navegador nao renderizaria o favicon/OG.
const NEXT_METADATA_IMAGE_TYPES = {
  "icon": "image/png",
  "apple-icon": "image/png",
  "opengraph-image": "image/png",
  "twitter-image": "image/png"
};

// Reverse proxy do webscraper (app Flask/Playwright em Python).
const WEBSCRAPER_PREFIX = "/webscraper-estabelecimentos";
const WEBSCRAPER_TARGET = {
  host: process.env.WEBSCRAPER_HOST || "127.0.0.1",
  port: Number(process.env.WEBSCRAPER_PORT) || 5000
};

// Blog dinamico servido quando o Host e o subdominio do blog.
const BLOG_HOST = (process.env.BLOG_HOST || "blog.servicostech.com.br").toLowerCase();

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".pdf": "application/pdf"
};

function loadEnvFile(filePath) {
  if (!fsSync.existsSync(filePath)) {
    return;
  }

  const lines = fsSync.readFileSync(filePath, "utf-8").split(/\r?\n/);

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex === -1) return;

    const key = trimmed.slice(0, separatorIndex).trim();
    let value = trimmed.slice(separatorIndex + 1).trim();

    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key) || process.env[key] !== undefined) {
      return;
    }

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    process.env[key] = value;
  });
}

function formatValue(value) {
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  return JSON.stringify(value);
}

function getBrasiliaTimestamp(date = new Date()) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    fractionalSecondDigits: 3,
    hour12: false,
    hourCycle: "h23",
  });

  const parts = formatter.formatToParts(date);
  const get = (type) => parts.find((p) => p.type === type)?.value;

  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}:${get("second")}.${get("fractionalSecond")}-03:00`;
}

function log(level, message, meta = {}) {
  const timestamp = getBrasiliaTimestamp();
  const fields = Object.entries(meta)
    .map(([key, value]) => `${key}=${formatValue(value)}`)
    .join(" ");
  const line = fields ? `[${timestamp}] ${level} ${message} ${fields}` : `[${timestamp}] ${level} ${message}`;

  if (level === "ERROR") {
    console.error(line);
    return;
  }

  console.log(line);
}

function getClientIp(request) {
  const forwardedFor = request.headers["x-forwarded-for"];

  if (typeof forwardedFor === "string" && forwardedFor.length > 0) {
    return forwardedFor.split(",")[0].trim();
  }

  return request.socket.remoteAddress || "unknown";
}

function getAccessLogLevel(statusCode) {
  if (statusCode >= 500) {
    return "ERROR";
  }

  if (statusCode >= 400) {
    return "WARN";
  }

  return "INFO";
}

function isStaticAssetPath(pathname) {
  return /\.(?:css|js|ico|svg|png|jpg|jpeg|webp|gif|avif|woff2?)$/i.test(pathname);
}

function shouldLogAccess(statusCode, pathname) {
  if (statusCode >= 400) {
    return true;
  }

  return LOG_STATIC || !isStaticAssetPath(pathname);
}

function getStaticRoute(pathname) {
  if (pathname === "/" || pathname === "/index.html") {
    return "page.home";
  }

  if (pathname === "/style.css") {
    return "asset.css";
  }

  if (pathname === "/favicon.ico") {
    return "asset.favicon";
  }

  if (pathname.startsWith("/assets/")) {
    return "asset.site";
  }

  return `static${pathname}`;
}

function getUserAgentSummary(userAgent) {
  if (!userAgent) {
    return "unknown";
  }

  const browserMatch =
    userAgent.match(/Edg\/([\d.]+)/) ||
    userAgent.match(/Chrome\/([\d.]+)/) ||
    userAgent.match(/Firefox\/([\d.]+)/) ||
    userAgent.match(/Version\/([\d.]+).*Safari/) ||
    userAgent.match(/Safari\/([\d.]+)/);
  const browserName = userAgent.includes("Edg/")
    ? "Edge"
    : userAgent.includes("Chrome/")
      ? "Chrome"
      : userAgent.includes("Firefox/")
        ? "Firefox"
        : userAgent.includes("Safari/")
          ? "Safari"
          : "Browser";
  const browserVersion = browserMatch ? browserMatch[1].split(".")[0] : "";
  const os = userAgent.includes("Windows")
    ? "Windows"
    : userAgent.includes("Android")
      ? "Android"
      : userAgent.includes("iPhone") || userAgent.includes("iPad")
        ? "iOS"
        : userAgent.includes("Mac OS X")
          ? "macOS"
          : userAgent.includes("Linux")
            ? "Linux"
            : "unknown OS";

  return browserVersion ? `${browserName} ${browserVersion} / ${os}` : `${browserName} / ${os}`;
}

function getRefererPath(request) {
  const referer = request.headers.referer || request.headers.referrer;

  if (typeof referer !== "string" || referer.length === 0) {
    return "";
  }

  try {
    const url = new URL(referer);
    return `${url.pathname}${url.search}`;
  } catch {
    return referer;
  }
}

// Arquivos/diretórios que o handler estático NUNCA deve servir: o fallback
// estático entrega só assets web (html/css/js de cliente, imagens, fontes).
// Código do servidor, segredos e metadados ficam de fora. Rotas legítimas
// (sites, painel ops, proxy do webscraper, sites Next export) são tratadas
// ANTES deste fallback, então bloquear aqui não as afeta.
const BLOCKED_PATH_SEGMENTS = new Set(["node_modules"]); // em qualquer nível
const BLOCKED_TOP_DIRS = new Set(["ops", "webscraper-estabelecimentos"]); // 1º segmento
const BLOCKED_BASENAMES = new Set([
  "server.js",
  "blog-app.js",
  "projects.js",
  "blog-seed.json",
  "package.json",
  "package-lock.json"
]);
const BLOCKED_EXTENSIONS = new Set([".md"]); // docs (README/DESIGN/...) não são assets web

// Recebe o caminho relativo a PUBLIC_DIR (já normalizado). Bloqueia dotfiles
// (.env, .git, .gitignore, ...), node_modules, diretórios do servidor e o
// código/-config do próprio servidor por nome de arquivo.
function isBlockedStaticPath(relativePath) {
  const segments = relativePath.split(/[\\/]+/).filter(Boolean);
  if (!segments.length) return false;

  for (const seg of segments) {
    const low = seg.toLowerCase();
    // Dotfiles/dotdirs, exceto /.well-known/ (ACME, security.txt, etc.).
    if (seg.startsWith(".") && low !== ".well-known") return true;
    if (BLOCKED_PATH_SEGMENTS.has(low)) return true;
  }

  if (BLOCKED_TOP_DIRS.has(segments[0].toLowerCase())) return true;

  const basename = segments[segments.length - 1].toLowerCase();
  if (BLOCKED_BASENAMES.has(basename)) return true;
  if (BLOCKED_EXTENSIONS.has(path.extname(basename))) return true;

  return false;
}

function resolveRequestPath(requestUrl) {
  const url = new URL(requestUrl, `http://localhost:${PORT}`);
  const pathname = decodeURIComponent(url.pathname);
  const requestedPath = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.normalize(path.join(PUBLIC_DIR, requestedPath));
  const relativePath = path.relative(PUBLIC_DIR, filePath);

  if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    return null;
  }

  if (isBlockedStaticPath(relativePath)) {
    return null;
  }

  return filePath;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function buildWhatsAppUrl(message) {
  return `https://wa.me/5511915155349?text=${encodeURIComponent(message)}`;
}

function getAnalyticsMeasurementId() {
  return (process.env.VITE_GA_MEASUREMENT_ID || "").trim();
}

function renderAnalyticsConfig() {
  const measurementId = getAnalyticsMeasurementId();

  return [
    "window.SERVICOS_TECH_CONFIG = Object.assign({}, window.SERVICOS_TECH_CONFIG, {",
    `  gaMeasurementId: ${JSON.stringify(measurementId)}`,
    "});",
    `window.SERVICOS_TECH_GA_MEASUREMENT_ID = ${JSON.stringify(measurementId)};`,
    `window.VITE_GA_MEASUREMENT_ID = ${JSON.stringify(measurementId)};`
  ].join("\n");
}

const legalInfo = {
  businessName: "Serviços Tech",
  website: "servicostech.com.br",
  contactEmail: "contato@servicostech.com.br",
  contactWhatsApp: "(11) 91515-5349",
  dataController: "José Carlos Barbosa, profissional autônomo responsável pela Serviços Tech.",
  location: "Osasco/SP, Brasil — Atendimento online para todo o Brasil.",
  lastUpdated: "1 de julho de 2026"
};

function renderCookieConsent() {
  return `
    <div class="cookie-consent" data-cookie-consent hidden role="region" aria-label="Aviso de cookies">
      <div class="cookie-consent-inner">
        <p>Nós usamos cookies para melhorar sua experiência, analisar o tráfego do site e personalizar conteúdos. Você pode aceitar ou recusar os cookies não essenciais. Para saber mais, acesse nossa <a href="/politica-de-privacidade">Política de Privacidade</a>.</p>
        <div class="cookie-consent-actions" aria-label="Preferências de cookies">
          <button type="button" class="cookie-btn cookie-btn-secondary" data-cookie-reject>Recusar</button>
          <button type="button" class="cookie-btn cookie-btn-primary" data-cookie-accept>Aceitar</button>
        </div>
      </div>
    </div>`;
}

function renderCookieConsentScript() {
  return `
    (function () {
      var storageKey = "cookieConsent";
      var banner = document.querySelector("[data-cookie-consent]");
      var acceptButton = document.querySelector("[data-cookie-accept]");
      var rejectButton = document.querySelector("[data-cookie-reject]");
      var preferenceButtons = document.querySelectorAll("[data-cookie-preferences]");

      function getConsent() {
        try {
          return window.localStorage.getItem(storageKey);
        } catch (error) {
          return null;
        }
      }

      function setConsent(value) {
        try {
          window.localStorage.setItem(storageKey, value);
        } catch (error) {}
      }

      function clearConsent() {
        try {
          window.localStorage.removeItem(storageKey);
        } catch (error) {}
      }

      function showBanner() {
        if (!banner) return;
        banner.hidden = false;
      }

      function hideBanner() {
        if (!banner) return;
        banner.hidden = true;
      }

      function loadOptionalAnalytics() {
        if (window.servicosTechAnalyticsLoaded) return;
        window.servicosTechAnalyticsLoaded = true;
        // Futuro: carregar Google Analytics, Meta Pixel ou scripts de marketing somente após consentimento aceito.
      }

      if (getConsent() === "accepted") {
        loadOptionalAnalytics();
      } else if (!getConsent()) {
        showBanner();
      }

      if (acceptButton) {
        acceptButton.addEventListener("click", function () {
          setConsent("accepted");
          hideBanner();
          loadOptionalAnalytics();
        });
      }

      if (rejectButton) {
        rejectButton.addEventListener("click", function () {
          setConsent("rejected");
          hideBanner();
        });
      }

      preferenceButtons.forEach(function (button) {
        button.addEventListener("click", function () {
          clearConsent();
          showBanner();
          if (acceptButton) acceptButton.focus();
        });
      });
    })();`;
}

function renderList(items) {
  return items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function renderSiteHeader(options = {}) {
  const config = typeof options === "string" ? { variant: options } : options;
  const defaultLinks = [
    { href: "/#inicio", label: "Início" },
    { href: "/#beneficios", label: "Benefícios" },
    { href: "/#portfolio", label: "Portfólio" },
    { href: "https://blog.servicostech.com.br", label: "Blog" },
    { href: "/#oferta", label: "Oferta" },
    { href: "/#contato", label: "Contato" }
  ];
  const portfolioLinks = [
    { href: "#inicio", label: "Início" },
    { href: "#sobre", label: "Sobre" },
    { href: "#areas", label: "Áreas de Atuação" },
    { href: "#diferenciais", label: "Diferenciais" },
    { href: "#contato", label: "Contato" }
  ];
  const navLinks =
    config.linksDaPagina ||
    config.navLinks ||
    (config.variant === "portfolio" || config.variant === "lawyer" ? portfolioLinks : defaultLinks);
  const quoteMessage =
    config.whatsappMensagem ||
    config.quoteMessage ||
    "Olá! Vim pelo site da Serviços Tech e gostaria de solicitar um orçamento para criação de site.";
  const ctaText = config.ctaTexto || "Solicitar Orçamento";
  const headerClass = ["site-header", config.variant === "lawyer" ? "portfolio-advogado-header" : ""]
    .filter(Boolean)
    .join(" ");

  return `
    <header class="${headerClass}">
      <div class="container header-inner">
        <a class="brand" href="/" aria-label="Serviços Tech">
          <span class="brand-logo" aria-hidden="true">
            <img src="/assets/logo-azul.png?v=20260614-brand-palette" alt="" width="205" height="74" />
          </span>
        </a>
        <nav class="main-nav" aria-label="Navegação principal">
          ${navLinks.map((link) => `<a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a>`).join("")}
        </nav>
        <details class="mobile-menu">
          <summary aria-label="Abrir menu">
            <span></span>
            <span></span>
            <span></span>
          </summary>
          <nav aria-label="Menu mobile">
            <div class="mobile-menu-links">
              ${navLinks.map((link) => `<a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a>`).join("")}
            </div>
            <div class="mobile-menu-extras">
              <p>Redes Sociais</p>
              <div class="mobile-menu-social" aria-label="Redes sociais">
                <a href="https://www.instagram.com/servicostech.br/" target="_blank" rel="noopener" aria-label="Instagram da Serviços Tech">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="5" /><circle cx="12" cy="12" r="3.5" /><path d="M17.2 6.8h.1" /></svg>
                </a>
                <a href="${buildWhatsAppUrl(quoteMessage)}" target="_blank" rel="noopener" aria-label="WhatsApp da Serviços Tech">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19l1.2-3.8A7.2 7.2 0 1 1 9 18.6z" /><path d="M9 9.5c.7 2.5 2.2 4 5 5" /></svg>
                </a>
              </div>
              <div class="mobile-menu-languages language-switcher" aria-label="Idiomas">
                <details class="language-menu mobile-language-menu">
                  <summary class="language-current" aria-label="Alterar idioma">
                    <svg class="language-globe" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18" /></svg>
                    <span data-current-language-name>Português</span>
                    <svg class="language-caret" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                  </summary>
                  <div class="language-options">
                    <a href="?lang=pt" data-lang-option="pt" lang="pt-BR" aria-current="true"><span>Português</span></a>
                    <a href="?lang=en" data-lang-option="en" lang="en"><span>English</span></a>
                    <a href="?lang=es" data-lang-option="es" lang="es"><span>Español</span></a>
                  </div>
                </details>
              </div>
            </div>
          </nav>
        </details>
        <a class="header-action quote-action" href="${buildWhatsAppUrl(quoteMessage)}" target="_blank" rel="noopener">
          <span class="quote-action-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M5 12h12" /><path d="m13 6 6 6-6 6" /></svg>
          </span>
          ${escapeHtml(ctaText)}
        </a>
        <div class="desktop-language-switcher language-switcher" aria-label="Idiomas">
          <details class="language-menu">
            <summary class="language-current" aria-label="Alterar idioma">
              <svg class="language-globe" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18" /></svg>
              <span data-current-language-name>Português</span>
              <svg class="language-caret" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </summary>
            <div class="language-options">
              <a href="?lang=pt" data-lang-option="pt" lang="pt-BR" aria-current="true"><span>Português</span></a>
              <a href="?lang=en" data-lang-option="en" lang="en"><span>English</span></a>
              <a href="?lang=es" data-lang-option="es" lang="es"><span>Español</span></a>
            </div>
          </details>
        </div>
      </div>
    </header>`;
}

function renderSiteFooter() {
  return `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid footer-grid-reference">
          <section class="footer-column footer-brand-column" aria-label="Serviços Tech">
            <a class="brand footer-brand" href="/" aria-label="Serviços Tech">
              <span class="brand-logo footer-brand-logo" aria-hidden="true">
                <img src="/assets/logo-branca.png?v=20260614-brand-palette" alt="" width="280" height="102" loading="lazy" decoding="async" />
              </span>
            </a>
            <p>Sites profissionais para empresas que querem transmitir mais confiança e gerar mais contatos.</p>
            <div class="footer-social" aria-label="Redes sociais">
              <a href="https://www.instagram.com/servicostech.br/" target="_blank" rel="noopener" aria-label="Instagram da Serviços Tech">
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"><rect x="4" y="4" width="16" height="16" rx="5" /><circle cx="12" cy="12" r="3.5" /><path d="M17.2 6.8h.1" /></svg>
              </a>
              <a href="${buildWhatsAppUrl("Olá! Vim pelo site da Serviços Tech e gostaria de solicitar um orçamento para criação de site.")}" target="_blank" rel="noopener" aria-label="WhatsApp da Serviços Tech">
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"><path d="M5 19l1.2-3.8A7.2 7.2 0 1 1 9 18.6z" /><path d="M9 9.5c.7 2.5 2.2 4 5 5" /></svg>
              </a>
            </div>
          </section>

          <nav class="footer-column footer-links" aria-label="Links do rodapé">
            <h2>Menu</h2>
            <a href="/#inicio">Início</a>
            <a href="/#beneficios">Benefícios</a>
            <a href="/#oferta">Oferta</a>
            <a href="/#portfolio">Portfólio</a>
            <a href="https://blog.servicostech.com.br">Blog</a>
            <a href="/#contato">Contato</a>
          </nav>

          <section class="footer-column footer-legal" aria-label="Informações legais">
            <h2>Legal</h2>
            <a href="/termos-de-uso">Termos de Uso</a>
            <a href="/politica-de-privacidade">Política de Privacidade</a>
            <button type="button" data-cookie-preferences>Preferências de cookies</button>
          </section>

          <section class="footer-column footer-contact" aria-label="Contato">
            <h2>Contato</h2>
            <a href="${buildWhatsAppUrl("Olá! Vim pelo site da Serviços Tech e gostaria de solicitar um orçamento para criação de site.")}" target="_blank" rel="noopener">WhatsApp: (11) 91515-5349</a>
            <a href="https://www.instagram.com/servicostech.br/" target="_blank" rel="noopener">Instagram</a>
            <a href="mailto:contato@servicostech.com.br">contato@servicostech.com.br</a>
          </section>
        </div>

        <div class="footer-bottom">
          <p>© 2026 Serviços Tech. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>`;
}

function renderLayout({ title, description, canonicalPath, image, content, headerVariant = "default", headerOptions }) {
  const canonicalUrl = `https://servicostech.com.br${canonicalPath}`;
  const imagePath = image || "/assets/og-servicostech.jpg?v=20261224";
  const imageUrl = /^https?:\/\//.test(imagePath) ? imagePath : `https://servicostech.com.br${imagePath}`;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />

  <!-- Meta Pixel Code -->
  <script>
  !function(f,b,e,v,n,t,s)
  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
  n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t,s)}(window, document,'script',
  'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', '1676878263502157');
  fbq('track', 'PageView');
  </script>
  <noscript><img height="1" width="1" style="display:none"
  src="https://www.facebook.com/tr?id=1676878263502157&ev=PageView&noscript=1"
  /></noscript>
  <!-- End Meta Pixel Code -->

  <!-- Meta Pixel: evento Lead ao clicar em qualquer botão de WhatsApp -->
  <script>
  document.addEventListener('click', function (e) {
    var el = e.target;
    while (el && el.nodeType === 1 && el.tagName !== 'A') el = el.parentNode;
    if (el && el.tagName === 'A') {
      var href = (el.getAttribute('href') || '').toLowerCase();
      if ((href.indexOf('wa.me') > -1 || href.indexOf('whatsapp.com') > -1) && typeof fbq === 'function') {
        fbq('track', 'Lead', { content_name: 'WhatsApp' });
      }
    }
  }, true);
  </script>

  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="robots" content="index, follow" />
  <meta name="author" content="Serviços Tech" />
  <link rel="canonical" href="${canonicalUrl}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Serviços Tech" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:image" content="${escapeHtml(imageUrl)}" />
  <meta property="og:image:alt" content="${escapeHtml(title)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${escapeHtml(imageUrl)}" />
  <meta name="theme-color" content="#0F2A3D" />
  <link rel="icon" href="/favicon.ico?v=20260614-favicon-bigger" type="image/x-icon" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/style.css?v=20261224-portfolio" />
</head>
<body>
  ${renderSiteHeader(headerOptions || headerVariant)}
  ${content}
  <a class="whatsapp-float" href="${buildWhatsAppUrl("Olá! Vim pelo site da Serviços Tech e gostaria de solicitar um orçamento para criação de site.")}" target="_blank" rel="noopener" aria-label="Falar com a Serviços Tech no WhatsApp">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.4 18.7 6.2 15A7.8 7.8 0 1 1 9 17.8l-3.6.9Z"></path><path d="M9.3 8.6c.2-.5.4-.5.7-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.3 0 .5-.2.7l-.4.5c.5.9 1.3 1.7 2.3 2.1l.6-.7c.2-.2.4-.3.7-.2l1.6.8c.3.1.4.3.4.6v.5c0 .3-.1.5-.4.7-.5.3-1 .5-1.7.5-1.6 0-3.3-.9-4.6-2.2C9.2 12 8.4 10.4 8.4 9.3c0-.2.4-.6.9-.7Z"></path></svg>
    <span>
      <strong>Falar agora</strong>
      <small>WhatsApp</small>
    </span>
  </a>
  ${renderSiteFooter()}
  ${renderCookieConsent()}
  <script src="/analytics-config.js"></script>
  <script type="module" src="/src/main.js"></script>
  <script>
    ${renderCookieConsentScript()}

    (function () {
      var supportedLanguages = {
        pt: "pt-BR",
        en: "en",
        es: "es"
      };

      function safeStorage(action, value) {
        try {
          if (action === "get") return window.localStorage.getItem("servicosTechLang");
          window.localStorage.setItem("servicosTechLang", value);
        } catch (error) {}
        return null;
      }

      function getCurrentLanguage() {
        var params = new URLSearchParams(window.location.search);
        var lang = params.get("lang") || safeStorage("get") || "pt";
        return supportedLanguages[lang] ? lang : "pt";
      }

      var languageMeta = {
        pt: { code: "PT", name: "Português", flagClass: "language-flag-br" },
        en: { code: "US", name: "English", flagClass: "language-flag-us" },
        es: { code: "ES", name: "Español", flagClass: "language-flag-es" }
      };

      function syncLanguageLinks(lang) {
        var currentLanguage = languageMeta[lang] || languageMeta.pt;
        document.documentElement.lang = supportedLanguages[lang];
        document.querySelectorAll("[data-lang-option]").forEach((link) => {
          var option = link.getAttribute("data-lang-option");
          var target = new URL(window.location.href);
          target.searchParams.set("lang", option);
          link.href = target.href;
          if (option === lang) {
            link.setAttribute("aria-current", "true");
          } else {
            link.removeAttribute("aria-current");
          }
        });
        document.querySelectorAll("[data-current-language-flag]").forEach((element) => {
          element.classList.remove("language-flag-br", "language-flag-us", "language-flag-es");
          element.classList.add(currentLanguage.flagClass);
        });
        document.querySelectorAll("[data-current-language-code]").forEach((element) => {
          element.textContent = currentLanguage.code;
        });
        document.querySelectorAll("[data-current-language-name]").forEach((element) => {
          element.textContent = currentLanguage.name;
        });
      }

      document.querySelectorAll("[data-lang-option]").forEach((link) => {
        link.addEventListener("click", (event) => {
          event.preventDefault();
          var lang = link.getAttribute("data-lang-option");
          var target = new URL(window.location.href);
          target.searchParams.set("lang", lang);
          safeStorage("set", lang);
          try {
            window.history.replaceState(null, "", target.href);
          } catch (error) {
            window.location.href = target.href;
            return;
          }
          syncLanguageLinks(lang);
          var languageMenu = link.closest(".language-menu");
          if (languageMenu) languageMenu.removeAttribute("open");
        });
      });

      document.addEventListener("click", (event) => {
        document.querySelectorAll(".language-menu[open]").forEach((menu) => {
          if (!menu.contains(event.target)) menu.removeAttribute("open");
        });
      });

      syncLanguageLinks(getCurrentLanguage());
    })();

    document.querySelectorAll(".mobile-menu").forEach((menu) => {
      menu.addEventListener("toggle", () => {
        if (!menu.open) return;
        document.querySelectorAll(".mobile-menu[open]").forEach((openMenu) => {
          if (openMenu !== menu) openMenu.removeAttribute("open");
        });
      });

      menu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => menu.removeAttribute("open"));
      });
    });

    document.addEventListener("click", (event) => {
      document.querySelectorAll(".mobile-menu[open]").forEach((menu) => {
        if (!menu.contains(event.target)) menu.removeAttribute("open");
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      document.querySelectorAll(".mobile-menu[open]").forEach((menu) => {
        menu.removeAttribute("open");
      });
    });

    const revealTargets = [
      ".section-heading",
      ".project-hero-copy",
      ".project-hero-media",
      ".portfolio-detail-hero-content",
      ".portfolio-detail-mockup",
      ".portfolio-detail-card",
      ".portfolio-detail-cta-box",
      ".gallery-card",
      ".conversion-box",
      ".not-found-box",
      ".legal-card",
      ".footer-column",
      ".footer-bottom"
    ];

    document.querySelectorAll(revealTargets.join(",")).forEach((element) => {
      element.classList.add("reveal");
    });

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.14 });

      document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
    } else {
      document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
    }
  </script>
</body>
</html>`;
}

// Versão dos prints do portfólio (assets/portfolio): troque ao gerar imagens novas.
const PORTFOLIO_ASSET_VERSION = "20261224b";

const PORTFOLIO_FILTERS = [
  { id: "all", label: "Todos" },
  { id: "saude", label: "Saúde" },
  { id: "servicos", label: "Serviços profissionais" },
  { id: "beleza", label: "Beleza" },
  { id: "gastronomia", label: "Gastronomia" }
];

const PORTFOLIO_PROCESS = [
  ["Briefing", "Uma conversa rápida pelo WhatsApp para entender o seu negócio, o seu público e o objetivo do site."],
  ["Layout e textos", "Adaptamos o modelo com a sua marca, fotos e textos, com foco em transmitir confiança e gerar contatos."],
  ["Revisão", "Você confere o site e indica os ajustes finais antes da publicação."],
  ["Publicação", "Site no ar, com WhatsApp integrado e estrutura preparada para o Google."]
];

const PORTFOLIO_INCLUDED = [
  "Versão para celular e computador",
  "Botão do WhatsApp integrado",
  "Painel administrativo",
  "Estrutura preparada para o Google",
  "Publicação em até 7 dias"
];

function portfolioAsset(path) {
  return `${path}?v=${PORTFOLIO_ASSET_VERSION}`;
}

function getProjectWhatsAppMessage(project) {
  return `Olá! Vi o modelo ${project.name} (${project.segment}) no portfólio da Serviços Tech e quero um site parecido.`;
}

function getDemoLabel(project) {
  return `servicostech.com.br${project.demo.replace(/\.html$/, "")}`;
}

function renderPortfolioBreadcrumb(items) {
  return `
    <nav class="pd-breadcrumb" aria-label="Você está em">
      ${items.map((item, index) => {
        const separator = index > 0 ? `<span aria-hidden="true">/</span>` : "";
        const label = item.href
          ? `<a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`
          : `<span aria-current="page">${escapeHtml(item.label)}</span>`;
        return separator + label;
      }).join("")}
    </nav>`;
}

function renderPortfolioChecks(items) {
  return `<ul class="pd-checks">${renderList(items)}</ul>`;
}

function renderProjectCard(project) {
  return `
    <article class="project-card" data-category="${escapeHtml(project.category)}">
      <a class="project-image" href="/portfolio/${project.slug}" aria-label="Ver detalhes do modelo ${escapeHtml(project.name)}">
        <span class="project-browser" aria-hidden="true"><i></i><i></i><i></i><em>${escapeHtml(getDemoLabel(project))}</em></span>
        <span class="project-viewport">
          <img src="${escapeHtml(portfolioAsset(project.screenshot))}" alt="Página do site demonstrativo ${escapeHtml(project.name)}, criado pela Serviços Tech" width="960" height="1800" loading="lazy" decoding="async" />
        </span>
      </a>
      <div class="project-copy">
        <span>${escapeHtml(project.segment)}</span>
        <h3>${escapeHtml(project.name)}</h3>
        <p>${escapeHtml(project.description)}</p>
        <div class="project-actions">
          <a class="project-link" href="/portfolio/${project.slug}">Ver detalhes</a>
          <a class="project-demo" href="${escapeHtml(project.demo)}" target="_blank" rel="noopener">Abrir demonstração</a>
        </div>
      </div>
    </article>`;
}

function renderPortfolioFilters() {
  return `
    <div class="portfolio-filters" role="group" aria-label="Filtrar modelos por segmento">
      ${PORTFOLIO_FILTERS.map((filter) => `<button type="button" class="filter-chip" data-filter="${filter.id}" aria-pressed="${filter.id === "all"}">${escapeHtml(filter.label)}${filter.id === "all" ? ` <small>${projects.length}</small>` : ""}</button>`).join("")}
    </div>`;
}

function renderPortfolioFilterScript() {
  return `
  <script>
    (function () {
      var chips = document.querySelectorAll(".filter-chip");
      var cards = document.querySelectorAll(".portfolio .project-card");
      var grid = document.querySelector(".portfolio .portfolio-grid");
      chips.forEach(function (chip) {
        chip.addEventListener("click", function () {
          var filter = chip.getAttribute("data-filter");
          chips.forEach(function (item) { item.setAttribute("aria-pressed", String(item === chip)); });
          cards.forEach(function (card) {
            card.hidden = filter !== "all" && card.getAttribute("data-category") !== filter;
          });
          if (grid) grid.scrollLeft = 0;
        });
      });
    })();
  </script>`;
}

function renderPortfolioIndexPage() {
  const whatsappUrl = buildWhatsAppUrl("Olá! Vi o portfólio da Serviços Tech e quero um site para o meu negócio.");

  return renderLayout({
    title: "Portfólio: modelos de sites por segmento | Serviços Tech",
    description:
      "Veja 8 modelos de sites navegáveis criados pela Serviços Tech para advocacia, odontologia, restaurante, contabilidade, estética, barbearia, clínica e consultoria.",
    canonicalPath: "/portfolio",
    content: `
      <main class="portfolio-page pd-page">
        <section class="pd-hero pf-hero">
          <div class="container pf-hero-inner">
            ${renderPortfolioBreadcrumb([{ href: "/", label: "Início" }, { label: "Portfólio" }])}
            <p class="pd-kicker"><span aria-hidden="true"></span>Portfólio Serviços Tech</p>
            <h1>Modelos de sites prontos para você navegar</h1>
            <p class="pd-lead">São ${projects.length} sites demonstrativos reais, um para cada tipo de negócio. Abra, navegue pelo celular ou pelo computador e escolha o ponto de partida do seu.</p>
            <ul class="pf-facts">
              <li><strong>${projects.length}</strong><span>modelos navegáveis</span></li>
              <li><strong>7 dias</strong><span>do briefing à publicação</span></li>
              <li><strong>100%</strong><span>adaptados ao celular</span></li>
            </ul>
          </div>
        </section>

        <section class="portfolio pd-section" aria-labelledby="pf-list-title">
          <div class="container">
            <div class="portfolio-top">
              <div class="section-heading">
                <p class="eyebrow">Escolha o segmento</p>
                <h2 id="pf-list-title">Todos os modelos</h2>
              </div>
              ${renderPortfolioFilters()}
            </div>
            <div class="portfolio-grid">
              ${projects.map(renderProjectCard).join("")}
            </div>
            <p class="portfolio-hint">Arraste para o lado para ver mais modelos</p>
          </div>
        </section>

        <section class="pd-cta" aria-labelledby="pf-cta-title">
          <div class="container pd-cta-box">
            <div>
              <p class="eyebrow">Não achou o seu segmento?</p>
              <h2 id="pf-cta-title">Criamos o site do seu negócio a partir do modelo mais próximo</h2>
              <p>Conte o que você faz e indicamos o melhor ponto de partida. Cores, textos, fotos e seções são ajustados para a sua marca.</p>
            </div>
            <div class="pd-cta-actions">
              <a class="btn btn-white" href="${whatsappUrl}" target="_blank" rel="noopener">Falar no WhatsApp</a>
              <a class="pd-cta-link" href="/#oferta">Ver planos e preços</a>
            </div>
          </div>
        </section>
      </main>
      ${renderPortfolioFilterScript()}`
  });
}

function renderProjectPage(project) {
  const whatsappUrl = buildWhatsAppUrl(getProjectWhatsAppMessage(project));
  const position = projects.indexOf(project);
  const related = [1, 2, 3].map((step) => projects[(position + step) % projects.length]);
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: "https://servicostech.com.br/" },
      { "@type": "ListItem", position: 2, name: "Portfólio", item: "https://servicostech.com.br/portfolio" },
      { "@type": "ListItem", position: 3, name: project.title, item: `https://servicostech.com.br/portfolio/${project.slug}` }
    ]
  };

  return renderLayout({
    title: `${project.title} | Modelo ${project.name} | Serviços Tech`,
    description: `${project.subtitle} Veja o modelo ${project.name} funcionando e peça um site parecido.`,
    canonicalPath: `/portfolio/${project.slug}`,
    image: portfolioAsset(project.ogImage),
    headerOptions: { whatsappMensagem: getProjectWhatsAppMessage(project) },
    content: `
      <script type="application/ld+json">${JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c")}</script>
      <main class="project-detail-page pd-page" style="--pd-accent: ${escapeHtml(project.accentColor)}">
        <section class="pd-hero" id="inicio">
          <div class="container pd-hero-grid">
            <div class="pd-hero-copy">
              ${renderPortfolioBreadcrumb([
                { href: "/", label: "Início" },
                { href: "/portfolio", label: "Portfólio" },
                { label: project.segment }
              ])}
              <p class="pd-kicker"><span aria-hidden="true"></span>Modelo ${escapeHtml(project.name)}</p>
              <h1>${escapeHtml(project.title)}</h1>
              <p class="pd-lead">${escapeHtml(project.subtitle)}</p>
              <ul class="pd-tags">${renderList(project.features)}</ul>
              <div class="pd-actions">
                <a class="btn btn-white" href="${escapeHtml(project.demo)}" target="_blank" rel="noopener">Abrir demonstração</a>
                <a class="btn pd-btn-outline" href="${whatsappUrl}" target="_blank" rel="noopener">Quero um site assim</a>
              </div>
            </div>
            <div class="pd-showcase">
              <a class="pd-frame" href="${escapeHtml(project.demo)}" target="_blank" rel="noopener" aria-label="Abrir a demonstração do modelo ${escapeHtml(project.name)} em uma nova aba">
                <span class="project-browser" aria-hidden="true"><i></i><i></i><i></i><em>${escapeHtml(getDemoLabel(project))}</em></span>
                <span class="pd-viewport">
                  <img src="${escapeHtml(portfolioAsset(project.screenshot))}" alt="Versão para computador do site ${escapeHtml(project.name)}" width="960" height="1800" fetchpriority="high" decoding="async" />
                </span>
              </a>
              <figure class="pd-phone">
                <img src="${escapeHtml(portfolioAsset(project.screenshotMobile))}" alt="Versão para celular do site ${escapeHtml(project.name)}" width="780" height="1688" decoding="async" />
              </figure>
            </div>
          </div>
        </section>

        <section class="pd-section pd-sections" id="secoes" aria-labelledby="pd-sections-title">
          <div class="container">
            <div class="section-heading">
              <p class="eyebrow">O que tem no modelo</p>
              <h2 id="pd-sections-title">Seções que respondem às dúvidas de quem visita</h2>
              <p>Cada bloco do site leva o visitante um passo mais perto do contato. Tudo pode ser adaptado ao seu negócio.</p>
            </div>
            <ol class="pd-section-list">
              ${project.sections.map((section, index) => `
                <li>
                  <span class="pd-num" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
                  <h3>${escapeHtml(section.title)}</h3>
                  <p>${escapeHtml(section.description)}</p>
                </li>`).join("")}
            </ol>
          </div>
        </section>

        <section class="pd-section pd-why" aria-labelledby="pd-why-title">
          <div class="container pd-split">
            <div>
              <p class="eyebrow">Por que funciona</p>
              <h2 id="pd-why-title">${escapeHtml(project.presentation.title)}</h2>
              <p class="pd-text">${escapeHtml(project.presentation.text)}</p>
              ${renderPortfolioChecks(project.differentials)}
            </div>
            <aside class="pd-aside" aria-label="Para quem é e o que está incluso">
              <h3>Ideal para</h3>
              ${renderPortfolioChecks(project.idealFor)}
              <h3>Incluso no seu site</h3>
              ${renderPortfolioChecks(PORTFOLIO_INCLUDED)}
              <a class="pd-aside-link" href="/#oferta">Ver planos e preços</a>
            </aside>
          </div>
        </section>

        <section class="process pd-section pd-process" aria-labelledby="pd-process-title">
          <div class="container">
            <div class="section-heading">
              <p class="eyebrow">Como funciona</p>
              <h2 id="pd-process-title">Do primeiro contato ao site no ar em até 7 dias</h2>
            </div>
            <ol class="process-steps">
              ${PORTFOLIO_PROCESS.map(([title, text], index) => `<li class="process-step"><span class="process-num" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span><h3>${escapeHtml(title)}</h3><p>${escapeHtml(text)}</p></li>`).join("")}
            </ol>
          </div>
        </section>

        <section class="portfolio pd-section pd-more" aria-labelledby="pd-more-title">
          <div class="container">
            <div class="portfolio-top">
              <div class="section-heading">
                <p class="eyebrow">Outros modelos</p>
                <h2 id="pd-more-title">Veja também</h2>
              </div>
              <a class="pd-all-link" href="/portfolio">Ver os ${projects.length} modelos</a>
            </div>
            <div class="portfolio-grid">
              ${related.map(renderProjectCard).join("")}
            </div>
          </div>
        </section>

        <section class="pd-cta" id="contato" aria-labelledby="pd-cta-title">
          <div class="container pd-cta-box">
            <div>
              <p class="eyebrow">Projeto sob medida</p>
              <h2 id="pd-cta-title">Quer um site como este para o seu negócio?</h2>
              <p>Adaptamos o modelo com a sua marca, suas fotos, seus textos e seus serviços. Você aprova cada etapa antes da publicação.</p>
            </div>
            <div class="pd-cta-actions">
              <a class="btn btn-white" href="${whatsappUrl}" target="_blank" rel="noopener">Solicitar orçamento pelo WhatsApp</a>
              <a class="pd-cta-link" href="${escapeHtml(project.demo)}" target="_blank" rel="noopener">Abrir a demonstração</a>
            </div>
          </div>
        </section>
      </main>`
  });
}

function renderProjectNotFound(slug) {
  return renderLayout({
    title: "Projeto não encontrado | Serviços Tech",
    description: "O projeto solicitado não foi encontrado no portfólio da Serviços Tech.",
    canonicalPath: `/portfolio/${slug}`,
    content: `
      <main class="project-detail-page">
        <section class="not-found-section">
          <div class="container not-found-box">
            <p class="eyebrow">Portfólio</p>
            <h1>Projeto não encontrado</h1>
            <p>O modelo que você está procurando não está disponível no momento.</p>
            <a class="btn btn-primary" href="/portfolio">Voltar para o portfólio</a>
          </div>
        </section>
      </main>`
  });
}

function renderPrivacyPolicyPage() {
  return renderLayout({
    title: "Política de Privacidade | Serviços Tech",
    description: "Política de Privacidade da Serviços Tech, com informações sobre coleta, uso, compartilhamento, segurança, cookies e direitos dos titulares de dados.",
    canonicalPath: "/politica-de-privacidade",
    content: `
      <main class="legal-page">
        <section class="legal-hero">
          <div class="container legal-hero-inner">
            <p class="eyebrow">Privacidade e proteção de dados</p>
            <h1>Política de Privacidade</h1>
            <p>Esta política explica como a Serviços Tech trata dados pessoais em seus canais digitais, formulários, atendimentos e comunicações comerciais.</p>
          </div>
        </section>

        <section class="legal-content">
          <div class="container legal-card">
            <section class="legal-section">
              <h2>1. Quem somos</h2>
              <p>A Serviços Tech é uma iniciativa profissional voltada à criação de sites, landing pages, sistemas, automações e soluções digitais para empresas, profissionais autônomos e prestadores de serviço.</p>
              <p><strong>Site:</strong> ${escapeHtml(legalInfo.website)}</p>
              <p><strong>Responsável pelo tratamento dos dados:</strong><br>${escapeHtml(legalInfo.dataController)}</p>
              <p><strong>Contato:</strong><br><a href="mailto:${escapeHtml(legalInfo.contactEmail)}">${escapeHtml(legalInfo.contactEmail)}</a> e ${escapeHtml(legalInfo.contactWhatsApp)}</p>
              <p><strong>Localidade:</strong><br>${escapeHtml(legalInfo.location)}</p>
            </section>

            <section class="legal-section">
              <h2>2. Quais dados podemos coletar</h2>
              <p>Podemos coletar dados fornecidos diretamente pelo usuário ou gerados durante a navegação no site, incluindo:</p>
              <ul>
                <li>Nome;</li>
                <li>Telefone e WhatsApp;</li>
                <li>E-mail;</li>
                <li>Nome da empresa ou negócio;</li>
                <li>Mensagem enviada em formulário, WhatsApp, e-mail ou outro canal de atendimento;</li>
                <li>Dados de navegação e de acesso, registrados automaticamente em nossos logs: endereço IP, data e hora do acesso, página acessada (endereço/URL), código de status da resposta, página de origem (referenciador), tipo de dispositivo e versão resumida do navegador (User-Agent) e cookies;</li>
                <li>Localização geográfica aproximada (país e cidade), derivada do endereço IP para fins de operação e segurança;</li>
                <li>Quando você consente com os cookies de análise, dados de uso coletados pelo Google Analytics, como páginas visitadas, origem do acesso e interações (cliques em botões e envios de formulário).</li>
                <li>Dados de navegação e de interação coletados pelo pixel da Meta (Meta Pixel), como visualizações de página e cliques em botões de contato (WhatsApp), associados a identificadores de cookies da Meta (por exemplo, <code>_fbp</code>). Esses dados são usados para medir e otimizar campanhas de anúncios e para exibir anúncios direcionados (remarketing) nas plataformas da Meta.</li>
              </ul>
            </section>

            <section class="legal-section">
              <h2>3. Finalidades do uso dos dados</h2>
              <p>Usamos os dados pessoais para finalidades legítimas e relacionadas ao atendimento solicitado, tais como:</p>
              <ul>
                <li>Responder contatos, dúvidas e solicitações enviadas pelo site;</li>
                <li>Enviar orçamentos, propostas comerciais e informações sobre serviços;</li>
                <li>Prestar serviços contratados e acompanhar demandas do cliente;</li>
                <li>Melhorar a experiência, desempenho, segurança e conteúdo do site;</li>
                <li>Realizar comunicações comerciais quando houver autorização ou relação prévia compatível;</li>
                <li>Garantir a segurança e a disponibilidade do site, registrando os acessos e detectando e bloqueando automaticamente tentativas de invasão, varreduras (scanners), ataques de força bruta e tráfego abusivo (flood);</li>
                <li>Prevenir fraudes, incidentes de segurança e uso indevido dos canais digitais.</li>
              </ul>
            </section>

            <section class="legal-section">
              <h2>4. Base legal para tratamento</h2>
              <p>Tratamos dados pessoais com base na LGPD, de forma simples e proporcional. Dependendo da situação, o tratamento pode ocorrer para executar medidas solicitadas pelo próprio usuário, cumprir obrigações legais, atender interesses legítimos da Serviços Tech ou com consentimento, especialmente para cookies não essenciais e comunicações opcionais.</p>
              <p>Em especial, o tratamento de endereço IP, logs de acesso e localização aproximada para fins de segurança, prevenção a fraudes e contenção de abuso fundamenta-se no <strong>legítimo interesse</strong> da Serviços Tech (art. 7º, IX, e art. 10 da LGPD), enquanto os cookies de análise e as comunicações opcionais dependem do seu <strong>consentimento</strong>.</p>
              <p>O pixel da Meta (Meta Pixel) é utilizado para medição, otimização e direcionamento de anúncios (remarketing) com fundamento no <strong>legítimo interesse</strong> da Serviços Tech em divulgar seus serviços, sendo ativado nas visitas ao site. Você pode se opor a esse tratamento a qualquer momento, conforme descrito na seção 10 (bloqueio de cookies no navegador e preferências de anúncios na Meta).</p>
            </section>

            <section class="legal-section">
              <h2>5. Compartilhamento de dados</h2>
              <p>Podemos compartilhar dados com fornecedores e ferramentas necessários ao funcionamento do negócio, sempre de forma compatível com as finalidades desta política, tais como:</p>
              <ul>
                <li>Hospedagem e infraestrutura que executam o site;</li>
                <li>Google Analytics (Google LLC), para análise de tráfego, apenas mediante o seu consentimento;</li>
                <li>Meta Platforms, Inc. (Facebook/Instagram), por meio do Meta Pixel, para medição, otimização e direcionamento de anúncios (remarketing);</li>
                <li>MaxMind (base GeoLite2), para estimar a localização geográfica aproximada a partir do endereço IP;</li>
                <li>Ferramentas de e-mail, WhatsApp, formulários e automações de atendimento.</li>
              </ul>
              <p>Parte desses serviços é operada por empresas no exterior, o que pode envolver transferência internacional de dados, realizada conforme as hipóteses previstas na LGPD. A Serviços Tech não vende dados pessoais.</p>
            </section>

            <section class="legal-section">
              <h2>6. Direitos do titular</h2>
              <p>O titular dos dados pode solicitar, nos termos da LGPD:</p>
              <ul>
                <li>Acesso aos dados pessoais tratados;</li>
                <li>Correção de dados incompletos, inexatos ou desatualizados;</li>
                <li>Exclusão de dados pessoais quando aplicável;</li>
                <li>Revogação de consentimento;</li>
                <li>Informações sobre uso, compartilhamento e critérios de tratamento.</li>
              </ul>
            </section>

            <section class="legal-section">
              <h2>7. Como solicitar atendimento sobre dados pessoais</h2>
              <p>Para exercer seus direitos ou tirar dúvidas sobre esta política, entre em contato pelos canais oficiais:</p>
              <p><strong>Contato:</strong><br><a href="mailto:${escapeHtml(legalInfo.contactEmail)}">${escapeHtml(legalInfo.contactEmail)}</a> e ${escapeHtml(legalInfo.contactWhatsApp)}</p>
            </section>

            <section class="legal-section">
              <h2>8. Segurança dos dados</h2>
              <p>Adotamos medidas técnicas e organizacionais razoáveis para proteger dados pessoais contra acessos não autorizados, perda, alteração, divulgação indevida ou uso incompatível com as finalidades informadas.</p>
              <p>Entre essas medidas, registramos logs de acesso e utilizamos bloqueio automático de endereços IP (fail2ban) para conter ataques de força bruta ao painel administrativo, varreduras de segurança (scanners) e tráfego abusivo (flood). O acesso aos relatórios e ao controle desses bloqueios é restrito a operadores autenticados.</p>
            </section>

            <section class="legal-section">
              <h2>9. Tempo de armazenamento</h2>
              <p>Mantemos cada categoria de dado apenas pelo tempo necessário às finalidades desta política:</p>
              <ul>
                <li><strong>Dados de contato e relacionamento</strong> (nome, telefone, e-mail, mensagens e propostas): durante o atendimento e a relação comercial e, depois, pelos prazos legais de guarda e de defesa de direitos;</li>
                <li><strong>Logs de acesso e de segurança</strong> (incluindo endereço IP): por período limitado, em regra até 30 dias, após o qual são descartados ou anonimizados — salvo quando precisarem ser retidos por mais tempo para apurar um incidente de segurança;</li>
                <li><strong>Bloqueios de IP por abuso</strong> (fail2ban): temporários, de 1 hora (força bruta e flood) a 24 horas (scanners), sendo o IP liberado automaticamente ao fim do período;</li>
                <li><strong>Localização aproximada derivada do IP</strong>: calculada apenas no momento da análise, não sendo armazenada de forma autônoma;</li>
                <li><strong>Cookies e dados de análise</strong> (Google Analytics): pelo prazo definido na configuração da ferramenta (em regra, até 14 meses) e enquanto durar o seu consentimento.</li>
                <li><strong>Cookies do Meta Pixel</strong> (por exemplo, <code>_fbp</code>): pelo prazo definido pela Meta (em regra, até cerca de 90 dias no navegador); os dados enviados à Meta seguem as políticas e os prazos da própria plataforma.</li>
              </ul>
            </section>

            <section class="legal-section">
              <h2>10. Uso de cookies</h2>
              <p>Usamos cookies essenciais para o funcionamento do site e, mediante o seu consentimento, cookies de análise para entender o tráfego e melhorar a experiência. Você pode aceitar ou recusar os cookies não essenciais no aviso exibido no site e revisar sua escolha a qualquer momento em <strong>Preferências de cookies</strong>.</p>
              <p>Quando você aceita os cookies de análise, utilizamos o Google Analytics (gtag.js), que grava cookies (como <code>_ga</code>) e processa dados de navegação, podendo transferi-los ao Google. Esses cookies de análise só são ativados após o seu consentimento; enquanto você não aceita, eles não são ativados.</p>
              <p>Independentemente dessa escolha, utilizamos o <strong>pixel da Meta</strong> (Meta Pixel), uma ferramenta de publicidade que grava cookies da Meta (como <code>_fbp</code>) e envia dados de navegação e de interação — por exemplo, visualizações de página e cliques no botão de WhatsApp — à Meta Platforms, Inc., para medir e otimizar campanhas e exibir anúncios direcionados (remarketing). Você pode desativá-lo bloqueando cookies de terceiros no navegador, usando extensões de bloqueio de rastreadores ou ajustando suas <a href="https://www.facebook.com/adpreferences" target="_blank" rel="noopener">preferências de anúncios na Meta</a>.</p>
            </section>

            <section class="legal-section">
              <h2>11. Alterações nesta política</h2>
              <p>Esta Política de Privacidade pode ser atualizada periodicamente para refletir mudanças legais, técnicas ou operacionais. A versão mais recente estará sempre disponível nesta página.</p>
              <p class="legal-updated"><strong>Última atualização:</strong> ${escapeHtml(legalInfo.lastUpdated)}.</p>
            </section>
          </div>
        </section>
      </main>`
  });
}

function renderTermsPage() {
  return renderLayout({
    title: "Termos de Uso | Serviços Tech",
    description: "Termos de Uso do site Serviços Tech, com regras sobre navegação, orçamentos, prestação de serviços digitais, propriedade intelectual e responsabilidades.",
    canonicalPath: "/termos-de-uso",
    content: `
      <main class="legal-page">
        <section class="legal-hero">
          <div class="container legal-hero-inner">
            <p class="eyebrow">Condições de uso</p>
            <h1>Termos de Uso</h1>
            <p>Estes termos orientam o uso do site da Serviços Tech e a relação inicial com usuários interessados em soluções digitais.</p>
          </div>
        </section>

        <section class="legal-content">
          <div class="container legal-card">
            <section class="legal-section">
              <h2>1. Aceitação dos termos</h2>
              <p>Ao acessar ou utilizar o site ${escapeHtml(legalInfo.website)}, o usuário declara estar ciente e de acordo com estes Termos de Uso. Caso não concorde com alguma condição, recomenda-se não utilizar o site.</p>
            </section>

            <section class="legal-section">
              <h2>2. Serviços oferecidos</h2>
              <p>A Serviços Tech oferece criação de sites profissionais, landing pages, sistemas, automações, páginas comerciais, integrações e outras soluções digitais para empresas, profissionais autônomos e prestadores de serviço.</p>
            </section>

            <section class="legal-section">
              <h2>3. Uso correto do site</h2>
              <p>O usuário se compromete a utilizar o site de forma lícita, ética e compatível com sua finalidade informativa e comercial. É proibido tentar violar a segurança, explorar falhas, enviar conteúdo malicioso, usar dados de terceiros sem autorização ou praticar qualquer ato que prejudique o funcionamento do site.</p>
            </section>

            <section class="legal-section">
              <h2>4. Solicitação de orçamento</h2>
              <p>O envio de formulário, mensagem por WhatsApp, e-mail ou outro canal não gera contratação automática. A contratação depende de análise da demanda, alinhamento de escopo, confirmação de valores, prazos e condições comerciais.</p>
            </section>

            <section class="legal-section">
              <h2>5. Prazos, valores e condições comerciais</h2>
              <p>Prazos, valores, formas de pagamento, entregáveis, revisões, manutenção e demais condições são definidos individualmente por proposta comercial, contrato, pedido aprovado ou comunicação formal entre as partes.</p>
            </section>

            <section class="legal-section">
              <h2>6. Responsabilidades do cliente</h2>
              <p>Quando houver contratação, o cliente é responsável por fornecer informações corretas, textos, imagens, logotipos, dados de acesso, aprovações e demais materiais necessários ao desenvolvimento do projeto. Atrasos no envio ou aprovação de materiais podem impactar os prazos combinados.</p>
            </section>

            <section class="legal-section">
              <h2>7. Limitações de responsabilidade</h2>
              <p>A Serviços Tech atua para entregar soluções digitais funcionais, profissionais e compatíveis com o escopo aprovado. Ainda assim, não garante resultados comerciais específicos, volume de vendas, posicionamento definitivo em buscadores ou desempenho dependente de fatores externos, como mercado, anúncios, oferta, conteúdo, infraestrutura de terceiros e ações do próprio cliente.</p>
            </section>

            <section class="legal-section">
              <h2>8. Propriedade intelectual</h2>
              <p>Layouts, códigos, textos, imagens, marcas, materiais e conteúdos apresentados no site são protegidos por direitos de propriedade intelectual. O uso, cópia, reprodução ou adaptação sem autorização é proibido, salvo quando expressamente permitido em proposta ou contrato.</p>
              <p>Materiais fornecidos pelo cliente permanecem sob responsabilidade do cliente, que declara possuir autorização para uso.</p>
            </section>

            <section class="legal-section">
              <h2>9. Portfólio</h2>
              <p>A Serviços Tech poderá exibir projetos entregues, telas, descrições, resultados visuais, segmento de atuação e nome comercial do cliente em seu portfólio, site, redes sociais e materiais de apresentação, salvo solicitação contrária do cliente por escrito.</p>
            </section>

            <section class="legal-section">
              <h2>10. Links externos</h2>
              <p>O site pode conter links para WhatsApp, Instagram, ferramentas de terceiros ou páginas externas. A Serviços Tech não se responsabiliza por conteúdo, políticas, disponibilidade ou práticas de privacidade desses ambientes externos.</p>
            </section>

            <section class="legal-section">
              <h2>11. Alterações nos termos</h2>
              <p>Estes Termos de Uso podem ser atualizados a qualquer momento para refletir mudanças no site, nos serviços, nas práticas comerciais ou na legislação aplicável. A versão vigente estará disponível nesta página.</p>
            </section>

            <section class="legal-section">
              <h2>12. Legislação e foro</h2>
              <p>Estes termos são regidos pela legislação brasileira. Eventuais conflitos deverão ser resolvidos preferencialmente por diálogo entre as partes e, quando necessário, perante o foro competente conforme a legislação aplicável.</p>
              <p><strong>Responsável pelo tratamento dos dados:</strong><br>${escapeHtml(legalInfo.dataController)}</p>
              <p><strong>Contato:</strong><br><a href="mailto:${escapeHtml(legalInfo.contactEmail)}">${escapeHtml(legalInfo.contactEmail)}</a> e ${escapeHtml(legalInfo.contactWhatsApp)}</p>
              <p><strong>Localidade:</strong><br>${escapeHtml(legalInfo.location)}</p>
              <p class="legal-updated"><strong>Última atualização:</strong> ${escapeHtml(legalInfo.lastUpdated)}.</p>
            </section>
          </div>
        </section>
      </main>`
  });
}

function renderSitemap() {
  const urls = [
    "https://servicostech.com.br/",
    "https://servicostech.com.br/portfolio",
    "https://servicostech.com.br/politica-de-privacidade",
    "https://servicostech.com.br/termos-de-uso",
    ...projects.map((project) => `https://servicostech.com.br/portfolio/${project.slug}`)
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${escapeHtml(url)}</loc></url>`).join("\n")}
</urlset>
`;
}

function sendHtml(response, html, statusCode = 200) {
  response.writeHead(statusCode, {
    "Content-Type": "text/html; charset=utf-8"
  });
  response.end(html);
}

function sendText(response, text, contentType = "text/plain; charset=utf-8", statusCode = 200) {
  response.writeHead(statusCode, {
    "Content-Type": contentType
  });
  response.end(text);
}

async function sendFile(response, filePath, contentType) {
  const file = await fs.readFile(filePath);
  const extension = path.extname(filePath).toLowerCase();
  const headers = {
    "Content-Type": contentType || mimeTypes[extension] || "application/octet-stream"
  };

  if (isStaticAssetPath(filePath)) {
    headers["Cache-Control"] = "public, max-age=3600";
  }

  response.writeHead(200, headers);
  response.end(file);
}

// Encaminha /webscraper-estabelecimentos/* para o app Flask (porta 5000),
// removendo o prefixo. Faz streaming (SSE do /scrape) e repassa POST (/export/xlsx).
function proxyToWebscraper(request, response) {
  let upstreamPath = request.url.slice(WEBSCRAPER_PREFIX.length) || "/";
  if (!upstreamPath.startsWith("/")) {
    upstreamPath = "/" + upstreamPath;
  }

  const headers = {
    ...request.headers,
    host: `${WEBSCRAPER_TARGET.host}:${WEBSCRAPER_TARGET.port}`
  };

  const proxyReq = http.request(
    {
      host: WEBSCRAPER_TARGET.host,
      port: WEBSCRAPER_TARGET.port,
      method: request.method,
      path: upstreamPath,
      headers
    },
    (proxyRes) => {
      // Repassa status e cabeçalhos como vieram (inclui text/event-stream do SSE).
      response.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(response);
    }
  );

  proxyReq.on("error", (error) => {
    log("ERROR", "webscraper_proxy_error", {
      code: error.code || "UNKNOWN",
      message: error.message,
      target: `${WEBSCRAPER_TARGET.host}:${WEBSCRAPER_TARGET.port}`
    });
    if (!response.headersSent) {
      response.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" });
    }
    response.end(
      `Webscraper indisponivel. Inicie o app Flask em ${WEBSCRAPER_TARGET.host}:${WEBSCRAPER_TARGET.port}.`
    );
  });

  // Encaminha o corpo (POST /export/xlsx); GETs finalizam automaticamente.
  request.pipe(proxyReq);
}

// Serve um app Next.js exportado estaticamente a partir de <projectDir>/out/,
// mapeando todo o prefixo da URL para dentro de out/ (assets _next, imagens,
// sitemap, etc.). Escreve a resposta e retorna o nome da rota (para log).
// Requer `npm run build` na pasta do projeto. Ver STATIC_EXPORT_SITES.
async function serveStaticExport(response, url, pathname, prefix, projectDir, label) {
  const exportDir = path.join(PUBLIC_DIR, projectDir, "out");

  if (pathname === prefix) {
    // Garante a barra final para que os links/manifestos do Next resolvam sob
    // o prefixo (mesmo padrão de bigfly).
    if (!url.pathname.endsWith("/")) {
      response.writeHead(301, { Location: prefix + "/" });
      response.end();
      return `page.${label}_redirect`;
    }

    await sendFile(response, path.join(exportDir, "index.html"));
    return `page.${label}`;
  }

  // Sub-recursos: remove o prefixo e resolve dentro de out/, com proteção
  // contra path traversal.
  const subPath = pathname.slice(prefix.length);
  let file = path.normalize(path.join(exportDir, subPath));
  const relative = path.relative(exportDir, file);

  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    response.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Acesso negado");
    return "static.forbidden";
  }

  // Com trailingSlash: true, cada rota interna vira uma PASTA com index.html
  // dentro (out/uniformes/index.html). Serve o index e, se veio sem a barra
  // final, redireciona antes — é a URL que o próprio Next gera nos links.
  const stats = await statOrNull(file);
  if (stats && stats.isDirectory()) {
    if (!url.pathname.endsWith("/")) {
      response.writeHead(301, { Location: `${prefix}${subPath}/${url.search || ""}` });
      response.end();
      return `page.${label}_redirect`;
    }
    file = path.join(file, "index.html");
  }

  try {
    await sendFile(response, file, NEXT_METADATA_IMAGE_TYPES[path.basename(file)]);
    return `page.${label}_asset`;
  } catch (error) {
    if (error.code !== "ENOENT") {
      response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Erro interno");
      return `page.${label}_error`;
    }

    // 404 do próprio site (out/404.html), para o visitante não cair numa
    // página de erro em branco fora da identidade do cliente.
    const notFound = await fs
      .readFile(path.join(exportDir, "404.html"), "utf8")
      .catch(() => null);

    if (notFound) {
      sendHtml(response, notFound, 404);
    } else {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Pagina nao encontrada");
    }

    return `page.${label}_not_found`;
  }
}

// stat que devolve null em vez de lançar quando o caminho não existe.
async function statOrNull(filePath) {
  try {
    return await fs.stat(filePath);
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") return null;
    throw error;
  }
}

const server = http.createServer(async (request, response) => {
  const startedAt = process.hrtime.bigint();
  const requestId = ++requestSequence;
  const clientIp = getClientIp(request);
  const method = request.method || "UNKNOWN";
  let route = "unmatched";
  let pathname = request.url || "";

  response.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
    const status = response.statusCode;
    const userAgent = request.headers["user-agent"] || "";

    if (!shouldLogAccess(status, pathname)) {
      return;
    }

    log(getAccessLogLevel(status), "access", {
      route,
      path: pathname,
      status,
      ms: Number(durationMs.toFixed(2)),
      ip: clientIp,
      from: getRefererPath(request),
      ua: getUserAgentSummary(userAgent)
    });
  });

  const blogHostName = (request.headers.host || "").split(":")[0].toLowerCase();
  if (blogHostName === BLOG_HOST) {
    route = "blog";
    blogApp.handle(request, response).catch((error) => {
      log("ERROR", "blog_error", { message: error.message, path: request.url });
      if (!response.headersSent) {
        response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("Erro interno");
      }
    });
    return;
  }

  if (
    request.url &&
    (request.url === WEBSCRAPER_PREFIX ||
      request.url.startsWith(WEBSCRAPER_PREFIX + "/") ||
      request.url.startsWith(WEBSCRAPER_PREFIX + "?"))
  ) {
    route = "proxy.webscraper";
    pathname = request.url.split("?")[0];
    proxyToWebscraper(request, response);
    return;
  }

  const OPS = opsPanel.OPS_PATH;
  if (request.url && (request.url === OPS || request.url.startsWith(OPS + "/") || request.url.startsWith(OPS + "?"))) {
    route = "ops.panel";
    pathname = request.url.split("?")[0];
    opsPanel.handle(request, response).catch((error) => {
      log("ERROR", "ops_panel_error", { message: error.message, path: request.url });
      if (!response.headersSent) {
        response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("Erro interno");
      }
    });
    return;
  }

  if (!request.url || request.method !== "GET") {
    route = "method_not_allowed";
    response.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Metodo nao permitido");
    return;
  }

  const url = new URL(request.url, `http://localhost:${PORT}`);
  pathname = decodeURIComponent(url.pathname).replace(/\/+$/, "") || "/";

  if (pathname === "/analytics-config.js") {
    route = "asset.analytics_config";
    sendText(response, renderAnalyticsConfig(), "text/javascript; charset=utf-8");
    return;
  }

  if (pathname === "/politica-de-privacidade") {
    route = "page.privacy";
    sendHtml(response, renderPrivacyPolicyPage());
    return;
  }

  if (pathname === "/termos-de-uso") {
    route = "page.terms";
    sendHtml(response, renderTermsPage());
    return;
  }

  if (pathname === "/portfolio") {
    route = "page.portfolio";
    sendHtml(response, renderPortfolioIndexPage());
    return;
  }

  if (pathname.startsWith("/portfolio/")) {
    const slug = pathname.split("/").filter(Boolean)[1];
    const project = getProjectBySlug(slug);
    route = "page.project";

    if (!project) {
      route = "page.project_not_found";
      sendHtml(response, renderProjectNotFound(slug || ""), 404);
      return;
    }

    sendHtml(response, renderProjectPage(project));
    return;
  }

  if (pathname === "/robots.txt") {
    route = "bot.robots";
    sendText(
      response,
      "User-agent: *\nAllow: /\nSitemap: https://servicostech.com.br/sitemap.xml\n"
    );
    return;
  }

  if (pathname === "/sitemap.xml") {
    route = "bot.sitemap";
    sendText(response, renderSitemap(), "application/xml; charset=utf-8");
    return;
  }

  if (pathname === "/bigfly-paragliding") {
    // Garante a barra final para que os assets relativos (styles.css, assets/...) resolvam sob /bigfly-paragliding/.
    if (!url.pathname.endsWith("/")) {
      route = "page.bigfly_redirect";
      response.writeHead(301, { Location: "/bigfly-paragliding/" });
      response.end();
      return;
    }

    route = "page.bigfly";
    await sendFile(response, path.join(PUBLIC_DIR, "bigfly-paragliding", "index.html"));
    return;
  }

  // Sites Next.js exportados estaticamente (luiz, rodolfo, academia, ...): cada um
  // é servido a partir da sua pasta out/, com todo o prefixo mapeado para
  // dentro dela. Ver STATIC_EXPORT_SITES e serveStaticExport.
  const exportSite = STATIC_EXPORT_SITES.find(
    (site) =>
      pathname === site.prefix || pathname.startsWith(site.prefix + "/")
  );
  if (exportSite) {
    route = await serveStaticExport(
      response,
      url,
      pathname,
      exportSite.prefix,
      exportSite.dir,
      exportSite.label
    );
    return;
  }

  const filePath = resolveRequestPath(request.url);

  if (!filePath) {
    route = "static.forbidden";
    response.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Acesso negado");
    return;
  }

  if (pathname === "/favicon.ico") {
    route = "asset.favicon";
    await sendFile(response, path.join(PUBLIC_DIR, "favicon.ico"));
    return;
  }

  try {
    route = getStaticRoute(pathname);
    await sendFile(response, filePath);
  } catch (error) {
    const statusCode = error.code === "ENOENT" ? 404 : 500;
    route = statusCode === 404 ? "static.not_found" : "static.error";

    if (statusCode >= 500) {
      log("ERROR", "file_response_error", {
        requestId,
        url: request.url,
        path: pathname,
        filePath,
        status: statusCode,
        code: error.code || "UNKNOWN",
        message: error.message
      });
    }

    response.writeHead(statusCode, { "Content-Type": "text/plain; charset=utf-8" });
    response.end(statusCode === 404 ? "Arquivo nao encontrado" : "Erro interno");
  }
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    log("ERROR", "port_in_use", {
      port: PORT,
      hint: "Feche o outro servidor ou rode com outra porta: PORT=3001 npm start"
    });
    process.exit(1);
  }

  log("ERROR", "server_error", {
    code: error.code || "UNKNOWN",
    message: error.message,
    stack: error.stack
  });

  throw error;
});

server.listen(PORT, () => {
  log("INFO", "server_started", {
    port: PORT,
    publicDir: PUBLIC_DIR,
    nodeEnv: process.env.NODE_ENV || "development"
  });
});

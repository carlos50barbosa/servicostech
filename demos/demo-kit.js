/*
 * Kit dos sites-modelo da Serviços Tech (v2).
 * Uso: <script src="/demos/demo-kit.js" data-segment="dentista" data-brand-de="da Sorriso Vivo" defer></script>
 * (data-brand-de leva a contração certa: "da Clínica…", "do Studio…").
 *
 * 1. Selo discreto "Modelo Serviços Tech", que só aparece depois que o visitante
 *    passa do topo, para a primeira impressão ser a do site.
 * 2. Botões de WhatsApp, telefone e e-mail e os formulários não saem do site:
 *    abrem um aviso explicando que, no site real, o contato chega direto para a
 *    empresa, com atalho para pedir um site assim à Serviços Tech.
 *    Um formulário com data-demo-own cuida de si mesmo e pode chamar
 *    window.STDemo.contact({ kind: 'whatsapp', preview: 'mensagem' }).
 */
(function () {
  var script = document.currentScript;
  var segment = (script && script.getAttribute('data-segment')) || 'o meu negócio';
  var brandOf = (script && script.getAttribute('data-brand-de')) || 'da empresa';
  var closedKey = 'servicosTechDemoKitClosed';
  var message = 'Olá! Vi o modelo de site para ' + segment + ' no portfólio da Serviços Tech e quero um parecido.';
  var whatsapp = 'https://wa.me/5511915155349?text=' + encodeURIComponent(message);
  var font = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';

  var css = [
    /* selo */
    '.stk{position:fixed;left:16px;bottom:16px;z-index:2147483000;display:flex;align-items:center;gap:4px;',
    'max-width:calc(100vw - 32px);padding:5px 5px 5px 12px;color:#fff;background:rgba(15,42,61,.94);',
    'border:1px solid rgba(255,255,255,.12);border-radius:999px;box-shadow:0 8px 24px rgba(15,42,61,.22);',
    'font:500 12.5px/1.2 ' + font + ';letter-spacing:0;text-transform:none;opacity:0;transform:translateY(10px);',
    'pointer-events:none;transition:opacity .3s ease,transform .3s ease}',
    '.stk.is-on{opacity:1;transform:none;pointer-events:auto}',
    '.stk a{color:inherit;text-decoration:none}',
    '.stk-brand{display:inline-flex;align-items:center;gap:7px;white-space:nowrap;opacity:.85}',
    '.stk-brand:hover{opacity:1}',
    '.stk-brand i{width:6px;height:6px;border-radius:50%;background:#1E88E5;box-shadow:0 0 0 3px rgba(30,136,229,.25)}',
    '.stk-brand b{font-weight:700}',
    '.stk-cta{display:inline-flex;align-items:center;min-height:30px;padding:0 13px;margin-left:8px;color:#0F2A3D!important;',
    'background:#fff;border-radius:999px;font-weight:700;white-space:nowrap;transition:background-color .18s ease}',
    '.stk-cta:hover{background:#E3EEF9}',
    '.stk-x{display:inline-grid;place-items:center;width:26px;height:26px;padding:0;color:rgba(255,255,255,.65);',
    'background:transparent;border:0;border-radius:50%;cursor:pointer;font:400 17px/1 ' + font + '}',
    '.stk-x:hover{color:#fff;background:rgba(255,255,255,.12)}',
    '.stk a:focus-visible,.stk button:focus-visible,.stkd a:focus-visible,.stkd button:focus-visible{outline:2px solid #1E88E5;outline-offset:2px}',
    /* aviso */
    '.stkd{position:fixed;inset:0;width:min(440px,calc(100vw - 32px));height:fit-content;max-height:calc(100vh - 32px);margin:auto;padding:0;color:#111827;background:#fff;border:0;',
    'border-radius:18px;box-shadow:0 30px 80px rgba(15,42,61,.35);font:400 15px/1.55 ' + font + ';text-align:left;overflow:auto}',
    '.stkd::backdrop{background:rgba(10,20,30,.55)}',
    '.stkd[open]{animation:stkd-in .25s ease both}',
    '.stkd-body{padding:26px 26px 22px}',
    '.stkd-tag{display:inline-flex;align-items:center;gap:7px;margin:0 0 14px;color:#0F2A3D;font-size:12px;font-weight:700;',
    'letter-spacing:.06em;text-transform:uppercase}',
    '.stkd-tag i{width:7px;height:7px;border-radius:50%;background:#1E88E5}',
    '.stkd h2{margin:0;color:#0F2A3D;font:700 21px/1.25 ' + font + ';letter-spacing:-.01em;text-transform:none}',
    '.stkd p{margin:10px 0 0;color:#4B5563}',
    '.stkd-preview{margin:16px 0 0;padding:12px 14px;color:#0F2A3D;background:#F0F7EE;border:1px solid #D7EBD2;',
    'border-radius:12px 12px 12px 4px;font-size:14px}',
    '.stkd-preview small{display:block;margin-bottom:4px;color:#5B7A55;font-size:11.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}',
    '.stkd-actions{display:flex;flex-wrap:wrap;gap:10px;padding:0 26px 26px}',
    '.stkd-actions a,.stkd-actions button{display:inline-flex;flex:1 1 160px;align-items:center;justify-content:center;min-height:46px;',
    'padding:0 16px;border-radius:12px;font:700 15px/1 ' + font + ';white-space:nowrap;text-decoration:none;cursor:pointer;transition:background-color .18s ease}',
    '.stkd-go{color:#fff!important;background:#0F2A3D;border:0}',
    '.stkd-go:hover{background:#0A1E2C}',
    '.stkd-stay{color:#0F2A3D;background:#fff;border:1px solid #D7DEE6}',
    '.stkd-stay:hover{background:#F5F7FA}',
    '@keyframes stkd-in{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}',
    '@media (max-width:560px){.stk{left:10px;bottom:12px;padding:4px 4px 4px 10px;font-size:12px}.stk-brand{gap:6px}.stk-brand span{display:none}.stk-cta{margin-left:6px;padding:0 11px}.stk-x{width:24px}}',
    '@media (prefers-reduced-motion:reduce){.stk{transition:none}.stkd[open]{animation:none}}',
    '@media print{.stk,.stkd{display:none}}'
  ].join('');

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  /* ---------- Selo ---------- */
  var closed = false;
  try {
    closed = Boolean(window.sessionStorage.getItem(closedKey));
  } catch (error) {}

  if (!closed) {
    var bar = document.createElement('aside');
    bar.className = 'stk';
    bar.setAttribute('aria-label', 'Sobre este site modelo');
    bar.innerHTML =
      '<a class="stk-brand" href="/portfolio" title="Ver todos os modelos"><i aria-hidden="true"></i><span>Modelo&nbsp;</span><b>Serviços Tech</b></a>' +
      '<a class="stk-cta" href="' + whatsapp + '" target="_blank" rel="noopener">Quero um site assim</a>' +
      '<button type="button" class="stk-x" aria-label="Fechar aviso do site modelo">&times;</button>';

    bar.querySelector('.stk-x').addEventListener('click', function () {
      bar.remove();
      window.removeEventListener('scroll', toggleBar);
      try {
        window.sessionStorage.setItem(closedKey, '1');
      } catch (error) {}
    });

    var toggleBar = function () {
      bar.classList.toggle('is-on', window.scrollY > window.innerHeight * 0.6);
    };

    document.body.appendChild(bar);
    window.addEventListener('scroll', toggleBar, { passive: true });
    toggleBar();
  }

  /* ---------- Aviso de contato ---------- */
  var titles = {
    whatsapp: 'Aqui abriria o WhatsApp ' + brandOf,
    phone: 'Aqui você ligaria para o telefone ' + brandOf,
    email: 'Aqui abriria um e-mail para a equipe ' + brandOf,
    form: 'Esta mensagem chegaria direto à equipe ' + brandOf
  };

  var dialog = null;

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function contact(options) {
    var kind = (options && options.kind) || 'whatsapp';
    var preview = options && options.preview;

    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.className = 'stkd';
      dialog.setAttribute('aria-labelledby', 'stkd-title');
      dialog.addEventListener('click', function (event) {
        if (event.target === dialog || event.target.closest('[data-stkd-close]')) dialog.close();
      });
      document.body.appendChild(dialog);
    }

    dialog.innerHTML =
      '<div class="stkd-body">' +
        '<p class="stkd-tag"><i aria-hidden="true"></i>Site modelo · Serviços Tech</p>' +
        '<h2 id="stkd-title">' + escapeHtml(titles[kind] || titles.whatsapp) + '</h2>' +
        '<p>Este é um site modelo. No site do seu negócio, os contatos chegam direto para você, pelo WhatsApp, telefone ou e-mail.</p>' +
        (preview ? '<div class="stkd-preview"><small>Mensagem pronta</small>' + escapeHtml(preview) + '</div>' : '') +
      '</div>' +
      '<div class="stkd-actions">' +
        '<a class="stkd-go" href="' + whatsapp + '" target="_blank" rel="noopener">Quero um site assim</a>' +
        '<button type="button" class="stkd-stay" data-stkd-close>Continuar navegando</button>' +
      '</div>';

    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  window.STDemo = { contact: contact };

  function kindOf(href) {
    if (/^tel:/i.test(href)) return 'phone';
    if (/^mailto:/i.test(href)) return 'email';
    if (/wa\.me|whatsapp\.com/i.test(href)) return 'whatsapp';
    return '';
  }

  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('a[href]');
    if (!link || link.closest('.stk, .stkd')) return;
    var kind = kindOf(link.getAttribute('href') || '');
    if (!kind) return;
    event.preventDefault();
    contact({ kind: kind });
  });

  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!form || form.hasAttribute('data-demo-own')) return;
    event.preventDefault();
    contact({ kind: 'form' });
  });
})();

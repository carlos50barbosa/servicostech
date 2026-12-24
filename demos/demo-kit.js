/*
 * Selo dos sites-modelo da Serviços Tech.
 * Uso: <script src="/demos/demo-kit.js" data-segment="advocacia" defer></script>
 * Mostra um aviso discreto (canto inferior esquerdo) de que a página é um modelo,
 * com atalho para pedir um site igual pelo WhatsApp da Serviços Tech.
 */
(function () {
  var script = document.currentScript;
  var segment = (script && script.getAttribute('data-segment')) || 'o meu negócio';
  var storageKey = 'servicosTechDemoKitClosed';

  try {
    if (window.sessionStorage.getItem(storageKey)) return;
  } catch (error) {}

  var message = 'Olá! Vi o modelo de site para ' + segment + ' no portfólio da Serviços Tech e quero um parecido.';
  var whatsapp = 'https://wa.me/5511915155349?text=' + encodeURIComponent(message);

  var css = [
    '.stk{position:fixed;left:16px;bottom:16px;z-index:2147483000;display:flex;align-items:center;gap:6px;',
    'max-width:calc(100vw - 32px);padding:6px 6px 6px 14px;color:#fff;background:#0F2A3D;border:1px solid rgba(255,255,255,.14);',
    'border-radius:999px;box-shadow:0 10px 30px rgba(15,42,61,.28);font:500 13px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;',
    'letter-spacing:0;text-transform:none;animation:stk-in .35s ease both}',
    '.stk a{color:inherit;text-decoration:none}',
    '.stk-brand{white-space:nowrap;opacity:.82}',
    '.stk-brand b{font-weight:700;opacity:1}',
    '.stk-brand:hover{opacity:1}',
    '.stk-cta{display:inline-flex;align-items:center;min-height:32px;padding:0 14px;margin-left:6px;color:#0F2A3D!important;',
    'background:#fff;border-radius:999px;font-weight:700;white-space:nowrap;transition:background-color .18s ease}',
    '.stk-cta:hover{background:#E3EEF9}',
    '.stk-x{display:inline-grid;place-items:center;width:28px;height:28px;padding:0;color:rgba(255,255,255,.7);',
    'background:transparent;border:0;border-radius:50%;cursor:pointer;font:400 18px/1 system-ui,sans-serif}',
    '.stk-x:hover{color:#fff;background:rgba(255,255,255,.12)}',
    '.stk a:focus-visible,.stk button:focus-visible{outline:2px solid #1E88E5;outline-offset:2px}',
    '@keyframes stk-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
    '@media (max-width:560px){.stk{left:10px;bottom:12px;padding-left:12px;font-size:12px}',
    '.stk-brand .stk-long{display:none}.stk-cta{min-height:30px;padding:0 11px}}',
    '@media (prefers-reduced-motion:reduce){.stk{animation:none}}',
    '@media print{.stk{display:none}}'
  ].join('');

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var bar = document.createElement('aside');
  bar.className = 'stk';
  bar.setAttribute('aria-label', 'Sobre este site modelo');
  bar.innerHTML =
    '<a class="stk-brand" href="/#portfolio" title="Ver todos os modelos"><span class="stk-long">Site modelo · </span><b>Serviços Tech</b></a>' +
    '<a class="stk-cta" href="' + whatsapp + '" target="_blank" rel="noopener">Quero um site assim</a>' +
    '<button type="button" class="stk-x" aria-label="Fechar aviso do site modelo">&times;</button>';

  bar.querySelector('.stk-x').addEventListener('click', function () {
    bar.remove();
    try {
      window.sessionStorage.setItem(storageKey, '1');
    } catch (error) {}
  });

  document.body.appendChild(bar);
})();

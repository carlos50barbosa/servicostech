// Gera a CAPA para Reels (9:16, 1080x1920) a partir do slide 1 do carrossel.
// Mesmo fundo (fitas), paleta e fontes. Conteúdo centralizado na zona segura
// (a faixa central que aparece na miniatura do perfil). Sem "arraste" (Reels não desliza).
// Uso:  node assets/posts/carrossel-criacao-sites/build-capa-reels.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', '..', '..');
const LOGO_AZUL = `data:image/png;base64,${readFileSync(resolve(root, 'assets/logo-azul.png')).toString('base64')}`;

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
<style>
  :root{--primary:#0F2A3D;--secondary:#1E88E5;--light:#F5F7FA;--slate:#5C6B7A;}
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:1080px;height:1920px}
  body{font-family:"Inter","Segoe UI",Arial,sans-serif;position:relative;overflow:hidden;
    background:linear-gradient(180deg,#FFFFFF 0%,#F5F7FA 100%);}
  body::before{content:"";position:absolute;left:0;top:0;width:1080px;height:8px;background:var(--secondary);z-index:5}
  .bg-lines{position:absolute;inset:0;width:1080px;height:1920px;z-index:0}
  .glow{position:absolute;z-index:1;left:50%;top:50%;width:1040px;height:820px;transform:translate(-50%,-50%);
    background:radial-gradient(60% 60% at 50% 50%, rgba(245,247,250,0.95) 0%, rgba(245,247,250,0.5) 45%, rgba(245,247,250,0) 75%);pointer-events:none;}
  /* conteúdo centralizado verticalmente -> cai na faixa central (zona segura do grid) */
  .wrap{position:relative;z-index:2;width:1080px;height:1920px;padding:0 96px;
    display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
  .logo{height:100px;width:auto;margin-bottom:34px}
  .eyebrow{font-family:"Montserrat";font-weight:700;font-size:30px;letter-spacing:6px;
    text-transform:uppercase;color:var(--secondary);margin-bottom:18px}
  h1{font-family:"Montserrat";font-weight:800;font-size:128px;line-height:.92;
    letter-spacing:.5px;color:var(--primary);text-transform:uppercase}
  .subtitle{margin-top:36px;font-size:37px;font-weight:400;line-height:1.4;color:var(--slate);max-width:840px}
  .foot{margin-top:50px;font-family:"Montserrat";font-weight:700;font-size:34px;color:var(--primary);letter-spacing:.3px}
</style>
</head>
<body>
  <svg class="bg-lines" id="lines" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"></svg>
  <div class="glow"></div>
  <div class="wrap">
    <img class="logo" src="${LOGO_AZUL}" alt="Serviços Tech" />
    <div class="eyebrow">Serviços Tech</div>
    <h1>Criação<br>de Sites</h1>
    <p class="subtitle">O guia rápido para colocar o seu negócio online com um site profissional.</p>
    <div class="foot">servicostech.com.br</div>
  </div>
  <script>
  (function(){
    var NS="http://www.w3.org/2000/svg", svg=document.getElementById("lines");
    var W=1080,H=1920,PI=Math.PI,x0=-90,x1=W+90;
    var colors=["#9FB2C2","#AEC0CE","#C6D1DB"];
    function addPath(d,w,o,c){var p=document.createElementNS(NS,"path");p.setAttribute("d",d);
      p.setAttribute("fill","none");p.setAttribute("stroke",c);p.setAttribute("stroke-width",w);
      p.setAttribute("opacity",o);svg.appendChild(p);}
    function ribbon(cfg){
      for(var li=0;li<cfg.N;li++){var s=(li/(cfg.N-1))*2-1,d="";
        for(var x=x0;x<=x1;x+=4){var t=(x-x0)/(x1-x0);
          var sy=cfg.spineY+cfg.ampEspinha*Math.sin(2*PI*cfg.freq*t+cfg.fase);
          var w=cfg.halfWidth*(1+0.06*Math.sin(2*PI*0.8*t+cfg.wph));
          var tw=cfg.base*t+cfg.A1*Math.sin(cfg.k1*t+cfg.p1)+cfg.A2*Math.sin(cfg.k2*t+cfg.p2)+cfg.tw0;
          var y=sy+s*w*Math.cos(tw);
          d+=(d===""?"M":"L")+x.toFixed(1)+","+y.toFixed(1)+" ";}
        var col=colors[li%colors.length];
        var op=cfg.opBase+(li%3)*0.05+0.04*Math.sin(li*1.7);
        if(op<0.30)op=0.30;if(op>0.55)op=0.55;
        var wd=cfg.wBase+0.18*Math.sin(li*0.9+cfg.fase);
        if(wd<0.6)wd=0.6;if(wd>1.1)wd=1.1;
        addPath(d.trim(),wd.toFixed(2),op.toFixed(2),col);}
    }
    // topo
    ribbon({spineY:430,ampEspinha:48,freq:1.15,fase:0.6,halfWidth:230,wph:0.4,
      base:11.0,A1:2.6,k1:5.3,p1:0.9,A2:1.3,k2:11.7,p2:2.3,tw0:0.2,N:30,opBase:0.42,wBase:0.95});
    // meio (sutil, atrás do texto)
    ribbon({spineY:1000,ampEspinha:30,freq:0.95,fase:1.5,halfWidth:160,wph:1.1,
      base:9.5,A1:2.2,k1:6.7,p1:1.4,A2:1.1,k2:10.5,p2:1.0,tw0:0.6,N:18,opBase:0.22,wBase:0.80});
    // base
    ribbon({spineY:1600,ampEspinha:56,freq:0.85,fase:2.4,halfWidth:240,wph:1.9,
      base:13.0,A1:3.0,k1:4.1,p1:2.0,A2:1.6,k2:9.3,p2:0.5,tw0:1.1,N:32,opBase:0.43,wBase:1.00});
  })();
  </script>
</body>
</html>`;

const htmlPath = resolve(here, 'capa-reels.html');
writeFileSync(htmlPath, html, 'utf8');
console.log('OK -> capa-reels.html');

const CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
];
const browser = CANDIDATES.find(existsSync);
if (!browser) { console.error('Chrome/Edge não encontrado.'); process.exit(1); }
const png = resolve(here, 'capa-reels.png').replace(/\\/g, '/');
execFileSync(browser, [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
  '--window-size=1080,1920', '--virtual-time-budget=6000',
  `--screenshot=${png}`, `file:///${htmlPath.replace(/\\/g, '/')}`,
], { stdio: 'ignore' });
console.log('PNG -> capa-reels.png (1080x1920)');

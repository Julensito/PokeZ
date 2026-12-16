/* Pikatom · estructura común (raíl de navegación lateral).
   Reutiliza #menuToggle y #mainMenu de cada página para que sus scripts
   sigan funcionando; si la página no los tiene, los crea. */
(()=>{
  if(document.body.classList.contains('cx-shell'))return;
  const I={"home": "<path d=\"M3 21h18\"/><path d=\"M5 21V10.5a7 7 0 0 1 14 0V21\"/><path d=\"M9.5 21v-5a2.5 2.5 0 0 1 5 0v5\"/><path d=\"M5 10.5h14\" opacity=\".45\"/><path class=\"a\" d=\"m12 1.6 1.7 1.7L12 5l-1.7-1.7z\"/>", "team": "<path d=\"M14.68 7.15L12.00 8.70L9.32 7.15L9.32 4.05L12.00 2.50L14.68 4.05Z\"/><path d=\"M20.23 10.35L17.54 11.90L14.86 10.35L14.86 7.25L17.54 5.70L20.23 7.25Z\"/><path d=\"M20.23 16.75L17.54 18.30L14.86 16.75L14.86 13.65L17.54 12.10L20.23 13.65Z\"/><path d=\"M14.68 19.95L12.00 21.50L9.32 19.95L9.32 16.85L12.00 15.30L14.68 16.85Z\"/><path d=\"M9.14 16.75L6.46 18.30L3.77 16.75L3.77 13.65L6.46 12.10L9.14 13.65Z\"/><path d=\"M9.14 10.35L6.46 11.90L3.77 10.35L3.77 7.25L6.46 5.70L9.14 7.25Z\"/><path class=\"a\" d=\"M13.91 13.10L12.00 14.20L10.09 13.10L10.09 10.90L12.00 9.80L13.91 10.90Z\"/>", "calc": "<path d=\"M3.5 17a8.5 8.5 0 0 1 17 0\"/><path d=\"M3 20.5h18\"/><path d=\"M6.2 11.2 7.6 12.4M12 8.5v1.8M17.8 11.2l-1.4 1.2\" opacity=\".55\"/><path d=\"M12 17 16.6 10.6\"/><circle cx=\"12\" cy=\"17\" r=\"1.6\"/><path class=\"a\" d=\"m17.6 6.6.75 1.75 1.75.75-1.75.75-.75 1.75-.75-1.75-1.75-.75 1.75-.75z\"/>", "scan": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"4.5\" opacity=\".55\"/><path d=\"M12 12V3\"/><path class=\"a\" opacity=\".45\" d=\"M12 12V3a9 9 0 0 1 7.8 4.5z\"/><path class=\"a\" d=\"m16.3 14.6 1.3 1.3-1.3 1.3-1.3-1.3z\"/>", "saved": "<path d=\"M5 3h10.5L19 6.5V21H5z\"/><path d=\"M8.5 8h7M8.5 11.5h5\" opacity=\".6\"/><path class=\"a\" d=\"M8 16h1.6v3H8zM11.2 16h1.6v3h-1.6zM14.4 16H16v3h-1.6z\"/>", "trophy": "<path d=\"M7.5 2.5 12 9l4.5-6.5\"/><circle cx=\"12\" cy=\"15\" r=\"6\"/><path class=\"a\" d=\"m12 11.4 1.1 2.3 2.5.3-1.8 1.7.5 2.5L12 17l-2.3 1.2.5-2.5-1.8-1.7 2.5-.3z\"/>", "speed": "<path d=\"m3.5 6 6 6-6 6\"/><path d=\"m10.5 6 6 6-6 6\"/><path class=\"a\" opacity=\".55\" d=\"M17.5 7.2 22 12l-4.5 4.8-1.6-1.6L18.8 12l-2.9-3.2z\"/>"};
  const CREST="<svg viewBox=\"0 0 64 64\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"pks\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffb35c\"/><stop offset=\".6\" stop-color=\"#ff7a2e\"/><stop offset=\"1\" stop-color=\"#d14a24\"/></linearGradient><linearGradient id=\"pkv\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#0d3a4a\"/><stop offset=\".5\" stop-color=\"#103f52\"/><stop offset=\"1\" stop-color=\"#0d3a4a\"/></linearGradient><radialGradient id=\"pkg\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0\" stop-color=\"#58e1ff\" stop-opacity=\".55\"/><stop offset=\"1\" stop-color=\"#58e1ff\" stop-opacity=\"0\"/></radialGradient></defs><ellipse cx=\"32\" cy=\"36\" rx=\"30\" ry=\"27\" fill=\"url(#pkg)\"/><path d=\"M21 17 17.5 4.5h6L26 15\" fill=\"#2b3038\" stroke=\"#58e1ff\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M43 17 46.5 4.5h-6L38 15\" fill=\"#2b3038\" stroke=\"#58e1ff\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M23.5 8.5 27.5 11l2-3.5 4 3 2-3.5 4 3 2.5-2\" stroke=\"#c3ff3a\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M14 24.5C14 17.5 21 14 32 14s18 3.5 18 10.5V40c0 7-7.5 12-18 12s-18-5-18-12z\" fill=\"url(#pks)\" stroke=\"#ffd29a\" stroke-opacity=\".6\" stroke-width=\"1.2\"/><path d=\"M18 22c3-3.5 8-5 14-5\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\"2\" stroke-linecap=\"round\"/><rect x=\"17.5\" y=\"25.5\" width=\"29\" height=\"13\" rx=\"6.5\" fill=\"url(#pkv)\" stroke=\"#58e1ff\" stroke-width=\"1.6\"/><path d=\"M22.5 32.2h6\" stroke=\"#58e1ff\" stroke-width=\"3.4\" stroke-linecap=\"round\"/><path d=\"M35.5 32.2h6\" stroke=\"#58e1ff\" stroke-width=\"3.4\" stroke-linecap=\"round\"/><path d=\"M22.5 32.2h6M35.5 32.2h6\" stroke=\"#e9fdff\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><path d=\"M10 28.5h4M9.5 32h4.5M10 35.5h4M50 28.5h4M50 32h4.5M50 35.5h4\" stroke=\"#58e1ff\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><path d=\"M28.5 44.2 30.5 45.8h3l2-1.6\" stroke=\"#2b1208\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><ellipse cx=\"32\" cy=\"57.5\" rx=\"12\" ry=\"3\" stroke=\"#c3ff3a\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/><path d=\"M32 52v3\" stroke=\"#c3ff3a\" stroke-width=\"1.6\"/></svg>";
  const svg=k=>`<svg class="cx-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
  let crestN=0;const crest=()=>{const n=++crestN;return CREST.replace(/id="pk([svg])"/g,(_,c)=>`id="pk${c}${n}"`).replace(/url\(#pk([svg])\)/g,(_,c)=>`url(#pk${c}${n})`).replace("<svg ","<svg class=\"cx-crest\" aria-hidden=\"true\" ");};
  const LINKS=[
    ['inicio.html','home','Inicio','Portada principal'],
    ['index.html','team','Team Builder','Crear y editar equipos'],
    ['calculadora.html','calc','Calculadora','Calcular daños y enfrentamientos'],
    ['analizador-combates.html','scan','Analizador de combates','Preparar enfrentamientos'],
    ['calculos-guardados.html','saved','Cálculos guardados','Consultar tus pruebas'],
    ['registros-combate.html','trophy','Registros de combate','Showdown · Ladder y BO3'],
    ['velocidades.html','speed','Velocidades','Tabla y comparación']
  ];
  let here=(location.pathname.split('/').pop()||'inicio.html').toLowerCase();

  // Fondo
  const bd=document.createElement('div');bd.className='cx-backdrop';bd.setAttribute('aria-hidden','true');bd.innerHTML='<i></i>';
  document.body.prepend(bd);

  // Menú existente o nuevo
  let menu=document.getElementById('mainMenu');
  let toggle=document.getElementById('menuToggle');
  const top=document.querySelector('.app > .top, header.top, .top');
  if(!menu){menu=document.createElement('nav');menu.id='mainMenu';menu.className='menu-drawer';menu.setAttribute('aria-label','Navegación principal');}
  menu.innerHTML=LINKS.map(([href,icon,label,sub])=>{
    const on=href===here;
    return `<a href="${href}"${on?' class="active" aria-current="page"':''}><span class="menu-icon">${svg(icon)}</span><span>${label}<small>${sub}</small></span></a>`;
  }).join('');

  const rail=document.createElement('aside');
  rail.className='cx-rail menu-wrap';
  rail.innerHTML=`<a class="cx-rail-brand" href="inicio.html" aria-label="Pikatom"><span class="cx-emblem">${crest()}</span><b>PIKATOM<small>CHAMPIONS · M-D</small></b></a>`;
  rail.appendChild(menu);
  const st=document.createElement('div');st.className='cx-rail-status';st.innerHTML='<span class="cx-led"></span><time></time>';
  rail.appendChild(st);
  document.body.prepend(rail);

  if(!toggle){
    toggle=document.createElement('button');toggle.id='menuToggle';toggle.type='button';toggle.className='menu-button cx-mobile-toggle';
    toggle.setAttribute('aria-label','Abrir menú');toggle.setAttribute('aria-expanded','false');toggle.textContent='☰';
    const wrap=document.createElement('div');wrap.className='menu-wrap cx-mobile-wrap';wrap.appendChild(toggle);
    if(top)top.appendChild(wrap);else document.body.appendChild(wrap);
    toggle.addEventListener('click',()=>{const o=menu.classList.toggle('open');toggle.setAttribute('aria-expanded',String(o));});
    document.addEventListener('click',e=>{if(!e.target.closest('.menu-wrap')){menu.classList.remove('open');toggle.setAttribute('aria-expanded','false');}});
  }
  // Enlaces de navegación antiguos que quedan duplicados
  document.querySelectorAll('.top > .nav, .top > a.back').forEach(n=>n.classList.add('cx-legacy-nav'));
  // Cerrar el menú móvil al pulsar fuera, sobre el velo
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu.classList.remove('open');toggle.setAttribute('aria-expanded','false');}});

  // Iconos propios: logotipo de cada pantalla y marcadores [data-cx-icon]
  const PAGE_ICON={'index.html':'team','calculadora.html':'calc','analizador-combates.html':'scan','calculos-guardados.html':'saved','registros-combate.html':'trophy','velocidades.html':'speed'};
  const logo=document.querySelector('.top .logo');
  if(logo){logo.innerHTML=PAGE_ICON[here]?svg(PAGE_ICON[here]):crest();logo.classList.add(PAGE_ICON[here]?'cx-logo-icon':'cx-logo-crest');}
  document.querySelectorAll('[data-cx-icon]').forEach(el=>{const k=el.dataset.cxIcon;el.innerHTML=k==='crest'?crest():(I[k]?svg(k):'');});
  if(!document.querySelector('link[rel~="icon"][href*="icon.svg"]')){document.querySelectorAll('link[rel~="icon"]').forEach(l=>l.remove());const l=document.createElement('link');l.rel='icon';l.type='image/svg+xml';l.href='img/icon.svg';document.head.appendChild(l);}

  const clock=st.querySelector('time');
  const tick=()=>{const d=new Date();clock.textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');};
  tick();setInterval(tick,15000);
  document.body.classList.add('cx-shell');
})();

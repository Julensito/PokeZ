/* Pikatom · Pokédex de velocidades (rueda) y duelo de velocidad por voz */
(()=>{
  const PKT=window.PKT,$=id=>document.getElementById(id),esc=PKT.esc;
  const data=JSON.parse($('speedData').textContent);
  const dex=window.CHAMPIONS_POKEDEX||{};
  const keyByName={};for(const k in dex)keyByName[dex[k].name]=k;
  data.forEach(p=>{p.key=keyByName[p.name]||p.name;p.types=dex[p.key]?.types||[];p.base=dex[p.key]?.stats?.[5]??null});
  const TOP=Math.max(...data.map(p=>p.scarfMax||p.max));
  const TYPE_COLORS={Normal:'#a8a77a',Fuego:'#ee8130',Agua:'#6390f0',Eléctrico:'#f7d02c',Planta:'#7ac74c',Hielo:'#96d9d6',Lucha:'#c22e28',Veneno:'#a33ea1',Tierra:'#e2bf65',Volador:'#a98ff3',Psíquico:'#f95587',Bicho:'#a6b91a',Roca:'#b6a136',Fantasma:'#735797',Dragón:'#6f35fc',Siniestro:'#705746',Acero:'#b7b7ce',Hada:'#d685ad'};
  const typeChips=t=>t.map(x=>`<span class="sd-type" style="--t:${TYPE_COLORS[x]||'#777'}">${esc(x)}</span>`).join('');
  const CONF=[['max','Máx.'],['neutral','Neutra'],['zeroEV','0 EVs'],['reduced','Reducida'],['scarfMax','Pañuelo (Máx.)'],['scarfNeutral','Pañuelo (Neutra)']];

  /* ---------- Maquetación ---------- */
  const hero=document.querySelector('.app > .hero');
  const dexSec=document.createElement('section');dexSec.className='sd-dex';dexSec.setAttribute('aria-label','Pokédex de velocidades');
  dexSec.innerHTML=`
    <div class="sd-display">
      <div class="sd-display-head"><span class="sd-rank" id="sdRank">#—</span><span class="sd-rank-label">Posición en la lista</span></div>
      <div class="sd-stage"><div class="sd-platform"></div><img id="sdSprite" alt="" width="240" height="240"><div class="sd-scan"></div></div>
      <h2 class="sd-name" id="sdName">—</h2>
      <div class="sd-types" id="sdTypes"></div>
      <div class="sd-speed"><div><span class="sd-speed-label">Velocidad máxima</span><strong id="sdMax">—</strong></div><div><span class="sd-speed-label">Base</span><strong id="sdBase" class="sd-base">—</strong></div></div>
      <div class="sd-meter"><span id="sdMeter"></span></div>
      <div class="sd-grid" id="sdGrid"></div>
      <div class="sd-pick"><button type="button" class="ghost" id="sdPickMine">Usar como mi Pokémon</button><button type="button" class="ghost" id="sdPickFoe">Usar como rival</button></div>
    </div>
    <div class="sd-wheel-wrap">
      <div class="sd-wheel-head"><span>Pokédex de velocidad</span><span id="sdCount">—</span></div>
      <div class="sd-wheel" id="sdWheel" tabindex="0" role="listbox" aria-label="Rueda de Pokémon. Usa las flechas o la rueda del ratón"></div>
      <div class="sd-wheel-ctrl"><button type="button" class="ghost" id="sdUp" aria-label="Anterior">▲</button><button type="button" class="ghost" id="sdDown" aria-label="Siguiente">▼</button></div>
    </div>`;
  hero.after(dexSec);

  /* Duelo por voz */
  const duel=document.createElement('section');duel.className='sd-duel';
  duel.innerHTML=`<div class="sd-duel-title"><h2>Duelo de velocidad</h2><p>Pulsa el micrófono y di «<b>tu Pokémon</b> VS <b>Pokémon rival</b>». Puedes añadir: pañuelo, viento afín, parálisis, más uno, neutra, reducida o espacio raro.</p></div>`;
  dexSec.after(duel);
  PKT.voiceBar({id:'sdVoice',mount:el=>duel.appendChild(el),placeholder:'Ej.: Garchomp VS Rillaboom',
    hint:'Escuchando solo cuando pulses el micrófono.',
    examples:['Garchomp vs Rillaboom','Dragapult con pañuelo vs Regieleki','Kingambit vs Incineroar espacio raro','Sneasler más uno vs Talonflame'],
    onSubmit:(alts,{setStatus})=>{const r=bestDuel(alts);if(!r){setStatus('No he reconocido dos Pokémon. Prueba: «Garchomp VS Rillaboom».');return}setStatus('Reconocido: '+r.a.p.name+' VS '+r.b.p.name);showDuel(r)}});

  /* ---------- Rueda ---------- */
  const wheel=$('sdWheel');let list=data.slice(),pos=0,target=0,raf=0;
  const SLOTS=13,STEP=64,R=520;const nodes=[];
  for(let i=0;i<SLOTS;i++){const n=document.createElement('button');n.type='button';n.className='sd-item';n.innerHTML='<img alt="" width="46" height="46" loading="lazy"><span class="sd-item-name"></span><span class="sd-item-speed"></span>';n.tabIndex=-1;wheel.appendChild(n);nodes.push(n);
    n.addEventListener('click',()=>{const idx=Number(n.dataset.idx);if(!isNaN(idx))go(idx)})}
  function currentList(){
    const q=$('search').value.trim().toLocaleLowerCase('es'),key=$('sort').value,dir=$('order').value==='asc'?1:-1;
    return data.filter(p=>p.name.toLocaleLowerCase('es').includes(q)).sort((a,b)=>key==='name'?a.name.localeCompare(b.name,'es')*dir:(a[key]-b[key])*dir);
  }
  function layout(){
    const center=Math.round(pos);
    nodes.forEach((n,i)=>{
      const idx=center+i-Math.floor(SLOTS/2);
      const p=list[idx];
      if(!p){n.style.visibility='hidden';n.dataset.idx='';return}
      n.style.visibility='visible';
      if(n.dataset.idx!==String(idx)){
        n.dataset.idx=idx;n.querySelector('.sd-item-name').textContent=p.name;n.querySelector('.sd-item-speed').textContent=p.max;
        const img=n.querySelector('img');if(img.dataset.key!==p.key){img.dataset.key=p.key;PKT.setSprite(img,p.key)}
      }
      const off=idx-pos,y=off*STEP,x=R-Math.sqrt(Math.max(0,R*R-y*y));
      const a=Math.abs(off);
      n.style.transform=`translate(${x}px,${y}px) scale(${Math.max(.72,1-a*.07)})`;
      n.style.opacity=String(Math.max(0,1-a*.16));
      n.classList.toggle('is-active',idx===Math.round(target)&&a<.5);
      n.setAttribute('aria-selected',String(idx===Math.round(target)));
    });
  }
  function tick(){const d=target-pos;if(Math.abs(d)<.002){pos=target;layout();raf=0;return}pos+=d*.2;layout();raf=requestAnimationFrame(tick)}
  function go(i,instant){
    if(!list.length)return;
    target=Math.max(0,Math.min(list.length-1,Math.round(i)));if(instant)pos=target;
    show(list[target],target);if(!raf)raf=requestAnimationFrame(tick);
  }
  function show(p,i){
    if(!p)return;
    $('sdRank').textContent='#'+String(i+1).padStart(3,'0');$('sdName').textContent=p.name;$('sdTypes').innerHTML=typeChips(p.types);
    $('sdMax').textContent=p.max;$('sdBase').textContent=p.base??'—';
    $('sdMeter').style.width=(p.max/TOP*100).toFixed(1)+'%';
    $('sdGrid').innerHTML=CONF.map(([k,l])=>`<div><span>${esc(l)}</span><strong>${p[k]}</strong></div>`).join('');
    const img=$('sdSprite');img.classList.remove('sd-pop');void img.offsetWidth;img.classList.add('sd-pop');PKT.setSprite(img,p.key);img.alt=p.name;
  }
  function rebuild(){const cur=list[target];list=currentList();$('sdCount').textContent=list.length+' Pokémon';const i=cur?list.indexOf(cur):-1;go(i>=0?i:0,true);layout()}
  ['search','sort','order'].forEach(id=>$(id).addEventListener(id==='search'?'input':'change',rebuild));
  let wheelAcc=0;
  wheel.addEventListener('wheel',e=>{e.preventDefault();wheelAcc+=e.deltaY;if(Math.abs(wheelAcc)>=40){go(target+Math.sign(wheelAcc)*Math.max(1,Math.floor(Math.abs(wheelAcc)/40)));wheelAcc=0}},{passive:false});
  wheel.addEventListener('keydown',e=>{const k={ArrowDown:1,ArrowUp:-1,PageDown:5,PageUp:-5}[e.key];if(k){e.preventDefault();go(target+k)}else if(e.key==='Home'){go(0)}else if(e.key==='End'){go(list.length-1)}});
  let drag=null;
  wheel.addEventListener('pointerdown',e=>{drag={y:e.clientY,start:target,moved:false}});
  window.addEventListener('pointermove',e=>{if(!drag)return;const dy=e.clientY-drag.y;if(Math.abs(dy)>6)drag.moved=true;if(drag.moved){target=Math.max(0,Math.min(list.length-1,drag.start-dy/STEP));if(!raf)raf=requestAnimationFrame(tick)}});
  window.addEventListener('pointerup',()=>{if(drag&&drag.moved){go(target);wheel.addEventListener('click',stop,{capture:true,once:true})}drag=null});
  function stop(e){e.stopPropagation();e.preventDefault()}
  $('sdUp').addEventListener('click',()=>go(target-1));$('sdDown').addEventListener('click',()=>go(target+1));
  // Clic en una fila de la tabla: la muestra en la rueda
  $('rows').addEventListener('click',e=>{const tr=e.target.closest('tr');if(!tr)return;const name=tr.querySelector('.pokemon')?.textContent;const i=list.findIndex(p=>p.name===name);if(i>=0){go(i);dexSec.scrollIntoView({behavior:'smooth',block:'start'})}});

  /* ---------- Duelo ---------- */
  const speedIndex=PKT.index(data.map(p=>{const e=PKT.dexIndex().find(x=>x.key===p.key);return {key:p.key,label:p.name,aliases:e?e.aliases:[],data:p}}));
  const SPLIT=/\s(?:vs|v s|versus|contra|frente a|be ese|uve ese|bs)\s/;
  const STAGE_MULT=n=>n>=0?(2+n)/2:2/(2-n);
  function parseSide(text){
    const t=PKT.tokens(text),skip=new Set();
    const mods={conf:'max',scarf:false,tailwind:false,para:false,stage:0,notes:[]};
    const has=re=>re.test(' '+t.join(' ')+' ');
    if(has(/ (panuelo|scarf|panuelo eleccion|choice scarf) /)){mods.scarf=true;mods.notes.push('Pañuelo Elección ×1,5')}
    if(has(/ (viento afin|tailwind) /)){mods.tailwind=true;mods.notes.push('Viento Afín ×2')}
    if(has(/ (paralizado|paralizada|paralisis|paralysis) /)){mods.para=true;mods.notes.push('Parálisis ×0,5')}
    if(has(/ (neutra|neutral|neutro) /))mods.conf='neutral';
    if(has(/ (sin inversion|cero evs|0 evs|sin evs|cero) /))mods.conf='zeroEV';
    if(has(/ (reducida|minima|minimo|negativa|lenta) /))mods.conf='reduced';
    const st=(' '+t.join(' ')+' ').match(/ (mas|menos) (\w+) /);
    if(st){const n=PKT.numWord(st[2]);if(n!=null&&n<=6){mods.stage=st[1]==='mas'?n:-n;mods.notes.push(`Velocidad ${mods.stage>0?'+':''}${mods.stage}`)}}
    const stop=new Set(['mi','tu','el','la','con','sin','pokemon','rival','enemigo','enemiga','de','en','al','mas','menos','panuelo','eleccion','viento','afin','paralizado','paralizada','neutra','reducida','espacio','raro','uno','dos','tres','cuatro','cinco','seis','tailwind','scarf']);
    t.forEach((w,i)=>{if(stop.has(w)&&!/^(de)$/.test(w))skip.add(i)});
    const m=PKT.find(t,speedIndex,{skip})||PKT.find(t,speedIndex,{min:.65});
    if(!m)return null;
    const p=m.entry.data;
    let base=mods.scarf&&(mods.conf==='max'||mods.conf==='neutral')?p[mods.conf==='max'?'scarfMax':'scarfNeutral']:p[mods.conf];
    let v=base;if(mods.scarf&&!(mods.conf==='max'||mods.conf==='neutral'))v=Math.floor(v*1.5);
    v=Math.floor(v*STAGE_MULT(mods.stage));if(mods.tailwind)v*=2;if(mods.para)v=Math.floor(v/2);
    return {p,mods,speed:v,score:m.score,conf:CONF.find(c=>c[0]===mods.conf)[1]};
  }
  function parseDuel(text){
    const n=' '+PKT.norm(text)+' ';
    const parts=n.split(SPLIT);if(parts.length<2)return null;
    const tr=/ (espacio raro|trick room) /.test(n);
    const a=parseSide(parts[0]),b=parseSide(parts.slice(1).join(' ').replace(/ (espacio raro|trick room) /,' '));
    if(!a||!b)return null;return {a,b,trickRoom:tr,score:a.score+b.score,text};
  }
  function bestDuel(alts){let best=null;for(const t of alts){const r=parseDuel(t);if(r&&(!best||r.score>best.score))best=r}return best}
  function showDuel(r){
    const {a,b}=r;let w=a.speed===b.speed?0:(a.speed>b.speed?1:-1);if(r.trickRoom)w=-w;
    const tone=w>0?'win':w<0?'lose':'tie';
    const verdict=w>0?'¡Tu Pokémon es más rápido!':w<0?'El rival es más rápido':'Empate de velocidad';
    const sub=w===0?'Cada uno tiene un 50 % de moverse primero.':r.trickRoom?'Con Espacio Raro se mueve primero el más lento.':`Diferencia: ${Math.abs(a.speed-b.speed)} puntos de velocidad.`;
    const side=(s,who,cls)=>`<div class="pkt-fighter ${cls}"><span class="pkt-who">${who}</span><img data-key="${esc(s.p.key)}" alt="${esc(s.p.name)}"><h3>${esc(s.p.name)}</h3><div class="pkt-big-num">${s.speed}</div><div class="pkt-mods">${esc(s.conf)}${s.mods.notes.map(x=>' · '+esc(x)).join('')}</div></div>`;
    const rows=CONF.slice(0,4).map(([k,l])=>{const x=a.p[k],y=b.p[k];const ww=x===y?'=':(x>y)!==r.trickRoom?'◀':'▶';return `<tr><td>${x}</td><td>${esc(l)}</td><td class="pkt-arrow">${ww}</td><td>${y}</td></tr>`}).join('');
    const o=PKT.showResult(`<div class="pkt-kicker">Duelo de velocidad${r.trickRoom?' · Espacio Raro':''}</div>
      <div class="pkt-vs-row">${side(a,'Tu Pokémon','is-mine')}<div class="pkt-vs"><span>VS</span></div>${side(b,'Rival','is-foe')}</div>
      <div class="pkt-verdict">${verdict}</div><div class="pkt-sub">${sub}</div>
      <table class="pkt-table"><thead><tr><th>${esc(a.p.name)}</th><th>Configuración</th><th></th><th>${esc(b.p.name)}</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="pkt-heard">Has dicho: «${esc(r.text)}»</div>`,{tone});
    o.querySelectorAll('img[data-key]').forEach(img=>PKT.setSprite(img,img.dataset.key));
  }
  let mine=null;
  $('sdPickMine').addEventListener('click',()=>{mine=list[target];const v=document.querySelector('#sdVoice .pkt-voice-input');v.value=mine.name+' VS ';v.focus()});
  $('sdPickFoe').addEventListener('click',()=>{const foe=list[target];const v=document.querySelector('#sdVoice .pkt-voice-input');const left=v.value.split(/\s+vs\s+/i)[0]||(mine?mine.name:'');v.value=(left?left+' VS ':'')+foe.name;if(left)v.form.requestSubmit();else v.focus()});
  PKT.speedDuel={parseDuel,showDuel};

  rebuild();
})();

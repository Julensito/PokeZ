/* Pikatom · núcleo de voz compartido
   - Reconocimiento de voz (Web Speech API, Chrome/Edge)
   - Normalización y búsqueda aproximada de nombres dichos en voz alta
   - Sprites con alternativas
   - Pantalla de resultado a pantalla completa */
(()=>{
  const PKT=window.PKT=window.PKT||{};

  /* ---------- Texto ---------- */
  const NUM={cero:0,uno:1,una:1,un:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,veinte:20,treinta:30,cuarenta:40,cincuenta:50,sesenta:60,setenta:70,ochenta:80,noventa:90,cien:100};
  PKT.norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()
    .replace(/%/g,' por ciento ').replace(/\+/g,' mas ').replace(/(\d)\s*[x×]/g,'$1 x')
    .replace(/[^a-z0-9ñ]+/g,' ').replace(/\s+/g,' ').trim();
  PKT.phon=s=>PKT.norm(s).replace(/\s+/g,'')
    .replace(/ph/g,'f').replace(/qu/g,'k').replace(/c([ei])/g,'s$1').replace(/ch/g,'X').replace(/c/g,'k').replace(/X/g,'ch')
    .replace(/z/g,'s').replace(/v/g,'b').replace(/w/g,'u').replace(/y/g,'i').replace(/h/g,'').replace(/x/g,'ks').replace(/ñ/g,'n')
    .replace(/(.)\1+/g,'$1');
  PKT.tokens=s=>PKT.norm(s).split(' ').filter(Boolean);
  PKT.numWord=t=>/^\d+$/.test(t)?Number(t):(t in NUM?NUM[t]:null);
  function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=Array.from({length:n+1},(_,i)=>i);
    for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
  PKT.sim=(a,b)=>{if(!a||!b)return 0;return 1-lev(a,b)/Math.max(a.length,b.length)};

  /* Índice de búsqueda: entries=[{key, label, aliases:[...]}] */
  PKT.index=entries=>entries.map(e=>({...e,ph:[...new Set([e.label,...(e.aliases||[])].map(PKT.phon).filter(Boolean))]}));
  /* Busca la mejor coincidencia dentro de una lista de palabras (ventanas de 1 a maxN palabras). */
  PKT.find=(tokens,index,{min=.78,maxN=5,skip=new Set()}={})=>{
    let best=null;
    for(let i=0;i<tokens.length;i++){
      if(skip.has(i))continue;
      let w='';
      for(let j=i;j<Math.min(tokens.length,i+maxN);j++){
        if(skip.has(j))break;
        w+=PKT.phon(tokens[j]);
        if(w.length<3)continue;
        for(const e of index){for(const p of e.ph){
          if(Math.abs(p.length-w.length)>Math.max(3,p.length*.45))continue;
          let s=PKT.sim(w,p);
          if(s===1)s+=.02*(j-i+1); // preferir la coincidencia exacta más larga
          if(s>=min&&(!best||s>best.score))best={entry:e,start:i,end:j,score:s};
        }}
      }
    }
    return best;
  };
  PKT.mark=(skip,m)=>{if(m)for(let k=m.start;k<=m.end;k++)skip.add(k);return m};

  /* ---------- Pokédex ---------- */
  const REGION={alola:'alola',galar:'galar',hisui:'hisui',paldea:'paldea'};
  const FORM={'calor':'heat','lavado':'wash','frio':'frost','ventilador':'fan','corte':'mow','forma-crepuscular':'dusk','forma-nocturna':'midnight',
    'forma-diurna':'','familia-de-tres':'','familia-de-cuatro':'four','forma-heroica':'hero','forma-ingenua':'','tamano-pequeno':'small','tamano-normal':'',
    'tamano-grande':'large','tamano-extragrande':'super','plumaje-verde':'','plumaje-azul':'blue','plumaje-amarillo':'yellow','plumaje-blanco':'white',
    'forma-aguda':'','forma-grave':'lowkey','forma-escudo':'','forma-filo':'blade','hembra':'f','macho':'','raza-combate':'combat','raza-ardiente':'blaze','raza-acuatica':'aqua'};
  const JOINED={'mr-mime':'mrmime','mr-rime':'mrrime','mime-jr':'mimejr','porygon-z':'porygonz','ho-oh':'hooh','kommo-o':'kommoo','hakamo-o':'hakamoo','jangmo-o':'jangmoo','type-null':'typenull','tapu-koko':'tapukoko','tapu-lele':'tapulele','tapu-bulu':'tapubulu','tapu-fini':'tapufini'};
  PKT.spriteSlugs=key=>{
    let k=PKT.norm(key).replace(/ /g,'-');
    for(const j in JOINED)k=k.replace(new RegExp('^'+j+'(?=-|$)'),JOINED[j]).replace(new RegExp('^mega-'+j+'(?=-|$)'),'mega-'+JOINED[j]);
    let mega='';
    const mm=k.match(/^mega-(.+?)(?:-([xyz]))?$/);if(mm){k=mm[1];mega='-mega'+(mm[2]||'')}
    let region='';k=k.replace(/-de-(alola|galar|hisui|paldea)/,(_,r)=>{region='-'+REGION[r];return''});
    let form='';for(const f in FORM){if(k.endsWith('-'+f)){k=k.slice(0,-(f.length+1));form=FORM[f]?'-'+FORM[f]:'';break}}
    const base=k.split('-')[0]===k?k:k;
    const full=base+region+form+mega;
    return [...new Set([full,base+region+mega,base+mega,base+region,base])];
  };
  const PLACEHOLDER='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="none" stroke="#3a404a" stroke-width="3" stroke-dasharray="6 5"/><text x="32" y="40" font-family="sans-serif" font-size="22" text-anchor="middle" fill="#6f6a62">?</text></svg>');
  PKT.setSprite=(img,key)=>{
    if(!img)return;
    if(/floette.*(eterna|eternal)/i.test(PKT.norm(key).replace(/ /g,''))||/floette flor eterna/.test(PKT.norm(key))){img.onerror=null;img.src='img/floette-flor-eterna.png';return}
    const list=PKT.spriteSlugs(key);let n=0;
    img.onerror=()=>{n++;img.src=n<list.length?`https://play.pokemonshowdown.com/sprites/home/${list[n]}.png`:PLACEHOLDER;if(n>=list.length)img.onerror=null};
    img.src=`https://play.pokemonshowdown.com/sprites/home/${list[0]}.png`;
  };
  PKT.dexIndex=()=>{
    if(PKT._dex)return PKT._dex;
    const dex=window.CHAMPIONS_POKEDEX||{};
    const entries=Object.entries(dex).map(([key,p])=>{
      const label=p.name||key,aliases=[key.replace(/-/g,' ')];
      const m=label.match(/^Mega-(.+?)(?: ([XYZ]))?$/);
      if(m){aliases.push(`mega ${m[1]}${m[2]?' '+m[2]:''}`,`${m[1]} mega${m[2]?' '+m[2]:''}`)}
      const r=label.match(/^(.+) de (Alola|Galar|Hisui|Paldea)$/);if(r)aliases.push(`${r[1]} ${r[2]}`);
      const par=label.match(/^(.+?) \((.+)\)$/);if(par)aliases.push(par[1]+' '+par[2]);
      return {key,label,aliases,data:p};
    });
    return PKT._dex=PKT.index(entries);
  };

  /* ---------- Micrófono ---------- */
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  PKT.voiceSupported=!!SR;
  PKT.mic=(button,{onResult,onInterim,onState,lang='es-ES'}={})=>{
    let rec=null,listening=false;
    const set=st=>{listening=st==='listening';button.classList.toggle('is-listening',listening);button.setAttribute('aria-pressed',String(listening));onState&&onState(st)};
    button.addEventListener('click',()=>{
      if(!SR){onState&&onState('unsupported');return}
      if(listening){rec&&rec.stop();return}
      rec=new SR();rec.lang=lang;rec.interimResults=true;rec.maxAlternatives=5;rec.continuous=false;
      rec.onstart=()=>set('listening');
      rec.onerror=e=>{set(e.error==='not-allowed'||e.error==='service-not-allowed'?'denied':e.error==='no-speech'?'nospeech':'error')};
      rec.onend=()=>{if(listening)set('idle')};
      rec.onresult=e=>{
        const r=e.results[e.results.length-1];
        if(!r.isFinal){onInterim&&onInterim(r[0].transcript);return}
        const alts=[...r].map(a=>a.transcript);set('idle');onResult&&onResult(alts);
      };
      try{rec.start()}catch(err){set('error')}
    });
  };
  PKT.micStateText={
    listening:'Escuchando… habla ahora',idle:'',nospeech:'No te he oído. Pulsa el micrófono y vuelve a intentarlo.',
    denied:'El navegador ha bloqueado el micrófono. Permite el acceso en la barra de direcciones.',
    error:'No se pudo usar el reconocimiento de voz. Puedes escribir la frase.',
    unsupported:'Este navegador no admite dictado. Usa Chrome o Edge, o escribe la frase.'
  };
  PKT.micIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3.5M8.5 21.5h7"/></svg>';

  /* ---------- Resultado a pantalla completa ---------- */
  PKT.showResult=(html,{tone='neutral'}={})=>{
    let o=document.getElementById('pktResult');
    if(!o){
      o=document.createElement('div');o.id='pktResult';o.className='pkt-result';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
      o.innerHTML='<div class="pkt-result-bg"></div><div class="pkt-result-card"><button type="button" class="pkt-result-close" aria-label="Cerrar">✕</button><div class="pkt-result-body"></div></div>';
      document.body.appendChild(o);
      const close=()=>{o.classList.remove('open');setTimeout(()=>{o.hidden=true},260)};
      o.querySelector('.pkt-result-close').addEventListener('click',close);
      o.querySelector('.pkt-result-bg').addEventListener('click',close);
      document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!o.hidden)close()});
      PKT.closeResult=close;
    }
    o.dataset.tone=tone;o.querySelector('.pkt-result-body').innerHTML=html;o.hidden=false;
    requestAnimationFrame(()=>requestAnimationFrame(()=>o.classList.add('open')));
    if(window.PKT_FX&&PKT_FX.strike)PKT_FX.strike();
    o.querySelector('.pkt-result-close').focus({preventScroll:true});
    return o;
  };
  PKT.esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* Barra de voz reutilizable */
  PKT.voiceBar=({mount,placeholder,hint,examples=[],onSubmit,id})=>{
    const bar=document.createElement('section');bar.className='pkt-voice';if(id)bar.id=id;
    bar.innerHTML=`<button type="button" class="pkt-mic" aria-label="Dictar por voz" aria-pressed="false">${PKT.micIcon}<span class="pkt-mic-rings"></span></button>
      <div class="pkt-voice-main"><form class="pkt-voice-form"><input type="text" class="pkt-voice-input" autocomplete="off" placeholder="${PKT.esc(placeholder)}" aria-label="Frase a interpretar"><button type="submit" class="pkt-voice-go">Analizar</button></form>
      <div class="pkt-voice-status" role="status">${PKT.esc(hint||'')}</div>
      ${examples.length?`<div class="pkt-voice-examples">${examples.map(x=>`<button type="button" data-example="${PKT.esc(x)}">${PKT.esc(x)}</button>`).join('')}</div>`:''}</div>`;
    mount(bar);
    const input=bar.querySelector('.pkt-voice-input'),status=bar.querySelector('.pkt-voice-status'),mic=bar.querySelector('.pkt-mic');
    const run=alts=>{input.value=alts[0]||'';onSubmit(alts,{setStatus:t=>status.textContent=t})};
    bar.querySelector('form').addEventListener('submit',e=>{e.preventDefault();if(input.value.trim())run([input.value.trim()])});
    bar.querySelectorAll('[data-example]').forEach(b=>b.addEventListener('click',()=>run([b.dataset.example])));
    PKT.mic(mic,{onResult:run,onInterim:t=>{input.value=t},onState:st=>{if(st!=='idle')status.textContent=PKT.micStateText[st]||'';else if(!input.value)status.textContent=hint||''}});
    if(!PKT.voiceSupported)mic.title=PKT.micStateText.unsupported;
    return bar;
  };
})();

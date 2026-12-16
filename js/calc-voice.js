/* Pikatom · Calculadora por voz
   Ejemplo: «Garchomp con cinta elección más uno usa Terremoto contra Rillaboom al 70 por ciento con reflejo y lluvia» */
(()=>{
  const PKT=window.PKT,esc=PKT.esc,LEX=window.PKT_LEXICON||{moves:{},items:{}};
  const dex=window.CHAMPIONS_POKEDEX||{},moveDex=window.CHAMPIONS_MOVES||{};
  const panels=()=>[...document.querySelectorAll('.main-grid > .panel:not(.center-panel)')];
  const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const fire=(el,type)=>el&&el.dispatchEvent(new Event(type,{bubbles:true}));

  /* Índices de búsqueda */
  const dexIdx=PKT.dexIndex();
  const moveIdx=PKT.index(Object.keys(moveDex).filter(k=>k!=='(No Move)').map(k=>({key:k,label:LEX.moves[k]||k,aliases:[k]})));
  const itemValues=[...(document.querySelector('.item-select')?.options||[])].map(o=>o.value).filter(Boolean);
  const itemIdx=PKT.index(itemValues.map(k=>{const es=LEX.items[k];const al=[k];if(es){al.push(es);const short=es.replace(/ Elección$/,'');if(short!==es)al.push(short)}return {key:k,label:es||k,aliases:al}}));
  const STAT_WORDS=[['ataque especial',3],['at especial',3],['especial',3],['defensa especial',4],['def especial',4],['ataque',1],['defensa',2],['velocidad',5]];
  const STAT_ES={1:'Ataque',2:'Defensa',3:'At. Esp.',4:'Def. Esp.',5:'Velocidad'};
  const FIELD=[
    {re:/ (tormenta de arena|arena) /,group:'weather',value:'Sand',label:'Tormenta de arena'},
    {re:/ (lluvia|lluvioso|llueve|lloviendo) /,group:'weather',value:'Rain',label:'Lluvia'},
    {re:/ (sol|soleado|dia soleado|sequia|sol intenso) /,group:'weather',value:'Sun',label:'Sol'},
    {re:/ (nieve|granizo|nevada|nevando) /,group:'weather',value:'Snow',label:'Nieve'},
    {re:/ (campo electrico|terreno electrico) /,group:'terrain',value:'Electric',label:'Campo Eléctrico'},
    {re:/ (campo de hierba|campo hierba|terreno de hierba|campo herboso|hierba) /,group:'terrain',value:'Grassy',label:'Campo de Hierba'},
    {re:/ (campo de niebla|terreno de niebla|niebla) /,group:'terrain',value:'Misty',label:'Campo de Niebla'},
    {re:/ (campo psiquico|terreno psiquico) /,group:'terrain',value:'Psychic Terrain',label:'Campo Psíquico'},
    {re:/ (dobles|combate doble|combate dobles|doubles) /,group:'battle-mode',value:'Doubles',label:'Dobles'},
    {re:/ (individual|individuales|singles) /,group:'battle-mode',value:'Singles',label:'Individual'}
  ];
  const SIDE_TOGGLES=[
    {re:/ (reflejo|reflect) /,toggle:'reflect',side:'def',label:'Reflejo'},
    {re:/ (pantalla luz|light screen) /,toggle:'light-screen',side:'def',label:'Pantalla de Luz'},
    {re:/ (velo aurora|aurora veil) /,toggle:'aurora-veil',side:'def',label:'Velo Aurora'},
    {re:/ (refuerzo|mano amiga|helping hand) /,toggle:'helping-hand',side:'atk',label:'Refuerzo'}
  ];
  const STATUS=[[/ (quemado|quemada|quemadura|burn) /,'Quemado'],[/ (paralizado|paralizada|paralisis) /,'Paralizado'],[/ (envenenado|envenenada|veneno toxico|toxico) /,'Envenenado'],[/ (dormido|dormida) /,'Dormido'],[/ (congelado|congelada) /,'Congelado']];
  const SPLIT=/ (?:contra|vs|v s|versus|frente a|sobre|be ese|uve ese) /;

  function markPhrase(tokens,skip,phrase){
    const p=phrase.split(' ');
    for(let i=0;i+p.length<=tokens.length;i++){if(p.every((w,k)=>tokens[i+k]===w)){for(let k=0;k<p.length;k++)skip.add(i+k);return true}}
    return false;
  }
  function parseSide(text,role,out){
    const t=PKT.tokens(text),skip=new Set(),s=' '+t.join(' ')+' ',r={};
    // estados
    for(const [re,v] of STATUS){const m=s.match(re);if(m){r.status=v;markPhrase(t,skip,m[1])}}
    // etapas: «más dos (de) ataque», «+1»
    const stRe=/ (mas|menos) (\w+)(?: de)?(?: (ataque especial|at especial|defensa especial|def especial|ataque|defensa|especial|velocidad))? /g;let m;
    r.stages=[];
    while((m=stRe.exec(s))){const n=PKT.numWord(m[2]);if(n==null||n>6)continue;const stat=m[3]?STAT_WORDS.find(w=>w[0]===m[3])[1]:null;r.stages.push({n:m[1]==='mas'?n:-n,stat});markPhrase(t,skip,m[0].trim());stRe.lastIndex--}
    // PS
    const hp=s.match(/ (?:al|a|con) (\w+) (?:por ciento|porciento)(?: de (?:vida|salud|ps))? /)||s.match(/ (\w+) por ciento de (?:vida|salud|ps) /);
    if(hp){const n=PKT.numWord(hp[1]);if(n!=null&&n<=100){r.hp=n;markPhrase(t,skip,hp[0].trim())}}
    else if(/ (a mitad de vida|media vida|mitad de vida|a la mitad) /.test(s)){r.hp=50;markPhrase(t,skip,(s.match(/ (a mitad de vida|media vida|mitad de vida|a la mitad) /)||[])[1])}
    // palabras de campo ya leídas en la frase completa
    for(const f of [...FIELD,...SIDE_TOGGLES]){const mm=s.match(f.re);if(mm)markPhrase(t,skip,mm[1])}
    const filler=new Set(['mi','tu','su','el','la','los','las','un','una','con','usa','usando','lanza','lanzando','utiliza','hace','haciendo','ataca','atacando','que','al','rival','enemigo','enemiga','pokemon','objeto','llevando','lleva','de']);
    t.forEach((w,i)=>{if(filler.has(w)&&w!=='de')skip.add(i)});
    r.pokemon=PKT.mark(skip,PKT.find(t,dexIdx,{skip,min:.8}));
    if(role==='atk')r.move=PKT.mark(skip,PKT.find(t,moveIdx,{skip,min:.8}));
    r.item=PKT.mark(skip,PKT.find(t,itemIdx,{skip,min:.82}));
    if(!r.pokemon)r.pokemon=PKT.mark(skip,PKT.find(t,dexIdx,{skip,min:.68}));
    if(role==='atk'&&!r.move)r.move=PKT.find(t,moveIdx,{skip,min:.7});
    return r;
  }
  function parse(text){
    const n=' '+PKT.norm(text)+' ';
    const parts=n.split(SPLIT);
    const atk=parseSide(parts[0],'atk'),def=parts.length>1?parseSide(parts.slice(1).join(' '),'def'):{stages:[]};
    // si no hay «contra», el movimiento puede ir sin rival
    const field=FIELD.filter(f=>f.re.test(n));
    const toggles=SIDE_TOGGLES.filter(f=>f.re.test(n));
    const score=(atk.pokemon?.score||0)+(atk.move?.score||0)+(def.pokemon?.score||0);
    return {atk,def,field,toggles,score,text};
  }
  const best=alts=>alts.map(parse).sort((a,b)=>b.score-a.score)[0];

  async function apply(p){
    const [A,D]=panels();const chips=[];
    async function setMon(panel,m,who){
      if(!m)return;const input=panel.querySelector('.pokemon-search');const name=m.entry.label;
      if(input.value.trim()!==name){input.value=name;fire(input,'change');await frame()}
      chips.push([who,name]);
    }
    await setMon(A,p.atk.pokemon,'Atacante');await setMon(D,p.def.pokemon,'Defensor');
    if(!p.atk.pokemon)chips.push(['Atacante',(A.querySelector('.pokemon-search').value||'—')+' (el actual)']);
    if(!p.def.pokemon)chips.push(['Defensor',(D.querySelector('.pokemon-search').value||'—')+' (el actual)']);
    function setSide(panel,s,role){
      if(s.item){const sel=panel.querySelector('.item-select');if(sel){sel.value=s.item.entry.key;fire(sel,'change');chips.push(['Objeto',s.item.entry.label])}}
      if(s.status){const sel=[...panel.querySelectorAll('.field')].find(f=>/estado/i.test(f.querySelector('label')?.textContent||''))?.querySelector('select');
        const opt=sel&&[...sel.options].find(o=>o.text===s.status);if(opt){sel.value=opt.value;fire(sel,'change');chips.push(['Estado',s.status])}else chips.push(['Estado',s.status+' (no disponible)'])}
      if(typeof s.hp==='number'){const num=panel.querySelector('.hp-percent-number'),sl=panel.querySelector('.hp-percent');if(sl)sl.value=s.hp;if(num){num.value=s.hp;fire(num,'input');fire(num,'change')}chips.push(['PS',s.hp+' %'])}
      for(const st of s.stages||[]){
        let stat=st.stat;
        if(!stat){const cat=role==='atk'?(moveDex[p.atk.move?.entry.key]?.category||'Physical'):(moveDex[p.atk.move?.entry.key]?.category||'Physical');stat=role==='atk'?(cat==='Special'?3:1):(cat==='Special'?4:2)}
        const sel=panel.querySelector(`.stat-stage[data-stat="${stat}"]`);if(sel){sel.value=String(Math.max(-6,Math.min(6,st.n)));fire(sel,'change');chips.push([STAT_ES[stat],(st.n>0?'+':'')+st.n])}
      }
    }
    setSide(A,p.atk,'atk');setSide(D,p.def,'def');
    // movimiento
    let slot=-1;
    if(p.atk.move){
      const key=p.atk.move.entry.key,rows=[...A.querySelectorAll('.pokemon-moves .move-name')];
      slot=rows.findIndex(r=>r.value===key);if(slot<0)slot=rows.findIndex(r=>!r.value.trim());if(slot<0)slot=0;
      if(rows[slot].value!==key){rows[slot].value=key;fire(rows[slot],'change')}
      chips.push(['Movimiento',p.atk.move.entry.label]);
    }
    // campo
    for(const f of p.field){const b=[...document.querySelectorAll(`[data-group="${f.group}"]`)].find(x=>x.textContent.trim()===f.value);if(b&&!b.classList.contains('active'))b.click();chips.push(['Campo',f.label])}
    const sides=document.querySelectorAll('.field-side');
    for(const t of p.toggles){const el=sides[t.side==='atk'?0:1]?.querySelector(`[data-toggle="${t.toggle}"]`);if(el&&!el.classList.contains('active'))el.click();chips.push([t.side==='atk'?'Atacante':'Defensor',t.label])}
    await frame();
    const C=window.PKT_CALC;if(!C)return {error:'La calculadora no está lista.'};
    C.calculate();
    const row=C.cache[0]||[];
    if(slot<0){let bi=-1,bv=-1;row.forEach((x,i)=>{if(x&&x.max>bv){bv=x.max;bi=i}});slot=bi;if(slot>=0)chips.push(['Movimiento',(LEX.moves[row[slot].name]||row[slot].name)+' (el más fuerte)'])}
    const x=row[slot];
    if(!x){return {error:p.atk.move?`No se ha podido calcular «${p.atk.move.entry.label}». Comprueba que sea un movimiento de daño.`:'Di también el movimiento, por ejemplo: «Garchomp usa Terremoto contra Rillaboom».',chips}}
    C.showDetail(0,slot);
    return {x,chips};
  }

  function koES(t){
    if(!t)return'Sin KO en 4 golpes o menos';
    return String(t).replace(/guaranteed/i,'garantizado').replace(/approx\.\s*/i,'aprox. ').replace(/possible/i,'posible')
      .replace(/(\d+(?:\.\d+)?)% chance to/i,'$1 % de probabilidad de').replace(/\bOHKO\b/,'KO de un golpe').replace(/\b(\d)HKO\b/,'KO en $1 golpes')
      .replace(/ after /g,' tras ').replace(/Leftovers recovery/i,'la recuperación de Restos').replace(/Stealth Rock/i,'Trampa Rocas').replace(/ and /g,' y ')
      .replace(/^(garantizado) (KO[^]*)$/i,'$2 garantizado').replace(/^(posible) (KO[^]*)$/i,'$2 posible');
  }
  function show(res,p){
    if(res.error){PKT.showResult(`<div class="pkt-kicker">Calculadora por voz</div><div class="pkt-verdict" style="font-size:34px">No he podido calcularlo</div><div class="pkt-sub">${esc(res.error)}</div>${chipsHTML(res.chips||[])}<div class="pkt-heard">Has dicho: «${esc(p.text)}»</div>`,{tone:'lose'});return}
    const x=res.x,maxHP=x.defender.maxHP(),hpNow=Math.round((x.defender.originalCurHP??maxHP)/maxHP*100);
    const min=x.min,max=x.max,restMax=Math.max(0,hpNow-max),restMin=Math.max(0,hpNow-min);
    const ko=x.ko?.text||'';const koT=koES(ko);
    const tone=/OHKO/.test(ko)&&/guaranteed/i.test(ko)?'win':min===0&&max===0?'lose':'dmg';
    const lo=Math.min(...x.rolls),hi=Math.max(...x.rolls),span=Math.max(1,hi-lo);
    const prob=/guaranteed/i.test(ko)?100:(ko.match(/(\d+(?:\.\d+)?)% chance/)||[])[1];const probN=prob==null?null:Number(prob);
    const C2=2*Math.PI*52;
    const gauge=probN==null?'':`<div class="pkt-gauge"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="g-bg"/><circle cx="60" cy="60" r="52" class="g-fg" style="stroke-dasharray:${C2};stroke-dashoffset:${C2*(1-probN/100)}"/></svg><div><strong>${probN%1?probN.toFixed(1):probN}%</strong><span>probabilidad</span></div></div>`;
    const mName=LEX.moves[x.name]||x.name;
    const [PA,PD]=panels(),atkName=PA.querySelector('.pokemon-search').value,defName=PD.querySelector('.pokemon-search').value;
    const o=PKT.showResult(`<div class="pkt-kicker">Calculadora por voz · probabilidades</div>
      <div class="pkt-vs-row"><div class="pkt-fighter is-mine"><span class="pkt-who">Atacante</span><img data-name="${esc(atkName)}" alt=""><h3>${esc(atkName)}</h3></div>
      <div class="pkt-vs"><span>VS</span></div>
      <div class="pkt-fighter is-foe"><span class="pkt-who">Defensor</span><img data-name="${esc(defName)}" alt=""><h3>${esc(defName)}</h3></div></div>
      <div class="pkt-move">${esc(mName)}</div>
      <div class="pkt-dmg">${min.toFixed(1)}<small> – </small>${max.toFixed(1)}<small>%</small></div>
      <div class="pkt-sub">${x.range[0]}–${x.range[1]} PS de ${maxHP} PS</div>
      <div class="pkt-hpbar" aria-hidden="true"><span class="rest" style="width:${restMax}%"></span><span class="roll" style="left:${restMax}%;width:${restMin-restMax}%"></span><span class="lost" style="left:${restMin}%"></span></div>
      <div class="pkt-hp-legend"><span>Le quedarían ${restMax.toFixed(0)}–${restMin.toFixed(0)} % de PS</span><span>Empieza con ${hpNow} %</span></div>
      <div class="pkt-ko-row">${gauge}<div class="pkt-ko">${esc(koT)}</div></div>
      <div class="pkt-rolls">${x.rolls.map(v=>`<i style="height:${hi===lo?70:30+70*(v-lo)/span}%" title="${v} PS"></i>`).join('')}</div>
      <div class="pkt-rolls-cap">Las 16 tiradas de daño posibles</div>
      ${chipsHTML(res.chips)}<div class="pkt-heard">Has dicho: «${esc(p.text)}»</div>`,{tone});
    o.querySelectorAll('img[data-name]').forEach(img=>{const n=img.dataset.name;const k=Object.keys(dex).find(k=>dex[k].name===n)||n;PKT.setSprite(img,k)});
  }
  const chipsHTML=c=>c&&c.length?`<div class="pkt-chips">${c.map(([k,v])=>`<span>${esc(k)}: <b>${esc(v)}</b></span>`).join('')}</div>`:'';

  let busy=false;
  PKT.voiceBar({id:'calcVoice',mount:el=>document.querySelector('.app > .top').after(el),
    placeholder:'Ej.: Garchomp usa Terremoto contra Rillaboom con reflejo',
    hint:'Di el atacante, el movimiento y el rival. Opcional: objeto, estado, más uno, PS, clima, campo, reflejo, refuerzo o dobles.',
    examples:['Garchomp usa Terremoto contra Rillaboom','Charizard mega Y con Onda Ígnea contra Kingambit con sol','Kingambit más uno usa Golpe Bajo contra Sneasler al 60 por ciento'],
    onSubmit:async(alts,{setStatus})=>{
      if(busy)return;busy=true;
      try{const p=best(alts);if(!p.atk.pokemon&&!p.atk.move&&!p.def.pokemon){setStatus('No he reconocido Pokémon ni movimientos. Prueba con: «Garchomp usa Terremoto contra Rillaboom».');return}
        setStatus('Calculando…');const res=await apply(p);setStatus(res.error?res.error:'Listo. Los datos también se han aplicado a la calculadora.');show(res,p)}
      catch(e){console.error(e);setStatus('Error al interpretar la frase: '+(e.message||e))}
      finally{busy=false}
    }});
  PKT.calcVoice={parse,apply};
})();

window.addEventListener('message',ev=>{
  if(ev.source!==window||ev.origin!==location.origin||ev.data?.source!=='PS_CHAMPIONS_TRACKER')return;
  if(typeof chrome==='undefined'||!chrome.runtime||typeof chrome.runtime.sendMessage!=='function'){
    console.error('[Showdown Tracker] API de extensión no disponible en bridge.js. Comprueba que se ha cargado como ISOLATED.');
    return;
  }
  const d=ev.data;
  if(d.type==='PS_VERIFY_REPLAY'){
    console.warn('[Showdown Tracker] COMPROBANDO SI SHOWDOWN PUBLICÓ EL REPLAY',d.replay);
    chrome.runtime.sendMessage({type:'PS_ATTACH_REPLAY',recordId:d.recordId,replay:d.replay},r=>{
      if(chrome.runtime.lastError)console.error('[Showdown Tracker] ERROR COMPROBANDO REPLAY',chrome.runtime.lastError.message);
      else if(r?.ok)console.warn('[Showdown Tracker] REPLAY GUARDADO EN EL HISTORIAL',r.replay);
      else console.warn('[Showdown Tracker] REPLAY AÚN NO DISPONIBLE',r?.error||'Sin respuesta');
    });
    return;
  }
  if(d.type==='REPLAY_SAVE_FAILED'){console.error('[Showdown Tracker] NO SE PUDO SOLICITAR EL REPLAY',d.reason);return;}
  if(!d.payload)return;
  console.warn('[Showdown Tracker] ENVIANDO RESULTADO A LA APP LOCAL',d.payload);
  chrome.runtime.sendMessage({type:'PS_SAVE_RECORD',record:d.payload},r=>{
    if(chrome.runtime.lastError)console.error('[Showdown Tracker] ERROR DE EXTENSIÓN',chrome.runtime.lastError.message);
    else if(r?.ok)console.warn('[Showdown Tracker] RESULTADO GUARDADO EN LA APP');
    else console.error('[Showdown Tracker] ERROR AL GUARDAR RESULTADO',r?.error||'Sin respuesta');
  });
});
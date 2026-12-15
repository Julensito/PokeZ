document.getElementById('test').addEventListener('click',()=>{
 const status=document.getElementById('status');status.textContent='Comprobando…';
 chrome.runtime.sendMessage({type:'PS_TEST_CONNECTION'},r=>{
  if(chrome.runtime.lastError){status.textContent='Error de extensión: '+chrome.runtime.lastError.message;return;}
  status.textContent=r?.ok?'✓ '+r.message:'✕ '+(r?.error||'Sin respuesta');
 });
});
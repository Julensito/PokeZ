/* Pikatom · transiciones eléctricas entre secciones */
(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLORS=['#c3ff3a','#58e1ff','#ff9a3c'];
  let wrap,cv,ctx,raf=0;
  function ensure(){
    if(wrap)return;
    wrap=document.createElement('div');wrap.className='pkt-fx';wrap.setAttribute('aria-hidden','true');
    wrap.innerHTML='<div class="pkt-fx-panel l"></div><div class="pkt-fx-panel r"></div><div class="pkt-fx-flash"></div><canvas></canvas><div class="pkt-fx-logo"></div>';
    document.body.appendChild(wrap);cv=wrap.querySelector('canvas');ctx=cv.getContext('2d');
    const logo=document.querySelector('.cx-emblem svg');if(logo)wrap.querySelector('.pkt-fx-logo').innerHTML=logo.outerHTML;
    const size=()=>{const d=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*d;cv.height=innerHeight*d;ctx.setTransform(d,0,0,d,0,0)};size();addEventListener('resize',size);
  }
  function path(x1,y1,x2,y2,disp,out){
    if(disp<6){out.push([x2,y2]);return}
    const mx=(x1+x2)/2+(Math.random()-.5)*disp,my=(y1+y2)/2+(Math.random()-.5)*disp;
    path(x1,y1,mx,my,disp/2,out);path(mx,my,x2,y2,disp/2,out);
  }
  function makeBolt(){
    const w=innerWidth,h=innerHeight,x1=w*(.15+Math.random()*.7),x2=x1+(Math.random()-.5)*w*.5;
    const pts=[[x1,-20]];path(x1,-20,x2,h+20,Math.max(w,h)*.28,pts);
    const branches=[];for(let i=0;i<3;i++){const s=pts[Math.floor(pts.length*(.2+Math.random()*.5))];const b=[s];path(s[0],s[1],s[0]+(Math.random()-.5)*w*.35,s[1]+h*(.15+Math.random()*.25),h*.12,b);branches.push(b)}
    return {pts,branches,color:COLORS[Math.floor(Math.random()*COLORS.length)],born:performance.now(),life:220+Math.random()*160};
  }
  function stroke(p,width,color,alpha,blur){ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.shadowColor=color;ctx.shadowBlur=blur;ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()}
  function run(duration,count){
    ensure();cancelAnimationFrame(raf);
    const start=performance.now(),bolts=[];let next=0;
    const loop=now=>{
      const t=now-start;ctx.clearRect(0,0,innerWidth,innerHeight);
      if(bolts.length<count&&t>=next){bolts.push(makeBolt());next=t+duration/(count+1);wrap.querySelector('.pkt-fx-flash').animate([{opacity:.55},{opacity:0}],{duration:180,easing:'ease-out'})}
      ctx.lineCap='round';ctx.lineJoin='round';
      for(const b of bolts){const a=1-(now-b.born)/b.life;if(a<=0)continue;const fl=a*(.75+Math.random()*.25);
        stroke(b.pts,9,b.color,.25*fl,30);stroke(b.pts,3.2,b.color,.9*fl,16);stroke(b.pts,1.2,'#ffffff',fl,0);
        b.branches.forEach(br=>{stroke(br,2,b.color,.7*fl,12);stroke(br,.8,'#fff',.8*fl,0)})}
      ctx.globalAlpha=1;ctx.shadowBlur=0;
      if(t<duration+400)raf=requestAnimationFrame(loop);else ctx.clearRect(0,0,innerWidth,innerHeight);
    };raf=requestAnimationFrame(loop);
  }
  const FX=window.PKT_FX={
    strike(){if(reduce)return;run(260,2)},
    leave(href){
      if(reduce){location.href=href;return}
      ensure();try{sessionStorage.setItem('pkt-fx','1')}catch(e){}
      wrap.classList.remove('entering');void wrap.offsetWidth;wrap.classList.add('leaving');run(380,3);
      setTimeout(()=>{location.href=href},430);
    },
    enter(){
      const root=document.documentElement;let flag=false;try{flag=sessionStorage.getItem('pkt-fx')==='1';sessionStorage.removeItem('pkt-fx')}catch(e){}
      if(!flag||reduce){root.classList.remove('pkt-enter');return}
      ensure();wrap.classList.add('covered');void wrap.offsetWidth;root.classList.remove('pkt-enter');
      requestAnimationFrame(()=>{wrap.classList.remove('covered');wrap.classList.add('entering');run(320,2)});
      setTimeout(()=>wrap.classList.remove('entering'),900);
    }
  };
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const a=e.target.closest('a[href]');if(!a||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;
    const url=new URL(a.href,location.href);
    if(url.origin!==location.origin||!/\.html$/i.test(url.pathname))return;
    if(url.pathname===location.pathname&&url.hash)return;
    e.preventDefault();FX.leave(url.href);
  });
  addEventListener('pageshow',e=>{if(e.persisted&&wrap){wrap.classList.remove('leaving','covered','entering')}});
  FX.enter();
})();

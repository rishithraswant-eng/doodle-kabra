(() => {
  'use strict';
  const canvas=document.querySelector('#scratch-coating'),ctx=canvas.getContext('2d');
  const ticket=document.querySelector('#scratch-ticket'),message=document.querySelector('#scratch-message');
  const quote=document.querySelector('#scratch-quote'),status=document.querySelector('#scratch-status');
  const hint=document.querySelector('#scratch-hint'),revealButton=document.querySelector('#scratch-reveal');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const quotes=[
    'A wandering line can still find its way.',
    'Your next idea is allowed to start small.',
    'Leave a little room for the unexpected.',
    'Make a mark. See where it takes you.',
    'Some stories begin with a very wonky circle.',
    'A blank page is an invitation, not a test.',
    'The little details make the story yours.',
    'Curiosity looks good on you.',
    'A tiny doodle can hold a very big feeling.',
    'Let your imagination colour outside the plan.',
    'There is no wrong way to begin a little joy.',
    'A scribble today. A whole little world tomorrow.',
    'You do not need a perfect line to tell a good story.',
    'Save a corner of your day for something playful.',
    'Give that daydream a little space on the page.',
    'Sometimes the best idea is the one you nearly erased.'
  ];
  let bag=[],last=-1,w=1,h=1,dpr=1,down=false,pointerId=null,lastPoint=null,strokes=[],current=[],marks=new Set(),revealed=false,crumbTime=0;
  function nextQuote(){
    if(!bag.length){bag=quotes.map((_,i)=>i);for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}if(bag.at(-1)===last)[bag[0],bag[bag.length-1]]=[bag.at(-1),bag[0]];}
    last=bag.pop();quote.textContent=quotes[last];ticket.dataset.quoteIndex=String(last);
  }
  function brush(){return Math.max(21,Math.min(31,w*.065));}
  function erase(a,b){ctx.globalCompositeOperation='destination-out';ctx.lineWidth=brush()*2;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(a.x*w,a.y*h);ctx.lineTo(b.x*w,b.y*h);ctx.stroke();ctx.globalCompositeOperation='source-over';}
  function paint(){
    if(!w||!h)return;
    ctx.clearRect(0,0,w,h);const gold=ctx.createLinearGradient(0,0,w,h);gold.addColorStop(0,'#fff394');gold.addColorStop(.32,'#ffdc2e');gold.addColorStop(.65,'#ffe761');gold.addColorStop(1,'#e6b400');ctx.fillStyle=gold;ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#96721716';ctx.lineWidth=1;for(let x=-h;x<w;x+=11){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+h,h);ctx.stroke();}
    ctx.strokeStyle='#fff9e299';ctx.strokeRect(10,10,w-20,h-20);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#594511';ctx.font=`600 ${Math.min(31,w*.07)}px Caveat, cursive`;ctx.fillText('scratch a little magic',w/2,h*.48);ctx.font='10px "DM Sans", sans-serif';ctx.fillStyle='#765e20';ctx.fillText('A LITTLE THOUGHT IS HIDING HERE',w/2,h*.64);
    ctx.strokeStyle='#94711c';ctx.lineWidth=1.2;ctx.beginPath();const x=w/2,y=h*.23;ctx.moveTo(x,y-10);ctx.lineTo(x+3,y-3);ctx.lineTo(x+10,y);ctx.lineTo(x+3,y+3);ctx.lineTo(x,y+10);ctx.lineTo(x-3,y+3);ctx.lineTo(x-10,y);ctx.lineTo(x-3,y-3);ctx.closePath();ctx.stroke();
    for(const stroke of [...strokes,current])for(let i=0;i<stroke.length;i++)erase(stroke[Math.max(0,i-1)],stroke[i]);
  }
  function resize(){const r=ticket.getBoundingClientRect();w=r.width;h=r.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);paint();}
  function point(e){const r=canvas.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y:Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))};}
  function cover(a,b){
    const length=Math.hypot((b.x-a.x)*w,(b.y-a.y)*h),steps=Math.max(1,Math.ceil(length/10));
    for(let n=0;n<=steps;n++){const x=(a.x+(b.x-a.x)*n/steps)*w,y=(a.y+(b.y-a.y)*n/steps)*h;
      for(let row=0;row<14;row++)for(let col=0;col<24;col++)if(Math.hypot((col+.5)/24*w-x,(row+.5)/14*h-y)<brush())marks.add(row*24+col);
    }
    ticket.dataset.scratched=String(Math.round(marks.size/336*100));
  }
  function crumbs(p){if(reduced.matches||performance.now()-crumbTime<65)return;crumbTime=performance.now();const c=document.createElement('i');c.style.cssText=`left:${p.x*100}%;top:${p.y*100}%;--drift:${(Math.random()-.5)*45}px;--spin:${Math.random()*160-80}deg`;document.querySelector('.scratch-crumbs').append(c);c.addEventListener('animationend',()=>c.remove(),{once:true});}
  function reveal(){if(revealed)return;revealed=true;ticket.classList.add('is-revealed');canvas.style.pointerEvents='none';message.setAttribute('aria-hidden','false');hint.textContent='Keep this thought. Or find another.';revealButton.hidden=true;status.textContent=quote.textContent;ticket.dataset.revealed='true';}
  canvas.addEventListener('pointerdown',e=>{if(revealed||!e.isPrimary||e.button!==0)return;down=true;pointerId=e.pointerId;canvas.setPointerCapture(e.pointerId);lastPoint=point(e);current=[lastPoint];erase(lastPoint,lastPoint);cover(lastPoint,lastPoint);crumbs(lastPoint);});
  canvas.addEventListener('pointermove',e=>{if(!down||e.pointerId!==pointerId||revealed)return;for(const sample of (e.getCoalescedEvents?.()||[]).length?e.getCoalescedEvents():[e]){const p=point(sample);erase(lastPoint,p);cover(lastPoint,p);current.push(p);lastPoint=p;crumbs(p);}if(marks.size/336>.46)reveal();});
  function end(e){if(e.pointerId!==pointerId)return;down=false;strokes.push(current);current=[];lastPoint=null;pointerId=null;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);}
  canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
  revealButton.addEventListener('click',reveal);
  document.querySelector('#scratch-reset').addEventListener('click',e=>{
    if(pointerId!==null&&canvas.hasPointerCapture(pointerId))canvas.releasePointerCapture(pointerId);
    down=false;pointerId=null;current=[];strokes=[];marks.clear();revealed=false;lastPoint=null;
    nextQuote();ticket.classList.remove('is-revealed');ticket.dataset.revealed='false';ticket.dataset.scratched='0';canvas.style.pointerEvents='';message.setAttribute('aria-hidden','true');revealButton.hidden=false;hint.textContent='A finger. A cursor. A little curiosity.';status.textContent='A fresh quote is ready to scratch.';document.querySelector('.scratch-crumbs').replaceChildren();paint();
    if(!reduced.matches&&e.detail){ticket.classList.remove('is-resealing');void ticket.offsetWidth;ticket.classList.add('is-resealing');}
  });
  nextQuote();new ResizeObserver(resize).observe(ticket);document.fonts.ready.then(paint);
})();

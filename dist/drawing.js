(() => {
  'use strict';
  const $=selector=>document.querySelector(selector);
  const definitions={
    pen:{name:'Pen',min:.5,max:18,width:3,colour:'#27251f',presets:[.75,1.5,3,6,12],description:'Clean, flowing ink for every little detail.',icon:'m4 20 1-6L17 2l5 5L10 19Zm2-6 5 5M14 5l5 5'},
    pencil:{name:'Pencil',min:.5,max:12,width:2,colour:'#55534b',presets:[.75,1.5,2.5,4,8],description:'Soft, textured lines for sketches and daydreams.',icon:'m4 20 2-7L17 2l5 5L11 18ZM6 13l5 5M15 4l5 5M4 20l4-1'},
    marker:{name:'Marker',min:3,max:36,width:10,colour:'#27251f',presets:[4,8,12,20,32],description:'Rich colour and a bold, rounded stroke.',icon:'m5 21 1-6 10-11 6 5-10 11ZM6 15l6 5M15 5l6 5M3 22h10'},
    highlighter:{name:'Highlighter',min:8,max:48,width:24,colour:'#ffd500',presets:[10,16,24,32,44],description:'A translucent chisel tip. Let your lines shine through.',icon:'m4 20 1-5 10-12 7 6-11 12Zm1-5 6 6M13 6l6 5M2 23h12'},
    eraser:{name:'Eraser',min:4,max:80,width:20,colour:'#aaaa9e',presets:[8,16,28,48,72],description:'Make a little room for another idea.'}
  };
  const inkTools=['pen','pencil','marker','highlighter'];
  const sizes=Object.fromEntries(Object.entries(definitions).map(([key,value])=>[key,value.width]));
  const colours=Object.fromEntries(Object.entries(definitions).map(([key,value])=>[key,value.colour]));
  let tool='pen',lastInkTool='pen',activePopover=null;
  const canvas=$('#drawing-canvas'),ctx=canvas.getContext('2d'),wrap=$('.canvas-wrap');
  const committed=document.createElement('canvas'),committedContext=committed.getContext('2d');
  let strokes=[],current=null,cssWidth=1,cssHeight=1;
  let captureBusy=false,captureURL='',captureTimer=0,captureGeneration=0;
  const pencilPatterns=new Map();

  function instrument(kind){
    const colour=kind==='highlighter'?'#ffd500':kind==='pencil'?'#e69b00':'#66685f';
    const tip=kind==='highlighter'?'<path d="m14 27 4-14 12-5v19Z" fill="#e6b400" stroke="#8b741c"/>':kind==='marker'?'<path d="M15 27V16q7-12 14 0v11Z" fill="#3b3d35"/>':'<path d="m16 27 6-22 6 22Z" fill="'+(kind==='pencil'?'#e9cda0':'#bfc1b8')+'" stroke="#77796e"/><path d="m20 12 2-7 2 7Z" fill="#33362f"/>';
    return `<svg class="tool-instrument" viewBox="0 0 44 84" aria-hidden="true"><defs><linearGradient id="barrel-${kind}"><stop stop-color="${colour}"/><stop offset=".4" stop-color="${kind==='highlighter'?'#fff394':kind==='pencil'?'#ffe761':'#d7d9d0'}"/><stop offset="1" stop-color="${colour}"/></linearGradient></defs>${tip}<rect x="13" y="26" width="18" height="59" rx="5" fill="url(#barrel-${kind})" stroke="#8c8d7e" stroke-width=".65"/><path d="M14 36h16M14 39h16" stroke="${kind==='highlighter'?'#cfb730':'#999c91'}" stroke-width="1"/>${kind==='pencil'?'<path d="M18 43v39M26 43v39" stroke="#d69313" stroke-width="1"/>':'<path d="M18 45v29" stroke="#ffffff8c" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
  }
  const options=$('.drawing-tool-options');
  options.innerHTML=inkTools.map(kind=>`<button type="button" class="tool-choice" role="radio" aria-label="${definitions[kind].name}" aria-checked="${kind==='pen'}" tabindex="${kind==='pen'?0:-1}" data-drawing-tool="${kind}"><span class="instrument-holder">${instrument(kind)}</span><span>${definitions[kind].name}</span></button>`).join('');
  const format=value=>Number(Number(value).toFixed(2)).toString();
  function closePopovers(restoreFocus=false){
    const previous=activePopover;activePopover=null;
    $('#tool-picker').hidden=true;$('#width-picker').hidden=true;
    $('#pen-tool').setAttribute('aria-expanded','false');$('#width-toggle').setAttribute('aria-expanded','false');
    if(restoreFocus&&previous)$(previous==='tools'?'#pen-tool':'#width-toggle').focus({preventScroll:true});
  }
  function togglePopover(name){
    if(activePopover===name){closePopovers(true);return;}
    closePopovers();activePopover=name;
    $(name==='tools'?'#tool-picker':'#width-picker').hidden=false;
    $(name==='tools'?'#pen-tool':'#width-toggle').setAttribute('aria-expanded','true');
    requestAnimationFrame(()=>{
      if(activePopover!==name)return;
      $(name==='tools'?`[data-drawing-tool="${lastInkTool}"]`:'#pen-size').focus({preventScroll:true});
    });
  }
  function updateWidth(){
    const size=sizes[tool],definition=definitions[tool],colour=colours[tool];
    const slider=$('#pen-size');slider.min=definition.min;slider.max=definition.max;slider.value=size;
    slider.setAttribute('aria-valuetext',`${format(size)} pixels`);
    slider.style.setProperty('--range-fill',`${(size-definition.min)/(definition.max-definition.min)*100}%`);
    $('#size-value').value=`${format(size)} px`;$('#size-value').textContent=`${format(size)} px`;
    $('#width-heading').textContent=`${definition.name} ${tool==='eraser'?'size':'width'}`;
    $('#width-toggle').setAttribute('aria-label',`Stroke width: ${format(size)} pixels`);
    $('.current-width-dot').style.cssText=`--width-dot:${Math.max(3,Math.min(17,size))}px;background:${tool==='eraser'?'#8b8e83':colour}`;
    document.querySelectorAll('[data-width]').forEach(button=>button.setAttribute('aria-pressed',String(Math.abs(Number(button.dataset.width)-size)<.125)));
    const preview=$('#stroke-preview');preview.setAttribute('stroke',tool==='eraser'?'#92958a':colour);preview.setAttribute('stroke-width',Math.min(size,48));
    preview.setAttribute('stroke-linecap',tool==='highlighter'?'butt':'round');preview.setAttribute('opacity',tool==='highlighter'?'.32':tool==='pencil'?'.56':tool==='eraser'?'.45':'.95');
    preview.setAttribute('stroke-dasharray',tool==='pencil'?'.6 .5':'none');
  }
  function selectTool(next){
    tool=next;const erasing=tool==='eraser';if(!erasing)lastInkTool=tool;
    $('#pen-tool').classList.toggle('selected',!erasing);$('#pen-tool').setAttribute('aria-pressed',String(!erasing));
    $('#eraser-tool').classList.toggle('selected',erasing);$('#eraser-tool').setAttribute('aria-pressed',String(erasing));
    $('#active-tool-name').textContent=definitions[lastInkTool].name;
    $('#active-tool-icon').innerHTML=`<path d="${definitions[lastInkTool].icon}"/>`;
    $('#pen-tool').setAttribute('aria-label',`Drawing tool: ${definitions[lastInkTool].name}`);
    $('#tool-description').textContent=definitions[lastInkTool].description;
    document.querySelectorAll('[data-drawing-tool]').forEach(button=>{const selected=button.dataset.drawingTool===lastInkTool;button.setAttribute('aria-checked',String(selected));button.tabIndex=selected?0:-1;});
    $('#ink-color').disabled=erasing;$('#ink-color').value=colours[erasing?lastInkTool:tool];
    canvas.dataset.tool=tool;
    $('#width-presets').innerHTML=definitions[tool].presets.map(size=>`<button type="button" class="width-preset" data-width="${size}" aria-label="${format(size)} px" aria-pressed="false"><span style="width:${Math.max(3,size/definitions[tool].max*24)}px;height:${Math.max(3,size/definitions[tool].max*24)}px"></span></button>`).join('');
    updateWidth();
  }
  options.addEventListener('click',event=>{const button=event.target.closest('[data-drawing-tool]');if(!button)return;selectTool(button.dataset.drawingTool);closePopovers(true);});
  options.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();const index=inkTools.indexOf(lastInkTool);
    const next=event.key==='Home'?0:event.key==='End'?3:(index+(event.key==='ArrowRight'?1:3))%4;
    selectTool(inkTools[next]);$(`[data-drawing-tool="${inkTools[next]}"]`).focus();
  });
  $('#pen-tool').addEventListener('click',()=>{if(tool==='eraser')selectTool(lastInkTool);togglePopover('tools');});
  $('#eraser-tool').addEventListener('click',()=>{closePopovers();selectTool('eraser');});
  $('#width-toggle').addEventListener('click',()=>togglePopover('width'));
  $('#width-presets').addEventListener('click',event=>{const button=event.target.closest('[data-width]');if(button){sizes[tool]=Number(button.dataset.width);updateWidth();}});
  $('#pen-size').addEventListener('input',event=>{sizes[tool]=Number(event.target.value);updateWidth();});
  $('#ink-color').addEventListener('input',event=>{if(tool!=='eraser'){colours[tool]=event.target.value;updateWidth();}});
  document.querySelectorAll('.close-popover').forEach(button=>button.addEventListener('click',()=>closePopovers(true)));
  document.addEventListener('keydown',()=>$('.drawing-toolbar').classList.add('keyboard-input'),{capture:true});
  document.addEventListener('pointerdown',()=>$('.drawing-toolbar').classList.remove('keyboard-input'),{capture:true});
  document.addEventListener('pointerdown',event=>{if(activePopover&&!event.target.closest('.drawing-toolbar'))closePopovers();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&activePopover){event.preventDefault();closePopovers(true);}});

  function pencilTexture(colour){
    if(pencilPatterns.has(colour))return pencilPatterns.get(colour);
    const tile=document.createElement('canvas');tile.width=24;tile.height=24;const grain=tile.getContext('2d');
    grain.fillStyle=colour;grain.globalAlpha=.19;grain.fillRect(0,0,24,24);
    let seed=271;
    const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    for(let i=0;i<240;i++){grain.globalAlpha=.25+random()*.6;grain.fillRect(random()*24,random()*24,.4+random()*1.2,.4+random()*.9);}
    const pattern=ctx.createPattern(tile,'repeat');if(pencilPatterns.size>24)pencilPatterns.delete(pencilPatterns.keys().next().value);pencilPatterns.set(colour,pattern);return pattern;
  }
  function drawStroke(stroke,context=ctx){
    if(!stroke.points.length)return;
    context.save();
    context.globalCompositeOperation=stroke.tool==='eraser'?'destination-out':stroke.tool==='highlighter'?'multiply':'source-over';
    context.globalAlpha=stroke.tool==='highlighter'?.3:stroke.tool==='marker'?.9:1;
    const ink=stroke.tool==='pencil'?pencilTexture(stroke.colour):stroke.colour;
    context.strokeStyle=ink;context.fillStyle=ink;context.lineWidth=stroke.size;context.lineCap=stroke.tool==='highlighter'?'butt':'round';context.lineJoin='round';
    const points=stroke.points.map(p=>({x:p.x*cssWidth,y:p.y*cssHeight}));
    if(points.length===1){const p=points[0];if(stroke.tool==='highlighter')context.fillRect(p.x-stroke.size/2,p.y-stroke.size/2,stroke.size,stroke.size);else{context.beginPath();context.arc(p.x,p.y,stroke.size/2,0,Math.PI*2);context.fill();}}
    else{
      context.beginPath();context.moveTo(points[0].x,points[0].y);
      for(let i=1;i<points.length-1;i++){const p=points[i],next=points[i+1];context.quadraticCurveTo(p.x,p.y,(p.x+next.x)/2,(p.y+next.y)/2);}
      const last=points.at(-1);context.lineTo(last.x,last.y);context.stroke();
    }
    context.restore();
  }
  function redraw(){
    ctx.clearRect(0,0,cssWidth,cssHeight);if(committed.width&&committed.height)ctx.drawImage(committed,0,0,cssWidth,cssHeight);if(current)drawStroke(current);
    $('.canvas-invitation').classList.toggle('hidden',strokes.length>0||!!current);$('#undo').disabled=strokes.length===0;
    $('#capture-doodle').disabled=captureBusy||!strokes.some(stroke=>stroke.tool!=='eraser');
  }
  function rebuild(){committedContext.clearRect(0,0,cssWidth,cssHeight);strokes.forEach(stroke=>drawStroke(stroke,committedContext));redraw();}
  function resizeCanvas(){
    cssWidth=wrap.clientWidth;cssHeight=wrap.clientHeight;const ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=committed.width=Math.round(cssWidth*ratio);canvas.height=committed.height=Math.round(cssHeight*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);committedContext.setTransform(ratio,0,0,ratio,0,0);rebuild();
  }
  new ResizeObserver(resizeCanvas).observe(wrap);
  function point(event){const r=canvas.getBoundingClientRect();return{x:(event.clientX-r.left)/r.width,y:(event.clientY-r.top)/r.height};}
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0||!event.isPrimary)return;event.preventDefault();closePopovers();canvas.setPointerCapture(event.pointerId);
    current={tool,colour:colours[tool],size:sizes[tool],points:[point(event)]};redraw();
  });
  let drawingFrame=0;
  canvas.addEventListener('pointermove',event=>{
    if(!current||!canvas.hasPointerCapture(event.pointerId))return;
    const events=event.getCoalescedEvents?.();(events?.length?events:[event]).forEach(sample=>current.points.push(point(sample)));
    if(!drawingFrame)drawingFrame=requestAnimationFrame(()=>{drawingFrame=0;redraw();});
  });
  function finish(event){
    if(!current)return;cancelAnimationFrame(drawingFrame);drawingFrame=0;
    strokes.push(current);drawStroke(current,committedContext);current=null;
    if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);redraw();
  }
  canvas.addEventListener('pointerup',finish);canvas.addEventListener('pointercancel',finish);canvas.addEventListener('lostpointercapture',finish);
  $('#paper-style').addEventListener('change',event=>{wrap.classList.remove('ruled','dots');if(event.target.value!=='plain')wrap.classList.add(event.target.value);});
  function undo(){strokes.pop();rebuild();$('#status').textContent='Last stroke undone.';}
  $('#undo').addEventListener('click',undo);
  $('#clear').addEventListener('click',()=>{strokes=[];current=null;rebuild();$('#status').textContent='Canvas cleared. Start something new.';});
  document.addEventListener('keydown',event=>{if((event.ctrlKey||event.metaKey)&&event.key==='z'&&document.activeElement?.closest('.drawing-window')){event.preventDefault();undo();}});
  // Snapshot only this transparent ink canvas; the page and other visitors'
  // drawings never leave this browser. Composite paper before the ink so eraser
  // marks stay white and translucent highlighter keeps its intended appearance.
  const polaroidMascot=new Image();
  async function polaroidSnapshot(){
    // Decode the same-origin transparent mascot before exporting so every saved
    // PNG includes it, even on a first visit with an empty browser cache.
    if(!polaroidMascot.src)polaroidMascot.src='assets/mascot.webp';
    await polaroidMascot.decode();
    const photo=Math.min(1200,Math.max(640,canvas.width));
    const border=Math.round(photo*.055),caption=Math.round(photo*.19);
    const image=document.createElement('canvas');image.width=photo+border*2;image.height=photo+border+caption;
    const g=image.getContext('2d');
    g.fillStyle='#111110';g.fillRect(0,0,image.width,image.height);
    g.save();g.translate(border,border);g.fillStyle='#ffffff';g.fillRect(0,0,photo,photo);
    const scale=photo/cssWidth,paper=$('#paper-style').value;
    if(paper==='ruled'){
      g.strokeStyle='#dedfe5';g.lineWidth=Math.max(.7,scale);
      for(let y=31.5*scale;y<photo;y+=32*scale){g.beginPath();g.moveTo(0,y);g.lineTo(photo,y);g.stroke();}
    }else if(paper==='dots'){
      g.fillStyle='#d2d0c6';
      for(let y=12*scale;y<photo;y+=24*scale)for(let x=12*scale;x<photo;x+=24*scale){g.beginPath();g.arc(x,y,Math.max(.7,scale),0,Math.PI*2);g.fill();}
    }
    g.drawImage(canvas,0,0,photo,photo);g.restore();
    g.strokeStyle='#393934';g.lineWidth=1;g.strokeRect(border-.5,border-.5,photo+1,photo+1);
    const footerTop=border+photo,mascotHeight=caption*.88;
    const mascotWidth=mascotHeight*polaroidMascot.naturalWidth/polaroidMascot.naturalHeight;
    g.drawImage(polaroidMascot,image.width-border-mascotWidth,footerTop+(caption-mascotHeight)/2,mascotWidth,mascotHeight);
    g.fillStyle='#fffdf6';g.textAlign='left';g.textBaseline='middle';
    g.font=`${Math.round(photo*.066)}px Caveat, cursive`;
    g.fillText('made by me',border,footerTop+caption*.52,photo-mascotWidth-border);
    return image;
  }
  function resetCaptureFeedback(){
    clearTimeout(captureTimer);wrap.classList.remove('camera-flash');
    const preview=$('.capture-preview');preview.hidden=true;preview.classList.remove('developing');preview.querySelector('img').removeAttribute('src');
  }
  const captureButton=$('#capture-doodle'),download=$('#capture-download');
  let signupPending=false;
  captureButton.addEventListener('click',async()=>{
    if(captureBusy||captureButton.disabled||signupPending)return;
    signupPending=true;let allowed=false;
    try{allowed=!!(await window.DoodleDispatch?.requireSignup());}finally{signupPending=false;}
    if(!allowed||captureButton.disabled)return;
    closePopovers();resetCaptureFeedback();captureBusy=true;captureButton.disabled=true;
    const generation=++captureGeneration;
    const result=$('.capture-result'),message=$('#capture-status');result.hidden=false;download.hidden=true;
    message.textContent='Framing your little masterpiece…';
    // Brief, local camera feedback only. Reduced motion skips the flash.
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)wrap.classList.add('camera-flash');
    try{
      const snapshot=await polaroidSnapshot();
      if(generation!==captureGeneration)return;
      snapshot.toBlob(blob=>{
        if(generation!==captureGeneration)return;
        captureBusy=false;redraw();
        if(!blob){resetCaptureFeedback();message.textContent='The photo could not be created. Please try again.';return;}
        if(captureURL)URL.revokeObjectURL(captureURL);
        captureURL=URL.createObjectURL(blob);
        const filename=`my-doodle-polaroid-${new Date().toISOString().replace(/[:.]/g,'-')}.png`;
        download.href=captureURL;download.download=filename;download.hidden=false;
        const preview=$('.capture-preview');preview.querySelector('img').src=captureURL;preview.hidden=false;preview.classList.add('developing');
        download.click();
        message.textContent='Your Polaroid is ready. Check your downloads, or tap below to save it.';
        captureTimer=setTimeout(resetCaptureFeedback,2200);
      },'image/png');
    }catch(error){if(generation!==captureGeneration)return;captureBusy=false;redraw();resetCaptureFeedback();message.textContent='The photo could not be created. Please try again.';}
  });
  function clearCapture(){
    captureGeneration++;captureBusy=false;resetCaptureFeedback();
    if(captureURL)URL.revokeObjectURL(captureURL);captureURL='';download.removeAttribute('href');download.hidden=true;$('.capture-result').hidden=true;
  }
  addEventListener('pagehide',()=>{clearCapture();cancelAnimationFrame(drawingFrame);strokes=[];current=null;rebuild();closePopovers();});
  selectTool('pen');
})();

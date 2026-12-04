(() => {
  'use strict';
  const $=selector=>document.querySelector(selector);
  const ns='http://www.w3.org/2000/svg';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const params=new URLSearchParams(location.search);
  const smallDevice=innerWidth<700 || (navigator.hardwareConcurrency||8)<=4;
  const lite=params.get('motion')==='lite'||(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4||navigator.connection?.saveData;
  const staticMotion=()=>reduced.matches||params.get('motion')==='reduce';
  const maxActive=lite?100:smallDevice?160:240;
  let activeBudget=maxActive,frameInterval=lite?30:15;
  document.documentElement.classList.toggle('motion-lite',Boolean(lite));
  heroStatsSetup();
  function heroStatsSetup(){document.documentElement.dataset.motionQuality=lite?'lite':smallDevice?'compact':'full';}
  const spriteCache=new Map();
  function getSprites(isDark){
    if(spriteCache.has(isDark))return spriteCache.get(isDark);
    const shape=new Path2D(maple),vein=new Path2D(veins);
    const result=leafColours.map(colour=>{const c=document.createElement('canvas');c.width=90;c.height=90;const g=c.getContext('2d');g.translate(45,48);g.scale(1.3,1.3);if(isDark){g.shadowColor='#ffd500';g.shadowBlur=4;}g.fillStyle=colour;g.strokeStyle='#ae7d20';g.lineWidth=.7;g.fill(shape);g.stroke(shape);g.shadowBlur=0;g.strokeStyle='rgba(130,85,12,.55)';g.lineWidth=.6;g.stroke(vein);return c;});spriteCache.set(isDark,result);return result;
  }
  let seed=378;
  const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const leafColours=['#ffd500','#ffdc2e','#ffe761','#e6b400','#e69b00','#ffea76','#edb51a'];
  // Lobed maple silhouette and its branching vein structure are shared by the tree and physics sprites.
  const maple='M0 18 L-2 8 -12 11 -9 5 -20 2 -15-2 -23-11 -12-9 -13-19 -6-14 0-28 6-14 13-19 12-9 23-11 15-2 20 2 9 5 12 11 2 8 1 18Z';
  const veins='M0 16V-23M0 3-15-7M0 3 15-7M0-4-9-14M0-4 9-14';
  function svg(tag,attrs,parent){const node=document.createElementNS(ns,tag);for(const [key,value]of Object.entries(attrs))node.setAttribute(key,value);parent.append(node);return node;}
  const hero=$('#home'),art=$('.hero-art'),person=$('.mascot-wrap'),pencil=$('.flying-pencil'),tree=$('.tree');
  const branches=$('#tree-branches'),foliage=$('#tree-leaves');
  const defs=tree.querySelector('defs');
  const leafSymbol=svg('g',{id:'maple-leaf'},defs);
  svg('path',{d:maple,fill:'currentColor',stroke:'#b77916','stroke-width':'.6','stroke-linejoin':'round'},leafSymbol);
  svg('path',{d:veins,fill:'none',stroke:'#9f701e','stroke-width':'.65',opacity:'.65','stroke-linecap':'round'},leafSymbol);
  const gradients=[['#866327','#c29235'],['#a27524','#d5a343']];
  gradients.forEach(([a,b],i)=>{const grad=svg('linearGradient',{id:`bonsai-bark-${i}`,x1:'0',y1:'0',x2:'1',y2:'0'},defs);svg('stop',{offset:'0','stop-color':a},grad);svg('stop',{offset:'.55','stop-color':b},grad);svg('stop',{offset:'1','stop-color':a},grad);});
  let target={},introFrame=0,introRunning=false,hasGrown=false,growthTimer=0;
  let breezeSource={left:0,right:1,top:0,bottom:1},treeCacheKey='';
  function restingGeometry(){
    const h=hero.getBoundingClientRect(),r=person.getBoundingClientRect();
    return {x:r.left-h.left+r.width*.75,y:r.top-h.top+r.height*.055,width:r.width*.22,height:r.height*.89};
  }
  function plantTree(animate=false){
    const treeStarted=performance.now();
    const a=art.getBoundingClientRect(),h=hero.getBoundingClientRect();target=restingGeometry();
    const rootX=target.x-(a.left-h.left),rootY=target.y-(a.top-h.top)+8;
    const spread=Math.min(a.width*.47,290),height=Math.max(155,Math.min(rootY-14,a.height*.48));
    const rightSpread=Math.min(.62,Math.max(.2,(a.width-rootX-18)/(spread*1.2)));
    breezeSource={left:a.left-h.left+rootX-spread*.9,right:a.left-h.left+rootX+spread*rightSpread*.9,top:a.top-h.top+rootY-height*.92,bottom:a.top-h.top+rootY-height*.42};
    const key=[Math.round(a.width),Math.round(a.height),Math.round(rootX),Math.round(rootY),document.documentElement.dataset.theme].join(':');
    tree.classList.toggle('tree-growing',animate&&!staticMotion());tree.style.visibility=animate||hasGrown?'visible':'hidden';
    if(key===treeCacheKey)return;
    treeCacheKey=key;
    tree.setAttribute('viewBox',`0 0 ${a.width} ${a.height}`);branches.replaceChildren();foliage.replaceChildren();
    seed=378;
    const branchList=[],twigPaths=[];
    function limb(points,width,depth){
      const p=points.map(([x,y])=>[rootX+x*spread*(x>0?rightSpread:1.05),rootY+y*height]);
      const d=`M${p[0]} C${p[1]} ${p[2]} ${p[3]}`;
      if(depth===3){twigPaths.push(d);return p[3];}
      const node=svg('path',{d,class:'bonsai-branch','stroke-width':width,pathLength:1},branches);
      const length=1;node.style.cssText=`stroke:url(#bonsai-bark-${depth%2});--branch-length:${length};--growth-delay:${depth*.22}s;stroke-dasharray:${length};`;
      // A thin, offset bark stroke gives each thick limb a little texture.
      const highlight=svg('path',{d,class:'bark-highlight','stroke-width':Math.max(.8,width*.07),transform:'translate(-2 -1)',pathLength:1},branches);
      highlight.style.cssText=`--branch-length:${length};--growth-delay:${depth*.22}s;stroke-dasharray:${length};`;
      branchList.push({node,length});return p[3];
    }
    const scale=clamp(a.width/650,.58,1.1);
    limb([[0,0],[-.16,-.14],[.10,-.45],[-.09,-.76]],23*scale,0);
    limb([[-.07,-.27],[-.20,-.53],[-.65,-.30],[-.94,-.55]],17*scale,1);
    limb([[-.06,-.38],[.22,-.45],[.54,-.27],[.92,-.55]],16*scale,1);
    limb([[-.07,-.56],[-.28,-.73],[-.38,-.60],[-.64,-.89]],12*scale,2);
    limb([[-.09,-.62],[.17,-.75],[.45,-.65],[.58,-.94]],12*scale,2);
    limb([[-.09,-.66],[.04,-.84],[-.20,-.87],[-.06,-1.05]],12*scale,2);
    limb([[-.42,-.46],[-.45,-.65],[-.66,-.58],[-.77,-.78]],8*scale,2);
    limb([[.38,-.42],[.55,-.58],[.78,-.48],[.85,-.73]],8*scale,2);
    // Overlapping rounded crowns form one soft canopy instead of separate branch-end tufts.
    const crowns=[[-.94,-.56,.28],[-.90,-.77,.29],[-.69,-.91,.30],[-.42,-.96,.31],[-.12,-1.00,.30],[.20,-.95,.30],[.53,-.85,.31],[.80,-.69,.31],[.86,-.49,.29],[.52,-.45,.31],[.17,-.49,.31],[-.19,-.49,.31],[-.54,-.49,.31],[-.73,-.67,.30],[-.37,-.74,.33],[.06,-.77,.33],[.46,-.69,.31],[-.52,-.35,.23],[.16,-.33,.23]];
    // Rasterize the detailed foliage once. The browser animates one bitmap,
    // rather than repainting thousands of SVG leaf instances on every frame.
    const ratio=lite?1:1.4,margin=85,canopy=document.createElement('canvas');
    canopy.width=Math.ceil((a.width+margin*2)*ratio);canopy.height=Math.ceil((a.height+margin*2)*ratio);
    const g=canopy.getContext('2d');g.scale(ratio,ratio);g.translate(margin,margin);
    const canopySprites=getSprites(document.documentElement.dataset.theme==='dark');
    crowns.forEach(([cx,cy,radius],index)=>{
      for(let j=0;j<6;j++){
        const ex=cx+(random()-.5)*.42,ey=cy+(random()-.5)*.22;
        limb([[cx*.72,cy*.8],[cx*.85,cy*.91],[ex-.05,ey+.03],[ex,ey]],(3+random()*2)*scale,3);
      }

      const centreX=rootX+cx*spread*(cx>0?rightSpread:1.05),centreY=rootY+cy*height;
      g.save();g.translate(centreX,centreY);g.scale(radius*spread*(cx>0?rightSpread:1.05)*1.03,radius*height*.85);const wash=g.createRadialGradient(0,0,0,0,0,1);wash.addColorStop(0,'#ffdc2e4d');wash.addColorStop(1,'#ffdc2e00');g.fillStyle=wash;g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fill();g.restore();
      const count=a.width<450?52:90;
      for(let i=0;i<count;i++){
        const angle=random()*Math.PI*2,distance=Math.sqrt(random());
        const localX=cx+Math.cos(angle)*radius*distance;
        const x=rootX+localX*spread*(localX>0?rightSpread:1.05),y=rootY+(cy+Math.sin(angle)*radius*.80*distance)*height;
        const size=(.29+random()*.20)*scale;
        const leafAngle=(-85+random()*170)*Math.PI/180,colour=Math.floor(random()*leafColours.length),alpha=.82+random()*.18,px=90*size/1.3;
        g.save();g.translate(x,y);g.rotate(leafAngle);g.globalAlpha=alpha;g.drawImage(canopySprites[colour],-px*.5,-px*48/90,px,px);g.restore();
      }
    });
    svg('path',{d:twigPaths.join(' '),class:'bonsai-branch twig-static','stroke-width':4*scale,style:'stroke:url(#bonsai-bark-1)'},branches);
    tree.dataset.buildMs=(performance.now()-treeStarted).toFixed(2);
    const canopyGroup=svg('g',{class:'maple-cluster',style:'--leaf-delay:.55s;transform-origin:'+rootX+'px '+rootY+'px'},foliage);
    svg('image',{href:canopy.toDataURL('image/png'),x:-margin,y:-margin,width:a.width+margin*2,height:a.height+margin*2},canopyGroup);
    tree.classList.toggle('tree-growing',animate&&!staticMotion());
    tree.style.visibility=animate||hasGrown?'visible':'hidden';
  }
  function dockPencil(){
    person.insertBefore(pencil,person.firstChild);pencil.removeAttribute('style');
  }
  function growTree(){clearTimeout(growthTimer);hasGrown=true;plantTree(true);growthTimer=setTimeout(()=>{tree.classList.remove('tree-growing');startLeaves();},2250);}
  const mask=$('#brush-reveal-shape'),scene=$('.hero-scene'),nav=$('.glass-nav');
  const sweepPath=svg('path',{id:'pencil-sweep-path'},$('.scene-defs defs'));
  const navClip=svg('clipPath',{id:'nav-brush-reveal',clipPathUnits:'userSpaceOnUse'},$('.scene-defs defs'));
  const navClipUse=svg('use',{href:'#brush-reveal-shape'},navClip);
  let routeVertices=[];
  function capsule(a,b,r){const dx=b.x-a.x,dy=b.y-a.y,n=Math.max(1,Math.hypot(dx,dy)),x=-dy/n*r,y=dx/n*r;return `M${a.x+x} ${a.y+y}L${b.x+x} ${b.y+y}A${r} ${r} 0 0 0 ${b.x-x} ${b.y-y}L${a.x-x} ${a.y-y}A${r} ${r} 0 0 0 ${a.x+x} ${a.y+y}Z`;}
  function sketchRoute(w,h,radius){
    const passes=Math.ceil(h/(radius*.88));
    const points=Array.from({length:passes+1},(_,i)=>({x:i%2?w+radius*.12:-radius*.12,y:-radius*.24+(h+radius*.48)*i/passes}));
    routeVertices=points;
    let d=`M ${points[0].x} ${points[0].y}`;
    const approach=(from,to,f)=>({x:from.x+(to.x-from.x)*f,y:from.y+(to.y-from.y)*f});
    for(let i=1;i<points.length-1;i++){
      const before=approach(points[i],points[i-1],.055),after=approach(points[i],points[i+1],.055);
      d+=` L ${before.x} ${before.y} Q ${points[i].x} ${points[i].y} ${after.x} ${after.y}`;
    }
    d+=` L ${points.at(-1).x} ${points.at(-1).y}`;
    sweepPath.setAttribute('d',d);return sweepPath.getTotalLength();
  }
  function playIntro(){
    clearTimeout(growthTimer);cancelAnimationFrame(introFrame);introRunning=true;hasGrown=false;tree.style.visibility='hidden';
    stopLeaves();hero.classList.add('intro-running');hero.append(pencil);
    const rect=hero.getBoundingClientRect(),w=rect.width,h=rect.height;
    target=restingGeometry();pencil.style.width=`${target.width}px`;pencil.style.height=`${target.height}px`;pencil.style.opacity='1';
    const radius=Math.min(w*.19,120),routeLength=sketchRoute(w,h,radius);
    const sampleCount=Math.ceil(routeLength/18);
    const samples=Array.from({length:sampleCount+1},(_,i)=>sweepPath.getPointAtLength(i/sampleCount*routeLength));
    const prefixes=[''];for(let i=1;i<routeVertices.length;i++)prefixes.push(prefixes[i-1]+capsule(routeVertices[i-1],routeVertices[i],radius));
    function pointAt(t){const f=clamp(t,0,1)*sampleCount,i=Math.min(sampleCount-1,Math.floor(f)),mix=f-i;return{x:samples[i].x+(samples[i+1].x-samples[i].x)*mix,y:samples[i].y+(samples[i+1].y-samples[i].y)*mix};}
    mask.setAttribute('d','M0 0Z');scene.style.clipPath='url(#brush-reveal)';
    document.documentElement.classList.add('scene-ready');
    const navBounds=nav.getBoundingClientRect();navClipUse.setAttribute('transform',`translate(${-navBounds.left} ${-navBounds.top})`);
    nav.style.clipPath='url(#nav-brush-reveal)';
    const duration=clamp(routeLength/3,2800,3700),settleDuration=780,started=performance.now();
    let lastPoint=samples[0],lastRotation=-38,lastIntroDraw=-Infinity;
    function position(point,rotation,scale){pencil.style.transform=`translate3d(${point.x-target.width/2}px,${point.y-target.height}px,0) rotate(${rotation}deg) scale(${scale})`;}
    function tick(now){
      if(now-lastIntroDraw<(lite?30:15)){introFrame=requestAnimationFrame(tick);return;}
      lastIntroDraw=now;
      const elapsed=Math.max(0,now-started);
      if(elapsed<duration){
        const t=elapsed/duration,point=pointAt(t),segment=Math.min(routeVertices.length-2,Math.floor(t*(routeVertices.length-1)));
        mask.setAttribute('d',prefixes[segment]+capsule(routeVertices[segment],point,radius));
        const ahead=pointAt(t+.001),behind=pointAt(t-.001);
        const dx=ahead.x-behind.x,dy=ahead.y-behind.y;
        lastRotation=-38*dx/Math.max(1,Math.hypot(dx,dy))-110*clamp(1-point.y/(radius*1.2),0,1);
        position(point,lastRotation,.43);
        lastPoint={x:point.x,y:point.y};
      }else if(elapsed<duration+settleDuration){
        scene.style.clipPath='none';nav.style.clipPath='none';
        const t=(elapsed-duration)/settleDuration,e=1-Math.pow(1-t,3);
        const dest={x:target.x,y:target.y+target.height};
        const point={x:lastPoint.x+(dest.x-lastPoint.x)*e,y:lastPoint.y+(dest.y-lastPoint.y)*e-Math.sin(e*Math.PI)*h*.25};
        position(point,lastRotation*(1-e),.43+.57*e);
      }else{
        dockPencil();scene.style.clipPath='none';nav.style.clipPath='none';hero.classList.remove('intro-running');introRunning=false;growTree();return;
      }
      introFrame=requestAnimationFrame(tick);
    }
    introFrame=requestAnimationFrame(tick);
  }
  function finishIntro(){clearTimeout(growthTimer);cancelAnimationFrame(introFrame);introRunning=false;scene.style.clipPath='none';nav.style.clipPath='none';hero.classList.remove('intro-running');document.documentElement.classList.add('scene-ready');hasGrown=true;dockPencil();plantTree();startLeaves();}
  function returnToIntro(){
    history.replaceState(null,'','#home');window.scrollTo({top:0,behavior:'instant'});
    requestAnimationFrame(()=>{window.scrollTo({top:0,behavior:'instant'});staticMotion()?finishIntro():playIntro();});
  }
  $('.replay-intro').addEventListener('click',returnToIntro);
  addEventListener('doodle:home',returnToIntro);
  document.querySelectorAll('.nav-links a').forEach(link=>link.addEventListener('click',()=>{if(introRunning&&link.hash!=='#home')finishIntro();}));
  // Use the user's actual doodle sheets in softly feathered collages.
  const doodleAssets=['assets/doodle-city.webp','assets/doodle-play.webp','assets/doodle-space.webp'];
  function panel(parent,src,style){const img=document.createElement('img');img.className='doodle-panel';img.src=src;img.alt='';img.loading='lazy';img.decoding='async';img.draggable=false;img.style.cssText=style;parent.append(img);}
  for(let i=0;i<15;i++){
    const x=i%3===0?'-5%':i%3===1?'62%':'29%';
    panel($('.background-doodles'),doodleAssets[i%3],`left:${x};top:${i*6.6}%;transform:rotate(${(i%2?1:-1)*(5+i%4*3)}deg)`);
  }
  for(let i=0;i<8;i++)panel($('.studio-doodles'),doodleAssets[i%3],`left:${i%2?'70%':'-13%'};top:${Math.floor(i/2)*25-8}%;transform:rotate(${i%2?9:-9}deg)`);
  // Canvas physics keeps hundreds of detailed leaves out of the DOM.
  const pile=$('#leaf-pile'),ctx=pile.getContext('2d'),playground=$('.leaf-playground');
  let width=1,height=210,dpr=1,leaves=[],sprites=[],raf=0,visible=true,startedLeaves=false,lastTime=0,lastDraw=0;
  let held=[],pointer=null,previousPointer=null,lastPointerTime=0,dark=false,activePointer=null;
  function makeSprites(){dark=document.documentElement.dataset.theme==='dark';sprites=getSprites(dark);}
  // The repeating breeze belongs to the landing scene and is clipped by its edges.
  const windCanvas=document.createElement('canvas');windCanvas.id='wind-leaves';windCanvas.setAttribute('aria-hidden','true');hero.append(windCanvas);
  const windContext=windCanvas.getContext('2d');
  let windWidth=1,windHeight=1,windFrame=0,windLast=0,windDraw=0,windParticles=[];
  function resizeWind(){
    windWidth=windCanvas.clientWidth;windHeight=windCanvas.clientHeight;
    const ratio=lite?.75:1;windCanvas.width=Math.round(windWidth*ratio);windCanvas.height=Math.round(windHeight*ratio);windContext.setTransform(ratio,0,0,ratio,0,0);
    const count=lite?8:smallDevice?10:14;
    const fraction=value=>value-Math.floor(value);
    windParticles=Array.from({length:count},(_,i)=>({source:fraction(i*.618),sourceY:fraction(i*.382+.2),phase:i/count,duration:8.5+(i%5)*.7,drift:.33+fraction(i*.381)*.24,size:7+(i%5)*1.3,colour:i%leafColours.length,flutter:.8+(i%4)*.17}));
    wakeWind();
  }
  function wakeWind(){if(!windFrame&&visible&&startedLeaves&&!document.hidden&&!staticMotion()){windLast=0;windFrame=requestAnimationFrame(moveWind);}}
  function pauseWind(){cancelAnimationFrame(windFrame);windFrame=0;windContext.clearRect(0,0,windWidth,windHeight);}
  function moveWind(time){
    windFrame=0;if(!visible||!startedLeaves||document.hidden||staticMotion())return;
    if(time-windDraw<32){windFrame=requestAnimationFrame(moveWind);return;}
    windLast=time;windDraw=time;
    const t=time/1000;windContext.clearRect(0,0,windWidth,windHeight);
    for(const leaf of windParticles){
      const progress=(t/leaf.duration+leaf.phase)%1;
      const startX=breezeSource.left+(breezeSource.right-breezeSource.left)*leaf.source;
      const startY=breezeSource.top+(breezeSource.bottom-breezeSource.top)*leaf.sourceY;
      const wave=Math.sin(progress*Math.PI*3+leaf.phase*Math.PI*2)*18;
      const x=startX-windWidth*leaf.drift*progress+wave;
      const y=startY+(windHeight-15-startY)*progress;
      const angle=-.45+progress*2.8+Math.sin(progress*Math.PI*4+leaf.phase)*.32;
      windContext.save();windContext.translate(x,y);windContext.rotate(angle);
      windContext.scale(.6+.4*Math.abs(Math.sin(progress*Math.PI*5+leaf.flutter)),1);
      windContext.globalAlpha=Math.min(1,progress/.08,(1-progress)/.12)*.78;
      windContext.drawImage(sprites[leaf.colour],-leaf.size,-leaf.size,leaf.size*2,leaf.size*2);windContext.restore();
    }
    windFrame=requestAnimationFrame(moveWind);
  }
  new ResizeObserver(resizeWind).observe(windCanvas);
  const basePile=document.createElement('canvas');basePile.id='leaf-rest';basePile.setAttribute('aria-hidden','true');hero.append(basePile);
  const baseContext=basePile.getContext('2d');
  const pileBaseCount=smallDevice?300:480;
  const movingLeaves=new Set();
  let cacheDirty=true,layoutDirty=true,lastCacheBuild=0,cacheTop=0,pendingPointer=null,previousBounds=null,slowFrames=0;
  const dirtyTiles=new Set();const tileWidth=128;let spatialColumns=[];
  function floorAt(x){return height-(smallDevice?112:132)+Math.sin(x/width*Math.PI*3)*7+Math.sin(x/width*Math.PI*7)*4;}
  function paintLeaf(context,leaf){context.save();context.translate(leaf.x,leaf.y);context.rotate(leaf.angle);context.globalAlpha=.97;context.drawImage(sprites[leaf.colour],-leaf.size,-leaf.size,leaf.size*2,leaf.size*2);context.restore();}
  // Pack sleeping leaves into supported layers instead of flattening every
  // returning leaf onto the same line. The particle population stays constant.
  let pileDepths=[];
  function stackRestingLeaves(){
    const columns=Math.max(1,Math.ceil(width/28)),cellWidth=width/columns;
    const buckets=Array.from({length:columns},()=>[]);
    for(const leaf of leaves)if(leaf.rest){
      leaf.x=clamp(leaf.x,6,width-6);
      buckets[Math.min(columns-1,Math.floor(leaf.x/cellWidth))].push(leaf);
    }
    const total=buckets.reduce((sum,bucket)=>sum+bucket.length,0);
    const capacity=Math.max(1,Math.ceil(total/columns*1.4));
    // A large throw can bunch leaves at an edge. Let the excess spill into
    // neighbouring space rather than hiding an entire handful off-canvas.
    buckets.forEach((bucket,i)=>{
      while(bucket.length>capacity){
        let nearest=-1;
        for(let distance=1;distance<columns&&nearest<0;distance++){
          for(const j of [i-distance,i+distance])if(j>=0&&j<columns&&buckets[j].length<capacity){nearest=j;break;}
        }
        if(nearest<0)break;
        const leaf=bucket.pop();leaf.x=(nearest+.25+random()*.5)*cellWidth;buckets[nearest].push(leaf);
      }
    });
    // Once a throw settles, redistribute excess into depleted neighbours.
    // Keep the same particles: no leaves disappear and no permanent gap remains.
    if(movingLeaves.size<5){
      const minimum=Math.floor(total/columns*.78);
      buckets.forEach((bucket,i)=>{
        while(bucket.length<minimum){
          let donor=-1;
          for(let distance=1;distance<columns&&donor<0;distance++)for(const j of [i-distance,i+distance]){
            if(j>=0&&j<columns&&buckets[j].length>minimum+1){donor=j;break;}
          }
          if(donor<0)break;
          const leaf=buckets[donor].pop();leaf.x=(i+.2+random()*.6)*cellWidth;bucket.push(leaf);
        }
      });
    }
    const spacing=Math.min(16,155/Math.max(1,...buckets.map(bucket=>bucket.length)));
    spatialColumns=buckets;
    pileDepths=buckets.map((bucket,i)=>bucket.length*spacing*(.9+.065*Math.sin(i/columns*Math.PI*3)+.035*Math.sin(i/columns*Math.PI*7)));
    buckets.forEach((bucket,i)=>{
      const localSpacing=pileDepths[i]/Math.max(1,bucket.length);
      bucket.sort((a,b)=>b.y-a.y);
      bucket.forEach((leaf,level)=>{leaf.y=height-5-level*localSpacing+Math.sin(leaf.x*.045)*2;});
    });
    pile.dataset.restingLeaves=String(total);pile.dataset.pileDepth=String(Math.round(Math.max(0,...pileDepths)));
  }
  function landingFloor(x,size){
    const index=Math.min(pileDepths.length-1,Math.max(0,Math.floor(x/width*pileDepths.length)));
    return height-Math.max(4,(pileDepths[index]||0)+size*.12);
  }
  function dirtyLeaf(leaf){const reach=leaf.size+4;for(let t=Math.max(0,Math.floor((leaf.x-reach)/tileWidth));t<=Math.min(Math.ceil(width/tileWidth)-1,Math.floor((leaf.x+reach)/tileWidth));t++)dirtyTiles.add(t);cacheDirty=true;}
  function buildPileBase(){
    const cacheHeight=Math.min(height,225);cacheTop=height-cacheHeight;
    const resized=basePile.width!==Math.round(width*dpr)||basePile.height!==Math.round(cacheHeight*dpr);
    if(resized){basePile.width=Math.round(width*dpr);basePile.height=Math.round(cacheHeight*dpr);basePile.style.height=cacheHeight+'px';baseContext.setTransform(dpr,0,0,dpr,0,-cacheTop*dpr);layoutDirty=true;}
    if(layoutDirty){stackRestingLeaves();dirtyTiles.clear();for(let t=0;t<Math.ceil(width/tileWidth);t++)dirtyTiles.add(t);layoutDirty=false;}
    for(const tile of dirtyTiles){const left=tile*tileWidth;baseContext.save();baseContext.beginPath();baseContext.rect(left,cacheTop,tileWidth,cacheHeight);baseContext.clip();baseContext.clearRect(left,cacheTop,tileWidth,cacheHeight);for(const leaf of leaves)if(leaf.rest&&leaf.x+leaf.size>=left&&leaf.x-leaf.size<=left+tileWidth)paintLeaf(baseContext,leaf);baseContext.restore();}
    dirtyTiles.clear();cacheDirty=false;lastCacheBuild=performance.now();
  }
  function newLeaf(x,y,settled=false){
    const size=12+random()*17;
    return{x,y,vx:0,vy:0,angle:random()*Math.PI*2,spin:(random()-.5)*.08,size,colour:Math.floor(random()*sprites.length),rest:settled,held:false,cooling:false,sleep:0,layer:(random()-.5)*30};
  }
  function activate(leaf){if(leaf.rest&&movingLeaves.size>=activeBudget)return false;if(leaf.rest){dirtyLeaf(leaf);leaf.rest=false;}leaf.cooling=false;leaf.sleep=0;movingLeaves.add(leaf);return true;}
  function seedPile(){
    leaves=[];movingLeaves.clear();held=[];
    const count=Math.round(clamp(width*(lite?.4:.55)+(smallDevice?150:180),280,lite?750:1050));
    for(let i=0;i<count;i++){const leaf=newLeaf((i+.5)/count*width,height-(i%20)*7,true);leaf.size=(smallDevice?24:23)+i%7*1.7;leaf.angle=Math.sin(i*2.39)*Math.PI;leaf.colour=i%sprites.length;leaves.push(leaf);}
    layoutDirty=true;
    pile.dataset.totalLeaves=String(leaves.length);cacheDirty=true;
  }
  function resizePile(){
    const oldWidth=width,oldHeight=height;width=pile.clientWidth;height=pile.clientHeight;dpr=Math.min(devicePixelRatio||1,lite?1:1.25);
    pile.width=Math.round(width*dpr);pile.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
    if(leaves.length){leaves.forEach(leaf=>{leaf.x=leaf.x/oldWidth*width;leaf.y+=height-oldHeight;});cacheDirty=true;layoutDirty=true;}
    else seedPile();
    buildPileBase();
    render();wake();
  }
  function render(){
    if(cacheDirty)buildPileBase();
    if(previousBounds)ctx.clearRect(previousBounds.x,previousBounds.y,previousBounds.w,previousBounds.h);
    let minX=width,minY=height,maxX=0,maxY=0;
    for(const leaf of movingLeaves){const edge=leaf.size*1.5+3;minX=Math.min(minX,leaf.x-edge);minY=Math.min(minY,leaf.y-edge);maxX=Math.max(maxX,leaf.x+edge);maxY=Math.max(maxY,leaf.y+edge);}
    previousBounds=movingLeaves.size?{x:minX,y:minY,w:maxX-minX,h:maxY-minY}:null;
    movingLeaves.forEach(leaf=>paintLeaf(ctx,leaf));
    if(pile.dataset.activeLeaves!==String(movingLeaves.size))pile.dataset.activeLeaves=String(movingLeaves.size);if(pile.dataset.pickedLeaves!==String(held.length))pile.dataset.pickedLeaves=String(held.length);
  }
  function wake(){if(!raf&&visible&&!document.hidden&&startedLeaves&&!staticMotion()){lastTime=0;raf=requestAnimationFrame(step);}}
  function stopLeaves(){startedLeaves=false;hero.classList.remove('leaves-alive');cancelAnimationFrame(raf);raf=0;pauseWind();}
  function startLeaves(){startedLeaves=true;hero.classList.add('leaves-alive');render();wake();wakeWind();}
  function step(time){
    raf=0;if(!startedLeaves||!visible||document.hidden||staticMotion())return;
    if(time-lastDraw<frameInterval){raf=requestAnimationFrame(step);return;}
    const frameStart=performance.now();if(pendingPointer)processPointer();
    const dt=lastTime?clamp((time-lastTime)/16.67,.3,2):1;lastTime=time;lastDraw=time;
    for(const leaf of movingLeaves){
      if(leaf.held||leaf.cooling)continue;
      leaf.vy=Math.min(21,leaf.vy+.19*dt);leaf.vx*=Math.pow(.991,dt);leaf.x+=leaf.vx*dt;leaf.y+=leaf.vy*dt;leaf.angle+=leaf.spin*dt;
      if(leaf.x<6){leaf.x=6;leaf.vx=Math.abs(leaf.vx)*.45;}
      if(leaf.x>width-6){leaf.x=width-6;leaf.vx=-Math.abs(leaf.vx)*.45;}
      // The ground rises only where actual sleeping leaves support the pile.
      const floor=landingFloor(leaf.x,leaf.size);
      if(leaf.y>=floor){leaf.y=floor;leaf.vy=-Math.abs(leaf.vy)*.22;leaf.vx*=.79;leaf.spin*=.82;leaf.sleep++;if(leaf.sleep>14||Math.abs(leaf.vy)<.35&&Math.abs(leaf.vx)<.15){leaf.cooling=true;leaf.vx=0;leaf.vy=0;}}
    }
    if(time-lastCacheBuild>160){for(const leaf of movingLeaves)if(leaf.cooling&&!leaf.held){leaf.rest=true;movingLeaves.delete(leaf);cacheDirty=true;layoutDirty=true;}}
    render();if(params.has('perf'))pile.dataset.frameMs=(performance.now()-frameStart).toFixed(2);if(performance.now()-frameStart>10||(dt>1.95&&frameInterval<25))slowFrames++;else slowFrames=Math.max(0,slowFrames-1);if(slowFrames>12){document.documentElement.classList.add('motion-lite');document.documentElement.dataset.motionQuality='adaptive-lite';activeBudget=100;frameInterval=30;}if(movingLeaves.size||pendingPointer)raf=requestAnimationFrame(step);
  }
  function localPoint(e){return{x:e.clientX,y:e.clientY+scrollY-hero.offsetTop};}
  function scoop(point){
    const limit=smallDevice?46:84,radius=smallDevice?62:78;
    const nearby=leaves.filter(leaf=>!leaf.held&&Math.hypot(leaf.x-point.x,leaf.y-point.y)<radius).sort((a,b)=>Math.hypot(a.x-point.x,a.y-point.y)-Math.hypot(b.x-point.x,b.y-point.y));
    for(const leaf of nearby.slice(0,Math.max(0,limit-held.length))){if(!activate(leaf))continue;leaf.held=true;held.push({leaf,dx:leaf.x-point.x,dy:leaf.y-point.y});}
  }
  function sweep(from,to,speed){
    const dx=to.x-from.x,dy=to.y-from.y,length=dx*dx+dy*dy,radius=smallDevice?62:85;
    const force=Math.min(22,Math.hypot(speed.x,speed.y));if(force<.2)return;
    for(const leaf of leaves){
      if(leaf.held)continue;
      const t=length?clamp(((leaf.x-from.x)*dx+(leaf.y-from.y)*dy)/length,0,1):0;
      const px=from.x+dx*t,py=from.y+dy*t,ox=leaf.x-px,oy=leaf.y-py;
      if(Math.abs(ox)>=radius||Math.abs(oy)>=radius)continue;const distance=Math.sqrt(ox*ox+oy*oy);
      if(distance<radius){const weight=1-distance/radius;if(!activate(leaf))continue;leaf.vx+=speed.x*.55*weight+(leaf.x-px)*.04;leaf.vy+=speed.y*.15*weight-(2+force*.28)*weight;leaf.spin+=(leaf.x-px)*.002+speed.x*.008;}
    }
  }
  playground.addEventListener('pointerdown',e=>{
    if(staticMotion()||!e.isPrimary||e.button!==0||activePointer!==null)return;
    const p=localPoint(e);scoop(p);if(!held.length)return;
    activePointer=e.pointerId;pointer=p;pointer.vx=0;pointer.vy=0;previousPointer=p;lastPointerTime=performance.now();playground.setPointerCapture(e.pointerId);wake();
  });
  playground.addEventListener('pointermove',e=>{
    if(activePointer!==null&&e.pointerId!==activePointer)return;
    if(staticMotion())return;pendingPointer={...localPoint(e),pointerType:e.pointerType,time:performance.now()};wake();
  });
  function processPointer(){
    const p=pendingPointer;pendingPointer=null;if(!p)return;const now=p.time;
    const speed=previousPointer?{x:clamp((p.x-previousPointer.x)*16/Math.max(8,now-lastPointerTime),-24,24),y:clamp((p.y-previousPointer.y)*16/Math.max(8,now-lastPointerTime),-24,24)}:{x:0,y:0};
    if(activePointer!==null){if(p.y>floorAt(p.x)-80)scoop(p);held.forEach(({leaf,dx,dy})=>{leaf.x=p.x+dx;leaf.y=p.y+dy;leaf.vx=speed.x;leaf.vy=speed.y;leaf.angle+=speed.x*.008;});if(previousPointer)sweep(previousPointer,p,speed);}
    else if(p.pointerType==='mouse'&&previousPointer)sweep(previousPointer,p,speed);
    previousPointer=p;pointer={...p,vx:speed.x,vy:speed.y};lastPointerTime=now;
  }
  function release(e){
    if(e.pointerId!==activePointer)return;
    if(pendingPointer)processPointer();
    const vx=pointer?.vx||0,vy=pointer?.vy||0;
    held.forEach(({leaf,dx,dy})=>{leaf.held=false;leaf.vx=vx*.95+dx*.025;leaf.vy=vy*.85-3+dy*.012;leaf.spin=dx*.003+vx*.012;});
    held=[];activePointer=null;previousPointer=null;
    if(playground.hasPointerCapture(e.pointerId))playground.releasePointerCapture(e.pointerId);wake();
  }
  playground.addEventListener('pointerup',release);playground.addEventListener('pointercancel',release);playground.addEventListener('lostpointercapture',release);
  playground.addEventListener('pointerleave',()=>{if(activePointer===null)previousPointer=null;});
  // A small number of leaves descend from the canopy and join the cushion below.
  let dropTimer=0;
  function dropLeaf(){
    if(!visible||!startedLeaves||document.hidden||staticMotion())return;
    const leaf=leaves.find(item=>item.rest&&item.layer<15);if(!leaf)return;
    if(!activate(leaf))return;leaf.x=width*(.55+random()*.4);leaf.y=floorAt(leaf.x)-150;leaf.vx=-.3-random()*.8;leaf.vy=.3;wake();
  }
  dropTimer=setInterval(dropLeaf,3000);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;hero.classList.toggle('leaves-alive',visible&&startedLeaves&&!document.hidden);if(visible){wake();wakeWind();}else{cancelAnimationFrame(raf);raf=0;pauseWind();}},{rootMargin:'0px'}).observe(hero);
  document.addEventListener('visibilitychange',()=>{hero.classList.toggle('leaves-alive',visible&&startedLeaves&&!document.hidden);if(document.hidden){if(introRunning)finishIntro();cancelAnimationFrame(raf);raf=0;pauseWind();}else{wake();wakeWind();}});
  new MutationObserver(()=>{makeSprites();treeCacheKey='';plantTree();buildPileBase();render();}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  reduced.addEventListener('change',()=>{if(staticMotion()){pauseWind();finishIntro();}else{wake();wakeWind();}});
  makeSprites();new ResizeObserver(resizePile).observe(pile);
  let resizeTimer,lastArtWidth=art.clientWidth,lastArtHeight=art.clientHeight;
  new ResizeObserver(()=>{const w=art.clientWidth,h=art.clientHeight;if(w===lastArtWidth&&h===lastArtHeight)return;lastArtWidth=w;lastArtHeight=h;clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(introRunning)finishIntro();else plantTree();},150);}).observe(art);
  const ready=Promise.all([Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,1100))]),$('.mascot').decode().catch(()=>{})]);
  ready.then(()=>{plantTree();if(staticMotion()||(location.hash&&location.hash!=='#home'))finishIntro();else{window.scrollTo({top:0,behavior:'instant'});playIntro();}});
  addEventListener('pageshow',event=>{if(event.persisted){dropTimer=setInterval(dropLeaf,3000);finishIntro();wake();wakeWind();}});
  addEventListener('pagehide',()=>{clearTimeout(growthTimer);cancelAnimationFrame(introFrame);cancelAnimationFrame(raf);pauseWind();clearInterval(dropTimer);});
})();

(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Navigation lands on the useful content, using the real fixed navbar height.
  // Cancel native smooth anchor scrolling so it cannot fight the final position.
  const navigationTargets={home:'#home',work:'#work .section-heading',doodle:'.drawing-window',studio:'#studio'};
  if(!location.hash||location.hash==='#about')history.replaceState(null,'','#home');
  let navigationFrame=0;
  function alignNavigation(hash){
    const target=document.querySelector(navigationTargets[hash.slice(1)]||'#__missing_navigation_target');
    if(!target)return;
    const navbar=document.querySelector('.glass-nav').getBoundingClientRect();
    const clearance=navbar.bottom+(innerWidth<761?18:26);
    const top=hash==='#home'?0:Math.max(0,scrollY+target.getBoundingClientRect().top-(hash==='#studio'?0:clearance));
    window.scrollTo({top,behavior:'instant'});
    document.querySelectorAll('.nav-links a').forEach(link=>{const active=link.hash===hash;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
  }
  document.querySelectorAll('a[href^="#"]').forEach(link=>{
    if(!navigationTargets[link.hash.slice(1)])return;
    link.addEventListener('click',event=>{
      if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      if(location.hash!==link.hash)history.pushState(null,'',link.hash);
      cancelAnimationFrame(navigationFrame);
      // Scene listeners finish the intro before measuring the destination.
      navigationFrame=requestAnimationFrame(()=>{alignNavigation(link.hash);if(link.hash==='#home')dispatchEvent(new Event('doodle:home'));});
    });
  });
  addEventListener('popstate',()=>alignNavigation(location.hash||'#home'));
  addEventListener('hashchange',()=>alignNavigation(location.hash||'#home'));
  addEventListener('load',()=>document.fonts.ready.then(()=>{
    requestAnimationFrame(()=>alignNavigation(location.hash||'#home'));
  }),{once:true});
  addEventListener('pageshow',()=>requestAnimationFrame(()=>alignNavigation(location.hash||'#home')));
  const status = $('#status');
  const theme = $('#theme-toggle');
  const initiallyDark=document.documentElement.dataset.theme==='dark';
  theme.setAttribute('aria-pressed',String(initiallyDark));theme.setAttribute('aria-label',`Switch to ${initiallyDark?'light':'dark'} theme`);
  theme.addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme !== 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    try{sessionStorage.setItem('dk-theme',dark?'dark':'light');}catch(e){}
    theme.setAttribute('aria-pressed', String(dark));
    theme.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
    document.querySelector('meta[name="theme-color"]').content = dark ? '#0c0d0b' : '#ffffff';
  });
  const services = [
 ['Bespoke Doodles','Personalised illustrations, keepsakes and stories, made yours.'],
 ['Brand Campaigns','Creative campaigns, brand activations and experiences that bring people together.'],
 ['Creative Learning','Visual thinking, storytelling and creative confidence for students and educators.'],
 ['Creative Workshops','Hands-on creative experiences for children, adults and teams.'],
 ['Wall Murals','Original hand-drawn artwork for schools, homes and shared spaces.'],
 ['Something Else','An idea that doesn’t fit in a box? Tell us what you’re imagining.']
 ];
 const servicePhotos = [
 ['bespoke-doodles.jpg','A framed personalised Doodle Kabra illustration','50% 50%'],
 ['brand-collaborations.jpg','Atul drawing a commissioned mural at IKEA','50% 40%'],
 ['schools-education.jpg','A student sharing artwork in a creative learning session','50% 45%'],
 ['kids-workshop.jpg','Atul leading a creative workshop','50% 40%'],
 ['work/infinity-school-mural.webp','A completed doodle mural across a school wall','50% 50%'],
 ['doodle-space.webp','An imaginative page of rockets, stars and doodles','50% 50%']
 ];
  services.forEach(([title,description],i)=>{
    const [photo,alt,position]=servicePhotos[i];
    const row=document.createElement('div');row.className='polaroid-row';
    const button=document.createElement('button');button.className='polaroid';button.style.setProperty('--tilt',`${[-5,5,-3,4,-4,3][i]}deg`);
    button.setAttribute('aria-pressed','false');button.setAttribute('aria-label',`${title}: show description`);
    button.innerHTML=`<span class="fairy-wire" aria-hidden="true">${Array.from({length:8},(_,j)=>`<i style="--x:${j*14}%"></i>`).join('')}</span><span class="polaroid-inner"><span class="polaroid-face polaroid-front"><span class="tape" aria-hidden="true"></span><span class="photo-blank has-photo" style="display:block"><img class="work-photo" src="assets/${photo}" alt="${alt}" width="600" height="600" loading="lazy" decoding="async" style="object-position:${position}"></span><span class="polaroid-label"><h3>${title}</h3><img class="mini-mascot" src="assets/mascot.webp" alt="" width="43" height="60" loading="lazy"></span></span><span class="polaroid-face polaroid-back" aria-hidden="true"><h3>${title}</h3><p>${description}</p><span class="flip-hint">tap to turn back ↶</span></span></span>`;
    button.insertAdjacentHTML('beforeend',`<span class="flip-prompt" aria-hidden="true"><span class="flip-prompt-label">flip me</span><svg viewBox="0 0 82 38"><path d="M73 5C81 29 33 40 8 17m1 13L8 17l14 2"/></svg></span>`);
    button.addEventListener('click',()=>{const flipped=button.getAttribute('aria-pressed')!=='true';button.setAttribute('aria-pressed',String(flipped));button.querySelector('.flip-prompt-label').textContent=flipped?'flip back':'flip me';button.setAttribute('aria-label',`${title}: ${flipped?'show photo':'show description'}`);button.querySelector('.polaroid-front').setAttribute('aria-hidden',String(flipped));button.querySelector('.polaroid-back').setAttribute('aria-hidden',String(!flipped));});
    row.append(button);const enquiry=document.createElement('a');enquiry.className='offering-link';enquiry.href='commission.html?project='+encodeURIComponent(title);enquiry.textContent='Let’s Create ↗';row.append(enquiry);$('#polaroids').append(row);
  });
  const journey=$('.work-journey'),path=$('#flight-path'),plane=$('#paper-plane');
  let pathLength=0,journeyTop=0,journeyHeight=0,framePending=false;
  function layoutPath(){
    const w=journey.clientWidth,h=journey.clientHeight;
    $('.journey-svg').setAttribute('viewBox',`0 0 ${w} ${h}`);
    const bounds=journey.getBoundingClientRect();
    const anchors=[...document.querySelectorAll('.polaroid')].map((card,i)=>{
      const r=card.getBoundingClientRect();
      const angle=Math.atan2(new DOMMatrixReadOnly(getComputedStyle(card).transform).b,new DOMMatrixReadOnly(getComputedStyle(card).transform).a);
      const edge=(i%2===0?1:-1)*(card.offsetWidth/2-2),dy=card.offsetHeight*.02;
      return {x:r.left+r.width/2-bounds.left+edge*Math.cos(angle)-dy*Math.sin(angle),y:r.top+r.height/2-bounds.top+edge*Math.sin(angle)+dy*Math.cos(angle),top:r.top-bounds.top,bottom:r.bottom-bounds.top};
    });
    let previous={x:w*.5,y:0},d=`M ${previous.x} 0`;
    anchors.forEach((point,i)=>{
      const dy=point.y-previous.y,swing=Math.min(w*.23,165);
      const direction=i%2===0?1:-1;
      if(i===0)d+=` C ${previous.x+direction*swing} ${previous.y+dy*.38}, ${point.x+direction*swing} ${point.y-dy*.35}, ${point.x} ${point.y}`;
      else{
        const gapY=(previous.bottom+point.top)/2,margin=w<700?25:90;
        const outgoingX=clampPath(previous.x-direction*margin,8,w-8),incomingX=clampPath(point.x+direction*margin,8,w-8);
        d+=` C ${outgoingX} ${previous.y}, ${outgoingX} ${gapY}, ${w*.5} ${gapY} C ${incomingX} ${gapY}, ${incomingX} ${point.y}, ${point.x} ${point.y}`;
      }
      previous=point;
    });
    d+=` C ${Math.min(w-10,previous.x+90)} ${previous.y}, ${Math.min(w-10,previous.x+90)} ${h-90}, ${w*.5} ${h}`;
    path.setAttribute('d',d);pathLength=path.getTotalLength();
    let stops=$('#flight-stops');if(!stops){stops=document.createElementNS('http://www.w3.org/2000/svg','g');stops.id='flight-stops';$('.journey-svg').insertBefore(stops,plane);}
    stops.innerHTML=anchors.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="5" fill="#ffdc2e" stroke="#b48b23" stroke-width="1.2"/>`).join('');
    journeyTop=journey.getBoundingClientRect().top+scrollY;journeyHeight=h;updatePlane();
  }
  function clampPath(value,min,max){return Math.max(min,Math.min(max,value));}
  function updatePlane(){
    framePending=false;
    if(!pathLength)return;
    const targetY=Math.max(0,Math.min(journeyHeight,scrollY+innerHeight*.52-journeyTop));
    let low=0,high=pathLength;
    for(let i=0;i<12;i++){const mid=(low+high)/2;if(path.getPointAtLength(mid).y<targetY)low=mid;else high=mid;}
    const length=(low+high)/2;
    const point=path.getPointAtLength(length),next=path.getPointAtLength(Math.min(pathLength,length+2)),prev=path.getPointAtLength(Math.max(0,length-2));
    plane.setAttribute('transform',`translate(${point.x} ${point.y}) rotate(${reduced.matches?0:Math.atan2(next.y-prev.y,next.x-prev.x)*180/Math.PI})`);
  }
  addEventListener('scroll',()=>{if(!framePending){framePending=true;requestAnimationFrame(updatePlane);}}, {passive:true});
  new ResizeObserver(layoutPath).observe(journey);
  const film=$('#doodle-film');
  if(film){
  let filmVisible=false;
  function loadFilm(){const source=film.querySelector('source');if(source.dataset.src&&!source.getAttribute('src')){source.src=source.dataset.src;film.load();}}

  film.defaultMuted=true;film.muted=true;film.defaultPlaybackRate=1;film.playbackRate=1;
  function syncFilmPlayback(){
    if(filmVisible&&!document.hidden&&!reduced.matches){loadFilm();film.play().catch(()=>{});}
    else film.pause();
  }
  film.addEventListener('loadedmetadata',()=>{film.playbackRate=1;syncFilmPlayback();});
  // Use the section bounds as well as intersection notifications: browsers can
  // defer notifications for a video with no source during an anchor jump.
  let filmFrame=0;
  function updateFilmVisibility(){
    filmFrame=0;
    const r=film.parentElement.getBoundingClientRect();
    if(r.top<innerHeight+300&&r.bottom>-300)loadFilm();
    const next=r.top<innerHeight&&r.bottom>0;
    if(next!==filmVisible){filmVisible=next;syncFilmPlayback();}
  }
  function scheduleFilmVisibility(){if(!filmFrame)filmFrame=requestAnimationFrame(updateFilmVisibility);}
  new IntersectionObserver(scheduleFilmVisibility,{rootMargin:'300px'}).observe(film.parentElement);
  addEventListener('scroll',scheduleFilmVisibility,{passive:true});
  addEventListener('resize',scheduleFilmVisibility,{passive:true});
  addEventListener('pageshow',scheduleFilmVisibility);
  scheduleFilmVisibility();
  document.addEventListener('visibilitychange',syncFilmPlayback);
  reduced.addEventListener('change',syncFilmPlayback);
  }
  const navObserver=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){document.querySelectorAll('.nav-links a').forEach(a=>{const active=a.hash===`#${entry.target.id}`;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}}, {rootMargin:'-20% 0px -50% 0px'});
  document.querySelectorAll('#home,#work,#doodle,#studio').forEach(section=>navObserver.observe(section));
})();

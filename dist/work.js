(() => {
  'use strict';
  const toggle=document.querySelector('#theme-toggle');
  function renderTheme(){const dark=document.documentElement.dataset.theme==='dark';toggle.setAttribute('aria-pressed',String(dark));toggle.setAttribute('aria-label',`Switch to ${dark?'light':'dark'} theme`);document.querySelector('meta[name="theme-color"]').content=dark?'#0c0d0b':'#ffffff';}
  renderTheme();toggle.addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=next;try{sessionStorage.setItem('dk-theme',next);}catch(e){}renderTheme();});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),button=document.querySelector('#shelves-toggle');
  const shelves=[...document.querySelectorAll('.shelf-viewport')];let paused=false;
  function syncMotion(){
    document.body.classList.toggle('shelves-paused',paused||reduced.matches);
    document.body.classList.toggle('document-hidden',document.hidden);
    button.disabled=reduced.matches;button.setAttribute('aria-pressed',String(paused||reduced.matches));
    button.setAttribute('aria-label',reduced.matches?'Reduced motion enabled':paused?'Play both moving rows':'Pause both moving rows');
    button.querySelector('span').textContent=reduced.matches?'Motion off':paused?'Play motion':'Pause motion';
    button.querySelector('path').setAttribute('d',paused?'m7 4 8 6-8 6Z':'M7 5v10M13 5v10');
  }
  button.addEventListener('click',()=>{paused=!paused;syncMotion();});
  document.addEventListener('visibilitychange',syncMotion);reduced.addEventListener('change',syncMotion);syncMotion();
  // Only one original group is exposed to screen readers. Extra groups repeat
  // the shelf visually and cover even ultrawide screens without a blank seam.
  function measureShelf(shelf){
    const track=shelf.querySelector('.shelf-track'),original=track.querySelector('.shelf-group'),lap=original.getBoundingClientRect().width;
    if(!lap)return;
    const copies=Math.ceil(shelf.clientWidth/lap),existing=[...track.querySelectorAll('.shelf-copy')];
    while(existing.length>copies)existing.pop().remove();
    while(existing.length<copies){const clone=original.cloneNode(true);clone.classList.add('shelf-copy');clone.setAttribute('aria-hidden','true');clone.setAttribute('inert','');track.append(clone);existing.push(clone);}
    track.style.setProperty('--lap',lap+'px');track.style.setProperty('--duration',lap/Number(track.dataset.speed)+'s');
  }
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>entry.target.classList.toggle('in-view',entry.isIntersecting)),{rootMargin:'40px'});shelves.forEach(shelf=>observer.observe(shelf));}else shelves.forEach(shelf=>shelf.classList.add('in-view'));
  shelves.forEach(measureShelf);
  if('ResizeObserver' in window){const resize=new ResizeObserver(entries=>entries.forEach(entry=>measureShelf(entry.target)));shelves.forEach(shelf=>resize.observe(shelf));}
  else{let frame=0;addEventListener('resize',()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>shelves.forEach(measureShelf));},{passive:true});}
})();

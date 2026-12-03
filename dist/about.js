(() => {
  const toggle=document.querySelector('#theme-toggle');
  function renderTheme(){const dark=document.documentElement.dataset.theme==='dark';toggle.setAttribute('aria-pressed',String(dark));toggle.setAttribute('aria-label',`Switch to ${dark?'light':'dark'} theme`);document.querySelector('meta[name="theme-color"]').content=dark?'#0c0d0b':'#ffffff';}
  renderTheme();toggle.addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=next;try{sessionStorage.setItem('dk-theme',next);}catch(e){}renderTheme();});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(!reduced.matches&&'IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}},{threshold:.08});document.querySelectorAll('.about-reveal').forEach(el=>{el.classList.add('will-reveal');observer.observe(el);});}
  document.querySelectorAll('.question-list details').forEach(detail=>detail.addEventListener('toggle',()=>{if(detail.open)document.querySelectorAll('.question-list details').forEach(other=>{if(other!==detail)other.open=false;});}));
})();

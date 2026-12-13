(() => {
'use strict';
// Replace only after the client supplies an approved community destination.
const JOIN_URL='';
const dialog=document.createElement('dialog');dialog.className='club-dialog';dialog.setAttribute('aria-labelledby','club-dialog-title');
dialog.innerHTML='<button type="button" class="club-close" aria-label="Close community invitation">×</button><span class="hand">Curiosity has no age limit.</span><h2 id="club-dialog-title">A little club is taking shape.</h2><p>Our community joining link is coming soon. In the meantime, you can receive studio stories in The Doodle Dispatch.</p><button type="button" class="club-link" data-club-newsletter>Explore the newsletter ↗</button><small>Optional. Your doodle download is always free.</small>';
document.body.append(dialog);let lastFocus;
document.querySelectorAll('[data-community-open]').forEach(button=>button.addEventListener('click',()=>{if(JOIN_URL){location.assign(JOIN_URL);return;}lastFocus=button;dialog.showModal();}));
dialog.querySelector('.club-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>lastFocus?.focus({preventScroll:true}));
dialog.querySelector('[data-club-newsletter]').addEventListener('click',()=>{dialog.close();window.DoodleDispatch?.open();});
const footer=document.querySelector('.footer-social');if(footer){const button=document.createElement('button');button.type='button';button.className='footer-club';button.innerHTML='<span aria-hidden="true">✳</span> Join the Club';button.addEventListener('click',()=>{lastFocus=button;if(JOIN_URL)location.assign(JOIN_URL);else dialog.showModal();});footer.append(button);}
})();
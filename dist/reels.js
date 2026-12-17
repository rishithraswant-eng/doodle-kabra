(() => {
 'use strict';
 const titles={De2I72cvJTO:'Saina Nehwal, in one doodle',DerIxUJzTE8:'A little Hyderabad at IKEA',DcWa7tNpgV6:'K se Kalam. D se Doodle.'};
 document.querySelectorAll('[data-load-reel]').forEach(button=>button.addEventListener('click',()=>{
  const id=button.dataset.loadReel;if(!Object.prototype.hasOwnProperty.call(titles,id))return;
  const screen=button.closest('[data-reel-screen]'),frame=document.createElement('iframe');
  frame.title='Instagram reel: '+titles[id];frame.src='https://www.instagram.com/p/'+id+'/embed/';frame.allow='encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';frame.loading='eager';
  screen.replaceChildren(frame);frame.focus();
 }));
})();

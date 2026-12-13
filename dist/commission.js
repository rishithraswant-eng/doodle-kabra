(() => {
 'use strict';
 const form=document.querySelector('#commission-form'),status=document.querySelector('#commission-status'),select=form.elements.project;
 const services={
  'Bespoke Doodles':['assets/bespoke-doodles.jpg','A personalised Doodle Kabra illustration at Last House by the Lake','your story, one little line at a time.','Custom illustrations, merchandise, packaging, murals and personal doodle creations.'],
  'Creative Workshops':['assets/kids-workshop.jpg','Doodling together during a creative workshop with children','a little curiosity. a room full of possibility.','Kids’ workshops, corporate workshops, live doodling and hands-on creative experiences.'],
  'Creative Learning':['assets/schools-education.jpg','Sharing a student’s doodle artwork in a school session','big imaginations, growing together.','Curriculum integration, teacher workshops, student workshops and creative learning programmes.'],
  'Brand Campaigns':['assets/brand-collaborations.jpg','Creating a commissioned doodle wall for IKEA','give your brand a little character.','Creative campaigns, experiential activations, product collaborations and installations.'],
  'Wall Murals':['assets/work/infinity-school-mural.webp','A bespoke doodle mural filling a school wall','a whole wall. a whole world of your own.','Bespoke doodle walls and murals for schools, homes, workplaces and spaces with a story.'],
  'Something Else':['assets/doodle-space.webp','An imaginative page of hand-drawn rockets, stars and playful doodles','an idea that doesn’t fit in a box? perfect.','Tell us about your idea in project details. We’ll start with a conversation and explore what we can create together.']
 };
 function preview(){const service=services[select.value]||['assets/doodle-space.webp','An imaginative page of hand-drawn rockets and stars','choose a possibility. make it your own.','Select a project from the dropdown to see an example and tell us what you have in mind.'],photo=document.querySelector('#service-photo');photo.src=service[0];photo.alt=service[1];photo.dataset.imagination=String(!select.value||select.value==='Something Else');select.dataset.empty=String(!select.value);document.querySelector('#service-title').textContent=select.value||'Your idea starts here';document.querySelector('#service-caption').textContent=service[2];document.querySelector('#service-description').textContent=service[3];document.querySelector('#project-hint').hidden=select.value!=='Something Else';form.elements.message.placeholder=select.value==='Something Else'?'Describe your idea here — what would you love us to create?':'A little about your idea, the people or the project…';}
 select.addEventListener('change',preview);preview();
 function chooseProject(project){if(!services[project])return;select.value=project;preview();form.hidden=false;requestAnimationFrame(()=>{form.scrollIntoView({behavior:'instant',block:'start'});form.elements.name.focus({preventScroll:true});});}
 document.querySelectorAll('[data-project]').forEach(button=>button.addEventListener('click',()=>chooseProject(button.dataset.project)));
 const requested=new URLSearchParams(location.search).get('project');if(requested)chooseProject(requested);

 const delivery=window.CommissionDelivery,fallback=document.querySelector('#commission-fallback'),emailLink=document.querySelector('#commission-email'),copyButton=document.querySelector('#commission-copy');
 let contactEmail='',lastBrief='';
 function prepareFallback(fields){
  lastBrief=delivery.brief(fields);fallback.hidden=false;
  emailLink.hidden=!contactEmail;
  if(contactEmail)emailLink.href='mailto:'+encodeURIComponent(contactEmail)+'?subject='+encodeURIComponent('Doodle Kabra — new project enquiry')+'&body='+encodeURIComponent(lastBrief);
 }
 copyButton.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(lastBrief);copyButton.textContent='Brief copied ✓';}catch(_){status.textContent='Copy is unavailable in this browser. Your idea is still in the form; select and copy your message to keep a backup.';}});
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(!form.reportValidity())return;
  const fields=Object.fromEntries(new FormData(form));if(fields.website||!services[fields.project])return;
  const button=form.querySelector('[type=submit]');button.disabled=true;button.textContent='Sending enquiry…';status.textContent='';fallback.hidden=true;copyButton.textContent='Copy my brief';
  let outcome='routing';
  try{
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
   let routing,config;try{routing=await fetch('/api/commission',{signal:controller.signal});config=await routing.json();}finally{clearTimeout(timer);}
   if(config.contactEmail)contactEmail=config.contactEmail;
   if(!routing.ok||!config.ok)throw new Error('routing');
   outcome=await delivery.send(config.endpoint,delivery.payload(config,fields,location.origin));
   if(outcome==='accepted'){form.reset();preview();}else prepareFallback(fields);
  }catch(_){prepareFallback(fields);}
  finally{status.textContent=delivery.messages[outcome];status.focus();button.disabled=false;button.textContent=outcome==='accepted'?'Send another enquiry ↗':'Try sending again ↗';}
 });
})();

(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.CommissionDelivery=factory();})(typeof window!=='undefined'?window:this,function(){
 'use strict';
 async function send(endpoint,payload,request=fetch){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),23000);
  try{
   const response=await request(endpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload),signal:controller.signal});
   let result;try{result=await response.json();}catch(_){}
   if(response.ok&&String(result?.success)==='true')return 'accepted';
   if(response.status===429)return 'limited';
   if(response.status>=500)return 'unavailable';
   return 'rejected';
  }catch(_){return 'unknown';}finally{clearTimeout(timer);}
 }
 const messages={
  accepted:'Your idea has been accepted for sending. We’re looking forward to creating with you.',
  unavailable:'Our email service is temporarily unavailable. Your idea has not been confirmed as sent. Keep this page open and try again later, or send it using your email app below.',
  limited:'The email service is receiving too many requests. Please wait a few minutes before trying again, or use your email app below.',
  rejected:'The email service did not accept your idea. Your details are still here. Please try again, or use your email app below.',
  unknown:'We could not confirm whether your idea was sent. Your details are still here. To avoid duplicates, wait a few minutes before retrying. You can also use your email app below.',
  routing:'We could not connect to the studio inbox. Your details are still here. Please try again shortly.'
 };
 function brief(fields){return `Name: ${fields.name}\nEmail: ${fields.email}\nMobile: ${fields.phone||'Not provided'}\nProject: ${fields.project}\n\n${fields.message}`;}
 function payload(config,fields,origin){
  if(config.provider==='web3forms')return {access_key:config.accessKey,name:fields.name,email:fields.email,phone:fields.phone||'Not provided',Project:fields.project,message:fields.message,subject:'Doodle Kabra — new project enquiry',from_name:'Doodle Kabra website',replyto:fields.email,botcheck:Boolean(fields.website)};
  return {name:fields.name,email:fields.email,'Mobile number':fields.phone||'Not provided',Project:fields.project,'Short message':fields.message,_honey:fields.website,_replyto:fields.email,_subject:'Doodle Kabra — new project enquiry',_template:'table',_url:origin+'/commission'};
 }
 return {send,messages,brief,payload};
});

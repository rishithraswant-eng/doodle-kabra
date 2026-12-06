const requests = new Map();
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (status, message) => res.status(status).json({ok:false, message});
  if (req.method !== 'POST') { res.setHeader('Allow','POST'); return fail(405,'Please use the enquiry form.'); }
  const origins = ['https://doodle-kabra.vercel.app', process.env.SITE_ORIGIN, process.env.VERCEL_URL && 'https://' + process.env.VERCEL_URL].filter(Boolean);
  if (req.headers.origin && !origins.includes(req.headers.origin)) return fail(403,'Please send your enquiry from our website.');
  let body; try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch (_) { return fail(400,'Please check your details.'); }
  if (!body || typeof body !== 'object' || body.website) return fail(400,'Please check your details.');
  const clean = (key, max) => typeof body[key] === 'string' ? body[key].trim().slice(0,max) : '';
  const name=clean('name',100), email=clean('email',254), phone=clean('phone',40), style=clean('style',40), occasion=clean('occasion',60), story=clean('story',5000), date=clean('date',10);
  if(name.length<2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || /[\r\n]/.test(name+email) || story.length<15 || (phone&&!/^[+()\d .-]{7,40}$/.test(phone)) || (date&&!/^\d{4}-\d{2}-\d{2}$/.test(date))) return fail(400,'Please check your name, email, mobile number and story.');
  if(!['Pen and ink','Full colour','Story sheet'].includes(style) || !['Wedding or anniversary','Birthday or celebration','Family or personal memory','Brand or business','Workshop or school','Something else'].includes(occasion)) return fail(400,'Please choose a style and occasion.');
  const target=process.env.COMMISSION_TO_EMAIL;
  if(!target) return fail(503,'The studio inbox is being connected. Please try again shortly.');
  const now=Date.now(), ip=String(req.headers['x-forwarded-for']||'unknown').split(',')[0];
  for(const [key,value] of requests) if(value.until<now) requests.delete(key);
  const rate=requests.get(ip)||{count:0,until:now+600000};
  if(rate.count>=5)return fail(429,'Please wait a few minutes before sending another enquiry.');
  rate.count++;requests.set(ip,rate);
  try {
    const response=await fetch('https://formsubmit.co/ajax/'+encodeURIComponent(target), {method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json',Origin:'https://doodle-kabra.vercel.app',Referer:'https://doodle-kabra.vercel.app/commission'},signal:AbortSignal.timeout(18000),body:JSON.stringify({name,email,'Mobile number':phone||'Not provided','Doodle style':style,Occasion:occasion,'Preferred date':date||'Flexible','The story / brief':story,_replyto:email,_subject:'Doodle Kabra — new commission enquiry',_template:'table',_url:'https://doodle-kabra.vercel.app/commission'})});
    const result=await response.json();
    if(!response.ok || String(result.success)!=='true' || /activat|confirm.{0,30}email/i.test(result.message||'')) return fail(503,'The studio inbox is not ready yet. Your details are still here; please try again later.');
    return res.status(200).json({ok:true,message:'Your brief has been accepted for sending. Thank you for sharing your story.'});
  } catch (_) { return fail(503,'We could not send your brief. Your details are still here; please try again.'); }
};

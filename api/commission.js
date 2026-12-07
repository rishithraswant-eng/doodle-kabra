// Public form routing only. Visitor details go directly from the browser to
// FormSubmit's documented AJAX endpoint, never through Vercel or a database.
module.exports=(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({ok:false,message:'Please use the commission form.'});}
 const id=process.env.COMMISSION_FORM_ID||'';
 // Direct-email fallback uses the configured recipient; no visitor data is stored here.
 const recipient=process.env.COMMISSION_TO_EMAIL||'';
 const contactEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)?recipient:undefined;
 if(!/^[a-zA-Z0-9_-]{20,100}$/.test(id))return res.status(503).json({ok:false,contactEmail,message:'The studio inbox is awaiting activation. Your details are still here; please try again later.'});
 return res.status(200).json({ok:true,endpoint:'https://formsubmit.co/ajax/'+id,contactEmail});
};

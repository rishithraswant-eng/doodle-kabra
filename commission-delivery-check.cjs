const assert=require('node:assert/strict'),delivery=require('./dist/commission-delivery');
(async()=>{
 const payload={name:'Test visitor',message:'Test project'};
 for(const [status,data,want] of [[200,{success:true},'accepted'],[200,{success:'true'},'accepted'],[200,{success:false},'rejected'],[521,null,'unavailable'],[503,null,'unavailable'],[429,null,'limited'],[403,{},'rejected'],[200,null,'rejected']]){
  let calls=0;const actual=await delivery.send('https://example.test',payload,async(url,options)=>{calls++;assert.deepEqual(JSON.parse(options.body),payload);assert(options.signal);return{ok:status===200,status,json:async()=>{if(data===null)throw Error('html');return data;}}});assert.equal(actual,want);assert.equal(calls,1,'Do not silently retry potentially accepted enquiries');
 }
 assert.equal(await delivery.send('https://example.test',payload,async()=>{throw Error('network')}),'unknown');
 const body=delivery.brief({name:'Visitor',email:'visitor@example.test',project:'Wall mural',message:'A school mural'});assert(body.includes('Wall mural'));assert(body.includes('Not provided'));
 console.log('PASS: provider outage, malformed response, rate limit, ambiguous network failure, acceptance, no blind retries and complete fallback brief');
})().catch(e=>{console.error(e);process.exitCode=1});

const web=delivery.payload({provider:'web3forms',accessKey:'public-form-id'},{name:'Visitor',email:'visitor@example.test',project:'Wall mural',message:'A wall of doodles',phone:'+1 555 0100',website:''},'https://example.test');assert.equal(web.access_key,'public-form-id');assert.equal(web.message,'A wall of doodles');assert.equal(web.replyto,'visitor@example.test');assert.equal(web.botcheck,false);assert.equal(web.Project,'Wall mural');assert.equal(web.phone,'+1 555 0100');assert(!('_subject' in web));console.log('PASS: Web3Forms field mapping, visitor reply-to, optional phone and honeypot');

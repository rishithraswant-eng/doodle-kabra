const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
fs.mkdirSync('tmp',{recursive:true});
(async()=>{const browser=await chromium.launch({...(process.env.BROWSER_CHANNEL?{channel:process.env.BROWSER_CHANNEL}:{}),headless:true});try{
 const context=await browser.newContext({acceptDownloads:true,colorScheme:'dark'});let providerSuccess=false,submissions=[];
 await context.route('http://preview.test/**',async r=>{const u=new URL(r.request().url());if(u.pathname==='/api/commission')return r.fulfill({json:{ok:true,provider:'web3forms',endpoint:'https://api.web3forms.com/submit',accessKey:'00000000-0000-4000-8000-000000000000',contactEmail:'studio@example.test'}});let f=path.join(process.cwd(),'dist',u.pathname==='/'?'index.html':u.pathname.slice(1));if(!path.extname(f))f+='.html';if(!fs.existsSync(f))return r.fulfill({status:404,body:'Missing'});await r.fulfill({path:f});});
 await context.route('https://api.web3forms.com/submit',r=>{submissions.push(r.request().postDataJSON());return r.fulfill({status:providerSuccess?200:503,json:{success:providerSuccess}});});
 await context.addInitScript(()=>sessionStorage.setItem('dk-theme','dark'));const p=await context.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 for(const width of [1440,768,390,320]){
  await p.setViewportSize({width,height:960});
  for(const page of ['','work','about','commission']){
   await p.goto('http://preview.test/'+page,{waitUntil:'load'});await p.waitForTimeout(250);if(!page){await p.waitForFunction(()=>document.documentElement.classList.contains('scene-ready')&&!document.querySelector('.hero').classList.contains('intro-running')&&getComputedStyle(document.querySelector('.hero-scene')).clipPath==='none');await p.waitForTimeout(2300);}
   assert.equal(await p.evaluate(()=>innerWidth),width);
   if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)){console.log(await p.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,wide:[...document.querySelectorAll('body *')].map(e=>({tag:e.tagName,c:e.className,w:e.getBoundingClientRect().width,x:e.getBoundingClientRect().x})).filter(r=>r.x+r.w>innerWidth+1)})));await p.screenshot({path:'tmp/overflow.png',fullPage:true});throw Error(`overflow: ${page} ${width}`);}
   assert.equal(await p.locator('h1').count(),1);assert.equal(await p.locator('#theme-toggle').count(),0);assert.equal(await p.locator('html').getAttribute('data-theme'),'light');
   if(width===1440||width===390)await p.screenshot({path:`tmp/client-${page||'home'}-${width}.png`,fullPage:page!=='',animations:'disabled'});
  }
 }
 await p.goto('http://preview.test/');assert.equal(await p.locator('details.challenge-instructions').count(),0);assert(await p.locator('.challenge-instructions ol').isVisible());assert.equal(await p.locator('.linkedin-story-card').count(),3);assert.deepEqual(await p.locator('.linkedin-story-card').evaluateAll(es=>es.map(e=>e.href)),['https://lnkd.in/p/dszT4Jrc','https://lnkd.in/p/dSzyFkNS','https://lnkd.in/p/deHRy36f']);
 await p.goto('http://preview.test/work');assert.equal(await p.locator('.flagship-notes').count(),0);assert.equal(await p.locator('.celebrity-row .shelf-group:not(.shelf-copy) figure').count(),9);assert.equal(await p.locator('.celebrity-row .shelf-group:not(.shelf-copy) figcaption:not(.unnamed-caption)').count(),6);
 await p.goto('http://preview.test/about');assert.equal(await p.locator('.studio-scrapbook').count(),0);assert.equal(await p.locator('.flagship-notes>a').count(),2);assert(await p.evaluate(()=>!!document.querySelector('.flagship-notes').nextElementSibling?.classList.contains('reel-stories')));assert.equal(await p.locator('.reel-screen iframe').count(),0);assert.equal(await p.locator('.reel-open').count(),3);
 for(const post of ['De2I72cvJTO','DerIxUJzTE8','DcWa7tNpgV6']){const frame=p.locator(`.reel-frame-link[href="https://www.instagram.com/p/${post}/"]`);assert.equal(await frame.count(),1);assert.equal(await frame.getAttribute('target'),'_blank');assert.equal(await frame.locator('button,iframe').count(),0);}
 await p.setViewportSize({width:1440,height:1000});await p.goto('http://preview.test/commission');
 assert(await p.locator('#commission-form').isVisible());assert.equal(await p.locator('.map-choice').count(),0);assert.equal(await p.locator('[name=project]').inputValue(),'');
 for(const service of ['Bespoke Doodles','Brand Campaigns','Creative Learning','Creative Workshops','Wall Murals','Something Else']){await p.locator('[name=project]').selectOption(service);assert.equal(await p.locator('[name=project]').inputValue(),service);await p.waitForFunction(()=>{const e=document.querySelector('#service-photo');return e.complete&&e.naturalWidth>0;});}
 await p.locator('[name=name]').fill('Browser test');await p.locator('[name=email]').fill('test@example.test');await p.locator('[name=message]').fill('A new creative project for the test');await p.locator('[type=submit]').click();await p.waitForFunction(()=>document.querySelector('#commission-status').textContent.length>0);assert.equal(await p.locator('[name=name]').inputValue(),'Browser test');assert(await p.locator('#commission-fallback').isVisible());
 providerSuccess=true;await p.locator('[type=submit]').click();await p.waitForFunction(()=>document.querySelector('#commission-status').textContent.includes('Thanks for your enquiry'));assert.equal(await p.locator('[name=name]').inputValue(),'');assert.equal(submissions.length,2);assert.equal(submissions[1].Project,'Something Else');
 await p.screenshot({path:'tmp/client-form-desktop.png',fullPage:true});
 await p.goto('http://preview.test/#doodle');await p.clock.install();await p.locator('#prompt-start').click();
 for(let round=0;round<6;round++){
  const b=await p.locator('#drawing-canvas').boundingBox();await p.mouse.move(b.x+b.width*.85,b.y+b.height*.3);await p.mouse.down();await p.mouse.move(b.x+b.width*.98,b.y+b.height*.8,{steps:8});await p.mouse.up();
  assert(await p.locator('#drawing-canvas').evaluate(c=>{const g=c.getContext('2d');const d=g.getImageData(Math.floor(c.width*.8),0,Math.floor(c.width*.2),c.height).data;return d.some((v,i)=>i%4===3&&v>0)}),'right edge accepts ink');
  await p.clock.fastForward(20001);if(round<5)await p.clock.fastForward(1600);
 }
 assert(await p.locator('#challenge-gallery').isVisible());assert.equal(await p.locator('#round-results li').count(),6);assert.equal(await p.locator('dialog[open]').count(),0);
 await p.screenshot({path:'tmp/client-results.png',fullPage:false});
 const downloadPromise=p.waitForEvent('download');await p.locator('#capture-doodle').click();const download=await downloadPromise;await download.saveAs('tmp/client-six-doodles.png');assert.equal(await p.locator('dialog[open]').count(),0);
 await p.locator('#challenge-restart').click();await p.locator('#challenge-untimed').check();await p.locator('#prompt-start').click();await p.clock.fastForward(60000);assert.equal(await p.locator('#round-count').textContent(),'DOODLE 1 OF 6');await p.locator('#round-done').click();assert.equal(await p.locator('#round-count').textContent(),'DOODLE 2 OF 6');await p.locator('#round-pause').click();assert.equal(await p.locator('#drawing-canvas').getAttribute('aria-disabled'),'true');await p.locator('#prompt-start').click();assert.equal(await p.locator('#drawing-canvas').getAttribute('aria-disabled'),'false');
 assert.deepEqual(errors,[]);console.log('PASS: 16 page/viewport layouts, permanent instructions, nine collaboration photos, relocated stories, three directly linked reel frames, three LinkedIn story cards, six form categories, delivery success/failure with preserved input, all timed rounds automatically advance, right-edge drawing, free six-photo PNG, untimed next, pause/resume; no JS errors. Provider submissions mocked, no real emails sent.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});

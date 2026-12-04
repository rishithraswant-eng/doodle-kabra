const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync('dist/scene.js','utf8');
const code=source.slice(source.indexOf('  function stackRestingLeaves(){'),source.indexOf('  function landingFloor('));
for(const width of [320,390,768,1265,1920])for(const lite of [false,true]){
  const count=Math.round(Math.max(280,Math.min(lite?750:1050,width*(lite?.4:.55)+(width<700?150:180))));
  const leaves=Array.from({length:count},(_,i)=>({rest:true,x:i/count*width,y:1000}));
  const ctx={width,height:1200,leaves,movingLeaves:new Set(),clamp:(n,a,b)=>Math.max(a,Math.min(b,n)),random:Math.random,pile:{dataset:{}},pileDepths:[],spatialColumns:[]};vm.createContext(ctx);vm.runInContext(code,ctx);
  for(let cycle=0;cycle<20;cycle++){
    // Sweep most leaves towards alternating edges, then allow them to settle.
    for(let i=0;i<count*.65;i++)leaves[i].x=cycle%2?width-7:7;
    vm.runInContext('stackRestingLeaves()',ctx);
    assert.equal(ctx.pile.dataset.restingLeaves,String(count));
    const columns=ctx.spatialColumns;assert(columns.every(b=>b.length>=Math.floor(count/columns.length*.78)),'depleted column');
    assert.equal(new Set(columns.flat()).size,count,'lost or duplicate leaf');
    assert(leaves.every(l=>Number.isFinite(l.x)&&Number.isFinite(l.y)&&l.y<=1200&&l.y>970),'out of bounds');
  }
}
console.log('PASS: 200 repeated-throw scenarios across 5 widths and both quality profiles; particle count, coverage and bounds preserved.');
for(const name of ['app.js','scene.js','drawing.js','scratch.js','about.js','bench.js']){const p='dist/'+name;if(fs.existsSync(p))new vm.Script(fs.readFileSync(p,'utf8'),{filename:p});}
console.log('PASS: JavaScript syntax.');

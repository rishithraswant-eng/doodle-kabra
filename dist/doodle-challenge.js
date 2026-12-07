(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.DoodleChallenge=factory();})(typeof window!=='undefined'?window:this,function(){
 'use strict';
 const SUBJECTS=['cloud','cactus','treehouse','rocket','teacup','bicycle','cat','sun','fish','sneaker','birthday cake','monster','umbrella','house','book','paper plane','sunflower','moon','robot','snail','mushroom','whale','ice cream','pencil','dragon','penguin','teapot','castle','turtle','strawberry','octopus','train','hot-air balloon','fox','backpack','planet','dinosaur','lighthouse','butterfly','camera'];
 const IDEAS=['with a tiny crown','wearing sunglasses','with a big smile','under a starry sky','with a little friend','wearing a party hat','with wings','in a snow globe'];
 const PROMPTS=SUBJECTS.flatMap(subject=>IDEAS.map(idea=>`${/^[aeiou]/.test(subject)?'An':'A'} ${subject} ${idea}`));
 const HISTORY_KEY='doodle-prompt-history-v1';
 function browserStorage(){try{return typeof localStorage==='undefined'?null:localStorage;}catch(_){return null;}}
 return class DoodleChallenge{
  constructor({now=()=>performance.now(),random=Math.random,duration=30000,storage=browserStorage()}={}){this.now=now;this.random=random;this.duration=duration;this.storage=storage;this.used=new Set();try{const saved=JSON.parse(storage?.getItem(HISTORY_KEY)||'[]');if(Array.isArray(saved))saved.forEach(p=>{if(PROMPTS.includes(p))this.used.add(p);});}catch(_){}this.reset();}
  reset(){
   const selected=[];
   while(selected.length<6){
    let pool=PROMPTS.filter(p=>!this.used.has(p)&&!selected.includes(p));
    if(!pool.length){this.used.clear();selected.forEach(p=>this.used.add(p));continue;}
    const next=pool[Math.min(pool.length-1,Math.floor(this.random()*pool.length))];selected.push(next);this.used.add(next);
   }
   try{this.storage?.setItem(HISTORY_KEY,JSON.stringify([...this.used]));}catch(_){}
   this.prompts=selected;this.clear();
  }
  clear(){this.rounds=[];this.index=0;this.phase='ready';this.remaining=this.duration;this.deadline=0;}
  get prompt(){return this.prompts[Math.min(this.index,5)];}
  get seconds(){return Math.ceil(Math.max(0,this.phase==='drawing'?this.deadline-this.now():this.remaining)/1000);}
  get expired(){return this.phase==='drawing'&&this.now()>=this.deadline;}
  start(){if(!['ready','between'].includes(this.phase))return false;this.remaining=this.duration;this.deadline=this.now()+this.remaining;this.phase='drawing';return true;}
  pause(){if(this.phase!=='drawing')return false;this.remaining=Math.max(0,this.deadline-this.now());this.phase='paused';return true;}
  resume(){if(this.phase!=='paused')return false;this.deadline=this.now()+this.remaining;this.phase='drawing';return true;}
  finish(photo){if(!['drawing','paused'].includes(this.phase))return false;this.rounds.push({prompt:this.prompt,photo});this.index++;this.remaining=this.duration;this.phase=this.index===6?'complete':'between';return true;}
 };
});

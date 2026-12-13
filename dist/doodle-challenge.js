(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.DoodleChallenge=factory();})(typeof window!=='undefined'?window:this,function(){
 'use strict';
 const SUBJECTS=['bear','cloud','sun','moon','star','heart','house','tree','flower','leaf','apple','banana','orange','strawberry','carrot','mushroom','cat','dog','fish','bird','butterfly','bee','snail','turtle','rabbit','penguin','whale','octopus','cup','bowl','spoon','fork','bottle','ice cream','cake','pizza','bread','egg','umbrella','hat','sock','shoe','shirt','ball','balloon','kite','boat','car','bus','train','rocket','tent','mountain','rainbow','snowman','candle','pencil','book','key','clock'];
 const PROMPTS=SUBJECTS.map(subject=>`${/^[aeiou]/.test(subject)?'An':'A'} ${subject}`);
 const HISTORY_KEY='doodle-simple-prompt-history-v2';
 function browserStorage(){try{return typeof localStorage==='undefined'?null:localStorage;}catch(_){return null;}}
 return class DoodleChallenge{
  constructor({now=()=>performance.now(),random=Math.random,duration=20000,storage=browserStorage()}={}){this.untimed=false;this.now=now;this.random=random;this.duration=duration;this.storage=storage;this.used=new Set();try{const saved=JSON.parse(storage?.getItem(HISTORY_KEY)||'[]');if(Array.isArray(saved))saved.forEach(p=>{if(PROMPTS.includes(p))this.used.add(p);});}catch(_){}this.reset();}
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
  get expired(){return !this.untimed&&this.phase==='drawing'&&this.now()>=this.deadline;}
  start(){if(!['ready','between'].includes(this.phase))return false;this.remaining=this.duration;this.deadline=this.now()+this.remaining;this.phase='drawing';return true;}
  pause(){if(this.phase!=='drawing')return false;this.remaining=Math.max(0,this.deadline-this.now());this.phase='paused';return true;}
  resume(){if(this.phase!=='paused')return false;this.deadline=this.now()+this.remaining;this.phase='drawing';return true;}
  finish(photo){if(!['drawing','paused'].includes(this.phase))return false;this.rounds.push({prompt:this.prompt,photo});this.index++;this.remaining=this.duration;this.phase=this.index===6?'complete':'between';return true;}
 };
});

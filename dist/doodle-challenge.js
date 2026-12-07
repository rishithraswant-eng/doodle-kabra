(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.DoodleChallenge=factory();})(typeof window!=='undefined'?window:this,function(){
 'use strict';
 const PROMPTS=['A sleepy cloud','A dancing cactus','A tiny treehouse','A rocket with a window','A smiling teacup','A bicycle with a basket','A cat in a hat','A happy little sun','A fish in a bubble','A pair of sneakers','A birthday cake','A friendly monster','An umbrella in the rain','A house with a garden','A book with a face','A paper plane','A sunflower','A sleepy moon'];
 return class DoodleChallenge{
  constructor({now=()=>performance.now(),random=Math.random,duration=30000}={}){this.now=now;this.random=random;this.duration=duration;this.reset();}
  reset(){const pool=[...PROMPTS];for(let i=pool.length-1;i>0;i--){const j=Math.floor(this.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}this.prompts=pool.slice(0,6);this.rounds=[];this.index=0;this.phase='ready';this.remaining=this.duration;this.deadline=0;}
  get prompt(){return this.prompts[Math.min(this.index,5)];}
  get seconds(){return Math.ceil(Math.max(0,this.phase==='drawing'?this.deadline-this.now():this.remaining)/1000);}
  get expired(){return this.phase==='drawing'&&this.now()>=this.deadline;}
  start(){if(!['ready','between'].includes(this.phase))return false;this.remaining=this.duration;this.deadline=this.now()+this.remaining;this.phase='drawing';return true;}
  pause(){if(this.phase!=='drawing')return false;this.remaining=Math.max(0,this.deadline-this.now());this.phase='paused';return true;}
  resume(){if(this.phase!=='paused')return false;this.deadline=this.now()+this.remaining;this.phase='drawing';return true;}
  finish(photo){if(!['drawing','paused'].includes(this.phase))return false;this.rounds.push({prompt:this.prompt,photo});this.index++;this.remaining=this.duration;this.phase=this.index===6?'complete':'between';return true;}
 };
});

export class SnowAudio {
 constructor(onError){this.enabled=false;this.musicWanted=false;this.onError=onError;this.buffers={};this.active=new Set();this.lastNote=0;this.loading=null;}
 async init(){
  if(!this.ctx){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('audio');this.ctx=new Audio();this.master=this.ctx.createGain();this.master.gain.value=.5;const compressor=this.ctx.createDynamicsCompressor();compressor.threshold.value=-16;compressor.knee.value=18;compressor.ratio.value=5;this.master.connect(compressor);compressor.connect(this.ctx.destination);}
  await this.ctx.resume();
  if(!this.loading) this.loading=Promise.all(Object.entries({music:'thumb-piano.wav',wonder:'wonder.wav',celebrate:'celebrate.wav'}).map(async([key,file])=>{if(this.buffers[key])return;const r=await fetch(new URL(`audio/${file}`,import.meta.url));if(!r.ok)throw Error('audio');this.buffers[key]=await this.ctx.decodeAudioData(await r.arrayBuffer());})).catch(e=>{this.loading=null;throw e;});
  await this.loading;
 }
 async setEnabled(on){
  if(on){await this.init();this.enabled=true;this.master.gain.setTargetAtTime(.5,this.ctx.currentTime,.08);}
  else{this.enabled=false;this.setMusic(false);if(this.ctx){this.master.gain.setTargetAtTime(0,this.ctx.currentTime,.04);for(const n of this.active){try{n.stop();}catch{}}this.active.clear();}}
 }
 note(index,level=.6){
  if(!this.enabled||!this.ctx||this.ctx.state!=='running'||this.active.size>24)return;
  const now=this.ctx.currentTime;if(now-this.lastNote<.055)return;this.lastNote=now;
  const notes=[587.33,659.26,739.99,880,987.77,1174.66],freq=notes[((index%6)+6)%6];
  const gain=this.ctx.createGain();gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.07*level,now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+1.4);gain.connect(this.master);
  const a=this.ctx.createOscillator(),b=this.ctx.createOscillator();a.type='sine';b.type='sine';a.frequency.value=freq;b.frequency.value=freq*2.002;
  const overtone=this.ctx.createGain();overtone.gain.value=.16;b.connect(overtone);overtone.connect(gain);a.connect(gain);
  for(const osc of [a,b]){this.active.add(osc);osc.onended=()=>{this.active.delete(osc);osc.disconnect();if(!this.active.has(a)&&!this.active.has(b)){gain.disconnect();overtone.disconnect();}};osc.start(now);osc.stop(now+1.45);}
 }
 cue(key){if(!this.enabled||!this.buffers[key]||this.active.size>24)return;const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();source.buffer=this.buffers[key];gain.gain.value=key==='wonder'?.55:.6;source.connect(gain);gain.connect(this.master);this.active.add(source);source.onended=()=>{this.active.delete(source);source.disconnect();gain.disconnect();};source.start();}
 setMusic(on){
  this.musicWanted=on;
  if(this.musicSource){try{this.musicSource.stop();}catch{}this.musicSource.disconnect();this.musicGain.disconnect();this.musicSource=null;}
  if(on&&this.enabled&&this.buffers.music){const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();source.buffer=this.buffers.music;source.loop=true;gain.gain.value=.32;source.connect(gain);gain.connect(this.master);source.start();this.musicSource=source;this.musicGain=gain;}
 }
 visibility(hidden){if(!this.ctx)return;if(hidden)this.ctx.suspend();else if(this.enabled)this.ctx.resume().catch(()=>this.onError());}
}

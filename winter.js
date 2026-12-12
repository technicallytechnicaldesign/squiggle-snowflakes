export class Winter {
 constructor(canvas,onNote){
  this.canvas=canvas;this.ctx=canvas.getContext('2d');this.onNote=onNote;this.designs=[];this.flakes=[];this.sparks=[];this.wind=0;this.paused=matchMedia('(prefers-reduced-motion: reduce)').matches;this.reduced=this.paused;this.time=0;this.last=0;this.pointer=null;this.hop=0;this.depth=0;
  this.stars=Array.from({length:65},()=>({x:Math.random()*600,y:Math.random()*470,r:Math.random()*1.7+.5,p:Math.random()*6.28}));
  for(let i=0;i<24;i++)this.flakes.push(this.flake(true));
  new ResizeObserver(()=>this.resize()).observe(canvas);this.resize();
  canvas.addEventListener('pointerdown',e=>{if(this.pointer||e.button!==0)return;e.preventDefault();const p=this.pos(e);this.pointer={id:e.pointerId,start:p,last:p,distance:0};canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(this.pointer?.id!==e.pointerId)return;const p=this.pos(e),dx=p.x-this.pointer.last.x;this.pointer.distance+=Math.hypot(dx,p.y-this.pointer.last.y);this.pointer.last=p;this.wind=Math.max(-260,Math.min(260,this.wind+dx*3));});
  canvas.addEventListener('pointerup',e=>{if(this.pointer?.id!==e.pointerId)return;const p=this.pos(e);if(this.pointer.distance<14)this.tap(p.x,p.y);this.pointer=null;});
  for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{if(this.pointer?.id===e.pointerId)this.pointer=null;});
  canvas.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();if(!e.repeat){this.gust();this.burst(300,230);}}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();this.wind=e.key==='ArrowLeft'?-180:180;this.onNote(e.key==='ArrowLeft'?0:4);}});
  document.addEventListener('visibilitychange',()=>{this.last=0;});
  requestAnimationFrame(t=>this.frame(t));
 }
 pos(e){const r=this.canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*600,y:(e.clientY-r.top)/r.height*650};}
 resize(){const r=this.canvas.getBoundingClientRect();if(!r.width||!r.height)return;const dpr=Math.min(devicePixelRatio||1,2);this.canvas.width=Math.round(r.width*dpr);this.canvas.height=Math.round(r.height*dpr);this.paint();}
 flake(initial=false,design=null){return{x:Math.random()*600,y:initial?Math.random()*540:-60-Math.random()*130,size:26+Math.random()*42,speed:14+Math.random()*22,angle:Math.random()*6.28,spin:(Math.random()-.5)*.4,phase:Math.random()*6.28,note:Math.floor(Math.random()*6),design:design||this.designs[Math.floor(Math.random()*this.designs.length)]||null};}
 addDesign(svg,onReady){
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}));const image=new Image();
  image.onload=()=>{const sprite=document.createElement('canvas');sprite.width=sprite.height=400;sprite.getContext('2d').drawImage(image,0,0);URL.revokeObjectURL(url);this.designs.push(sprite);if(this.designs.length>8)this.designs.shift();onReady?.(sprite);this.paint();};image.onerror=()=>URL.revokeObjectURL(url);image.src=url;
 }
 release(model,svg){this.addDesign(svg,sprite=>{this.depth=Math.min(40,this.depth+5);for(let i=0;i<12;i++){const f=this.flake(false,sprite);f.y=40+Math.random()*270;f.size=42+Math.random()*40;if(this.flakes.length<40)this.flakes.push(f);else this.flakes[i]=f;}this.burst(300,190);this.hop=1;});}
 setPaused(value){this.paused=value;this.paint();}
 gust(){this.wind=(Math.random()>.5?1:-1)*220;this.hop=1;this.onNote(4);this.burst(300,240);}
 calm(){this.wind=0;this.sparks=[];this.paint();}
 burst(x,y){for(let i=0;i<12;i++){const a=i/12*Math.PI*2;this.sparks.push({x,y,vx:Math.cos(a)*(30+Math.random()*50),vy:Math.sin(a)*(30+Math.random()*50),life:1.1,color:['#a0f4e3','#ffaddf','#fff2c7'][i%3]});}if(this.sparks.length>120)this.sparks.splice(0,this.sparks.length-120);}
 tap(x,y){
  if(Math.hypot(x-283,y-553)<65){this.hop=1;this.burst(283,493);this.onNote(0,true);return;}
  const nearest=this.flakes.reduce((best,f)=>Math.hypot(f.x-x,f.y-y)<Math.hypot(best.x-x,best.y-y)?f:best,this.flakes[0]);
  if(nearest&&Math.hypot(nearest.x-x,nearest.y-y)<Math.max(38,nearest.size*.65)){this.burst(nearest.x,nearest.y);this.onNote(nearest.note);if(!this.paused)Object.assign(nearest,this.flake(false,nearest.design));}
  else{this.burst(x,y);this.onNote(Math.min(5,Math.floor(x/100)));}
  this.paint();
 }
 frame(stamp){
  const dt=this.last?Math.min(.04,(stamp-this.last)/1000):0;this.last=stamp;
  if(!document.hidden){
   if(!this.paused){this.time+=dt;this.wind*=Math.exp(-dt*.75);this.hop=Math.max(0,this.hop-dt*.85);for(const f of this.flakes){f.y+=f.speed*dt;f.x+=(this.wind+Math.sin(this.time*.6+f.phase)*12)*dt;f.angle+=f.spin*dt;if(f.x< -80)f.x=680;if(f.x>680)f.x=-80;if(f.y>645){const design=this.designs.length?this.designs[Math.floor(Math.random()*this.designs.length)]:f.design;Object.assign(f,this.flake(false,design));}}}
   this.sparks=this.sparks.filter(s=>{s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=25*dt;return s.life>0;});
   this.paint();
  }
  requestAnimationFrame(t=>this.frame(t));
 }
 paint(){
  const c=this.ctx;if(!this.canvas.width)return;c.setTransform(this.canvas.width/600,0,0,this.canvas.height/650,0,0);c.clearRect(0,0,600,650);
  const sky=c.createLinearGradient(0,0,100,650);sky.addColorStop(0,'#27204b');sky.addColorStop(.5,'#183b55');sky.addColorStop(1,'#426478');c.fillStyle=sky;c.fillRect(0,0,600,650);
  c.save();c.globalAlpha=.12;const aurora=c.createLinearGradient(0,0,600,300);aurora.addColorStop(0,'#80ffe1');aurora.addColorStop(.6,'#a899ff');aurora.addColorStop(1,'#ffb0dd');c.fillStyle=aurora;c.beginPath();c.moveTo(-50,230);c.bezierCurveTo(150,0,330,310,650,110);c.lineTo(650,180);c.bezierCurveTo(340,390,150,90,-50,290);c.fill();c.restore();
  for(const s of this.stars){c.globalAlpha=.45+(this.reduced?.15:Math.sin(this.time*.6+s.p)*.22);c.fillStyle='#d5e5f4';c.beginPath();c.arc(s.x,s.y,s.r,0,Math.PI*2);c.fill();}c.globalAlpha=1;
  c.save();c.shadowBlur=40;c.shadowColor='#ede2b766';c.fillStyle='#fff0cc';c.beginPath();c.arc(467,116,32,0,Math.PI*2);c.fill();c.shadowBlur=0;c.fillStyle='#29284e';c.beginPath();c.arc(480,104,30,0,Math.PI*2);c.fill();c.restore();
  c.fillStyle='#526e86';c.beginPath();c.moveTo(0,461);c.bezierCurveTo(150,390,330,460,600,401);c.lineTo(600,650);c.lineTo(0,650);c.fill();
  for(const [x,y,size,color] of [[61,460,95,'#1b4c5a'],[110,465,65,'#27556a'],[510,446,90,'#28556a'],[555,460,130,'#214855'],[181,478,53,'#344e68']])this.tree(x,y,size,color);
  c.fillStyle='#b1cadb';c.beginPath();c.moveTo(0,500);c.bezierCurveTo(140,442,395,555,600,467);c.lineTo(600,650);c.lineTo(0,650);c.fill();
  this.cottage(c);
  c.fillStyle='#d7e3ed';c.beginPath();c.moveTo(0,563-this.depth*.2);c.bezierCurveTo(200,510-this.depth,380,601,600,531-this.depth*.4);c.lineTo(600,650);c.lineTo(0,650);c.fill();
  c.strokeStyle='#9fbacc';c.lineWidth=2;c.beginPath();c.ellipse(209,594,7,3,-.6,0,Math.PI*2);c.ellipse(224,584,6,3,-.6,0,Math.PI*2);c.ellipse(239,578,5,2,-.6,0,Math.PI*2);c.stroke();
  this.bunny(c);
  for(const f of this.flakes){c.save();c.translate(f.x,f.y);c.rotate(f.angle);c.globalAlpha=.65+f.size/220;if(f.design)c.drawImage(f.design,-f.size/2,-f.size/2,f.size,f.size);else this.simpleFlake(c,f.size);c.restore();}
  for(const s of this.sparks){c.save();c.globalAlpha=Math.min(1,s.life);c.strokeStyle=s.color;c.lineWidth=2;c.beginPath();c.moveTo(s.x-3,s.y);c.lineTo(s.x+3,s.y);c.moveTo(s.x,s.y-3);c.lineTo(s.x,s.y+3);c.stroke();c.restore();}
 }
 tree(x,y,size,color){const c=this.ctx;c.fillStyle='#526077';c.fillRect(x-4,y-size*.1,8,size*.16);c.fillStyle=color;for(let i=0;i<3;i++){const top=y-size+i*size*.24,w=size*(.18+i*.06);c.beginPath();c.moveTo(x,top);c.lineTo(x+w,top+size*.5);c.lineTo(x-w,top+size*.5);c.closePath();c.fill();c.strokeStyle='#b5d5e0';c.lineWidth=3;c.beginPath();c.moveTo(x-w*.55,top+size*.36);c.lineTo(x,top+size*.04);c.lineTo(x+w*.25,top+size*.21);c.stroke();}}
 cottage(c){c.fillStyle='#5e5972';c.fillRect(392,466,88,65);c.fillStyle='#74647c';c.beginPath();c.moveTo(381,471);c.lineTo(434,428);c.lineTo(491,471);c.closePath();c.fill();c.strokeStyle='#f0e5ee';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(380,470);c.lineTo(434,428);c.lineTo(492,470);c.stroke();c.fillStyle='#ffdc9c';c.shadowColor='#ffc887';c.shadowBlur=22;c.fillRect(414,483,26,25);c.shadowBlur=0;c.strokeStyle='#785675';c.lineWidth=3;c.beginPath();c.moveTo(427,483);c.lineTo(427,508);c.moveTo(414,495);c.lineTo(440,495);c.stroke();c.fillStyle='#393d55';c.fillRect(452,491,18,40);c.fillStyle='#fff0d4';c.beginPath();c.arc(464,511,2,0,6.28);c.fill();}
 bunny(c){const jump=this.reduced?0:Math.sin(this.hop*Math.PI)*29;c.save();c.translate(283,555-jump);c.fillStyle='#68819644';c.beginPath();c.ellipse(0,27+jump,27,6,0,0,6.28);c.fill();c.fillStyle='#eee8f5';c.beginPath();c.ellipse(0,9,24,24,0,0,6.28);c.fill();c.beginPath();c.ellipse(-11,-28,8,29,-.16,0,6.28);c.ellipse(10,-29,8,30,.14,0,6.28);c.fill();c.fillStyle='#e7aacb';c.beginPath();c.ellipse(-11,-29,3.8,20,-.16,0,6.28);c.ellipse(10,-30,3.8,21,.14,0,6.28);c.fill();c.fillStyle='#fff5fc';c.beginPath();c.ellipse(0,-2,25,22,0,0,6.28);c.fill();c.fillStyle='#2c3453';const blink=!this.reduced&&Math.sin(this.time*.9)>.996;c.beginPath();c.ellipse(-9,-5,2.4,blink?.8:3.3,0,0,6.28);c.ellipse(9,-5,2.4,blink?.8:3.3,0,0,6.28);c.fill();c.fillStyle='#eda7c2';c.beginPath();c.ellipse(-16,4,5,2.7,0,0,6.28);c.ellipse(16,4,5,2.7,0,0,6.28);c.fill();c.beginPath();c.moveTo(-3,1);c.lineTo(3,1);c.lineTo(0,5);c.closePath();c.fill();c.strokeStyle='#685878';c.lineWidth=1.2;c.beginPath();c.moveTo(0,5);c.quadraticCurveTo(-3,9,-6,6);c.moveTo(0,5);c.quadraticCurveTo(3,9,6,6);c.stroke();c.fillStyle='#bd91c2';c.fillRect(-20,17,40,7);c.fillRect(9,20,7,17);c.restore();}
 simpleFlake(c,size){c.strokeStyle='#d0effc';c.lineWidth=1.4;for(let i=0;i<6;i++){c.save();c.rotate(i*Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-size*.42);c.moveTo(-size*.1,-size*.26);c.lineTo(0,-size*.16);c.lineTo(size*.1,-size*.26);c.stroke();c.restore();}}
}

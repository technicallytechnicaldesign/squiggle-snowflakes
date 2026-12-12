import { SnowAudio } from './sound.js';
import { Winter } from './winter.js';

const $ = id => document.getElementById(id);
const ns = 'http://www.w3.org/2000/svg';
const colours = ['#8de6ff','#ff9cde','#8cf2c8','#ffd47d','#c3abff','#ffffff'];
const texts = {
 en: {kicker:'A little winter playground',title:'Squiggle Snowflakes',lead:'One little line. Six little wonders.',drawTab:'✎ Draw',snowTab:'❄ Snowfall',drawHeading:'Make a little magic',winterHeading:'Your little winter',hint:'Draw anywhere to begin',undo:'↶ Undo',clear:'New flake',mirror:'✧ Mirror',surprise:'✦ Surprise',keep:'♡ Keep it',release:'❄ Let it snow!',sceneHint:'Tap a flake. Stir the sky.',winterCaption:'Every flake in this sky can be yours.',wind:'≋ Wind',calm:'☾ Calm',collectionHeading:'Your snowflake treasures',shelfEmpty:'Keep a flake here. Tap it to draw with it again.',science:'A little wonder: why six?',fact:'Snowflakes grow with six sides because of the way water molecules fit together. Here, your line turns around the centre six times. That is rotational symmetry!',keys:'Keyboard: focus the drawing, use arrows to move and Space to draw. In the winter sky, Space makes wind. Keep up to 24 flakes on this device. Download your favourites to keep a copy.',guide:'Guides',pause:'Pause snow',resume:'Resume snow',fullscreen:'Full screen',exitFullscreen:'Exit full screen',soundOn:'♫ Sound on',soundOff:'♫ Sound off',musicOn:'♫ Music on',musicOff:'♫ Music off',downloadHeading:'A little flake to keep',downloadLead:'Take your snowflake with you.',png:'Save picture',svg:'Save SVG',turn:['Your turn','Grown-up’s turn'],colors:['Frost blue','Bubblegum pink','Mint green','Golden yellow','Lilac','Snow white'],board:'Snowflake drawing area',scene:'Interactive snowfall: tap flakes to make sounds, drag to make wind, or press Space.',saved:'A little treasure, kept here ♡',already:'This flake is already in your treasures ♡',full:'Kept! The oldest of 24 treasures made room.',released:'Your snowflake is in the sky ✧',loaded:'Your treasure is ready to draw again.',localError:'Storage is full or unavailable. Download to keep a copy.',soundError:'Sound could not load. Tap sound to try again.',downloadError:'Could not save this picture. Try SVG instead.',limit:'A beautiful busy flake! Start a new one to add more.',snowPaused:'The sky is still. Tap flakes to play.',treasure:'Draw with snowflake',downloaded:'Your snowflake is ready to take with you.',offline:'Ready for offline play ✧',undoLimit:'That is the beginning of this flake.',fullscreenError:'Use your browser’s full-screen option on this device.'},
 da: {kicker:'En lille vinterlegeplads',title:'Krusedulle-snefnug',lead:'En lille streg. Seks små vidundere.',drawTab:'✎ Tegn',snowTab:'❄ Snevejr',drawHeading:'Lav lidt magi',winterHeading:'Din lille vinter',hint:'Tegn hvor som helst for at begynde',undo:'↶ Fortryd',clear:'Nyt snefnug',mirror:'✧ Spejl',surprise:'✦ Overrask',keep:'♡ Gem det',release:'❄ Lad det sne!',sceneHint:'Tryk på et fnug. Sæt vinden fri.',winterCaption:'Alle fnuggene på himlen kan være dine.',wind:'≋ Vind',calm:'☾ Stille',collectionHeading:'Dine snefnugskatte',shelfEmpty:'Gem et snefnug her. Tryk på det for at tegne videre.',science:'Et lille vidunder: hvorfor seks?',fact:'Snefnug vokser med seks sider, fordi vandmolekyler passer sammen på den måde. Her drejer din streg seks gange rundt om midten. Det hedder rotationssymmetri!',keys:'Tastatur: Vælg tegnefeltet, flyt med piletasterne, og tegn med mellemrum. På vinterhimlen laver mellemrum vind. Gem op til 24 fnug på denne enhed. Hent dine favoritter for at beholde en kopi.',guide:'Hjælpelinjer',pause:'Pause sne',resume:'Start sne',fullscreen:'Fuld skærm',exitFullscreen:'Luk fuld skærm',soundOn:'♫ Lyd til',soundOff:'♫ Lyd fra',musicOn:'♫ Musik til',musicOff:'♫ Musik fra',downloadHeading:'Et lille snefnug til dig',downloadLead:'Tag dit snefnug med dig.',png:'Gem billede',svg:'Gem SVG',turn:['Din tur','Den voksnes tur'],colors:['Isblå','Tyggegummilyserød','Mintgrøn','Gylden gul','Lilla','Snehvid'],board:'Tegnefelt til snefnug',scene:'Interaktivt snevejr: Tryk på snefnug for at lave lyde, træk for at lave vind, eller tryk mellemrum.',saved:'En lille skat, gemt her ♡',already:'Dette fnug er allerede i dine skatte ♡',full:'Gemt! Det ældste af 24 fnug gav plads.',released:'Dit snefnug er på himlen ✧',loaded:'Din skat er klar til at tegne videre.',localError:'Lageret er fuldt eller utilgængeligt. Hent en kopi.',soundError:'Lyden kunne ikke indlæses. Tryk på lyd for at prøve igen.',downloadError:'Billedet kunne ikke gemmes. Prøv SVG i stedet.',limit:'Sikke et flot fyldigt fnug! Begynd på et nyt for at tegne mere.',snowPaused:'Himlen står stille. Tryk på fnuggene for at spille.',treasure:'Tegn videre på snefnug',downloaded:'Dit snefnug er klar til at tage med.',offline:'Klar til at lege offline ✧',undoLimit:'Her begynder dit snefnug.',fullscreenError:'Brug browserens mulighed for fuld skærm på denne enhed.'}
};
let lang = navigator.language?.startsWith('da') ? 'da' : 'en';
let colour = 0, width = 3.7, mirror = false, turn = 0;
let strokes = [], current = null, pointer = null, keyboard = false, kx = 230, ky = 170;
let treasures = [], guides = true, statusTimer, lastNote = 0;
const audio = new SnowAudio(() => message('soundError'));
const winter = new Winter($('scene'), (note, special) => special ? audio.cue('wonder') : audio.note(note));
function node(tag, attrs = {}) {const e = document.createElementNS(ns, tag);for (const [k,v] of Object.entries(attrs)) e.setAttribute(k, v);return e;}
function cleanModel(value) {
 if (!Array.isArray(value) || value.length > 100) return [];
 return value.filter(s => s && Number.isInteger(s.colour) && s.colour >= 0 && s.colour < 6 && [3.7,7,11].includes(s.width) && Array.isArray(s.points) && s.points.length > 0 && s.points.length <= 700 && s.points.every(p => Array.isArray(p) && p.length === 2 && p.every(n => Number.isFinite(n) && n >= 0 && n <= 400))).map(s => ({colour:s.colour,width:s.width,mirror:s.mirror === true,points:s.points.map(p=>[...p])}));
}
try {
 const saved = JSON.parse(localStorage.getItem('squiggle-winter-v1') || 'null');
 if (saved && typeof saved === 'object') {
  if (['en','da'].includes(saved.lang)) lang = saved.lang;
  strokes = cleanModel(saved.draft);
  if (Array.isArray(saved.treasures)) treasures = saved.treasures.slice(0,24).map(t => ({id:String(t.id).slice(0,50),strokes:cleanModel(t.strokes)})).filter(t => t.strokes.length);
 }
} catch {}
function persist() {
 try {localStorage.setItem('squiggle-winter-v1', JSON.stringify({lang,draft:strokes,treasures}));return true;} catch {message('localError');return false;}
}
function message(key) {clearTimeout(statusTimer);$('status').textContent = texts[lang][key] || '';statusTimer = setTimeout(() => {$('status').textContent='';}, 5500);}
function groupFor(stroke) {
 const g = node('g', {fill:'none',stroke:colours[stroke.colour],'stroke-width':stroke.width,'stroke-linecap':'round','stroke-linejoin':'round'});
 let d = stroke.points.map(([x,y],i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
 if (stroke.points.length === 1) d += ' l0.01 0';
 for(let i=0;i<6;i++) {
  g.append(node('path',{d,transform:`rotate(${i*60} 200 200)`}));
  if(stroke.mirror) g.append(node('path',{d,transform:`rotate(${i*60} 200 200) translate(400 0) scale(-1 1)`}));
 }
 return g;
}
function svgFor(model, backdrop = false) {
 const root = node('svg',{xmlns:ns,viewBox:'0 0 400 400',width:'400',height:'400'});
 if(backdrop) root.append(node('rect',{width:400,height:400,rx:25,fill:'#171e3c'}));
 for(const s of model) root.append(groupFor(s));
 return root;
}
function renderArt() {const fragment = document.createDocumentFragment();for(const s of strokes) fragment.append(groupFor(s));if(current) fragment.append(groupFor(current));$('art').replaceChildren(fragment);controls();}
function controls() {
 const empty = strokes.length === 0 && !current;
 $('hint').hidden = !empty;
 for(const id of ['undo','clear','keep','release','download']) $(id).disabled = empty;
 $('mirror').setAttribute('aria-pressed',mirror);
}
function choose(i) {colour=i;[...$('palette').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));}
function updateAudioUI() {
 $('sound').textContent = texts[lang][audio.enabled ? 'soundOn' : 'soundOff'];$('sound').setAttribute('aria-pressed',audio.enabled);
 $('music').textContent = texts[lang][audio.musicWanted ? 'musicOn' : 'musicOff'];$('music').setAttribute('aria-pressed',audio.musicWanted);
}
function translate() {
 document.documentElement.lang = lang;document.title = texts[lang].title;
 for(const e of document.querySelectorAll('[data-t]')) if(texts[lang][e.dataset.t]) e.textContent = texts[lang][e.dataset.t];
 for(const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed',b.dataset.lang===lang);
 $('turn').textContent = texts[lang].turn[turn];$('pass').setAttribute('aria-label',`${texts[lang].turn[turn]}. ${lang==='da'?'Byt tur':'Swap turns'}`);
 $('boardtitle').textContent = texts[lang].board;$('scene').setAttribute('aria-label',texts[lang].scene);
 $('palette').setAttribute('aria-label',lang==='da'?'Farver':'Colours');
 [...$('palette').children].forEach((b,i)=>b.setAttribute('aria-label',texts[lang].colors[i]));
 $('motion').textContent = texts[lang][winter.paused ? 'resume' : 'pause'];$('motion').setAttribute('aria-pressed',winter.paused);
 updateAudioUI();renderShelf();$('status').textContent='';
}
colours.forEach((c,i) => {const b=document.createElement('button');b.type='button';b.style.setProperty('--c',c);b.append(document.createElement('span'));b.onclick=()=>{choose(i);audio.note(i);};$('palette').append(b);});
for(const b of document.querySelectorAll('[data-lang]')) b.onclick=()=>{end();lang=b.dataset.lang;translate();persist();};
for(const b of document.querySelectorAll('[data-width]')) b.onclick=()=>{end();width=Number(b.dataset.width);for(const n of document.querySelectorAll('[data-width]')) n.setAttribute('aria-pressed',n===b);};
function point(x,y) {const dx=x-200,dy=y-200,r=Math.hypot(dx,dy),k=r>181?181/r:1;return [Math.round((200+dx*k)*10)/10,Math.round((200+dy*k)*10)/10];}
function pos(e) {const p=$('board').createSVGPoint();p.x=e.clientX;p.y=e.clientY;const matrix=$('board').getScreenCTM();if(!matrix) return [200,200];const t=p.matrixTransform(matrix.inverse());return point(t.x,t.y);}
function start(p) {
 if(strokes.length>=100){message('limit');return false;}
 current={colour,width,mirror,points:[p]};renderArt();audio.note(colour);lastNote=performance.now();return true;
}
function add(p) {
 if(!current) return;
 const last=current.points.at(-1);if(Math.hypot(last[0]-p[0],last[1]-p[1])<1.6) return;
 if(current.points.length>=700) current.points=current.points.filter((_,i)=>i%2===0);
 current.points.push(p);
 if(performance.now()-lastNote>160){audio.note((colour+Math.floor(Math.hypot(p[0]-200,p[1]-200)/50))%6,.32);lastNote=performance.now();}
}
function end() {if(current){strokes.push(current);current=null;persist();renderArt();}pointer=null;keyboard=false;}
const board=$('board');
board.addEventListener('pointerdown',e=>{if(pointer!==null||e.button!==0)return;end();e.preventDefault();$('cursor').setAttribute('visibility','hidden');if(start(pos(e))){pointer=e.pointerId;board.setPointerCapture(pointer);}});
board.addEventListener('pointermove',e=>{if(e.pointerId!==pointer)return;const batch=e.getCoalescedEvents?.();for(const p of batch?.length?batch:[e]) add(pos(p));renderArt();});
board.addEventListener('pointerup',e=>{if(e.pointerId!==pointer)return;add(pos(e));end();});
for(const type of ['pointercancel','lostpointercapture']) board.addEventListener(type,e=>{if(e.pointerId===pointer)end();});
board.addEventListener('keydown',e=>{
 if(pointer!==null) return;
 const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
 if(dir){e.preventDefault();[kx,ky]=point(kx+dir[0]*(e.shiftKey?16:6),ky+dir[1]*(e.shiftKey?16:6));$('cursor').setAttribute('cx',kx);$('cursor').setAttribute('cy',ky);$('cursor').setAttribute('visibility','visible');if(keyboard){add([kx,ky]);renderArt();}}
 else if(e.key===' '){e.preventDefault();if(e.repeat)return;if(keyboard)end();else if(start([kx,ky])) keyboard=true;}
 else if(e.key==='Escape') end();
});
board.addEventListener('blur',()=>{if(keyboard)end();$('cursor').setAttribute('visibility','hidden');});
$('undo').onclick=()=>{end();strokes.pop();persist();renderArt();};
$('clear').onclick=()=>{end();strokes=[];turn=0;choose(0);$('turn').textContent=texts[lang].turn[0];$('pass').setAttribute('aria-label',`${texts[lang].turn[0]}. ${lang==='da'?'Byt tur':'Swap turns'}`);persist();renderArt();};
$('mirror').onclick=()=>{end();mirror=!mirror;controls();};
$('pass').onclick=()=>{end();turn=1-turn;choose(turn?1:0);$('turn').textContent=texts[lang].turn[turn];$('pass').setAttribute('aria-label',`${texts[lang].turn[turn]}. ${lang==='da'?'Byt tur':'Swap turns'}`);audio.note(turn?4:0);};
$('guide').onclick=()=>{guides=!guides;$('guides').setAttribute('visibility',guides?'visible':'hidden');$('guide').setAttribute('aria-pressed',guides);};
function surprise() {
 end();const c=Math.floor(Math.random()*5),r=115+Math.random()*45;
 strokes=[{colour:c,width:3.7,mirror:true,points:[[200,200],[200,200-r]]}];
 for(let j=0;j<3;j++){const y=200-r*(.35+j*.23),length=15+Math.random()*22;strokes.push({colour:j===1?(c+1)%5:c,width:j===1?7:3.7,mirror:true,points:[[200,y],[200-length,y-length*.8]]});}
 const pts=Array.from({length:25},(_,i)=>{const a=i/24*Math.PI*2;return [Math.round((200+Math.cos(a)*22)*10)/10,Math.round((200+Math.sin(a)*22)*10)/10];});
 strokes.push({colour:(c+2)%5,width:3.7,mirror:false,points:pts});persist();renderArt();audio.cue('wonder');
}
$('surprise').onclick=surprise;
function renderShelf() {
 $('shelf').replaceChildren();$('collection-count').textContent=`${treasures.length} / 24`;
 if(!treasures.length){const p=document.createElement('p');p.className='shelf-empty';p.textContent=texts[lang].shelfEmpty;$('shelf').append(p);return;}
 for(const [i,t] of treasures.entries()) {
  const b=document.createElement('button');b.className='treasure';b.setAttribute('aria-label',`${texts[lang].treasure} ${i+1}`);b.append(svgFor(t.strokes));
  b.onclick=()=>{end();strokes=structuredClone(t.strokes);persist();renderArt();view('draw');message('loaded');audio.note(i%6);};$('shelf').append(b);
 }
}
$('keep').onclick=()=>{
 end();if(!strokes.length)return;const serial=JSON.stringify(strokes);
 if(treasures.some(t=>JSON.stringify(t.strokes)===serial)){message('already');return;}
 const full=treasures.length>=24;treasures.unshift({id:crypto.randomUUID?.()||String(Date.now()),strokes:structuredClone(strokes)});treasures=treasures.slice(0,24);const ok=persist();renderShelf();if(ok)message(full?'full':'saved');audio.cue('wonder');
};
$('release').onclick=()=>{end();if(!strokes.length)return;winter.release(structuredClone(strokes),svgFor(strokes));audio.cue('celebrate');view('snow');message('released');};
function view(name){end();document.querySelector('.playground').dataset.view=name;$('draw-tab').setAttribute('aria-pressed',name==='draw');$('snow-tab').setAttribute('aria-pressed',name==='snow');winter.resize();}
$('draw-tab').onclick=()=>view('draw');$('snow-tab').onclick=()=>view('snow');
$('wind').onclick=()=>winter.gust();$('calm').onclick=()=>winter.calm();
$('motion').onclick=()=>{winter.setPaused(!winter.paused);$('motion').setAttribute('aria-pressed',winter.paused);$('motion').textContent=texts[lang][winter.paused?'resume':'pause'];if(winter.paused)message('snowPaused');};
$('sound').onclick=async()=>{if(audio.enabled){audio.setEnabled(false);}else{try{await audio.setEnabled(true);audio.note(0);}catch{message('soundError');}}updateAudioUI();};
$('music').onclick=async()=>{try{if(!audio.musicWanted){await audio.setEnabled(true);audio.setMusic(true);}else audio.setMusic(false);}catch{message('soundError');}updateAudioUI();};
document.addEventListener('visibilitychange',()=>audio.visibility(document.hidden));
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else message('fullscreenError');}catch{message('fullscreenError');}};
document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=texts[lang][document.fullscreenElement?'exitFullscreen':'fullscreen'];});
function download(blob,name) {const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);message('downloaded');}
$('download').onclick=()=>{end();if(strokes.length)$('download-dialog').showModal();};
$('svg-download').onclick=()=>{download(new Blob([new XMLSerializer().serializeToString(svgFor(strokes))],{type:'image/svg+xml'}),'snowflake.svg');$('download-dialog').close();};
$('png').onclick=()=>{
 const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svgFor(strokes,true))],{type:'image/svg+xml'}));const image=new Image();
 image.onload=()=>{try{const canvas=document.createElement('canvas');canvas.width=canvas.height=1200;canvas.getContext('2d').drawImage(image,0,0,1200,1200);canvas.toBlob(blob=>{if(blob){download(blob,'snowflake.png');$('download-dialog').close();}else message('downloadError');},'image/png');}catch{message('downloadError');}finally{URL.revokeObjectURL(url);}};
 image.onerror=()=>{URL.revokeObjectURL(url);message('downloadError');};image.src=url;
};
choose(0);translate();renderArt();
for(const t of treasures.slice(0,4)) winter.addDesign(svgFor(t.strokes));
if('serviceWorker' in navigator) window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').then(reg=>{const notify=()=>{const worker=reg.installing;if(worker) worker.addEventListener('statechange',()=>{if(worker.state==='activated')message('offline');});};notify();reg.addEventListener('updatefound',notify);}).catch(()=>{});});

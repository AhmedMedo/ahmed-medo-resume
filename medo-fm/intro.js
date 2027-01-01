const shutter=el('shutter'),shell=document.querySelector('.shell');
let timer,finish,frame,restore,introToken=0,firstTrack;
let pendingSignal=false;
const signal=el('signal'),clickNoise=el('clickNoise');
function silence(){
 clickNoise.pause();clickNoise.currentTime=0;
}
function skip(){
 if(shutter.hidden)return;
 introToken++;clearTimeout(timer);clearTimeout(finish);cancelAnimationFrame(frame);
 stopSong();shutter.hidden=true;shell.inert=false;
 if(restore)restore.focus({preventScroll:true});
 if(pendingSignal){
  statusLine.textContent='Tap to hear the radio signal.';
  reveal();
 }else if(!muted&&musicOn)song(firstTrack);
 firstTrack=null;
}
function introControls(){
 el('hear').textContent=muted?'Turn sound on':blocked?'Tap for sound':'Mute';
 el('skip').textContent=blocked?'Stay muted':'Skip intro';
}
function startTuning(){
 const ticket=++introToken;
 clearTimeout(timer);clearTimeout(finish);
 shutter.style.opacity='1';
 el('message').textContent='Tuning in to Medo FM…';
 shutter.classList.remove('active');void shutter.offsetWidth;
 shutter.classList.add('active');
 // The animation must finish even when autoplay is denied or the network is slow.
 timer=setTimeout(()=>{
  el('message').textContent='Signal locked.';
  timer=setTimeout(()=>{shutter.style.opacity='0';finish=setTimeout(skip,230)},420);
 },1480);
 pendingSignal=false;blocked=false;introControls();
 if(muted)return;
 // Keep the same media element for the tuning sound and the song on WebKit.
 audio.src=signal.src;
 audio.play().catch(error=>{
  if(ticket!==introToken||muted||error.name!=='NotAllowedError')return;
  pendingSignal=true;blocked=true;introControls();soundLabel();
 });
 if(!files.has(channel)&&!firstTrack)firstTrack=lookup(tracks[channel]).catch(()=>null);
}
function intro(manual){
 stopSong();silence();restore=manual?el('restart'):null;
 musicOn=!muted;
 shutter.hidden=false;shutter.style.opacity='1';shell.inert=true;
 startTuning();
 const canvas=el('snow'),ctx=canvas.getContext('2d');
 canvas.width=Math.min(680,Math.ceil(innerWidth*.54));canvas.height=Math.min(540,Math.ceil(innerHeight*.54));
 const noise=ctx.createImageData(canvas.width,canvas.height);
 let then=-100;
 function draw(ts){
  if(ts-then>65){
   for(let i=0;i<noise.data.length;i+=4){
    const v=90+Math.random()*165;noise.data[i]=v;noise.data[i+1]=v;noise.data[i+2]=v;noise.data[i+3]=255;
   }
   ctx.putImageData(noise,0,0);then=ts;
  }
  if(!motion.matches)frame=requestAnimationFrame(draw);
 }
 draw(0);
}
function enableIntro(){setMuted(false);startTuning()}
el('hear').onclick=()=>{
 if(muted||blocked)enableIntro();
 else{setMuted(true);introControls()}
};
shutter.onclick=e=>{if(blocked&&!e.target.closest('button'))enableIntro()};
el('skip').onclick=()=>{if(blocked)setMuted(true);skip()};
el('restart').onclick=()=>intro(true);

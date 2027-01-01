const player=el('player'),audio=el('songAudio'),statusLine=el('songStatus');
// Mute applies to this visit only. Always try the tuning sound on a new load.
let muted=false,seq=0,loading=false,blocked=false,tuning=false;
const files=new Map(),catalog=new Map();
// A finished preview should follow the dial. An explicit pause should not.
let musicOn=!muted;
function soundLabel(){
 const enabled=!muted&&!blocked;
 el('sound').setAttribute('aria-pressed',String(enabled));
 el('sound').setAttribute('aria-label',enabled?'Mute radio sound':'Enable radio sound');
 el('soundState').textContent=blocked?'Listen':muted?'Off':'On';
 const label=loading?'Cancel':!audio.paused?'Pause':blocked?'Listen':files.has(channel)?'Play song':'Play preview';
 for(const button of [el('quickPlay'),el('replay')]){
  button.classList.toggle('loading',loading);
  button.classList.toggle('playing',!loading&&!audio.paused);
  button.setAttribute('aria-label',label+' · '+(files.get(channel)?.name||tracks[channel].title));
  button.querySelector('span').textContent=button.id==='quickPlay'&&label==='Play preview'?'Preview':label;
 }
}
function setMuted(value){
 muted=value;blocked=false;musicOn=!muted;
 if(muted){pendingSignal=false;silence();stopSong()}
 soundLabel();
}
function stopSong(){
 seq++;loading=false;tuning=false;audio.pause();audio.removeAttribute('src');audio.load();
 player.hidden=true;audio.hidden=true;el('store').hidden=true;
 statusLine.textContent='';soundLabel();
}
function selectTrack(){
 const tr=tracks[channel];
 el('now').textContent='0'+(channel+1)+' / '+(files.has(channel)?'Local song':tr.title);
 el('artist').textContent=files.get(channel)?.name||tr.artist;
 el('forget').hidden=!files.has(channel);
 el('choose').textContent=files.has(channel)?'Change file':'Use local song';
 soundLabel();
}
const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
function findRecording(track,results){
 const matches=results.filter(item=>{
  if(!item.trackName||!item.artistName||!item.previewUrl||!item.trackViewUrl)return false;
  const song=normalize(item.trackName.split(/[(\[]/)[0]);
  return song===normalize(track.title)&&normalize(item.artistName)===normalize(track.artist)&&
   !/live at|remix|karaoke|instrumental/i.test(item.trackName)&&
   /^https:\/\/(?:[\w.-]+\.mzstatic\.com|audio-ssl\.itunes\.apple\.com)\//i.test(item.previewUrl)&&
   /^https:\/\/(?:music|itunes)\.apple\.com\//i.test(item.trackViewUrl);
 });
 return matches.find(x=>x.trackName===track.title)||matches[0];
}
// Resolve the selected artist and title in the listener's browser. No audio is proxied or saved.
async function lookup(track){
 if(catalog.has(track))return catalog.get(track);
 const params=new URLSearchParams({term:track.artist+' '+track.title,media:'music',entity:'song',country:'US',limit:'20'});
 const url='https://itunes.apple.com/search?'+params;
 let data;
 const controller=new AbortController(),deadline=setTimeout(()=>controller.abort(),5000);
 try{
  const response=await fetch(url,{signal:controller.signal,credentials:'omit'});
  if(!response.ok)throw Error('Catalog unavailable');
  data=await response.json();
 }catch{
  // The Search API also supports callbacks when a browser cannot use CORS.
  data=await new Promise((resolve,reject)=>{
   const frame=document.createElement('iframe');
   frame.hidden=true;frame.setAttribute('sandbox','allow-scripts');
   const done=()=>{frame.remove();window.removeEventListener('message',receive);clearTimeout(timeout)};
   const receive=e=>{
    if(e.source!==frame.contentWindow)return;
    if(e.data==='failed'){done();reject(Error('No catalog response'));return}
    if(!Array.isArray(e.data?.results))return;
    done();resolve(e.data);
   };
   const timeout=setTimeout(()=>{done();reject(Error('No catalog response'))},4200);
   window.addEventListener('message',receive);
   frame.srcdoc='<script>function catalogResult(data){parent.postMessage(data,"*")}function fail(){parent.postMessage("failed","*")}<\/script><script src="'+url+'&callback=catalogResult" onerror="fail()"><\/script>';
   document.body.append(frame);
  });
 }finally{clearTimeout(deadline)}
 const item=findRecording(track,data.results);
 if(!item)throw Error('No exact match');
 catalog.set(track,item);
 return item;
}
function reveal(){
 player.hidden=false;
}
function audioFailure(){
 loading=false;
 audio.hidden=true;statusLine.textContent='Can’t load this audio. Retry or choose a local MP3 for this channel.';
 soundLabel();
}
async function song(prepared){
 const current=++seq;
 const tr=tracks[channel],file=files.get(channel);
 musicOn=true;loading=true;blocked=false;
 if(muted)setMuted(false);else soundLabel();
 // If the opening sound was denied, play it on the first gesture before the
 // song. This still works when the catalog is slow or unavailable.
 if(pendingSignal){
  tuning=true;
  statusLine.textContent='Tuning in to Medo FM…';reveal();
  audio.src=signal.src;
  try{await audio.play()}
  catch(error){
   if(current!==seq)return;
   tuning=false;loading=false;
   if(error.name==='NotAllowedError'){
    blocked=true;statusLine.textContent='Tap to hear the radio signal.';soundLabel();
   }else{
    pendingSignal=false;stopSong();song();
   }
  }
  return;
 }
 if(!audio.hasAttribute('src')||audio.error){
  audio.hidden=true;
  if(file){
   audio.src=file.url;
   el('store').hidden=true;
  }else{
   statusLine.textContent='Finding the Apple Music preview…';reveal();
   try{
    const item=catalog.get(tr)||await (prepared||lookup(tr));
    if(current!==seq)return;
    if(!item)throw Error('No preview');
    audio.src=item.previewUrl;
    el('store').href=item.trackViewUrl;el('store').hidden=false;
   }catch{
    if(current!==seq)return;
    loading=false;soundLabel();
    statusLine.textContent='Preview unavailable here. Choose a local song to play it in this tab.';reveal();
    return;
   }
  }
 }
 if(current!==seq)return;
 audio.hidden=false;
 statusLine.textContent='Loading audio…';
 reveal();
 try{await audio.play()}
 catch(error){
  if(current!==seq||error.name==='AbortError')return;
  loading=false;
  if(error.name==='NotAllowedError'){
   blocked=true;statusLine.textContent='Tap to enable sound.';soundLabel();
  }
  else audioFailure();
 }
}
audio.addEventListener('playing',()=>{
 if(!shutter.hidden||muted||audio.paused)return;
 if(tuning){pendingSignal=false;return}
 musicOn=true;blocked=false;loading=false;
 statusLine.textContent=files.has(channel)?'Playing from this device':'Song preview provided by iTunes';
 soundLabel();
});
audio.addEventListener('error',()=>{if(shutter.hidden&&audio.hasAttribute('src')&&audio.error)audioFailure()});
audio.addEventListener('pause',()=>{
 if(!shutter.hidden||!audio.hasAttribute('src')||audio.error||!audio.paused||loading)return;
 if(!audio.ended)musicOn=false;
 statusLine.textContent=audio.ended?'Finished':'Paused';soundLabel();
});
audio.addEventListener('ended',()=>{
 if(!shutter.hidden||!audio.ended)return;
 if(tuning){stopSong();playSelectedSong();return}
 statusLine.textContent='Finished';soundLabel();
});
el('sound').onclick=()=>{
 if(muted||blocked)song();else setMuted(true);
};
el('quickPlay').onclick=el('replay').onclick=()=>{
 if(loading){pendingSignal=false;musicOn=false;stopSong()}
 else if(!audio.paused){musicOn=false;audio.pause()}
 else song();
};
// A regular interaction can enable denied autoplay without an extra Play tap.
// Let dedicated controls and channel changes handle their own actions.
document.addEventListener('click',event=>{
 if(!blocked||muted||!shutter.hidden||!event.isTrusted)return;
 if(event.target.closest('#shutter,#sound,#quickPlay,#replay,#restart,#choose,#file,#forget,audio,a,#companies,#previous,#next,#dial,#back,#more'))return;
 song();
},true);
el('choose').onclick=()=>{el('file').value='';el('file').click()};
el('file').onchange=e=>{
 const file=e.target.files[0];if(!file)return;
 stopSong();
 if(files.has(channel))URL.revokeObjectURL(files.get(channel).url);
 files.set(channel,{url:URL.createObjectURL(file),name:file.name});
 selectTrack();song();
};
el('forget').onclick=()=>{
 stopSong();URL.revokeObjectURL(files.get(channel).url);files.delete(channel);selectTrack();
};
function playSelectedSong(){if(!muted&&musicOn)song()}
soundLabel();

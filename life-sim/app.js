(() => {
'use strict';
const scene=document.getElementById('scene');
const lightNames={white:'Soft white',red:'Red',blue:'Blue',dark:'Dark'};
let playing=false;
document.querySelectorAll('.choice[data-light]').forEach(button=>button.addEventListener('click',()=>{
 const light=button.dataset.light;scene.dataset.light=light;
 document.querySelectorAll('.choice').forEach(item=>item.classList.toggle('selected',item===button));
 document.getElementById('light-name').textContent=lightNames[light];
}));
function setPlayback(next){
 playing=next;
 document.querySelectorAll('[data-speaker]').forEach(speaker=>{
  speaker.classList.toggle('is-playing',playing);
  speaker.setAttribute('aria-pressed',String(playing));
  speaker.querySelector('.speaker-label').textContent=playing?'TAP TO PAUSE':'TAP TO PLAY';
 });
 document.getElementById('playback-state').textContent=playing?'Playback playing (visual demo)':'Playback paused';
}
document.querySelectorAll('[data-speaker]').forEach(speaker=>speaker.addEventListener('click',()=>setPlayback(!playing)));
const smoke=document.getElementById('smoke-toggle');
smoke.addEventListener('click',()=>{
 const active=smoke.classList.toggle('active');
 smoke.textContent=active?'ON':'OFF';smoke.setAttribute('aria-pressed',String(active));
 scene.dataset.smoke=active?'on':'off';
});
document.getElementById('fullscreen').addEventListener('click',async()=>{
 try{if(!document.fullscreenElement)await scene.requestFullscreen();else await document.exitFullscreen()}catch(_){}
});
})();
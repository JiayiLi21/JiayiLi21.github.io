(() => {
 'use strict';
 const data=JSON.parse(document.getElementById('lesson-data').textContent);
 const letters=(strand,marks,focus=-1)=>[...strand].map((base,i)=>'<span class="'+[marks?.[i]?'replaced':'',i===focus?'focus-base':''].join(' ')+'">'+base+'</span>').join('');
 function stopOffscreen(root, stop){
  new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop();}).observe(root);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 }
 const gen=document.querySelector('[data-generation-lesson]');
 gen.innerHTML='<div class="lab"><div class="method-title"><span>Recorded generation · CD14 monocyte</span><h3>Watch one sequence take shape</h3></div><div class="ml-progress"><div class="ml-label">Positions 101–124</div><div class="ml-run-letters"></div><div class="ml-tiny">Tint marks a change since the preceding recorded step. The underline locates site 113.</div><div class="ml-whole"></div><div class="ml-axis"><span>1</span><span>Changes across 512 positions</span><span>512</span></div></div><div class="ml-actions"><button class="ml-run-play" type="button">Play</button><button class="ml-run-back" type="button">Back</button><button class="ml-run-next" type="button">Next</button><label>Reverse step <output></output><input type="range" min="0" max="127" value="0" aria-label="Recorded reverse step"></label><button class="ml-zoom" type="button">Inspect step 96</button></div><p class="ml-note"></p></div>';
 const track=gen.querySelector('input'),seq=gen.querySelector('.ml-run-letters'),whole=gen.querySelector('.ml-whole'),read=gen.querySelector('output'),text=gen.querySelector('.ml-note'),playGen=gen.querySelector('.ml-run-play'),back=gen.querySelector('.ml-run-back'),forward=gen.querySelector('.ml-run-next');let ticking;
 function stopGen(){clearInterval(ticking);ticking=undefined;playGen.textContent='Play';}
 function frame(t){
  const [x,diff,count]=data.trace[t],prior=data.trace[Math.max(0,t-1)][0];track.value=t;read.textContent=t;seq.innerHTML=letters(x,[...x].map((a,i)=>a!==prior[i]),12);
  seq.setAttribute('aria-label','Window of strand at reverse step '+t+': '+x);
  whole.innerHTML=diff.map((v,i)=>'<i aria-hidden="true" title="Positions '+(8*i+1)+'–'+(8*i+8)+', '+v+' changes" style="background:rgba(105,79,149,'+(.055+.945*v/8)+')"></i>').join('');
  whole.setAttribute('aria-label','Each block represents eight positions. '+count+' of 512 bases differ from the preceding state.');
  text.textContent=t===0?'The first saved strand is the noise state. Each frame advances one recorded reverse step.':count+' of 512 bases changed from step '+(t-1)+' to step '+t+'. A darker block contains more substitutions.';
  back.disabled=t===0;forward.disabled=t===127;
 }
 track.oninput=()=>{stopGen();frame(+track.value);};back.onclick=()=>{stopGen();frame(Math.max(0,+track.value-1));};forward.onclick=()=>{stopGen();frame(Math.min(127,+track.value+1));};
 playGen.onclick=()=>{if(ticking){stopGen();return;}if(+track.value===127)frame(0);playGen.textContent='Pause';ticking=setInterval(()=>{frame(+track.value+1);if(+track.value===127)stopGen();},145);};
 const sample=document.querySelector('dnacode-sampling');
 const seek=()=>{stopGen();frame(96);};
 gen.querySelector('.ml-zoom').onclick=()=>{seek();sample.showReading('target');location.hash='next-draw';document.getElementById('next-draw').scrollIntoView({block:'start'});};
 sample.addEventListener('click',event=>{if(event.target.closest('[data-mode]'))seek();if(event.target.closest('.sd-draw')){stopGen();if(sample.dataset.phase==='before')seek();}});
 const observer=new MutationObserver(()=>{if(sample.dataset.phase==='after')frame(97);});observer.observe(sample,{attributes:true,attributeFilter:['data-phase']});
 stopOffscreen(gen,stopGen);frame(0);
})();

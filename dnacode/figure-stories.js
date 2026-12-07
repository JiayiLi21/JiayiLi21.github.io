(() => {
  'use strict';

  const recorded=JSON.parse(document.getElementById('overview-states').textContent);
  const frameNumbers = [64,64,65,80,95,127];
  const lessons = {
    overview: [
      'The model reads one strand in the target cell and in other cells.',
      'At each column, the teal and gray marks show how strongly the target and other cells support the base already on the strand. The marks use the same scale.',
      'Recorded step 65. The lower row shows what was actually sampled at the next step. The marks above summarize model preferences.',
      'Recorded step 80. The model has compared the cell contexts again on each intervening strand.',
      'Recorded step 95. The same positions stay aligned as the strand changes.',
      'Recorded step 127. The lower row is the final sequence in this window.'
    ],
    training: [
      'Start with the measured sequence. In the example drawn here, the second and fourth letters change as noise is added. The original strand stays available during training.',
      'The noisy strand enters the model from the left. The cell context and noise level enter from above. Each column on the right shows the model’s relative support for the four bases at one position.',
      'The clean and noisy strands and the known corruption process supply a training target. The loss compares the predicted substitution ratios with that target and updates the model weights.'
    ]
  };
  const narrow = matchMedia('(max-width:680px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const full = [0,0,960,235];
  const crops = [[9,45,294,128],[140,53,467,203],[300,30,640,233]];
  const zones = ['zone-corrupt','zone-condition','zone-learn'];
  // The overview and the mobile camera use the coordinate system of the printed panels.
  function showTraining(player, step) {
    const canvas = player.querySelector('.training-canvas');
    const box = narrow.matches && step >= 0 ? crops[step] : full;
    const start = canvas.getAttribute('viewBox').split(/\s+/).map(Number);
    if (player.camera) cancelAnimationFrame(player.camera);
    if (reduced.matches || !narrow.matches) {
      canvas.setAttribute('viewBox', box.join(' '));
    } else {
      const begin = performance.now();
      const move = time => {
        const t = Math.min(1,(time-begin)/420);
        const mix = t*t*(3-2*t);
        canvas.setAttribute('viewBox', start.map((v,i)=>v+(box[i]-v)*mix).join(' '));
        if (t<1) player.camera=requestAnimationFrame(move);
      };
      player.camera=requestAnimationFrame(move);
    }
    const overlay = canvas.querySelector('.art-focus');
    if (step >= 0) overlay.setAttribute('clip-path','url(#'+zones[step]+')');
  }

  function paintRecordedFrame(player,n) {
    player.dataset.recordedStep=n;
    if(player.scrubber)player.scrubber.value=n;
    const lower=recorded[n];
    player.querySelectorAll('[data-part="output"] text[data-position]').forEach(base=>{
      base.textContent=lower[Number(base.dataset.position)-247];
    });
    const stamp=player.querySelector('[data-record-index]');
    if(stamp)stamp.textContent=n;
  }

  function showOverview(player, step) {
    const shown = [new Set(['strand','contexts']),new Set(['strand','contexts','compare']),new Set(['strand','output'])];
    player.classList.toggle('focused',step>=0);
    paintRecordedFrame(player,step<0?127:frameNumbers[step]);
    for (const part of player.querySelectorAll('.hero-ink [data-part]')) {
      part.classList.toggle('receded',step>=0&&!shown[Math.min(step,2)].has(part.dataset.part));
    }
  }

  function attach(player) {
    const name=player.dataset.story, lines=lessons[name];
    if (name==='overview' && !player.querySelector('.hero-ink [data-part="compare"]')) return;
    const play=player.querySelector('[data-play]'),prev=player.querySelector('[data-prev]'),next=player.querySelector('[data-next]'),all=player.querySelector('[data-all]');
    const narrative=player.querySelector('.stage-narrative');
    const label=document.createElement('label'), scrub=document.createElement('input');
    label.className='story-scrub';
    label.append(name==='overview'?'Recorded step':'Training stage',scrub);
    scrub.type='range';
    scrub.min=name==='overview'?'64':'0';
    scrub.max=name==='overview'?'127':String(lines.length-1);
    scrub.step='1';
    player.querySelector('.story-bar').append(label);
    player.scrubber=scrub;
    let step=-1, timeout=0;
    const draw=name==='training'?showTraining:showOverview;
    function render(n) {
      step=n;
      player.classList.remove("hold");
      if (n<0) delete player.dataset.step; else player.dataset.step=n;
      prev.disabled=n<0;
      next.disabled=n===lines.length-1;
      all.setAttribute('aria-pressed',String(n<0));
      narrative.textContent=n<0?'':lines[n];
      if (name==='overview' && n>=2) {
        const marker=document.createElement('span');
        marker.setAttribute('data-record-index','');
        narrative.replaceChildren('Recorded step ',marker,'. '+lines[n].split('. ').slice(1).join('. '));
      }
      draw(player,n);
      if(name==='training')scrub.value=Math.max(0,n);
    }
    function stop(freeze=false) {
      if(freeze)player.classList.add('hold');
      clearTimeout(timeout);
      timeout=0;
      play.innerHTML='<span aria-hidden="true">▶</span> Play';
      play.setAttribute('aria-label','Play '+(name==='training'?'Figure 2b':'Figure 1'));
    }
    function runRecorded() {
      const current=Number(player.dataset.recordedStep);
      const newFrame=reduced.matches ? (frameNumbers.find(n=>n>current)??127) : current+1;
      const key=frameNumbers.indexOf(newFrame);
      if (key>=2) render(key); else paintRecordedFrame(player,newFrame);
      if (newFrame===127) stop();
      else timeout=setTimeout(runRecorded,key>=2?950:110);
    }
    function advance() {
      render(step+1);
      if(step===lines.length-1) stop();
      else if(name==='overview' && step===2) timeout=setTimeout(runRecorded,950);
      else timeout=setTimeout(advance,4300);
    }
    play.onclick=()=>{
      if(timeout){stop(true);return;}
      const wasHeld=player.classList.contains('hold');
      player.classList.remove('hold');
      if(step>=lines.length-1)render(-1);
      play.innerHTML='<span aria-hidden="true">Ⅱ</span> Pause';
      play.setAttribute('aria-label','Pause figure animation');
      if(name==='overview' && step>=2) timeout=setTimeout(runRecorded,180);
      else if(wasHeld) timeout=setTimeout(advance,1800);
      else advance();
    };
    scrub.oninput=()=>{
      const value=Number(scrub.value);stop();
      if(name==='training'){render(value);return;}
      const phase=value===64?1:value<80?2:value<95?3:value<127?4:5;
      render(phase);paintRecordedFrame(player,value);
    };
    prev.onclick=()=>{stop();render(Math.max(-1,step-1));};
    next.onclick=()=>{stop();render(Math.min(lines.length-1,step+1));};
    all.onclick=()=>{stop();render(-1);};
    narrow.addEventListener('change',()=>draw(player,step));
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
    new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop();}).observe(player);
    player.classList.add('ready');
    render(-1);
    if(name==='overview'){
      const surface=player.querySelector('.hero-ink');
      let active=null;
      const marks=[...surface.querySelectorAll('[data-position]')];
      function column(pos){
        if(pos===active)return;active=pos;
        marks.forEach(mark=>{
          mark.classList.toggle('position-dim',pos!=null&&mark.dataset.position!==pos);
          mark.classList.toggle('position-active',pos!=null&&mark.dataset.position===pos);
        });
      }
      surface.querySelectorAll('[data-part="compare"] [data-position]').forEach(pair=>{
        pair.setAttribute('tabindex','0');
        pair.setAttribute('role','img');
        pair.setAttribute('aria-label','Position '+pair.dataset.position+'. Support for the current base: target '+Number(pair.dataset.targetWeight).toFixed(2)+', other cells '+Number(pair.dataset.referenceWeight).toFixed(2)+'.');
      });
      surface.addEventListener('focusin',e=>column(e.target.closest('[data-position]')?.dataset.position??null));
      surface.addEventListener('focusout',()=>column(null));
      surface.addEventListener('pointerover',e=>column(e.target.closest('[data-position]')?.dataset.position??null));
      surface.addEventListener('pointerleave',()=>column(null));
      surface.addEventListener('pointercancel',()=>column(null));
      surface.addEventListener('click',e=>column(e.target.closest('[data-position]')?.dataset.position??null));
    }
  }
  document.querySelectorAll('[data-story]').forEach(attach);
})();

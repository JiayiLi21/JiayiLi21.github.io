/* A published training illustration followed by one recorded trajectory.
   The site-change masks encode differences between archived adjacent states. */
(() => {
  'use strict';
  const scene = document.querySelector('[data-strand-film]');
  if (!scene) return;
  const one = selector => scene.querySelector(selector);
  const trace = JSON.parse(document.getElementById('lesson-data').textContent).trace;
  const masks = atob(JSON.parse(one('[data-sf-mask]').textContent));
  const support = JSON.parse(one('[data-sf-support]').textContent);
  if (trace.length !== 128 || masks.length !== 128 * 64) return;
  const learn = one('.sf-learning'), generate = one('.sf-generating');
  const chart = one('[data-sf-comparison]'), spark = one('[data-sf-spark]');
  const noisy = [...one('[data-sf-noisy]').children];
  const steps = [...scene.querySelectorAll('[data-sf-chapter]')];
  const gauges = [...scene.querySelectorAll('.sf-gauge')];
  const letterWindow = one('[data-sf-window]');
  const ns = 'http://www.w3.org/2000/svg';
  const slider = one('[data-sf-scrub]'), play = one('[data-sf-play]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 27720, end = 1320, starts = [0, 290, 620, 1000];
  const evaluation = one('.sf-eval');
  const benchmark = JSON.parse(document.querySelector('#pbmc .er-data').textContent);
  const example = benchmark.records['DNA-CoDe'];
  const rows = benchmark.names.map((name, i) => {
    const row = document.createElement('div');
    row.innerHTML = '<span></span><i><b></b></i><output></output>';
    row.firstChild.textContent = name;
    if (i === benchmark.target) row.className = 'intended';
    evaluation.querySelector('.eval-rows').append(row);
    return row;
  });
  const substr = [109,117];
  const unit = x => Math.min(1, Math.max(0, x));
  const smooth = x => {const t=unit(x);return t*t*(3-2*t);};
  const ramp = (x, start, end) => smooth((x-start)/(end-start));
  const areas = [], sampled = [], values = [];
  let playing = false, raf = 0, p = 0, lastStep = -1, lastChapter = -1, lastCopy = '';
  function svg(name, attrs) {
    const el = document.createElementNS(ns, name);
    for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
    return el;
  }
  function show(el, opacity) {
    el.style.opacity = String(opacity);
    el.style.visibility = opacity > 0 ? 'visible' : 'hidden';
    el.setAttribute('aria-hidden',String(opacity < .5));
  }
  // Four rows of 128 positions. Bars mark changes at their exact recorded locations.
  for (let row=0; row<4; row++) {
    const strip = document.createElement('div');strip.className='sf-strip';
    const index=document.createElement('small');index.textContent=String(128*row+1);
    const track = svg('svg',{viewBox:'0 0 512 12', preserveAspectRatio:'none', 'aria-hidden':'true'});
    let template = '';
    for (let i=0;i<128;i++) template+='M'+(4*i+1.5)+' 2v8';
    track.append(svg('path',{d:template,fill:'none',stroke:'#ded9e5','stroke-width':2.1}));
    const marks=svg('path',{fill:'none',stroke:'#638b8e','stroke-width':2.7});
    areas.push(marks);track.append(marks);
    if(row===0)track.append(svg('rect',{x:(substr[0]-1)*4,y:.35,width:(substr[1]-substr[0]+1)*4,height:11.3,rx:1.5,fill:'none',stroke:'#646078','stroke-width':1.3}));
    strip.append(index,track);one('[data-sf-strands]').append(strip);
  }
  for(let i=0;i<9;i++){const b=document.createElement('b');sampled.push(b);letterWindow.append(b);}
  for (const gauge of gauges) values.push([gauge.querySelector('output'),gauge.querySelector('.sf-gauge-fill')]);
  function recorded(s) {
    if(lastStep===s)return;
    lastStep=s;
    const [window,_,count]=trace[s], previous=trace[Math.max(0,s-1)][0];
    for(let row=0;row<4;row++){
      let marks='';
      for(let col=0;col<128;col++){
        const i=row*128+col;
        if(masks.charCodeAt(s*64+(i>>3)) & (1<<(i%8)))marks+='M'+(4*col+1.5)+' 1.5v9';
      }
      areas[row].setAttribute('d',marks);
    }
    for(let i=0;i<9;i++){
      const j=substr[0]-101+i;
      sampled[i].textContent=window[j];sampled[i].classList.toggle('sf-altered',previous[j]!==window[j]);
    }
    one('[data-sf-run]').textContent='Reverse step '+s+' of 127';
    letterWindow.setAttribute('aria-label','Positions 109 through 117 at reverse step '+s+': '+window.slice(8,17)+'.');
    one('[data-sf-strands]').setAttribute('aria-label',s===0?'All 512 positions of the starting noise state.':count+' of 512 positions changed between steps '+(s-1)+' and '+s+'.');
    one('[data-sf-count]').textContent=s===0?'Starting noise state':count+' of 512 positions changed';
  }
  function render(value) {
    p=Math.max(0,Math.min(end,value));slider.value=String(Math.round(p));
    const chapter=p<290?0:p<620?1:p<1000?2:3;
    const cut=motion.matches?Number(p>=290):ramp(p,280,300);
    show(learn,1-cut);const evaluating = ramp(p,990,1000);
    show(generate,cut*(1-evaluating));show(evaluation,evaluating);
    if (evaluating > 0) {
      const prefix = example.prefix[Math.floor(unit((p-1120)/192)*(example.prefix.length-1))];
      const count = p>=1120;
      rows.forEach((row,i) => {
        const val = count ? prefix.hits[i]/prefix.n : example.raw[i]/Math.max(...example.raw);
        row.querySelector('b').style.width = (100*val)+'%';
        row.querySelector('output').value = count ? prefix.hits[i]+' / '+prefix.n : example.raw[i].toFixed(2);
      });
      evaluation.querySelector('[data-eval-result]').textContent = count ?
        'Seed 0 · mean target hit '+(100*prefix.hits.reduce((a,b)=>a+b,0)/(prefix.n*rows.length)).toFixed(1)+'%' :
        'Raw margin +0.235 · CD14 ranks first after calibration';
    }
    const comparing=motion.matches?Number(p>=620&&p<840):ramp(p,610,625)*(1-ramp(p,835,855));
    show(chart,comparing);show(spark,1-comparing);
    const forward=unit(p/152);
    // Reveal a single illustrated noisy draw, without implying a second training history.
    // The 6-base clean and noisy examples are the letters printed in Fig. 2b.
    noisy.forEach((el,i)=>{
      const a=ramp(forward,i*.115,i*.115+.20);
      const hasChanged=[1,3].includes(i);
      el.classList.toggle('sf-altered',hasChanged&&a>.5);
      el.style.opacity=String(.13+.87*a);
    });
    const targetOpacity = ramp(p,145,192) * (1-ramp(p,278,300));
    const target = one('[data-sf-target]');
    target.style.opacity=String(targetOpacity);
    target.setAttribute('aria-hidden',String(targetOpacity<.55));
    const observedT = one('[data-sf-clean]').children[1], noisyC = noisy[1];
    for (const base of [observedT,noisyC])base.classList.toggle('sf-known-site',targetOpacity>.3);
    target.querySelectorAll('.sf-target-marks i').forEach(strip=>{strip.style.transform='scaleX('+ramp(p,155,205)+')';});
    one('[data-sf-ratio]').style.opacity=String(ramp(p,185,210));
    const time = p<290?0:p<620?Math.min(96,Math.floor((p-290)*96/330)):p<793?96:p<840?97:Math.min(127,97+Math.floor((p-840)*30/160));
    recorded(time);
    sampled[4].classList.toggle('sf-focal',p>=620&&p<840);
    for(let i=0;i<values.length;i++){
      const growth=ramp(p,620+i*47,653+i*47);
      const [out,bar]=values[i];
      // The bars reveal archived values; intermediate animation lengths represent no extra measurements.
      bar.style.width=(growth*support[i])+'%';out.textContent=growth>=.995?support[i].toFixed(1)+'%':'—';
    }
    const fit=one('[data-sf-fit]');fit.textContent=chapter===0?'· training':chapter===3?'· evaluation':'· weights fixed';fit.parentElement.style.visibility=chapter===3?'hidden':'';fit.parentElement.classList.toggle('sf-frozen',chapter!==0);
    let caption=p<135?'Adding noise changes two letters in this training example.'
      :p<290?'Given the original T, the training target assigns T five times the weight of C at this noise level.'
      :p<620?'Generation starts from a fresh random strand. Each teal mark shows where the latest draw changed a base.'
      :p<678?'Hold the strand at step 96. Read it in the six other cell contexts, then in the CD14 target.'
      :p<793?'G has more support under the target condition. Comparing the two readings raises its weight for the next draw.'
      :p<840?'The next recorded draw changes A to G at position 113. The other 511 positions stay the same.'
      :p<1000?'The same fitted model continues reading each new strand across cell contexts.'
      :p<1120?'A separate benchmark example shows how a completed design is scored across seven cells.'
      :'Count calibrated target hits within each cell, then average the seven rates.';
    if(caption!==lastCopy){one('[data-sf-caption]').textContent=caption;lastCopy=caption;}
    if(chapter!==lastChapter){steps.forEach((el,i)=>{if(chapter===i)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');});lastChapter=chapter;}
    slider.setAttribute('aria-valuetext',steps[chapter].textContent+(chapter===0||chapter===3?'':', reverse step '+time));
    scene.dispatchEvent(new CustomEvent('strandfilm:progress',{bubbles:true,detail:{progress:Math.min(1,p/1000)}}));
  }
  function pause(){
    playing=false;cancelAnimationFrame(raf);play.setAttribute('aria-pressed','false');
    play.querySelector('span').textContent=p>=end?'Replay':'Play';
    play.setAttribute('aria-label',p>=end?'Replay the method walkthrough':'Play the method walkthrough');
  }
  function start(){
    if(playing){pause();return;}
    if(p>=end)render(0);
    playing=true;play.setAttribute('aria-pressed','true');play.querySelector('span').textContent='Pause';play.setAttribute('aria-label','Pause the method walkthrough');
    const origin=p, began=performance.now();
    function tick(now){if(!playing)return;render(origin+(now-began)*end/duration);if(p>=end){pause();return;} raf=requestAnimationFrame(tick);}
    raf=requestAnimationFrame(tick);
  }
  play.addEventListener('click',start);
  for(const button of steps)button.addEventListener('click',()=>{render(starts[Number(button.dataset.sfChapter)]);pause();});
  slider.addEventListener('input',()=>{render(Number(slider.value));pause();});
  slider.addEventListener('keydown',event=>{if(event.key===' '){event.preventDefault();start();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  motion.addEventListener('change',()=>{pause();render(p);});
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&playing)pause();}).observe(scene);
  generate.hidden=false;one('.sf-controls').hidden=false;
  render(0);pause();
})();

// A quiet locator connects the film to the coordinates of the printed Figure 2b.
(() => {
  const stage = document.querySelector('#training .training-stage');
  if (!stage) return;
  const marks = [...stage.querySelectorAll('[data-fig2-part]')];
  const clamp01 = n => Math.min(1, Math.max(0, n));
  const rise = (value, start, width) => clamp01((value - start) / width);
  const pulse = (t, a, b, w) => rise(t, a, w) * (1 - rise(t, b, w));
  function locate(event) {
    const t = event.detail.progress;
    const alpha = {
      observed: pulse(t, 0, .15, .035),
      noisy: pulse(t, .045, .21, .04),
      model: pulse(t, .14, .285, .03) + .72 * rise(t, .33, .035),
      field: pulse(t, .19, .275, .025)
    };
    for (const mark of marks) {
      mark.style.opacity = String(clamp01(alpha[mark.dataset.fig2Part]));
    }
  }
  stage.addEventListener('strandfilm:progress', locate);
})();

// The native player shares the interactive timeline and returns to the viewed position.
(() => {
  const trigger = document.querySelector('[data-sf-cinema]');
  if (!trigger) return;
  const scene = trigger.closest('.strand-film');
  const slider = scene.querySelector('[data-sf-scrub]');
  const play = scene.querySelector('[data-sf-play]');
  const dialog = document.createElement('dialog');
  dialog.className = 'sf-screen';
  dialog.setAttribute('aria-label', 'From training to sampling');
  dialog.innerHTML = '<form method="dialog"><button aria-label="Close video" autofocus>×</button></form><video controls playsinline controlslist="nodownload" preload="none" aria-label="From training to sampling"></video>';
  document.body.append(dialog);
  const video = dialog.querySelector('video');
  const lead = .7, runningTime = 27.72;
  trigger.addEventListener('click', () => {
    if (play.getAttribute('aria-pressed') === 'true') play.click();
    if (!video.hasAttribute('src')) video.setAttribute('src', 'figures/training-to-sampling.mp4');
    dialog.showModal();
    const position = Number(slider.value) / Number(slider.max);
    const seek = () => {video.currentTime = position >= 1 || position === 0 ? 0 : lead + runningTime * position;};
    if (video.readyState >= 1) seek();
    else video.addEventListener('loadedmetadata', seek, {once:true});
    video.play().catch(() => {});
  });
  dialog.addEventListener('close', () => {
    video.pause();
    if (video.readyState >= 1) {
      slider.value = Math.round(Number(slider.max) * Math.min(1, Math.max(0, (video.currentTime - lead) / runningTime)));
      slider.dispatchEvent(new Event('input', {bubbles:true}));
    }
    trigger.focus({preventScroll:true});
  });
})();

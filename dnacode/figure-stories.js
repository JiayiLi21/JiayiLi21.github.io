/* Figure 1 uses the printed paths and the recorded samples at their own indices. */
(() => {
  const hero = document.querySelector('.hero-player');
  if (!hero) return;
  const frames = JSON.parse(document.getElementById('overview-states').textContent);
  const start = frames.positions[0];
  const last = frames.rows.length - 1;
  const slider = hero.querySelector('#hero-time');
  const play = hero.querySelector('[data-play]');
  const output = hero.querySelector('[data-record-index]');
  const surface = hero.querySelector('.hero-ink');
  const svgNS = 'http://www.w3.org/2000/svg';
  let timer;
  function element(tag, attributes) {
    const node = document.createElementNS(svgNS,tag);
    for (const [name,value] of Object.entries(attributes)) node.setAttribute(name,value);
    return node;
  }
  const canvases = Array.from(surface.querySelectorAll('svg.figure-wide, svg.figure-portrait'), svg => {
    const wide = svg.classList.contains('figure-wide');
    const prefix = wide ? 'wide' : 'portrait';
    const firstY = wide ? 52 : 158, finalY = wide ? 121 : 212;
    const compare = svg.querySelector('[data-part="compare"]');
    const columns = Array.from(compare.children).filter(group => group.hasAttribute('data-position'));
    const defs = element('defs',{}), clip = element('clipPath',{id:prefix+'-history',clipPathUnits:'userSpaceOnUse'});
    const rect = element('rect',{x:0,y:0,width:wide?900:350,height:finalY+3});
    clip.append(rect);defs.append(clip);svg.prepend(defs);
    columns.forEach(column => {
      column.setAttribute('clip-path','url(#'+prefix+'-history)');
      const count = column.querySelectorAll('[data-event]').length;
      const title=element('title',{});title.textContent='Position '+column.dataset.position+' · '+count+' recorded changes';
      column.prepend(title);
    });
    const letters = Array.from(svg.querySelectorAll('[data-part="output"] text[data-position]'));
    const firstX = Number(letters[0].getAttribute('x')), lastX = Number(letters.at(-1).getAttribute('x'));
    const line = element('line',{x1:firstX-8,x2:lastX+8,'stroke':'#9b91a7','stroke-width':'.65','stroke-dasharray':'2 4','pointer-events':'none'});
    compare.append(line);
    const sampleLabel = Array.from(svg.querySelectorAll('[data-part="output"] text')).find(n=>n.textContent==='De novo regulatory DNA');
    return {rect, line, letters, firstY, finalY, sampleLabel};
  });
  function render(n) {
    const frame = frames.rows[n];
    for (const {rect,line,letters,firstY,finalY,sampleLabel} of canvases) {
      const y = firstY + (finalY-firstY)*Math.log1p(n/5)/Math.log1p(last/5);
      rect.setAttribute('height',y+(n===last?1.5:0.3));
      line.setAttribute('y1',y);line.setAttribute('y2',y);
      line.setAttribute('visibility',n===last || n===0?'hidden':'visible');
      letters.forEach(letter => {letter.textContent=frame.sequence[Number(letter.dataset.position)-start];});
      sampleLabel.textContent = n===last?'De novo regulatory DNA':'Current sample';
    }
    hero.dataset.recordedStep = String(n);
    slider.value=n;output.textContent=n;
    slider.setAttribute('aria-valuetext','Recorded reverse step '+n+' of '+last+'. Early steps are expanded in the printed trace.');
  }
  function stop() {
    clearInterval(timer);timer=null;
    play.innerHTML='<span aria-hidden="true">▶</span> Play';
    play.setAttribute('aria-label','Replay Figure 1 trajectory');play.setAttribute('aria-pressed','false');
  }
  function setColumn(position) {
    for (const mark of surface.querySelectorAll('[data-position]')) mark.classList.toggle('position-dim',Boolean(position)&&mark.dataset.position!==position);
  }
  surface.addEventListener('pointerover',e=>setColumn(e.target.closest('[data-position]')?.dataset.position));
  surface.addEventListener('pointerleave',()=>setColumn(null));
  surface.addEventListener('pointercancel',()=>setColumn(null));
  play.addEventListener('click',()=>{
    if(timer)return stop();
    if(+slider.value===last) render(0);
    play.innerHTML='<span aria-hidden="true">Ⅱ</span> Pause';
    play.setAttribute('aria-label','Pause Figure 1 trajectory');play.setAttribute('aria-pressed','true');
    timer=setInterval(()=>{const next=Math.min(last,+slider.value+1);render(next);if(next===last)stop();},115);
  });
  slider.addEventListener('input',()=>{stop();render(+slider.value);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop();}).observe(hero);
  hero.classList.add('ready');
  render(last);
})();

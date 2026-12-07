(() => {
  const root = document.querySelector('[data-point-reader]');
  if (!root) return;
  const data = JSON.parse(root.querySelector('[data-point-source]').textContent);
  const panel = root.closest('#fig5a');
  const one = s => root.querySelector(s);
  const arm = one('[data-point-arm]'), cell = one('[data-point-cell]');
  const slider = one('input'), play = one('[data-point-play]');
  const marker = panel.querySelector('.point-pin'), bar = panel.querySelector('.point-barpin');
  const lanes = [...root.querySelectorAll('.point-lane')];
  const steps = ['Design profile', 'UMAP coordinate', 'Pool statistic'];
  const axis = document.createElement('div');
  axis.className = 'point-vector';
  one('[data-point-title]').after(axis);
  const glyphs = data.cells.map(name => {
    const cell = document.createElement('span');
    cell.title = name;
    const ink = document.createElement('i'); cell.append(ink);axis.append(cell);
    return ink;
  });
  const tag = document.createElementNS('http://www.w3.org/2000/svg','text');
  tag.setAttribute('class','map-design-id');tag.setAttribute('text-anchor','middle');
  tag.setAttribute('paint-order','stroke');tag.setAttribute('stroke','white');tag.setAttribute('stroke-width','2');
  marker.parentElement.append(tag);
  let timer;
  function render() {
    const k = cell.selectedIndex, phase = Number(slider.value), name = cell.value;
    const pool = data.arms[arm.value], row = pool.examples[k];
    const values = phase < 2 ? row.scores : pool.distances;
    const peak = Math.max(...values);
    for (const [i, lane] of lanes.entries()) {
      lane.querySelector('i').style.width = (values[i] / peak * 100) + '%';
      lane.querySelector('output').value = values[i].toFixed(2);
      lane.classList.toggle('point-selected', i === k);
    }
    one('[data-point-title]').textContent = phase < 2 ? 'One design, seven predicted activities' : 'Distance of each cell-type centroid from the common center';
    one('[data-point-origin]').textContent = phase < 2
      ? 'First plotted '+name+' design in this pool · seed '+row.seed+' · design '+row.number+' within its cell type'
      : '5,376 designs · 768 per intended cell type · all three generation seeds';
    one('[data-point-note]').textContent = [
      'These are the seven raw evaluator scores for this design. The paper log-transforms and scales each score using the held-out real sequences.',
      'The ring marks this design on the '+arm.value+' map. Its seven normalized scores pass through the UMAP fitted to 1,792 held-out real elements.',
      'Average these seven distances in the original profile space to get '+pool.S7.toFixed(2)+'. Dividing by the real-reference value ('+data.reference.toFixed(2)+') gives the printed '+pool.ratio.toFixed(2)+'×.'
    ][phase];
    axis.hidden=phase===2;
    glyphs.forEach((glyph,i)=>{
      const x=row.scores[i]/Math.max(...row.scores);
      glyph.style.height=(10+85*x)+'%';
      glyph.parentElement.title=data.cells[i]+' · '+row.scores[i].toFixed(2);
      glyph.parentElement.classList.toggle('point-target',i===k);
    });
    tag.textContent=name+' · #'+row.number;
    tag.setAttribute('x',String(Math.max(25,Math.min(367,row.xy[0]))));
    tag.setAttribute('y',String(row.xy[1]-7));tag.style.opacity=phase===1?'1':'0';
    marker.setAttribute('transform','translate('+row.xy.join(' ')+')');
    marker.style.opacity = phase === 1 ? '1' : phase === 0 ? '.35' : '0';
    bar.setAttribute('x', arm.value === 'Standard' ? '146' : '276');
    bar.setAttribute('width', arm.value === 'Standard' ? '85' : '116');
    bar.setAttribute('y','122'); bar.style.opacity = phase === 2 ? '1' : '0';
    one('[data-point-step]').value = steps[phase];
    slider.setAttribute('aria-valuetext',steps[phase]);
  }
  function stop() {
    clearInterval(timer); timer = undefined;
    play.textContent = 'Play'; play.setAttribute('aria-pressed','false');
    play.setAttribute('aria-label','Play the mapping of a design');
  }
  play.addEventListener('click', () => {
    if (timer) {stop(); return;}
    if (+slider.value === 2) slider.value = 0;
    render(); play.textContent='Pause';play.setAttribute('aria-label','Pause the mapping of a design');play.setAttribute('aria-pressed','true');
    timer = setInterval(() => {slider.value=+slider.value+1; render(); if (+slider.value===2) stop();},2250);
  });
  slider.addEventListener('input', () => {stop();render();});
  for (const el of [cell,arm]) el.addEventListener('change', () => {stop();render();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  new IntersectionObserver(items=>{if(!items[0].isIntersecting)stop();}).observe(root);
  root.querySelectorAll('[hidden]').forEach(el=>{el.hidden=false;});
  render();
})();

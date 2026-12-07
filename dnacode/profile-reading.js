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
  const steps = ['Profile', 'Plotted point', 'Pool statistic'];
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
      'The ring locates this exact score profile on the '+arm.value+' map. All three maps use the UMAP fitted on real sequences. Each shows 1,792 dots.',
      'Average these seven distances in the original profile space to get '+pool.S7.toFixed(2)+'. Dividing by the real-reference value ('+data.reference.toFixed(2)+') gives the printed '+pool.ratio.toFixed(2)+'×.'
    ][phase];
    marker.setAttribute('transform','translate('+row.xy.join(' ')+')');
    marker.style.opacity = phase === 1 ? '1' : '0';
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

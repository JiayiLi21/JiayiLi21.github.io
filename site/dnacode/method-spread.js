/* Two independent processes share a presentation clock. The recorded reverse
   trace and the analytical forward curve do not share a strand or a time grid. */
(() => {
  const root = document.querySelector('[data-method-comparison]');
  if (!root) return;
  const trace = JSON.parse(document.getElementById('lesson-data').textContent).trace;
  const controls = root.querySelector('.method-transport');
  const play = root.querySelector('[data-run-method]');
  const slider = root.querySelector('#method-progress');
  const fwd = root.querySelector('[data-forward-marker]');
  const rev = root.querySelector('[data-reverse-marker]');
  // One fixed illustrative coupling across redraw probabilities in Eq. 1.
  // The midway state reproduces the pair printed in Figure 2b.
  const original = 'ATGCTA';
  const redraw = 'ACTAGC';
  const threshold = [0.41, 0.16, 0.67, 0.30, 0.80, 0.93];
  const noisy = root.querySelector('[data-noisy-example]');
  const output = root.querySelector('[data-sampled-letters]');
  const reverseSteps = trace.length - 1;
  let timer;

  // Two clean histories conditioned on exactly the same observed C. Distance
  // along the guide is u/(1+u); the printed number is the actual Eq. 3 ratio.
  function showTrainingTargets(redraw) {
    const other = redraw / 4;
    const same = 1 - 3 * other;
    for (const row of root.querySelectorAll('.history-row')) {
      const originalWasT = row.dataset.origin === 'T';
      const possible = !originalWasT || other > 0;
      const ratio = originalWasT ? same / other : other / same;
      const mark = row.querySelector('.ratio-point');
      mark.hidden = !possible;
      if (possible) {
        const fraction = originalWasT ? same / (same + other) : other / (same + other);
        mark.style.left = (100 * fraction) + '%';
      }
      row.querySelector('output').textContent = !possible ? '—' : (
        ratio >= 10 ? ratio.toFixed(0) : ratio >= 1 ? ratio.toFixed(1) : ratio.toFixed(2)
      );
    }
    const note = root.querySelector('[data-history-caption]');
    note.textContent = redraw === 0 ? 'At zero noise, an original T cannot give this noisy C.' :
      redraw === 1 ? 'At uniform redraw, both targets equal one. The original letter gives no preference.' :
      'Compare two outcomes of the noise process: a ratio above one favors T, and a ratio below one favors C.';
  }
  function render() {
    const k = Number(slider.value);
    const progress = k / reverseSteps;
    showTrainingTargets(progress);
    Array.from(noisy.children).forEach((base,i) => {
      const drawn = progress >= threshold[i];
      base.textContent = drawn ? redraw[i] : original[i];
      base.classList.toggle('changed', drawn && redraw[i] !== original[i]);
      base.classList.toggle('same-redraw', drawn && redraw[i] === original[i]);
    });
    noisy.setAttribute('aria-label','Illustrative noisy draw: '+Array.from(noisy.children,b=>b.textContent).join(' '));
    fwd.setAttribute('transform', 'translate(' + (46 + 204 * progress) + ',0)');
    fwd.querySelector('[data-original]').setAttribute('cy', 15 + 62.25 * progress);
    fwd.querySelector('[data-other]').setAttribute('cy', 98 - 20.75 * progress);
    rev.setAttribute('transform', 'translate(' + (42 + 210 * Math.max(0,k - 1) / (reverseSteps - 1)) + ',0)');
    const count = rev.querySelector('[data-changes]');
    count.setAttribute('cy', 98 - 74 * trace[k][2] / 512);
    count.style.visibility = k === 0 ? 'hidden' : 'visible';
    const window = trace[k][0].slice(0,8);
    const previous = trace[Math.max(0,k - 1)][0];
    Array.from(output.children).forEach((cell,i) => {
      cell.textContent = window[i];
      cell.classList.toggle('changed', window[i] !== previous[i]);
    });
    output.setAttribute('aria-label','Recorded bases '+window.split('').join(' '));
    root.querySelector('[data-step-label]').value = k;
    root.querySelector('[data-progress-text]').value = k === 0 ? 'Start' : k === reverseSteps ? 'End' : Math.round(progress * 100)+'%';
    slider.setAttribute('aria-valuetext', 'Forward redraw '+Math.round(progress*100)+' percent; recorded reverse step '+k);
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    play.innerHTML = '<span aria-hidden="true">▶</span> Play';
    play.setAttribute('aria-pressed','false');
    play.setAttribute('aria-label','Play training and generation comparison');
  }
  play.addEventListener('click', () => {
    if (timer) return stop();
    if (+slider.value === reverseSteps) slider.value = 0;
    render();
    play.innerHTML = '<span aria-hidden="true">Ⅱ</span> Pause';
    play.setAttribute('aria-pressed','true');
    play.setAttribute('aria-label','Pause training and generation comparison');
    timer = setInterval(() => {
      slider.value = Math.min(reverseSteps, +slider.value + 1);
      render();
      if (+slider.value === reverseSteps) stop();
    }, 125);
  });
  slider.addEventListener('input', () => {stop(); render();});
  document.addEventListener('visibilitychange', () => {if (document.hidden) stop();});
  new IntersectionObserver(entries => {if (!entries[0].isIntersecting) stop();}).observe(root);
  controls.hidden = false;
  render();
})();

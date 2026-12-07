(() => {
  const panel = document.getElementById('fig5c');
  const reader = panel?.querySelector('[data-motif-reader]');
  if (!reader) return;
  const points = JSON.parse(reader.querySelector('[data-motif-points]').textContent);
  const select = reader.querySelector('select');
  const play = reader.querySelector('[data-motif-play]');
  const overlay = panel.querySelector('.motif-overlay');
  const announcement = reader.querySelector('[data-motif-announcement]');
  const formatter = new Intl.NumberFormat('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  let interval;
  function stop() {
    clearInterval(interval);
    interval = undefined;
    play.textContent = 'Play';
    play.setAttribute('aria-pressed','false');
  }
  function draw(index, speak=false) {
    const p=points[index];
    select.selectedIndex=index;
    for (const cell of reader.querySelectorAll('[data-motif-value]')) cell.textContent=formatter.format(p[cell.dataset.motifValue]);
    // Original 615 × 785 panel. Tick centers: x=394.1 at 0; y=382.5 at 0, 30.04 px per Z.
    const x = 394.1+30.04*p.real_Z;
    const y1 = 382.5-30.04*p.direct_Z;
    const y2 = 382.5-30.04*p.DNA_CoDe_Z;
    overlay.querySelector('.motif-drop').setAttribute('d',`M${x} 683V${Math.max(y1,y2)}`);
    overlay.querySelector('.motif-stem').setAttribute('d',`M${x} ${y1}V${y2}`);
    for (const [name,y] of [['.motif-standard',y1],['.motif-code',y2]]) {
      const dot=overlay.querySelector(name);
      dot.setAttribute('cx',x); dot.setAttribute('cy',y);
    }
    if (speak) announcement.textContent=`${p.factor}, ${p.context}. Held-out ${formatter.format(p.real_Z)}, standard ${formatter.format(p.direct_Z)}, DNA-CoDe ${formatter.format(p.DNA_CoDe_Z)}.`;
  }
  select.addEventListener('change',()=>{stop();draw(select.selectedIndex,true);});
  play.addEventListener('click',()=>{
    if (interval !== undefined) { stop(); return; }
    if (select.selectedIndex===points.length-1) draw(0,true);
    play.textContent='Pause'; play.setAttribute('aria-pressed','true');
    interval=setInterval(()=>{
      draw(select.selectedIndex+1,true);
      if (select.selectedIndex===points.length-1) stop();
    },2500);
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stop();});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{if(!entries[0].isIntersecting) stop();}).observe(reader);
  }
  draw(0);
})();

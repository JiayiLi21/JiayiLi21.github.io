/* Figure 1. An immutable excerpt from one trajectory. */
(() => {
  const player=document.querySelector('.hero-player');
  if(!player)return;
  const sample=JSON.parse(document.getElementById('overview-states').textContent);
  const first=sample.positions[0],last=sample.rows.length-1;
  const range=player.querySelector('#hero-time'),play=player.querySelector('[data-play]');
  const index=player.querySelector('[data-record-index]');
  const letters=Array.from(player.querySelectorAll('.hero-ink [data-part="output"] text[data-position]'));
  const labels=Array.from(player.querySelectorAll('.hero-ink [data-part="output"] text:not([data-position])')).filter(n=>n.textContent==='De novo regulatory DNA');
  let timer;
  function frame(n){
    const strand=sample.rows[n].sequence, previous=sample.rows[Math.max(0,n-1)].sequence;
    for(const node of letters){
      const pos=Number(node.dataset.position)-first;node.textContent=strand[pos];
      node.classList.toggle('sample-change',n>0 && n<last && strand[pos]!==previous[pos]);
    }
    labels.forEach(label=>{label.textContent=n===last?'De novo regulatory DNA':'Current sample';});
    range.value=n;index.textContent=n;player.dataset.recordedStep=n;
    range.setAttribute('aria-valuetext','Recorded reverse step '+n+' of '+last);
  }
  function stop(){
    clearInterval(timer);timer=null;
    play.innerHTML='<span aria-hidden="true">▶</span> Play';
    play.setAttribute('aria-label','Replay Figure 1 trajectory');play.setAttribute('aria-pressed','false');
  }
  play.addEventListener('click',()=>{
    if(timer){stop();return;}
    if(+range.value===last)frame(0);
    play.innerHTML='<span aria-hidden="true">Ⅱ</span> Pause';
    play.setAttribute('aria-label','Pause Figure 1 trajectory');play.setAttribute('aria-pressed','true');
    timer=setInterval(()=>{const n=Math.min(last,+range.value+1);frame(n);if(n===last)stop();},125);
  });
  range.addEventListener('input',()=>{stop();frame(+range.value);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop();}).observe(player);
  player.classList.add('ready');frame(last);
})();

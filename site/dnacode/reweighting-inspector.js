/* Read the same signed weight changes that determine the printed Figure 3a. */
(() => {
  const host = document.querySelector('[data-reweighting-inspector]');
  if (!host || !window.dnaCoDeWeightChangeMap) return;
  const packed = atob(window.dnaCoDeWeightChangeMap);
  const steps = 128, positions = 512;
  if (packed.length !== steps * positions * 4 * 2) return;
  const figure = host.closest('.journal-panel').querySelector('.paper-window');
  const overlay = figure.querySelector('svg.overlay');
  const step = host.querySelector('#rw-step'), position = host.querySelector('#rw-position');
  const play = host.querySelector('[data-rw-play]');
  const result = host.querySelector('[data-rw-value]');
  const swatch = host.querySelector('.rw-swatch');
  const rows = Array.from(host.querySelectorAll('.rw-base'));
  const stepLabel = host.querySelector('output[for="rw-step"]'), positionLabel = host.querySelector('output[for="rw-position"]');
  const bounds = {left:38, top:37, width:349, height:68};
  overlay.setAttribute('viewBox','0 0 396 126');
  const ns = 'http://www.w3.org/2000/svg';
  const marker = document.createElementNS(ns,'g');
  for (const [radius,stroke,width] of [[3.7,'#ffffff',1.3],[3.3,'#256d74',.8]]) {
    const circle=document.createElementNS(ns,'circle');
    circle.setAttribute('r',radius); circle.setAttribute('fill','none');
    circle.setAttribute('stroke',stroke); circle.setAttribute('stroke-width',width);
    marker.append(circle);
  }
  overlay.append(marker);
  const stops = [[250,249,252],[202,187,220],[166,141,192],[111,83,143]];
  function ink(value) {
    const shade=Math.min(value,1)*3, i=Math.min(Math.floor(shade),2), t=shade-i;
    return 'rgb('+stops[i].map((start,c)=>Math.round(start+(stops[i+1][c]-start)*t)).join(',')+')';
  }
  function render() {
    const s=Number(step.value), p=Number(position.value)-1;
    stepLabel.value=s; positionLabel.value=p+1;
    const start=(s*positions+p)*8;
    let sum=0;
    rows.forEach((row,base)=>{
      const o=start+base*2;
      let value=packed.charCodeAt(o)+256*packed.charCodeAt(o+1);
      if(value>=32768)value-=65536;
      const delta=value/32767;
      sum+=Math.abs(delta);
      const bar=row.querySelector('i');
      bar.style.left=(50+50*Math.min(0,delta))+'%';
      bar.style.width=(50*Math.abs(delta))+'%';
      bar.classList.toggle('gain',delta>0);
      const rounded=Math.abs(100*delta).toFixed(1);
      row.querySelector('output').value=(Number(rounded)===0?'':delta<0?'−':'+')+rounded;
    });
    const magnitude=sum/2;
    result.textContent=magnitude.toFixed(3);
    host.querySelector('[data-rw-calc]').textContent='½ × '+sum.toFixed(3)+' ≈';
    swatch.style.backgroundColor=ink(magnitude);
    const x=bounds.left+bounds.width*(p+.5)/positions;
    const y=bounds.top+bounds.height*(s+.5)/steps;
    marker.setAttribute('transform','translate('+x+' '+y+')');
  }
  let timer;
  function stop() {
    clearInterval(timer); timer=undefined;play.textContent='Play';
    play.setAttribute('aria-pressed','false');play.setAttribute('aria-label','Play weight changes at the selected position');
  }
  play.addEventListener('click',()=>{
    if(timer!==undefined){stop();return;}
    if(+step.value===steps-1)step.value=0;
    render();play.textContent='Pause';play.setAttribute('aria-pressed','true');play.setAttribute('aria-label','Pause recorded weight changes');
    timer=setInterval(()=>{step.value=Number(step.value)+1;render();if(+step.value===steps-1)stop();},130);
  });
  [step,position].forEach(input=>input.addEventListener('input',()=>{stop();render();}));
  host.querySelector('[data-rw-reset]').addEventListener('click',()=>{stop();step.value=95;position.value=73;render();});
  figure.addEventListener('click',event=>{
    const rect=figure.querySelector('img').getBoundingClientRect();
    const x=(event.clientX-rect.left)/rect.width*396, y=(event.clientY-rect.top)/rect.height*126;
    if(x<bounds.left||x>bounds.left+bounds.width||y<bounds.top||y>bounds.top+bounds.height)return;
    stop();
    position.value=1+Math.min(positions-1,Math.floor((x-bounds.left)*positions/bounds.width));
    step.value=Math.min(steps-1,Math.floor((y-bounds.top)*steps/bounds.height));
    render();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop();}).observe(host);
  figure.classList.add('has-reweighting');
  host.querySelector('.rw-controls').hidden=false;
  stop();render();
})();

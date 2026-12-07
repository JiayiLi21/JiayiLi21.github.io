/* Read the 17 published Figure 3b diagnostic snapshots in their original units. */
(() => {
  const host=document.querySelector('#fig3b [data-paired-readout]');
  if(!host)return;
  const points=JSON.parse(host.querySelector('.paired-observations').textContent);
  const overlay=host.closest('#fig3b').querySelector('.paper-window svg');
  const play=host.querySelector('[data-paired-play]');
  const input=host.querySelector('input[type="range"]');
  const label=host.querySelector('[data-paired-step]');
  const note=host.querySelector('[data-paired-note]');
  const rows=Array.from(host.querySelectorAll('tbody tr'));
  const ns='http://www.w3.org/2000/svg';
  overlay.setAttribute('viewBox','0 0 396 162');
  function add(tag,attrs){
    const mark=document.createElementNS(ns,tag);
    for(const [a,v] of Object.entries(attrs))mark.setAttribute(a,v);
    overlay.append(mark);
    return mark;
  }
  const cursor=add('line',{y1:25,y2:57,stroke:'#9e95ad','stroke-width':.48,'stroke-dasharray':'1.4 1.5'});
  const standard=add('circle',{r:2.2,fill:'white',stroke:'#797785','stroke-width':1.1});
  const guided=add('circle',{r:1.5,fill:'#735d98',stroke:'white','stroke-width':.55});
  const simple=(x,precision)=>x.toFixed(precision).replace('-','−');
  function format(x,i){
    return i===2?((x>0?'+':'')+simple(x,3)):simple(x,i===3?3:2);
  }
  function render(){
    const {step,values}=points[+input.value];
    label.value=step;
    const names=['Target','Strongest competitor'];
    host.querySelector('.paired-scale').innerHTML=values.slice(0,2).map((pair,i)=>'<div><b>'+names[i]+'</b>'+pair.map((n,j)=>'<span><i style="width:'+Math.max(0,n)/1.5*100+'%"></i><small>'+['Standard','DNA-CoDe'][j]+' '+n.toFixed(3)+'</small></span>').join('')+'</div>').join('');
    input.setAttribute('aria-valuetext','Reverse step '+step+' of 127');
    values.forEach((pair,i)=>pair.forEach((v,j)=>{rows[i].cells[j+1].textContent=format(v,i)}));
    // Same axes as the printed plate: x −4…131, y −0.23…0.32.
    const x=107+(step+4)*172/135, y=v=>26+31*(.32-v)/.55;
    cursor.setAttribute('x1',x);cursor.setAttribute('x2',x);
    for(const [marker,value] of [[standard,values[2][0]],[guided,values[2][1]]]){
      marker.setAttribute('cx',x);marker.setAttribute('cy',y(value));
    }
    if(step===0)note.textContent='The two runs start from the same noise. Both means are negative: the strongest other-cell score is higher than the target score.';
    else if(step<47)note.textContent='In both runs, the strongest other-cell score still exceeds the target score on average.';
    else if(step===47)note.textContent='This is the first saved step with a positive mean target margin under DNA-CoDe. The standard run still has a negative mean margin.';
    else if(step===127)note.textContent='Compared with standard decoding, the target score rises more than the strongest other-cell score. The higher 6-mer JSD indicates a larger departure from the reference.';
    else note.textContent='Under DNA-CoDe, both the target and the strongest other-cell score are higher than under standard decoding. The target gains more.';
  }
  let timer=null;
  function stop(){
    clearInterval(timer);timer=null;play.textContent='Play';play.setAttribute('aria-pressed','false');play.setAttribute('aria-label','Play paired diagnostic snapshots');
  }
  play.addEventListener('click',()=>{
    if(timer){stop();return;}
    if(+input.value>=points.length-1)input.value=0;
    render();play.textContent='Pause';play.setAttribute('aria-pressed','true');play.setAttribute('aria-label','Pause paired diagnostic snapshots');
    timer=setInterval(()=>{input.value=+input.value+1;render();if(+input.value===points.length-1)stop();},650);
  });
  input.addEventListener('input',()=>{stop();render();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop()}).observe(host);
  host.querySelector('.paired-controls').hidden=false;
  host.querySelectorAll('[data-stop]').forEach(b=>b.onclick=()=>{stop();input.value=points.findIndex(p=>p.step===Number(b.dataset.stop));render();});
  stop();render();
})();

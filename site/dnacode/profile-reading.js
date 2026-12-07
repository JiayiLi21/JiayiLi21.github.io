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
  const steps=['Raw profile','Log transform','Standardize','Projected point','Group mean','Group distances','Both pools'];
  slider.max=6;slider.step=.01;
  const groups=JSON.parse(document.querySelector('#figure-derivations').textContent).groups;
  const squares=document.createElement('div');
  squares.className='ratio-summary';one('[data-point-note]').before(squares);
  const tag = document.createElementNS('http://www.w3.org/2000/svg','text');
  tag.setAttribute('class','map-design-id');tag.setAttribute('text-anchor','middle');
  tag.setAttribute('paint-order','stroke');tag.setAttribute('stroke','white');tag.setAttribute('stroke-width','2');
  marker.parentElement.append(tag);
  const calc=JSON.parse(document.querySelector('#source-calculations').textContent), points=calc.points;
  const pick=document.createElement('select'),label=document.createElement('label');
  label.append('Plotted design ',pick);cell.parentElement.after(label);
  function refresh(){pick.replaceChildren();const group=points[arm.value][cell.selectedIndex];
    group.forEach((r,i)=>pick.add(new Option('Seed '+r[0]+' · #'+r[1],i))); }
  refresh();
  const map=panel.querySelector('.paper-window');map.style.cursor='crosshair';
  map.addEventListener('click',event=>{
    const box=map.getBoundingClientRect(),x=(event.clientX-box.left)*396/box.width,y=(event.clientY-box.top)*144/box.height;
    let nearest=null,dist=25;
    for(const [name,groups] of Object.entries(points))groups.forEach((rows,c)=>rows.forEach((r,i)=>{
      const v=(x-r[2])**2+(y-r[3])**2;if(v<dist){nearest=[name,c,i];dist=v;}
    }));
    if(!nearest)return;stop();arm.value=nearest[0];cell.selectedIndex=nearest[1];refresh();pick.value=nearest[2];slider.value=0;render();
  });
  pick.onchange=()=>{stop();slider.value=0;render();};
  const cloud=document.createElementNS('http://www.w3.org/2000/svg','path');
  cloud.setAttribute('stroke','#387f83');cloud.setAttribute('stroke-width','1.8');cloud.setAttribute('stroke-linecap','round');cloud.setAttribute('fill','none');marker.parentElement.insertBefore(cloud,marker);
  let timer=0, cloudKey='';

  function render() {
    const k=cell.selectedIndex,t=+slider.value,phase=Math.floor(t),name=cell.value,group=groups[arm.value];
    const pool=data.arms[arm.value],entry=points[arm.value][k][+pick.value];
    const row={seed:entry[0],number:entry[1],xy:entry.slice(2,4),scores:entry.slice(4)};
    const logs=row.scores.map(Math.log10),z=logs.map((v,i)=>(v-calc.mu[i])/calc.sd[i]);
    const j=Math.min(3,Math.floor((t-4)*4)),prior=[15,63,255][j],already=row.seed*256+row.number<=prior;
    const n=prior?prior+(already?0:1):768;
    const centroid=phase===4&&prior?group.prefix[k][j].map((sum,i)=>(sum+(already?0:z[i]))/n):group.centroids[k];
    const key=[arm.value,k,pick.value,phase,prior].join('/');
    if(cloudKey!==key){
      const visible=phase===4?points[arm.value][k].filter(r=>!prior||r===entry||r[0]*256+r[1]<=prior):[];
      cloud.setAttribute('d',visible.map(r=>'M'+r[2]+' '+r[3]+'h.01').join(' '));
      cloudKey=key;
    }
    const values=[row.scores,logs,z,z,centroid,pool.distances,pool.distances][phase];
    const peak=Math.max(...values.map(Math.abs),.001);
    root.classList.toggle('projection-values',false);
    lanes.forEach((lane,i)=>{
      const val=values[i],bar=lane.querySelector('i'),signed=phase>=1&&phase<=4;
      lane.classList.toggle('signed-lane',signed);
      bar.style.width=(Math.abs(val)/peak*(signed?49:100))+'%';
      bar.style.left=signed?(val>=0?'50%':(50-Math.abs(val)/peak*49)+'%'):'0';
      lane.querySelector('output').value=val.toFixed(2);
      lane.classList.toggle('point-selected',i===k);
    });
    one('[data-point-title]').textContent=['Seven raw predictions','Log₁₀ of each score','Standard deviations from real elements','One standardized profile → one UMAP point',name+' group mean · '+n+' designs','Seven distances in the original profile space','Separation relative to real elements'][phase];
    one('[data-point-origin]').textContent=arm.value+' · '+name+' · seed '+row.seed+' · design '+row.number;
    one('[data-point-note]').textContent=[
      'One finished design, scored in seven cell contexts.',
      name+': log₁₀('+row.scores[k].toFixed(4)+') = '+logs[k].toFixed(3)+'.',
      name+': ('+logs[k].toFixed(3)+' − ('+calc.mu[k].toFixed(3)+')) / '+calc.sd[k].toFixed(3)+' = '+z[k].toFixed(3)+'. Each cell uses its own real-reference mean and SD.',
      'The real-reference UMAP transforms these seven coordinates. The ring marks the archived position of this design.',
      'Average each of the seven coordinates across designs with the same intended cell. The complete group contains 768 designs.',
      'For each group, take the Euclidean distance from its centroid to the mean of the seven centroids. The seven distances average to '+pool.S7.toFixed(3)+'.',
      'Divide each pool’s mean distance by the held-out real mean. The projection coordinates do not enter this calculation.'
    ][phase];
    squares.hidden=phase!==6;
    if(phase===5){
      squares.hidden=false;
      const sum=group.centroids[k].reduce((a,v,i)=>a+(v-group.center[i])**2,0);
      squares.textContent=name+' centroid distance = √'+sum.toFixed(3)+' = '+Math.sqrt(sum).toFixed(3)+'.';
    }
    if(phase===6)squares.innerHTML=Object.entries(data.arms).map(([key,v])=>'<div><b>'+key+'</b><span>'+v.S7.toFixed(3)+' ÷ '+data.reference.toFixed(3)+' = <strong>'+v.ratio.toFixed(2)+'×</strong></span></div>').join('');
    tag.textContent=name+' · #'+row.number;
    tag.setAttribute('x',String(Math.max(25,Math.min(367,row.xy[0]))));
    tag.setAttribute('y',String(row.xy[1]-7));tag.style.opacity=phase===3?'1':'0';
    marker.setAttribute('transform','translate('+row.xy.join(' ')+')');
    marker.style.opacity = phase === 3 ? '1' : '0';
    bar.setAttribute('x', arm.value === 'Standard' ? '146' : '276');
    bar.setAttribute('width', arm.value === 'Standard' ? '85' : '116');
    bar.setAttribute('y','122'); bar.style.opacity = phase >= 5 ? '1' : '0';
    one('[data-point-step]').value = steps[phase];
    slider.setAttribute('aria-valuetext',steps[phase]);
  }
  function stop() {
    cancelAnimationFrame(timer);timer=0;play.textContent=+slider.value>=6?'Replay':'Play';play.setAttribute('aria-pressed','false');
  }
  play.addEventListener('click',()=>{
    if(timer){stop();return;}
    if(+slider.value>=6)slider.value=0;
    const start=performance.now(),origin=+slider.value;
    play.textContent='Pause';play.setAttribute('aria-pressed','true');
    function tick(now){slider.value=Math.min(6,origin+(now-start)/3000);render();if(+slider.value>=6)stop();else timer=requestAnimationFrame(tick);}
    timer=requestAnimationFrame(tick);
  });
  slider.addEventListener('input', () => {stop();render();});
  for (const el of [cell,arm]) el.addEventListener('change', () => {stop();refresh();slider.value=0;render();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  new IntersectionObserver(items=>{if(!items[0].isIntersecting)stop();}).observe(root);
  root.querySelectorAll('[hidden]').forEach(el=>{el.hidden=false;});
  render();
})();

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
  const source=JSON.parse(document.querySelector('#figure-derivations').textContent).motifs;
  const slider=document.createElement('input');slider.type='range';slider.min=0;slider.max=4;slider.step=1;slider.value=0;slider.setAttribute('aria-label','Build the selected enrichment point');play.after(slider);
  const table=reader.querySelector('.motif-table'),note=reader.querySelector('p');
  const names=['Real','Standard','DNA-CoDe'];let timer=0;
  function render(){
    const stage=+slider.value,p=points[select.selectedIndex],rows=source[p.factor];
    const headings=['Mean hits per sequence','Target minus other cells','Standardize the contrast','Place the standard point','Place the contextual point'];
    table.innerHTML='<caption>'+headings[stage]+'</caption><thead><tr><th>Pool</th><th>Target</th><th>Other six</th><th>Difference</th><th>Welch Z</th></tr></thead><tbody>'+rows.map(([a,b,z],i)=>'<tr class="'+(stage>=3&&i===stage-2?'m-active':'')+'"><th>'+names[i]+'</th><td>'+a.toFixed(4)+'</td><td>'+b.toFixed(4)+'</td><td>'+(stage>=1?(a-b).toFixed(4):'—')+'</td><td>'+(stage>=2?z.toFixed(3):'—')+'</td></tr>').join('')+'</tbody>';
    const x=394.1+30.04*rows[0][2],ys=rows.slice(1).map(r=>382.5-30.04*r[2]);
    overlay.querySelector('.motif-drop').setAttribute('d',stage>=3?'M'+x+' 683V'+ys[0]:'');
    overlay.querySelector('.motif-stem').setAttribute('d',stage===4?'M'+x+' '+ys[0]+'V'+ys[1]:'');
    ['.motif-standard','.motif-code'].forEach((k,i)=>{const e=overlay.querySelector(k);e.setAttribute('cx',x);e.setAttribute('cy',ys[i]);e.style.opacity=stage>=3+i?'1':'0';});
    note.textContent=['Count matches per sequence. Within each pool, compare the requested cell with the sequences from the other six cells.','Subtract the other-cell mean from the target-cell mean, separately within each pool.','Divide each difference by its Welch standard error: √(target variance / target count + other variance / other count). The table shows the archived Z scores.', 'Standard point: real Z on x, standard Z on y. ('+rows[0][2]+', '+rows[1][2]+').','Keep x fixed. The contextual pool supplies the new y coordinate: ('+rows[0][2]+', '+rows[2][2]+').'][stage];
    announcement.textContent=p.factor+' · '+headings[stage];
  }
  function stop(){clearInterval(timer);timer=0;play.textContent=+slider.value===4?'Replay':'Play';play.setAttribute('aria-pressed','false');}
  select.onchange=()=>{slider.value=0;stop();render();};slider.oninput=()=>{stop();render();};
  play.onclick=()=>{if(timer){stop();return;}if(+slider.value===4)slider.value=0;render();play.textContent='Pause';play.setAttribute('aria-pressed','true');timer=setInterval(()=>{slider.value=+slider.value+1;render();if(+slider.value===4)stop();},2850);};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  render();
})();

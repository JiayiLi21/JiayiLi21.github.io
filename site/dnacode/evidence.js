// The readers replay measurements behind the printed panels. Motion changes the
// reading order only; coordinates and displayed outcomes come from recorded rows.
(() => {
  'use strict';
  const data = JSON.parse(document.querySelector('#evidence-observations').textContent);
  const gray='#aba3b2', ink='#4d4657', purple='#81699c', teal='#487e81';
  const ns='http://www.w3.org/2000/svg';
  const text=(x,y,t,anchor='start')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="12" fill="${ink}">${t}</text>`;
  const line=(x,y,X,Y,color=gray,width=1)=>`<path d="M${x} ${y} L${X} ${Y}" stroke="${color}" stroke-width="${width}" fill="none"/>`;
  const dot=(x,y,r,color=purple)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const ring=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${teal}" stroke-width="2"/>`;
  const display = {direct:'Standard',real:'Real', 'DNA-CoDe':'DNA-CoDe'};
  const opts=(label,values)=>({label,values});
  const readable=s=>s.replaceAll('_',' ');
  const signed=n=>(n>0?'+':'')+n.toFixed(2);
  const srcProbe=[['Evo2-7B',.698,.162],['NTv3-650M',.684,.164],['NTv3-100M',.613,.165],['NTv3-generative',.578,.173],['6-mer frequency',.558,.174],['HyenaDNA-160k',.552,.163],['HyenaDNA-32k',.526,.164],['One-hot',.310,.143]];
  const srcGen=[['HyenaDNA-32k',.144,.0046],['HyenaDNA-160k',.151,.0107],['NTv3-generative',.146,.0721],['Evo2-7B',.129,.0636],['Standard',.302,.0099],['DNA-CoDe',.657,.0252]];
  const rowBand=(y,phase)=>{
    const width=phase===1?91:phase===2?239:389;
    return `<rect x="3" y="${y}" width="${width}" height="9.4" rx="2" fill="${purple}" fill-opacity=".085" stroke="${purple}" stroke-width=".65"/>`;
  };
  const records=JSON.parse(document.querySelector('#source-calculations').textContent);
  const cells=['B','CD4','CTL','CD14','CD16','DC','NK'];
  function seven(values,labels,progress){
    return values.map((v,i)=>{const x=12+i*53;
      return text(x,16,cells[i])+line(x,68,x+30,68)+
        `<rect x="${x+6}" y="${68-46*v*progress}" width="16" height="${46*v*progress}" fill="${purple}"/>`+
        text(x,84,labels[i]);}).join('');
  }
  const parts=JSON.parse(document.querySelector('#figure-derivations').textContent);
  const chapters={
    coverage:{title:'One pool, two readings',choices:[opts('Compared cells',['1','2','6']),opts('One-cell strength',['3','6','9'])],labels:['Pool','Specificity','Competitor coverage'],draw(c,t){
      const M=Number(c[0]),w=M===1?Number(c[1]):3,row=data.sweeps.find(a=>a[0]===M&&a[1]===w);
      const omit=row[4].reduce((a,b)=>a+b)/3;
      const leftX=33.7+row[2]*1194,leftY=101.8-row[3]*154;
      const mark=ring(leftX,leftY,4.6);
      // The right printed series holds strength fixed at 3.
      const right=w===3?ring(266/1.5+88.7+17.3*M, (583.5-108.5*omit)/1.5-289,4.6):'';
      return {overlay:mark+(t>=1.4?right:''),box:[396,131],svg:text(6,21,'Compared alternatives')+Array.from({length:6},(_,i)=>dot(185+i*24,17,5,i<M?purple:'#e1dce6')).join('')+text(6,51,'6-mer divergence')+text(179,51,row[2].toFixed(3))+text(250,51,'MinGap '+signed(row[3]))+
       (t>=1?text(6,82,'Strongest competitor omitted')+text(240,82,(100*omit).toFixed(1)+'%'):''),
       note:t<1?'The width counts alternative cells included during decoding.':t<2?'The selected pool contributes one point to the composition–margin plot.':w===3?'Omitted in each seed: '+row[4].map(v=>(100*v).toFixed(1)+'%').join(', ')+'. Mean = '+(100*omit).toFixed(1)+'%.':'The right panel shows strength 3. This omitted fraction comes from the separate strength audit.'};
    }},
    program:{title:'Read one program dot',choices:[opts('Program',Object.keys(data.programs)),opts('Pool',Object.keys(display))],labels:['Six factors','Mean enrichment','Significant fraction'],draw(c,t){
      const q=data.programs[c[0]][c[1]],n=q['n_factors_q_below_0.05'],r=Math.sqrt(Math.max(0,q.mean_Z))*8,ang=n/6*Math.PI*2;
      const wedge=n===6?dot(276,45,r,purple):n===0?'':`<path d="M276 45 l0 ${-r} A${r} ${r} 0 ${n>3?1:0} 1 ${276+r*Math.sin(ang)} ${45-r*Math.cos(ang)} Z" fill="${purple}"/>`;
      const col={real:63.5,direct:99.4,'DNA-CoDe':135.5}[c[1]],row=['B cell','CD4 T','CTL','CD14 mono','CD16 mono','DC','NK'].indexOf(c[0]);return {box:[156.8,153],overlay:ring(col,34.4+row*13.65,8),svg:parts.programs[c[0]][c[1]].map(([tf,z,pass],i)=>text(6+i*62,19,tf)+text(6+i*62,40,z.toFixed(2))+(t>=1.4?dot(16+i*62,52,4,pass?purple:'#ded9e2'):'')).join('')+text(6,91,t>=.6?'Average Z = '+q.mean_Z.toFixed(2):'Six factor-level Z scores')+(t>=1.4?text(192,91,n+' of 6 pass q < 0.05'):''),note:['Each cell program contains six factors defined from the training data.','Circle area encodes their average differential enrichment.','The filled sector counts factors passing the adjusted significance threshold.'][Math.round(t)]};
    }},
    census:{title:'From ranked tests to the printed count',choices:[opts('Pool',Object.keys(display))],labels:['Rank tests','Read cutoff','Count pairs'],draw(c,t){
      const p=c[0],pts=data.rank[p],n=data.counts[p],x=r=>33+Math.log10(r)/Math.log10(6153)*275,y=q=>85-Math.min(5,-Math.log10(Math.max(1e-5,q)))*14;
      const i=Math.floor(t/2*(pts.length-1)), coords=pts.slice(0,i+1).map(([r,q])=>[x(r),y(q)].join(',')).join(' ');
      return {svg:line(33,85,311,85)+line(33,12,33,85)+line(33,y(.05),310,y(.05),'#a89bb5')+text(315,y(.05)+3,'q = .05')+`<polyline points="${coords}" stroke="${purple}" stroke-width="2" fill="none"/>`+(t>=1.4?ring(x(n),y(.05),4):'')+text(33,104,'1')+text(310,104,'6,153 tests','end'),note:t<1?'Order all motif–cell tests in this pool by adjusted q.':t<1.6?'Read the rank where the curve crosses q = 0.05.':n.toLocaleString()+' pairs pass in the '+display[p]+' pool.'};
    }},
    probe:{title:'Two readouts, the same held-out loci',choices:[opts('Representation',srcProbe.map(r=>r[0]))],labels:['Representation','Profile readout','Cell readout'],draw(c,t){
      const i=srcProbe.findIndex(r=>r[0]===c[0]),row=srcProbe[i],lane=records.probe[i],rs=lane.r;
      const mean=rs.reduce((a,b)=>a+b)/7;
      return {svg:seven(rs,rs.map(v=>v.toFixed(3)),Math.min(1,.25+t))+text(6,106,'Mean of seven correlations = '+mean.toFixed(3)),
        note:t<.7?'Frozen features ('+lane.dim+' dimensions) → training-set PCA (256) → ridge predictions for seven cell types.':t<1.5?'Each bar correlates predicted and measured accessibility across held-out loci in one cell type. The printed r averages those seven correlations.':'A separate logistic probe predicts the highest-accessibility cell. Its balanced accuracy is the mean recall across the seven true classes: '+row[2].toFixed(3)+'.'};}},
    models:{title:'From scored designs to mean target hit',choices:[opts('Pool',srcGen.map(r=>r[0]))],labels:['Scores','Hits per cell','Pool mean'],draw(c,t){
      const i=srcGen.findIndex(r=>r[0]===c[0]),runs=records.gen[i],hits=runs[0],rates=hits.map(v=>v/256),means=runs.map(row=>row.reduce((a,b)=>a+b)/(7*256));
      return {svg:seven(rates,hits.map(String),Math.min(1,.25+t))+text(5,105,'Seed 0 · hits out of 256 designs per cell'),
        note:t<.7?(i<4?'Unconditional samples receive their evaluation labels after generation.':'Each design carries the cell label requested during generation.') :t<1.5?'For each design, rank its seven calibrated scores. Count a hit when the highest-scoring cell matches the label.':'Mean the seven hit fractions per seed. '+means.map(v=>(100*v).toFixed(1)+'%').join(' / ')+' → reported mean '+(100*means.reduce((a,b)=>a+b)/means.length).toFixed(1)+'%.'};}},
    cohort:{title:'Read the paired-effect interval',choices:[opts('Cohort',data.cohorts.map(a=>a.ctx))],labels:['Designs','Matched control','Paired effect'],draw(c,t){
      const r=data.cohorts.find(a=>a.ctx===c[0]),x=v=>38+(v+11)/15*290;
      const interval=(v,lo,hi,y,col)=>line(x(lo),y,x(hi),y,col,2)+dot(x(v),y,4,col);
      return {svg:text(8,18,readable(r.ctx)+' · '+r.n+' designs')+line(x(0),25,x(0),87)+text(x(0),102,'0','middle')+(t>.5?interval(r.ct_z,...r.ct_ci,46,gray):'')+(t>1.4?interval(r.z,...r.ci,73,purple):''),note:['Each design is paired with its own original prediction.','Gray shows the matched control edit and its 95% interval.','Purple shows the motif-site edit. Mean change in the target score is '+signed(r.z)+' z units.'][Math.round(t)]};}},
    case:{title:'Follow CD14-D213 on the original figure',labels:['Whole design','Marked window','Predicted profile'],draw(c,t){
      const rects=[[45,13,325,34],[40,65,113,58],[200,66,174,57]],a=Math.min(1,Math.floor(t)),u=t-a,v=u*u*(3-2*u),r=rects[a].map((n,i)=>n+(rects[a+1][i]-n)*v);
      const shown=Math.round(t), panelRead=[
        text(6,33,'Attribution at each position')+text(6,65,'Observed base × evaluator gradient')+text(6,92,'Highlighted window: positions 233–247'),
        text(6,33,'Original call: 7.805')+text(6,60,'Highest remaining score after edit: 4.538')+text(6,87,'Call threshold: 6.084'),
        text(6,33,'CD14 prediction for the square-marked design')+text(6,65,'Edited 9.847 − original 15.290 = −5.443 z')+text(6,92,'Six paired designs: mean CD14 change −7.402 z')
      ][shown];
      return {svg:panelRead,overlay:`<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="3" fill="none" stroke="${teal}" stroke-width="1.1"/>`,box:[376,133],note:['The shaded window locates positions 233–247 in the original attribution track.','Panel d enlarges that window. The two log-odds scores refer to the original and edited designs.','Follow the squares across all seven cell scores. The remaining traces are the five other featured designs.'][Math.round(t)]};}}
  };
  for(const host of document.querySelectorAll('[data-evidence]')){
    const mode=host.dataset.evidence,lesson=chapters[mode],fig=host.closest('.journal-panel'),win=fig.querySelector('.paper-window');
    host.className='ev-reader';
    host.innerHTML='<h4></h4><div class="ev-choices"></div><svg viewBox="0 0 390 113" role="img"></svg><p></p><div class="ev-controls"><button type="button">Play</button><input type="range" min="0" max="2" step=".01" value="0"></div>';
    host.querySelector('h4').textContent=lesson.title;
    const inputs=(lesson.choices||[]).map(({label,values})=>{
      const wrap=document.createElement('label'),s=document.createElement('select'); wrap.append(label+' ',s);
      for(const val of values)s.add(new Option(display[val]||readable(val),val));
      host.querySelector('.ev-choices').append(wrap);return s;
    });
    const svg=host.querySelector('svg'),note=host.querySelector('p'),sl=host.querySelector('input'),play=host.querySelector('button');
    sl.setAttribute('aria-label',lesson.title+' progress'); const over=document.createElementNS(ns,'svg');
    let value=0,id=0,last=-1;
    function render(v){
      value=Math.min(2,Math.max(0,v));sl.value=value;
      const q=lesson.draw(inputs.map(s=>s.value),value);
      if(mode==='coverage'){inputs[1].disabled=inputs[0].value!=='1';if(inputs[1].disabled)inputs[1].value='3';}
      if(q.overlay){win.classList.add('ev-plate');if(!over.isConnected){win.append(over);over.setAttribute('class','ev-over');over.setAttribute('aria-hidden','true');}
        over.setAttribute('viewBox','0 0 '+q.box.join(' '));over.setAttribute('preserveAspectRatio','none');over.innerHTML=q.overlay;}
      svg.style.display=q.svg?'block':'none';if(q.svg)svg.innerHTML=q.svg;
      svg.setAttribute('aria-label',q.note);note.textContent=q.note;sl.setAttribute('aria-valuetext',lesson.labels[Math.round(value)]);
    }
    function stop(){cancelAnimationFrame(id);id=0;play.textContent=value>=2?'Replay':'Play';play.setAttribute('aria-pressed','false');}
    play.onclick=()=>{if(id){stop();return;}if(value>=2)render(0); const origin=value,start=performance.now();
      play.textContent='Pause';play.setAttribute('aria-pressed','true');
      function tick(now){const v=origin+(now-start)/2600;if(Math.floor(v*24)!==last){render(v);last=Math.floor(v*24);}if(v>=2){render(2);stop();}else id=requestAnimationFrame(tick);}id=requestAnimationFrame(tick);};
    sl.oninput=()=>{render(+sl.value);stop();};inputs.forEach(s=>s.onchange=()=>{render(value);stop();});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
    render(0);stop();
  }
})();

(() => {
  const host=document.querySelector('[data-matrix-read]');
  if (!host) return;
  const bases='ACGT', strand='ACGATA';
  host.innerHTML='<div class="matrix-buttons" role="group" aria-label="Candidate base and position"></div><div class="matrix-pair" aria-live="polite"></div>';
  const grid=host.firstChild, pair=host.lastChild;
  function choose(btn,b,i){
    for(const cell of grid.children)cell.setAttribute('aria-pressed',String(cell===btn));
    const draw=a=>[...a].map((v,j)=>j===i?'<b>'+v+'</b>':v).join(' ');
    pair.innerHTML='<span>Candidate</span><code>'+draw(strand.slice(0,i)+b+strand.slice(i+1))+'</code><span>Current</span><code>'+draw(strand)+'</code><small>'+(strand[i]===b?'Same strand · ratio 1':'Relative likelihood at the same noise level and cell condition')+'</small>';
  }
  for(const b of bases)for(let i=0;i<strand.length;i++){
    const btn=document.createElement('button');btn.textContent=b;
    btn.setAttribute('aria-label','Position '+(i+1)+', candidate '+b);btn.onclick=()=>choose(btn,b,i);grid.append(btn);
  }
  grid.children[19].click();
})();

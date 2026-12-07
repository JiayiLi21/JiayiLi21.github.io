(() => {
  'use strict';
  const mobile = matchMedia('(max-width:740px)');
  const toc = document.querySelector('.toc');
  const tocLinks = [...toc.querySelectorAll('a')];
  const locations = [...document.querySelectorAll('[data-slide]')];
  const oldSlides=['overview','motivation','motivation','datasets','training','next-draw','next-draw','evaluation','pbmc','trajectory','mpra','models','profiles','motifs','edits','edits'];
  const legacy={'figure-2-play':'training',context:'datasets',method:'training',decoding:'next-draw','base-preference':'trajectory',coverage:'trajectory',fig5:'profiles',fig6:'edits',attribution:'edits',summary:'edits','figure-3-play':'trajectory'};
  function setContentsSize(){toc.open=!mobile.matches;}
  setContentsSize();mobile.addEventListener('change',setContentsSize);
  toc.querySelector('summary').onclick = e => { if(!mobile.matches)e.preventDefault(); };
  tocLinks.forEach(link=>link.addEventListener('click',()=>{if(mobile.matches)toc.open=false;}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && mobile.matches && toc.open){toc.open=false;toc.querySelector('summary').focus();}});
  document.addEventListener('click',e=>{if(mobile.matches&&toc.open&&!toc.contains(e.target))toc.open=false;});
  function legacyHash(){
    const key=location.hash.slice(1),numeric=key.match(/^slide-(\d+)$/);
    const id=numeric?oldSlides[Number(numeric[1])-1]:legacy[key];
    if(id){history.replaceState(null,'','#'+id);document.getElementById(id)?.scrollIntoView();
      const sample=document.querySelector('dnacode-sampling');if(id==='next-draw'&&sample?.showReading)sample.showReading(key==='slide-7'?'guided':'target');
    }
  }
  legacyHash();addEventListener('hashchange',legacyHash);
  let pending=false;
  function reflect(){
    pending=false;const tcH=mobile.matches?105:65,y=tcH+Math.min(innerHeight*.21,160);
    let active=locations[0];for(const sec of locations){if(sec.getBoundingClientRect().top<=y)active=sec;else break;}
    if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)active=locations.at(-1);
    tocLinks.forEach(a=>{if(a.hash==='#'+active.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
  }
  addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(reflect);}},{passive:true});
  addEventListener('resize',reflect);reflect();

  const values=JSON.parse(document.getElementById('field-data').textContent);
  const ns='http://www.w3.org/2000/svg';
  function tag(t,props,parent){const e=document.createElementNS(ns,t);Object.entries(props).forEach(([k,v])=>e.setAttribute(k,v));parent.append(e);return e;}
  function html(t,cls,parent){const e=document.createElement(t);if(cls)e.className=cls;parent.append(e);return e;}
  function sign(v,d=3){return(v<0?'−':'+')+Math.abs(v).toFixed(d);}
  function slider(host,title,min,max,value,onChange){
    const row=html('div','live-line',host),label=html('label','',row);label.append(title+' ');
    const out=html('output','',label),s=html('input','',label);s.type='range';s.min=min;s.max=max;s.value=value;s.setAttribute('aria-label',title);
    s.oninput=()=>{out.textContent=s.value;onChange(Number(s.value));};return s;
  }
  function trace(host,overlay,data){
    const fieldNames=['Target','Panel mean','Guided'];
    const bar=slider(host,'Reverse step',0,127,95,render),grid=html('div','read-grid',host);
    function render(step){grid.replaceChildren();
      [['Position 73','A','C','G','T'],...data.weights[step].map((row,i)=>[fieldNames[i],...row.map(v=>(v*100).toFixed(1)+'%')])]
      .forEach((row,j)=>row.forEach(s=>{const val=html('span',j===0?'col':j===3?'row-hi':'',grid);val.textContent=s;}));
      overlay.replaceChildren();overlay.setAttribute('viewBox','0 0 396 126');const y=37+68*(step+.5)/128,x=38+349*72.5/512;
      tag('line',{x1:38,x2:387,y1:y,y2:y,stroke:'#167b84','stroke-width':.65},overlay);
      tag('circle',{cx:x,cy:y,r:2.2,fill:'white',stroke:'#167b84','stroke-width':1.1},overlay);
    }bar.oninput();
  }
  function diagnostics(host,overlay,data){
    const d=data.paired,bar=slider(host,'Saved snapshot',1,d.probe_steps.length,13,render),p=html('p','read-profile',host);
    function render(index){const i=index-1,step=d.probe_steps[i];p.textContent='Reverse step '+step+' · Standard MinGap '+sign(d.min_gap_direct[i])+' · DNA-CoDe '+sign(d.min_gap_dnacode[i])+'.';
      overlay.replaceChildren();overlay.setAttribute('viewBox','0 0 396 162');const x=107+(step+4)/135*172;tag('line',{x1:x,x2:x,y1:150-124,y2:181-124,stroke:'#217c84','stroke-width':1},overlay);}
    bar.oninput();
  }
  function observed(host,data,mode){
    const names=['B','CD4 T','CTL','CD14','CD16','DC','NK'],values=data.profile[mode==='hit'?1:0],target=3;
    const competitor=names.map((_,i)=>i).filter(i=>i!==target).reduce((best,i)=>values[i]>values[best]?i:best);
    const chart=tag('svg',{viewBox:'0 0 660 170',class:'record-chart',role:'img','aria-label':'Recorded scores across seven PBMC contexts'},host);
    const lo=Math.min(0,...values),hi=Math.max(...values),y=v=>129-(v-lo)/(hi-lo)*100;
    tag('line',{x1:10,x2:650,y1:y(0),y2:y(0),stroke:'#bebabf'},chart);
    values.forEach((v,i)=>{const x=47+94*i,yy=y(v),q=tag('rect',{x:x-17,y:Math.min(yy,y(0)),width:34,height:Math.max(.8,Math.abs(yy-y(0))),fill:i===target?'#287e88':mode==='gap'&&i===competitor?'#78678f':'#d2cedc'},chart);
      tag('title',{},q).textContent=names[i]+' '+v.toFixed(3);tag('text',{x,y:yy+(v<0?17:-7),'text-anchor':'middle'},chart).textContent=v.toFixed(2);tag('text',{x,y:158,'text-anchor':'middle'},chart).textContent=names[i];});
    const p=html('p','read-profile',host);p.textContent=mode==='gap'?'CD14 '+values[target].toFixed(3)+' − '+names[competitor]+' '+values[competitor].toFixed(3)+' = '+sign(values[target]-values[competitor])+'.':mode==='hit'?'Highest calibrated score · CD14. Target hit = 1.':'PBMC · seed 0 · first CD14-targeted full-panel design';
  }

  document.querySelectorAll('[data-field-reading]').forEach(host => {
    const overlay=host.closest('.panel-body').querySelector('svg.overlay');
    const show=host.dataset.fieldReading==='field'?trace:diagnostics;
    show(host,overlay,values);
    const range=host.querySelector('input[type=range]');
    const button=html('button','read-play',host.querySelector('.live-line'));
    button.type='button';button.textContent='Play';button.setAttribute('aria-label','Play recorded steps');
    let timer=0;
    function stop(){clearInterval(timer);timer=0;button.textContent='Play';button.setAttribute('aria-label','Play recorded steps');}
    button.onclick=()=>{
      if(timer){stop();return;}
      if(+range.value>=+range.max)range.value=range.min;
      range.oninput();button.textContent='Pause';button.setAttribute('aria-label','Pause recorded steps');
      timer=setInterval(()=>{
        range.value=Math.min(+range.max,+range.value+1);range.oninput();
        if(+range.value===+range.max)stop();
      },host.dataset.fieldReading==='field'?130:500);
    };
    range.addEventListener('input',stop);
    new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop();}).observe(host);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  });
  const score=document.querySelector('[data-score-story]');
  const scorePlate=score.querySelector('.instrument');
  function draw(mode){
    scorePlate.replaceChildren();observed(scorePlate,values,mode);
    score.querySelectorAll('[data-score]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.score===mode)));
  }
  score.querySelectorAll('[data-score]').forEach(b=>b.onclick=()=>draw(b.dataset.score));
  draw('raw');
})();

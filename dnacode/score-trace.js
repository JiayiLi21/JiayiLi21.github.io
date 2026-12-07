/* A read-only replay of the profiles and group counts behind Tables 1 and 2. */
(() => {
  const fixed = (value, digits) => value.toFixed(digits).replace('-', '−');
  const signed = value => (value > 0 ? '+' : '') + fixed(value, 3);
  for (const figure of document.querySelectorAll('[data-score-trace]')) {
    const data = JSON.parse(figure.querySelector('.er-data').textContent);
    const control = figure.querySelector('.er-controls'), play=control.querySelector('button');
    const slider = control.querySelector('input'), method = control.querySelector('select');
    const profile = figure.querySelector('.er-profile'), pool=figure.querySelector('.er-pool'), seeds=figure.querySelector('.er-seeds');
    const profileRows = Array.from(profile.querySelector('tbody').rows);
    const poolRows=Array.from(pool.querySelector('tbody').rows), seedRows=Array.from(seeds.querySelector('tbody').rows);
    const main = document.querySelector('#pr-view-'+data.assay+' .pr-table');
    const numbers = Array.from(main.tBodies[0].rows);
    const target = data.target, names=data.names;
    let clock=null;
    function stop() {
      clearTimeout(clock);clock=null;
      play.textContent=+slider.value===Number(slider.max)?'Replay':'Play';
      play.setAttribute('aria-pressed','false');
      play.setAttribute('aria-label','Play the score trace for Table '+data.table);
    }
    function render() {
      const k=Number(slider.value), record=data.records[method.value];
      const phase=k===0?'scores':k===1?'rank':k<=18?'count':'row';
      figure.dataset.phase=phase;
      const known= k<=18?0:k-18, raw=record.raw, z=record.z;
      for (const [j,row] of profileRows.entries()) {
        row.cells[1].textContent=fixed(raw[j],2);row.cells[2].textContent=fixed(z[j],2);
        row.cells[1].classList.toggle('er-read',j===target||j===record.other);
        row.cells[2].classList.toggle('er-winner',phase!=='scores'&&j===record.winner);
      }
      const hit=record.winner===target, margin=signed(raw[target]-raw[record.other]);
      profile.querySelector('[data-er-profile]').textContent='Raw margin '+margin+' ('+names[target]+' minus '+names[record.other]+'). '+(phase==='scores'?'Calibration ranks each cell against its own reference.':names[record.winner]+' ranks first after calibration: '+(hit?'one hit.':'one miss.'));
      const entry=record.prefix[Math.max(0,Math.min(16,k-2))];
      const started=k>=2;
      let totalHits=0;
      for(const [i,row] of poolRows.entries()){
        const count=entry.hits[i];
        totalHits+=count;
        row.cells[2].textContent=started?count+' / '+entry.n:'—';
        row.querySelector('i').style.width=(started?100*count/entry.n:0)+'%';
      }
      const pc=100*totalHits/(entry.n*names.length);
      pool.querySelector('[data-er-pool]').textContent=started?('Seed 0 so far: '+fixed(pc,1)+'% mean target hit, '+signed(entry.gap)+' mean raw margin.'):'Each intended cell contributes 256 independently scored designs per seed.';
      for(let i=0;i<3;i++){
        seedRows[i].cells[1].textContent=i<known?fixed(record.seeds[i][0],1)+'%':'—';
        seedRows[i].cells[2].textContent=i<known?signed(record.seeds[i][1]):'—';
      }
      const finished=known===3;
      seedRows[3].cells[1].textContent=finished?fixed(record.means[0],1)+'%':'—';
      seedRows[3].cells[2].textContent=finished?signed(record.means[1]):'—';
      seedRows[4].cells[1].textContent=finished?fixed(record.sd[0],1)+' pp':'—';
      seedRows[4].cells[2].textContent=finished?fixed(record.sd[1],3):'—';
      const text=phase==='scores'?'Start with the predicted activities for one saved '+names[target]+' design.':
        phase==='rank'?'MinGap uses the raw scores. Target hit uses the highest calibrated score.':
        phase==='count'?'Count the first '+entry.n+' saved design'+(entry.n===1?'':'s')+' for each intended cell. The mean gives equal weight to each cell type.':
        finished?'The highlighted Table '+data.table+' cells average all three seeds. Parentheses give the sample standard deviation.':
        'Collect the mean for each seed: '+known+' of 3.';
      figure.querySelector('[data-er-caption]').textContent=text;
      slider.setAttribute('aria-valuetext',text);
      numbers.forEach(row=>{
        const label=row.cells[0]?.textContent.toLowerCase();
        const current=method.value==='Standard'?label?.includes('standard conditional decoding'):row.classList.contains('pr-full');
        const offset=data.assay==='mpra'?2:1;
        for(const td of Array.from(row.cells))td.classList.remove('er-source-cell');
        if(current&&finished)for(const i of [offset,offset+1])row.cells[i]?.classList.add('er-source-cell');
      });
    }
    function schedule() {
      const i=Number(slider.value);
      if(i===Number(slider.max)){stop();return;}
      const pause=i<2?1800:i===18?1400:i>=19?850:210;
      clock=setTimeout(()=>{slider.value=i+1;render();schedule();},pause);
    }
    play.addEventListener('click',()=>{
      if(clock!==null){stop();return;}
      if(+slider.value===+slider.max)slider.value=0;
      render();play.textContent='Pause';play.setAttribute('aria-pressed','true');
      play.setAttribute('aria-label','Pause the score trace for Table '+data.table);
      schedule();
    });
    slider.addEventListener('input',()=>{stop();render();});
    method.addEventListener('change',()=>{stop();render();});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
    new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop();}).observe(figure);
    control.hidden=false;render();stop();
  }
})();

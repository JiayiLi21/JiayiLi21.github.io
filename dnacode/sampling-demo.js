/* A playback of a fixed paper example. The marker's path links saved field
   values; intermediate screen coordinates are graphical, not model scores. */
(() => {
  if (customElements.get('dnacode-sampling')) return;
  const phaseAt = p => p < .26 ? 0 : p < .74 ? 1 : p < .84 ? 2 : 3;
  const phases = ['Same strand, two readings','Compare support','Before the draw','Recorded draw'];
  const sentences = [
    'The strand stays fixed. At this position T leads in the CD14 target and in the mean of the six other cell types.',
    'Both contexts support T. G draws more support in the target than in the reference. The moving marks connect the original readings to the comparison.',
    'After comparison G has the largest share of the substitution weights. The sequence at the top still has A at this position.',
    'The next recorded draw has G at this position. The other 511 positions keep their bases.'
  ];
  const limit = (value,min=0,max=1) => Math.min(max,Math.max(min,value));
  class RecordedSampling extends HTMLElement {
    connectedCallback() {
      if (!this.ready) {
        this.ready = true;
        this.play = this.querySelector('[data-film-play]');
        this.range = this.querySelector('input[type="range"]');
        this.readout = this.querySelector('[data-phase-text]');
        this.outcome = this.querySelector('[data-sampled-letter]');
        this.notes = this.querySelector('.rr-caption p');
        this.outcomeStatus=this.querySelector('[data-outcome-status]');
        this.runners = Array.from(this.querySelectorAll('.rr-path-group'), group => {
          const path=group.querySelector('.rr-guide-trail');
          return {group,path,marker:group.querySelector('[data-moving-base]'),length:path.getTotalLength()};
        });
        this.play.addEventListener('click',()=>this.toggle());
        this.range.addEventListener('input',()=>{this.stop();this.render(+this.range.value/1000);});
        this.observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)this.stop();});
        this.visible=()=>{if(document.hidden)this.stop();};
        this.querySelector('.rr-transport').hidden=false;
      }
      this.observer.observe(this);
      document.addEventListener('visibilitychange',this.visible);
      this.render(this.progress ?? 0);
      this.stop();
    }
    disconnectedCallback() {
      this.stop();this.observer?.disconnect();
      document.removeEventListener('visibilitychange',this.visible);
    }
    stop() {
      cancelAnimationFrame(this.request);this.request=0;
      if(!this.play)return;
      this.play.innerHTML=this.progress>=1?'<span aria-hidden="true">▶</span> Replay':'<span aria-hidden="true">▶</span> Play';
      this.play.setAttribute('aria-pressed','false');
      this.play.setAttribute('aria-label','Play the recorded contextual decoding update');
    }
    toggle() {
      if(this.request){this.stop();return;}
      if(this.progress>=1)this.render(0);
      this.play.innerHTML='<span aria-hidden="true">Ⅱ</span> Pause';
      this.play.setAttribute('aria-pressed','true');
      this.play.setAttribute('aria-label','Pause the recorded contextual decoding update');
      const started=performance.now(), at=this.progress, duration=10800;
      const tick=now=>{
        this.render(limit(at+(now-started)/duration));
        if(this.progress>=1)this.stop();
        else this.request=requestAnimationFrame(tick);
      };
      this.request=requestAnimationFrame(tick);
    }
    beginComparison() {this.stop();this.render(0);}
    render(p) {
      const phase=phaseAt(p), was=this.dataset.phase;
      this.progress=p;
      this.range.value=Math.round(1000*p);
      this.dataset.phase=phase===3?'after':'before';
      this.dataset.scene=String(phase);
      this.readout.textContent=phases[phase];
      this.range.setAttribute('aria-valuetext',phases[phase]);
      if(this.notes.textContent!==sentences[phase])this.notes.textContent=sentences[phase];
      const blend=limit((p-.26)/.48);
      const alpha=blend*blend*(3-2*blend);
      for(const {path,marker,length} of this.runners) {
        path.style.strokeDasharray=alpha+' 1.01';
        const pt=path.getPointAtLength(length*alpha);
        marker.setAttribute('cx',pt.x);marker.setAttribute('cy',pt.y);
        marker.style.opacity=String(blend>0&&blend<1?1:0);
      }
      const sampled=phase===3;
      this.outcome.textContent=sampled?'G':'·';
      this.outcome.parentElement.setAttribute('aria-label',sampled?'Recorded step 97: T T T A G G A T G':'Outcome at site 113 appears after the comparison');
      this.outcomeStatus.textContent=sampled?'One of 512 positions changed.':'Awaiting the draw at site 113.';
      if(was!==this.dataset.phase)this.dispatchEvent(new CustomEvent('dnacode:recorded-step',{detail:sampled?97:96}));
      if(!this.request)this.play.innerHTML=p>=1?'<span aria-hidden="true">▶</span> Replay':'<span aria-hidden="true">▶</span> Play';
    }
  }
  customElements.define('dnacode-sampling',RecordedSampling);
})();

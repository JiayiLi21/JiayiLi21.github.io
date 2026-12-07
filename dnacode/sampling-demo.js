/* Replay a saved reading. Moving points connect recorded values; only the
   endpoints are observations. A substitution weight is distinct from a draw. */
(() => {
  if (customElements.get('dnacode-sampling')) return;
  const stages = [
    ['Read both contexts', 'At this site T leads in both the target and the other cells. Follow T and G across the two readings.'],
    ['Compare support', 'G has more support in the target than in the other cells. The comparison gives G the largest substitution weight.'],
    ['Before the draw', 'G now has the largest weight. The current strand still has A at this position.'],
    ['Recorded next draw', 'The next recorded strand has G at this site. The other 511 positions keep their bases.']
  ];
  const phaseAt = p => p < .26 ? 0 : p < .74 ? 1 : p < .84 ? 2 : 3;
  const clamp = x => Math.max(0, Math.min(1, x));
  const duration = 6600;

  class RecordedSampling extends HTMLElement {
    connectedCallback() {
      if (!this.play) {
        this.play=this.querySelector('[data-film-play]');
        this.range=this.querySelector('input[type=range]');
        this.titleOut=this.querySelector('[data-phase-text]');
        this.outcome=this.querySelector('[data-sampled-letter]');
        this.note=this.querySelector('.rr-caption p');
        this.outcomeStatus=this.querySelector('[data-outcome-status]');
        this.motion=matchMedia('(prefers-reduced-motion: reduce)');
        this.motionChange=()=>this.stop();
        this.hiddenPage=()=>{if(document.hidden)this.stop();};
        this.observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)this.stop();});
        this.routes=Array.from(this.querySelectorAll('.rr-path-group'),group=>{
          const match=group.querySelector('.rr-match'),guide=group.querySelector('.rr-guide-trail');
          const leg=document.createElementNS('http://www.w3.org/2000/svg','path');
          leg.setAttribute('class','rr-reading-trail');leg.setAttribute('d',match.getAttribute('d'));
          leg.setAttribute('pathLength','1');leg.setAttribute('fill','none');leg.setAttribute('stroke',match.getAttribute('stroke'));
          leg.setAttribute('stroke-width',match.getAttribute('stroke-width'));
          match.after(leg);
          const points=Array.from(group.children).filter(n=>n.tagName==='circle' && !n.hasAttribute('data-moving-base'));
          const labels=group.querySelectorAll('text.rr-value');
          const endLabel=labels[labels.length-1];
          const leader=endLabel.previousElementSibling;
          points[2].classList.add('rr-guided-end');endLabel.classList.add('rr-guided-end');
          if(leader?.tagName==='path')leader.classList.add('rr-guided-end');
          return {match,leg,guide,marker:group.querySelector('[data-moving-base]'),firstLength:match.getTotalLength(),secondLength:guide.getTotalLength(),emphasis:group.dataset.base==='G'||group.dataset.base==='T'};
        });
        const reveal=this.querySelector('[data-draw-toggle]');
        reveal.onclick=()=>{this.stop();this.render(this.progress>=.74 && this.progress<.84?1:.74);this.button();};
        this.play.addEventListener('click',()=>this.startOrPause());
        this.range.addEventListener('input',()=>{this.stop();this.render(+this.range.value/1000);this.button();});
      }
      this.observer.observe(this);
      document.addEventListener('visibilitychange',this.hiddenPage);
      this.motion.addEventListener('change',this.motionChange);
      this.querySelector('.rr-transport').hidden=false;
      this.render(this.progress??.74);this.stop();
    }
    disconnectedCallback() {
      this.stop();this.observer?.disconnect();
      document.removeEventListener('visibilitychange',this.hiddenPage);
      this.motion?.removeEventListener('change',this.motionChange);
    }
    button() {
      if(!this.play)return;
      const label=this.running?'Pause':this.progress===1?'Replay':'Play';
      this.play.textContent=label;
      this.play.setAttribute('aria-pressed',String(!!this.running));
      this.play.setAttribute('aria-label',this.running?'Pause the recorded contextual decoding update':'Play the recorded contextual decoding update');
    }
    stop() {
      this.running=false;
      cancelAnimationFrame(this.frame);
      clearTimeout(this.timer);
      this.button();
    }
    startOrPause() {
      if(this.running){this.stop();return;}
      if(this.progress===1)this.render(0);
      this.running=true;this.button();
      if(this.motion.matches){
        this.stepWithoutMotion();
        return;
      }
      const start=performance.now(), initial=this.progress || .008;
      // Show the first moving mark as soon as Play is pressed. Elapsed time
      // advances the remaining frames and stays consistent across refresh rates.
      if(this.progress===0)this.render(initial);
      const draw=now=>{
        const t=clamp(initial+(now-start)/duration);
        this.render(t);
        if(t===1)this.stop();else this.frame=requestAnimationFrame(draw);
      };
      this.frame=requestAnimationFrame(draw);
    }
    stepWithoutMotion() {
      // Each click begins with a visible change. The preference honours users
      // wanting explicit poses while retaining the complete four-beat story.
      const next=[.26,.74,.84,1].find(p=>p>this.progress);
      if(next===undefined){this.stop();return;}
      this.render(next);
      if(next===1){this.stop();return;}
      this.timer=setTimeout(()=>this.stepWithoutMotion(),this.progress===.84?650:1250);
    }
    beginComparison() {this.stop();this.render(0);this.button();}
    render(p) {
      this.querySelector('[data-draw-toggle]').textContent=p>=.74&&p<.84?'Reveal recorded draw':'Before draw';
      this.progress=p;this.range.value=Math.round(1000*p);
      const phase=phaseAt(p), sampled=phase===3;
      const previous=this.dataset.phase;
      this.dataset.phase=sampled?'after':'before';this.dataset.scene=String(phase);
      if(this.titleOut.textContent!==stages[phase][0]){
        this.titleOut.textContent=stages[phase][0];
        this.range.setAttribute('aria-valuetext',stages[phase][0]);
      }
      if(this.note.textContent!==stages[phase][1])this.note.textContent=stages[phase][1];
      const first=clamp(p/.26),second=clamp((p-.26)/.48);
      const shape=second*second*(3-2*second);
      this.style.setProperty('--rr-guided-visibility',String(clamp((p-.54)/.2)));
      for(const route of this.routes) {
        const {match,leg,guide,marker,firstLength,secondLength,emphasis}=route;
        leg.style.strokeDasharray=first+' 1.01';
        guide.style.strokeDasharray=shape+' 1.01';
        const onFirst=p<.26;
        const pt=onFirst?match.getPointAtLength(firstLength*first):guide.getPointAtLength(secondLength*shape);
        marker.setAttribute('cx',pt.x);marker.setAttribute('cy',pt.y);
        marker.style.opacity=emphasis&&p>0&&p<.74?'1':'0';
      }
      if(previous===this.dataset.phase)return;
      this.outcome.textContent=sampled?'G':'·';
      this.outcome.parentElement.setAttribute('aria-label',sampled?'Recorded step 97: T T T A G G A T G':'Outcome at site 113 appears after the comparison');
      this.outcomeStatus.textContent=sampled?'One of 512 positions changed.':'Awaiting the draw at site 113.';
      this.dispatchEvent(new CustomEvent('dnacode:recorded-step',{detail:sampled?97:96}));
    }
  }
  customElements.define('dnacode-sampling',RecordedSampling);
})();

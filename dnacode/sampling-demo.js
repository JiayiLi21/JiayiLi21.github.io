/* Fixed excerpt of the Figure 3 replay (all_128_fields.json). Step labels use
   the reverse-step convention in the paper; displayed positions are 1-based.
   Weights were normalized across bases after computing the field. The next
   strand was read from the following stored state, not inferred from a weight. */
(() => {
  if (customElements.get('dnacode-sampling')) return;
  const records = {
    target: [21.18, 6.90, 34.98, 36.94],
    panel:  [27.40, 8.50, 22.62, 41.47],
    guided: [ 5.79, 2.18, 76.57, 15.46]
  };
  const bases = ['A','C','G','T'];
  const before = 'TTTAAGATG';
  const after = 'TTTAGGATG';
  const labels = { target:'CD14 target', panel:'Other cells', guided:'Guided' };
  const captions = {
    target:'The model reads this strand in the CD14 target context.',
    panel:'Across the six other contexts, G receives less relative support.',
    guided:'The comparison gives G more weight for the upcoming draw.',
    draw:'In this recorded draw, A changed to G. The other 511 positions kept their bases.'
  };

  class SamplingDemo extends HTMLElement {
    connectedCallback() {
      if (!this.initialized) {
        this.initialized = true;
        this.innerHTML = `
          <div class="sd-figure">
            <div class="sd-top">
              <div class="sd-context" role="group" aria-label="Read the same strand in a different condition">
                <button type="button" data-mode="target">CD14 target</button>
                <button type="button" data-mode="panel">Other cells</button>
                <button type="button" data-mode="guided">Guided</button>
              </div>
              <span class="sd-step" data-step></span>
            </div>
            <div class="sd-views">
              <div class="sd-strand">
                <h4 data-strand-title>Current strand</h4>
                <div class="sd-letters"></div>
                <div class="sd-axis" aria-hidden="true"><span>109</span><span>113</span><span>117</span></div>
                <div class="sd-locus" aria-hidden="true"><span></span></div>
                <div class="sd-range"><span>1</span><span>512 bases</span></div>
              </div>
              <div class="sd-field">
                <h4 data-field-title>Model preference at site 113</h4>
                <div class="sd-bars" role="img"></div>
                <div class="sd-key"><span data-key></span><span data-reference><i></i>CD14 target</span></div>
              </div>
            </div>
            <div class="sd-bottom">
              <p data-caption role="status" aria-live="polite" aria-atomic="true"></p>
              <button type="button" class="sd-draw"></button>
            </div>
          </div>`;
        this.buttons = Array.from(this.querySelectorAll('[data-mode]'));
        this.buttons.forEach(button => button.addEventListener('click', () => this.showReading(button.dataset.mode)));
        this.bars = this.querySelector('.sd-bars');
        this.bars.innerHTML = bases.map((base,index) => `<div class="sd-bar" aria-hidden="true">
          <span class="sd-base">${base}</span><span class="sd-track"><span class="sd-fill"></span>
          <span class="sd-tick" style="left:${records.target[index]}%"></span></span><span class="sd-value"></span></div>`).join('');
        this.drawButton = this.querySelector('.sd-draw');
        this.drawButton.addEventListener('click',() => {
          if (this.phase === 'after') {
            this.showReading('target');
            return;
          }
          if (this.phase !== 'drawing') this.revealDraw();
        });
        this.onHash = () => {
          if (location.hash === '#slide-6') this.showReading('target');
          if (location.hash === '#slide-7') this.showReading('guided');
        };
      }
      this.showReading(location.hash === '#slide-7' ? 'guided' : 'target');
      window.addEventListener('hashchange', this.onHash);
    }
    disconnectedCallback() {
      clearTimeout(this.timer);
      window.removeEventListener('hashchange', this.onHash);
    }
    showReading(mode) {
      clearTimeout(this.timer);
      this.phase = 'before';
      this.mode = mode;
      this.render();
    }
    revealDraw() {
      this.mode = 'guided';
      this.phase = 'drawing';
      this.render();
      const finish = () => {
        this.phase = 'after';
        this.render();
      };
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
      else this.timer = window.setTimeout(finish, 540);
    }
    render() {
      const sampled = this.phase === 'after';
      const mode = this.mode;
      this.dataset.reading = mode;
      this.dataset.phase = this.phase;
      this.buttons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.mode === mode)));
      this.querySelector('[data-step]').textContent = sampled ? 'Reverse step 96 → 97' : 'Reverse step 96';
      this.querySelector('[data-strand-title]').textContent = sampled ? 'Strand after the draw' : 'Current strand';
      this.querySelector('[data-field-title]').textContent = sampled ? 'Step 96 weights at site 113' : 'Model preference at site 113';
      const sequence = sampled ? after : before;
      const letters = this.querySelector('.sd-letters');
      letters.setAttribute('role','img');
      letters.setAttribute('aria-label',`Positions 109 to 117, ${sequence}. Site 113 is ${sequence[4]}.`);
      letters.innerHTML = [...sequence].map((base,index) => `<span aria-hidden="true"${index === 4 ? ' class="sd-site"' : ''}>${base}</span>`).join('');
      this.querySelector('[data-key]').textContent = { target:'CD14 target', panel:'Six-cell mean', guided:'Guided weight' }[mode];
      this.querySelector('[data-reference]').hidden = mode === 'target';
      const weights = records[mode];
      Array.from(this.bars.children).forEach((row,index) => {
        row.querySelector('.sd-fill').style.width = `${weights[index]}%`;
        row.querySelector('.sd-value').textContent = `${weights[index].toFixed(1)}%`;
      });
      this.bars.setAttribute('aria-label', `${labels[mode]}, normalized model weights at site 113 in the current strand of step 96: ${weights.map((v,i)=>bases[i]+' '+v.toFixed(1)+' percent').join(', ')}.`);
      this.querySelector('[data-caption]').textContent = sampled ? captions.draw : captions[mode];
      this.drawButton.textContent = sampled ? 'Start again' : 'Show next draw';
      this.drawButton.setAttribute('aria-disabled',String(this.phase === 'drawing'));
    }
  }
  customElements.define('dnacode-sampling', SamplingDemo);
})();

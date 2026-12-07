(() => {
  'use strict';
  const evidence={"xy":[[1.611,4.899,0],[3.724,5.335,0],[7.064,4.257,0],[2.131,4.485,0],[2.692,0.911,0],[5.977,2.133,0],[6.025,2.105,0],[2.97,4.274,0],[3.965,4.404,0],[1.419,3.498,0],[-0.867,4.787,0],[6.009,4.334,0],[11.354,3.911,0],[3.93,2.626,0],[6.04,0.877,0],[5.298,4.508,0],[0.878,4.092,0],[2.467,5.609,0],[6.832,-0.803,0],[2.222,0.361,0],[7.211,4.885,0],[1.794,5.093,0],[3.581,3.969,0],[10.775,3.887,0],[0.533,3.811,0],[-0.245,4.004,0],[-2.425,3.896,0],[-0.311,2.588,0],[-0.389,5.409,0],[4.312,-0.356,0],[5.013,1.548,0],[6.22,1.496,0],[5.845,1.707,1],[7.431,3.715,1],[9.553,3.784,1],[5.78,3.413,1],[10.733,5.293,1],[10.249,4.855,1],[9.7,4.883,1],[10.794,5.328,1],[7.883,3.889,1],[7.16,-0.104,1],[7.621,-0.598,1],[5.19,0.1,1],[9.98,2.882,1],[9.803,2.709,1],[7.704,-0.227,1],[7.858,-0.103,1],[8.18,3.948,1],[7.557,5.045,1],[10.517,3.345,1],[1.687,-0.275,1],[1.609,1.311,1],[10.039,2.995,1],[10.385,3.323,1],[10.114,3.716,1],[10.43,3.551,1],[6.985,4.397,1],[9.051,0.755,1],[11.342,2.952,1],[9.938,4.923,1],[8.54,0.572,1],[6.726,3.271,1],[7.664,4.051,1],[10.791,5.314,2],[11.257,0.902,2],[6.864,-0.615,2],[11.357,3.762,2],[11.631,3.931,2],[11.476,1.624,2],[11.785,4.348,2],[10.888,1.608,2],[10.877,1.14,2],[11.95,3.328,2],[9.552,2.481,2],[10.93,2.974,2],[11.47,3.814,2],[6.617,3.976,2],[12.078,1.674,2],[8.981,1.196,2],[10.421,3.547,2],[11.645,1.598,2],[7.145,-0.488,2],[3.224,1.324,2],[5.341,4.552,2],[4.546,-0.935,2],[8.304,3.861,2],[6.008,0.416,2],[4.064,1.295,2],[10.164,2.67,2],[10.814,5.388,2],[9.768,0.026,2],[6.404,1.718,2],[9.521,1.272,2],[6.732,0.292,2],[7.066,-0.259,2],[6.635,-0.4,3],[6.491,0.429,3],[8.987,3.765,3],[9.805,3.603,3],[10.456,2.934,3],[2.078,2.356,3],[4.28,1.864,3],[12.135,1.992,3],[10.864,1.451,3],[-0.588,5.454,3],[6.818,1.334,3],[11.813,4.334,3],[3.98,5.07,3],[9.842,0.012,3],[10.329,4.741,3],[6.101,-0.521,3],[6.413,-1.709,3],[7.481,-0.333,3],[12.018,1.798,3],[11.968,3.19,3],[8.699,-0.449,3],[7.934,3.885,3],[9.776,3.646,3],[8.759,1.535,3],[11.074,3.129,3],[7.993,-0.174,3],[9.848,0.061,3],[7.557,2.779,3],[6.162,0.224,3],[-2.51,4.522,3],[9.562,1.698,3],[8.989,0.972,3],[0.858,0.284,4],[1.496,-0.354,4],[5.678,0.899,4],[-0.606,1.932,4],[0.523,1.745,4],[5.829,-1.117,4],[4.14,0.929,4],[0.14,0.872,4],[-2.357,3.428,4],[1.026,2.399,4],[-2.499,4.077,4],[-1.986,1.615,4],[-0.412,0.395,4],[-2.123,4.123,4],[-0.917,0.546,4],[4.348,1.777,4],[1.588,4.885,4],[1.933,-0.142,4],[2.552,0.836,4],[7.788,1.889,4],[2.413,0.264,4],[2.856,3.908,4],[2.877,4.391,4],[-0.152,3.238,4],[4.894,4.007,4],[0.944,0.046,4],[-0.01,1.719,4],[2.601,-0.768,4],[2.775,3.751,4],[-0.144,5.339,4],[0.508,0.601,4],[1.642,5.022,4],[-0.266,0.441,5],[-1.676,2.105,5],[-1.528,0.57,5],[7.888,2.341,5],[-1.371,2.794,5],[0.899,-0.072,5],[0.709,-0.58,5],[3.826,-0.317,5],[5.74,3.563,5],[1.358,1.353,5],[-1.225,0.09,5],[3.965,-0.523,5],[-1.579,0.764,5],[6.296,4.237,5],[-2.393,3.12,5],[-0.06,-0.507,5],[4.205,4.935,5],[2.416,-0.003,5],[-1.314,0.13,5],[-2.306,2.628,5],[2.536,0.827,5],[-2.533,4.499,5],[-0.111,2.326,5],[4.176,0.946,5],[5.389,2.597,5],[6.044,-0.473,5],[3.682,-1.045,5],[9.336,4.546,5],[0.652,0.597,5],[2.348,-0.653,5],[-1.173,2.338,5],[-1.839,2.182,5],[0.469,-0.728,6],[1.51,2.754,6],[-1.083,3.42,6],[-1.464,2.321,6],[-1.824,4.705,6],[2.592,3.072,6],[-1.403,2.546,6],[5.933,1.451,6],[6.174,-1.026,6],[1.505,5.304,6],[0.884,0.281,6],[1.653,5.465,6],[-0.48,1.671,6],[4.113,-0.002,6],[-2.403,4.505,6],[-2.186,4.067,6],[-2.159,3.091,6],[4.421,-0.799,6],[-1.29,0.735,6],[3.648,-1.098,6],[0.601,1.88,6],[0.269,1.226,6],[3.973,3.414,6],[4.475,-0.033,6],[-1.69,2.53,6],[-2.117,2.026,6],[8.785,-0.183,6],[1.805,0.559,6],[-1.474,0.567,6],[7.934,3.896,6],[2.392,-0.577,6],[2.404,5.586,6]],"exampleProfile":[0.9857000112533569,-0.20160000026226044,-0.8640999794006348,-0.9664999842643738,-0.041999999433755875,0.26440000534057617,1.3009999990463257],"attribution":[-0.0533,-0.0118,-0.0468,-0.0403,0.0371,0.0292,0.047,0.04,-0.0851,-0.2233,-0.2418,-0.0631,0.09,0.0493,-0.0647,-0.0664,-0.1339,0.0608,0.1085,-0.1633,0.2821,0.4192,-0.2559,-0.6489,-0.1218,0.1941,0.2894,-0.2153,-0.5362,-0.5776,0.3917,-0.0769,-0.3088,-0.2214,-0.3168,-0.1452,-0.3937,-0.1621,0.1496,-0.2111,-0.0932,0.1372,0.1356,-0.2004,0.435,0.2408,-0.2237,-0.2064,-0.5,-0.4729,-0.4355,-0.4606,0.2251,-0.2164,-0.1663,0.3747,0.5925,0.1864,-1.7104,-1.6724,-1.359,-0.2169,-0.1326,-0.1097,-0.6583,-1.2162,-0.5719,0.3617,0.1966,0.214,0.3407,0.4873,0.461,-0.1467,-0.0869,-0.2783,-0.1547,0.2805,0.3524,0.2841,-0.2066,-0.1909,-0.0775,0.1549,0.2618,0.5853,0.6048,-0.1006,-0.0515,0.278,0.2866,0.2122,0.1872,0.1655,-0.1386,-0.2185,0.1224,-0.0328,0.056,-0.1566,-0.0455,-0.0355,0.0547,-0.0955,0.124,-0.0557,-0.049,0.0665,-0.3018,-0.2033,0.0715,0.0451,0.0355,0.0308,-0.0155,-0.0312,-0.0183,-0.0341,0.0323,0.0174,-0.0097,0.0256,0.0274,0.0272,-0.022,-0.0444,-0.0137,-0.0548]};
  const ink='#343040', purple='#776393', deep='#574273', muted='#817985', pale='#e7e1eb', teal='#2b7f86', lightTeal='#e0eef0', rule='#d6d0db';
  const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(x,max));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  const mix=(a,b,t)=>a+(b-a)*t;
  const phase=(t,k)=>smooth((t-k+.65)/.65);
  const f=n=>Number(n.toFixed(2));
  const line=(x,y,X,Y,c=rule,w=1,dash='')=>`<line x1="${f(x)}" y1="${f(y)}" x2="${f(X)}" y2="${f(Y)}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}" stroke-linecap="round"/>`;
  const dot=(x,y,r,c,edge='none',width=1)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${c}" stroke="${edge}" stroke-width="${width}"/>`;
  const rect=(x,y,w,h,fill,edge='none',weight=1,rx=0)=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}" fill="${fill}" stroke="${edge}" stroke-width="${weight}"/>`;
  const txt=(x,y,s,opts={})=>`<text x="${f(x)}" y="${f(y)}" fill="${opts.color||ink}" text-anchor="${opts.align||'start'}" font-size="${opts.size||11.5}" font-weight="${opts.bold?650:400}">${s}</text>`;
  const group=(body,opacity=1)=>`<g opacity="${f(opacity)}">${body}</g>`;
  const path=(d,c,w=1,fill='none')=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const route=(x,y,X,Y,p,c=purple)=>{const mx=(x+X)/2;return `<path d="M${x} ${y} C${mx} ${y},${mx} ${Y},${X} ${Y}" fill="none" stroke="${c}" stroke-linecap="round" stroke-width="1.7" pathLength="1" stroke-dasharray="${f(Math.max(.001,p))} 1"/>`;};
  const laneColors=['#a69abf','#689da6','#c2a7b3','#a39abb','#7fa8b1','#a9a7b9','#b8a6bd'];
  const plotLabels=['B','CD4','CTL','NK','CD14','CD16','DC'];
  function locus(x,y,w){
    let s=line(x,y,x+w,y,muted,1.3);
    for(const [i,a] of [.12,.31,.57,.76].entries())s+=rect(x+a*w,y-3,5+i*1.8,6,i===1?teal:'#a39aaf','none',1,.8);
    return s;
  }
  function probe(t) {
    const enc=.16+.84*phase(t,1), read=.16+.84*phase(t,2),out=.14+.86*phase(t,3);
    let s=txt(6,15,'Real loci',{bold:true})+locus(7,52,66)+locus(7,66,66)+locus(7,80,66);
    s+=route(74,66,100,66,phase(t,1));
    let rep=txt(120,15,'Frozen',{bold:true,align:'middle'})+txt(120,29,'encoder',{size:10,align:'middle',color:muted});
    for(let i=0;i<5;i++)rep+=rect(101+8*i,45+Math.abs(i-2)*3,5,43-Math.abs(i-2)*6,[pale,'#c8bbd4','#9383ab','#b9adc8','#d9d1e2'][i],'none',1,2);
    s+=group(rep,enc)+route(143,66,171,46,phase(t,2))+route(143,66,171,98,phase(t,2));
    s+=group(txt(175,41,'Profile',{bold:true})+txt(175,55,'ridge regression',{size:10,color:muted})+txt(175,95,'Top cell',{bold:true})+txt(175,109,'classification',{size:10,color:muted}),read);
    let o=txt(329,42,'0.698',{align:'end',bold:true,color:deep,size:17})+txt(329,56,'mean Pearson r',{align:'end',size:10,color:muted})+txt(329,96,'0.162',{align:'end',bold:true,color:deep,size:17})+txt(329,110,'balanced accuracy',{align:'end',size:10,color:muted});
    s+=group(o,out)+line(6,124,329,124)+txt(6,141,'Evo2-7B · same held-out test loci for both readouts',{size:10,color:muted});
    return s;
  }
  function generation(t) {
    const p=phase(t,1), read=phase(t,2), score=.12+.88*phase(t,3);
    let s=txt(8,16,'Genomic models',{bold:true})+txt(8,76,'One PBMC checkpoint',{bold:true});
    s+=group(txt(8,35,'Start token / masks',{size:10,color:muted})+txt(8,94,'Target cell supplied',{size:10,color:teal}),1);
    s+=route(108,33,155,33,p,muted)+route(103,91,155,86,p)+route(103,91,155,113,p);
    s+=group(txt(159,36,'No cell prompt',{size:10.5})+txt(159,90,'Standard',{size:11})+txt(159,117,'Contextual',{size:11}),.19+.81*p);
    s+=route(236,33,252,33,read,muted)+route(223,86,253,86,read)+route(223,112,253,112,read);
    s+=group(txt(328,33,'6-mer JSD',{align:'end',color:muted,bold:true})+txt(328,48,'sequence similarity',{size:9.8,align:'end',color:muted}),.16+.84*read);
    s+=group(txt(328,70,'Mean target hit',{align:'end',color:muted,size:10})+txt(328,91,'30.2%',{align:'end',bold:true,size:16,color:deep})+txt(328,118,'65.7%',{align:'end',bold:true,size:16,color:deep}),score);
    s+=line(8,57,329,57)+line(8,128,329,128)+txt(8,144,'Shared functional scorer across the sequence pools',{size:10,color:muted});
    return s;
  }
  function siteIcon(x,y,kind,active=1) {
    const patterns={original:[8,4,7,4],shuffle:[4,7,4,8],control:[8,4,7,4],consensus:[6,6,6,6]};
    let out=rect(x,y,25,15,'#f2edf5','none',1,1.5);
    patterns[kind].forEach((h,i)=>{out+=rect(x+3+5.3*i,y+(15-h)/2,3.3,h,purple,'none',1,.45);});
    return group(out,active);
  }
  function editState(t) {
    const k=Math.round(t), prev=Math.floor(t), nxt=Math.min(3,prev+1), amount=smooth(t-prev);
    const kinds=['original','shuffle','control','consensus'],kind=kinds[k],delta=[0,-.275,.011,-.043][k],base=229,y=98;
    const label=['Original','Motif sites shuffled','Control windows shuffled','Motif consensus inserted'][k];
    let s=txt(9,17,'Same 48 CD14 designs',{bold:true})+txt(9,39,label,{color:deep});
    s+=line(12,59,323,59,'#c4bbc9',1.5)+rect(41,56,24,6,'#dfdce4')+rect(153,56,15,6,'#e2dee6');
    for (const x of [89,189]) { s+=siteIcon(x,51,kinds[prev],1-amount); if(amount)s+=siteIcon(x,51,kinds[nxt],amount); }
    s+=rect(283,54,20,10,'#d3d6db','none',1,1)+group(rect(283,54,20,10,teal,'none',1,1),mix(prev===2?1:0,nxt===2?1:0,amount));
    if(kind==='control')s+=line(287,58,299,58,'white',1.5);
    s+=txt(9,86,'Change in mean predicted MinGap',{size:10.5,color:muted});
    const scale=538, anchor=[0,-.275,.011,-.043], end=base+mix(anchor[prev],anchor[nxt],amount)*scale;
    s+=line(66,y,274,y)+line(base,y-6,base,y+7,muted,1)+txt(base,y+21,'0',{align:'middle',size:10,color:muted});
    s+=line(base,y,end,y,kind==='control'?teal:purple,3.4)+dot(end,y,3.5,kind==='control'?teal:purple);
    s+=txt(326,y+4,delta===0?'0':(delta>0?'+':'−')+Math.abs(delta).toFixed(3),{align:'end',bold:true,color:deep,size:14});
    s+=txt(9,142,'Window locations are schematic. Changes use the original as zero.',{size:9.8,color:muted});
    return s;
  }
  function crossfade(t,make,n) {
    const a=Math.floor(t),b=Math.min(n-1,a+1),t1=smooth(t-a);
    return group(make(a),1-t1)+(t1?group(make(b),t1):'');
  }
  function caseStage(k) {
    let s=txt(8,16,'CD14-D213',{bold:true,color:teal})+txt(326,16,['Attribution along the design','Strongest motif match','Predicted activity in CD14'][k],{align:'end',size:10.7,color:muted});
    if(k===0){
      const a=evidence.attribution,m=Math.max(...a.map(Math.abs)), y=79;
      s+=rect(12+310*233/512,30,310*14/512,91,'#e7eff0')+line(12,y,322,y,rule);
      const d=a.map((v,i)=>(i?'L':'M')+f(12+310*i/(a.length-1))+' '+f(y-39*v/m)).join(' ');
      s+=path(d,purple,1.1)+txt(12,136,'Design start',{size:10,color:muted})+txt(322,136,'Design end',{align:'end',size:10,color:muted});
    } else if(k===1){
      s+=txt(8,57,'Original',{size:11})+txt(8,96,'Shuffled',{size:11});
      const x=99;for(const [i,n] of [7.8,4.5].entries()){const y=52+i*39; s+=line(x,y,286,y,rule,1)+line(x,y,x+22*n,y,i?muted:purple,3)+dot(x+22*n,y,4,i?'white':purple,purple,1.5)+txt(326,y+4,n.toFixed(1),{align:'end',bold:true,color:deep,size:15});}
      s+=txt(8,136,'Motif log-odds · Fig. 6d',{size:10,color:muted});
    } else {
      // CD14-D213 scores from figure5_source.json, panel_c_causal.per_design.
      const scores=[15.2896,9.8466], ys=scores.map(z=>f(112-z*3.57));
      s+=line(68,37,68,112,rule)+line(68,112,284,112,rule);
      for(const tick of [0,10,20]){const y=112-tick*3.57;s+=txt(58,y+3,String(tick),{size:10,align:'end',color:muted})+line(64,y,68,y,muted);}
      s+=path(`M115 ${ys[0]} L244 ${ys[1]}`,teal,1.8)+rect(111,ys[0]-4,8,8,teal,teal)+rect(240,ys[1]-4,8,8,'white',teal,1.5);
      s+=txt(115,ys[0]-9,'15.29',{size:10,align:'middle',color:teal})+txt(244,ys[1]-9,'9.85',{size:10,align:'middle',color:teal});
      s+=txt(115,133,'Original',{size:11,align:'middle'})+txt(244,133,'Shuffled',{size:11,align:'middle'})+txt(8,31,'z score',{size:9.7,color:muted});
    }
    return s;
  }
  function map(t) {
    const pt=evidence.xy[0],width=133, xs=evidence.xy.map(p=>p[0]),ys=evidence.xy.map(p=>p[1]);
    const left=Math.min(...xs),right=Math.max(...xs),bottom=Math.min(...ys),top=Math.max(...ys),w=1.03*Math.max(right-left,top-bottom);
    const project=p=>[258+(p[0]-(left+right)*.5)*width/w,73-(p[1]-(top+bottom)*.5)*width/w];
    let s=txt(6,16,'One real element',{bold:true})+txt(6,30,'Seven stored activity scores (z)',{size:10,color:muted});
    for(const [i,v] of evidence.exampleProfile.entries()){const y=47+12*i;s+=txt(6,y+2,plotLabels[i],{size:9.5,color:muted})+line(55,y-1,89,y-1,rule)+dot(72+v*12,y-1,2.6,laneColors[i]);}
    const [x,y]=project(pt);const transfer=phase(t,1), cloud=phase(t,2);
    s+=route(103,72,x-5,y+5,transfer,teal)+group(txt(325,16,'Same UMAP coordinates',{align:'end',bold:true,size:11}),.35+.65*transfer);
    for(const [i,p] of evidence.xy.entries()){if(i===0)continue;const [px,py]=project(p);s+=group(dot(px,py+5,1.55,laneColors[p[2]]),.13+.6*cloud);}
    s+=group(dot(x,y+5,4.3,'white',teal,1.5)+dot(x,y+5,1.9,teal),Math.max(.1,transfer));
    return s+txt(6,147,'Reference points shown at 1:8 density.',{color:muted,size:9.8});
  }
  const lessons={
    probe:{title:'What can a frozen model read?',plot:probe,stages:[
      'Both tests start with the same 19,891 held-out genomic windows and their measured accessibility in seven cell types.',
      'Pass each window through a frozen encoder. A fitted linear readout uses its representation; the genomic model weights stay fixed.',
      'One readout predicts the seven measured values. The other predicts which cell type has the highest measured accessibility.',
      'Evo2 gives a mean correlation of 0.698 on the profile. Its top-cell balanced accuracy is 0.162, close to the 1/7 chance level.']},
    generation:{title:'Who receives the target cell?',plot:generation,stages:[
      'The genomic models start from a token or masks. The PBMC model also receives a cell label.',
      'Foundation-model samples form an unconditional reference pool. Standard and contextual decoding share the same PBMC checkpoint and target labels.',
      'All pools can be compared on 6-mer composition. For the unconditioned models, target hit measures agreement with labels assigned for scoring.',
      'Within the matched PBMC pair, changing the decoder raises mean target hit from 30.2% to 65.7%.']},
    edits:{title:'Follow the same designs across edits',plot:editState,stages:[
      'The original 48 CD14 designs establish the reference. A matched sequence is scored after each edit.',
      'Shuffling the motif sites changes the sequence in those windows. The mean predicted margin falls by 0.275.',
      'Shuffling matched control windows changes the mean margin by +0.011. This tests the effect of editing elsewhere.',
      'Replacing the shuffled sites with the motif consensus brings the mean margin back to 0.043 below the original.']},
    'profile-edit':{title:'One design, three views',plot:t=>crossfade(t,caseStage,3),stages:[
      'The shaded span on the attribution track is the window enlarged in panel d. The track describes a model prediction.',
      'The strongest motif match scores 7.8 in the original design. After shuffling, the strongest remaining match scores 4.5.',
      'The squares in panel e follow this same design. After shuffling, the model predicts lower activity in CD14.']},
    map:{title:'How a sequence becomes a point',plot:map,stages:[
      'A real held-out element has seven activity scores. The left-hand profile is one stored example.',
      'Follow that element to its saved two-dimensional coordinates. The projection was fitted on the real reference pool.',
      'Add other real elements in the same coordinates. The manuscript uses this reference map to display the generated pools as well.']}
  };
  function attach(host) {
    const item=lessons[host.dataset.panelLesson]; if(!item)return;
    const fig=document.createElement('figure');fig.className='paper-lesson';
    fig.innerHTML=`<h4>${item.title}</h4><svg viewBox="0 0 338 153" role="img" aria-label="${item.title}"></svg><figcaption class="lesson-text"></figcaption><div class="lesson-controls"><button type="button" class="lesson-play">Play</button><button type="button" class="lesson-back" aria-label="Previous step">‹</button><input type="range" aria-label="${item.title} · progress" min="0" step=".01"><button type="button" class="lesson-forward" aria-label="Next step">›</button></div>`;
    host.replaceChildren(fig);
    const svg=fig.querySelector('svg'),desc=fig.querySelector('.lesson-text'),slider=fig.querySelector('input'),[play,back,next]=fig.querySelectorAll('button');
    const last=item.stages.length-1,reduce=matchMedia('(prefers-reduced-motion:reduce)');
    slider.max=last;
    let value=0,playing=false,frame=0,began=0,origin=0,rendered=-2;
    const duration=3300;
    function render(v,force=false){
      value=clamp(v,0,last);slider.value=value.toFixed(2);
      const shown=reduce.matches?Math.round(value):Math.round(value*25)/25;
      if(shown===rendered&&!force)return;
      rendered=shown;svg.innerHTML=item.plot(shown);
      const current=Math.round(value);
      desc.textContent=item.stages[current];svg.setAttribute('aria-label',item.stages[current]);
      slider.setAttribute('aria-valuetext',`Step ${current+1} of ${last+1}. ${item.stages[current]}`);
      back.disabled=value<.005;next.disabled=value>last-.005;
    }
    function pause(){playing=false;cancelAnimationFrame(frame);play.textContent='Play';play.setAttribute('aria-label','Play '+item.title);}
    function tick(now){
      if(!playing)return;
      render(origin+(now-began)/duration);
      if(value>=last)pause();else frame=requestAnimationFrame(tick);
    }
    function seek(v){pause();render(v,true);}
    play.onclick=()=>{if(playing){pause();return;}if(value>=last)render(0,true);playing=true;origin=value;began=performance.now();play.textContent='Pause';play.setAttribute('aria-label','Pause '+item.title);frame=requestAnimationFrame(tick);};
    back.onclick=()=>seek(Math.ceil(value-.005)-1);next.onclick=()=>seek(Math.floor(value+.005)+1);
    slider.oninput=()=>seek(Number(slider.value));
    slider.addEventListener('keydown',ev=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(ev.key)){ev.preventDefault();const forward=ev.key==='ArrowRight'||ev.key==='ArrowUp';seek(forward?Math.floor(value+.005)+1:Math.ceil(value-.005)-1);}});
    reduce.addEventListener('change',()=>{pause();render(value,true);});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
    if('IntersectionObserver' in window)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&playing)pause();}).observe(host);
    pause();render(0,true);
  }
  document.querySelectorAll('[data-panel-lesson]').forEach(attach);
})();

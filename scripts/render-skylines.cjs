// Optional art build only. With sharp 0.35.5 installed, run node scripts/render-skylines.cjs.
// The static-site build uses the checked-in WebPs and needs no graphics dependencies.
const sharp = require('sharp');
const path = require('node:path');
const { mkdirSync } = require('node:fs');
const out = path.join(__dirname, '../assets/day');
mkdirSync(out, { recursive: true });
const palettes = {
  morning: ['#383465','#987bb9','#ffac98','#ffdfac','#e38c97','#9777a1','#5a598c','#35365d','#1b1f40'],
  streets: ['#19417f','#5188ba','#8cd4e2','#f6e9c1','#8daabb','#55829a','#3b6179','#274561','#14243e'],
  lunch: ['#286772','#4aab9c','#b5e4c6','#fff5b0','#77b99e','#509d84','#377567','#204957','#122934'],
  coffee: ['#733e65','#e5815e','#ffba6b','#ffe7ad','#df9171','#bd6360','#804363','#482d4c','#211935'],
  reading: ['#282967','#5355ac','#e984a4','#ffc27d','#b95884','#745080','#433867','#29274e','#131733'],
  train: ['#060e30','#122e6c','#6558a0','#f8918a','#663d7f','#493675','#262454','#141b41','#090f29'],
  books: ['#050c25','#1d255d','#514c9c','#ca9de2','#775daa','#4e4582','#333570','#19193e','#090b22']
};

function draw(key, colors) {
  let seed = 826;
  const rand = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
  const pick = arr => arr[Math.floor(rand() * arr.length)];
  const rep = (n, fn) => Array.from({ length:n }, (_,i)=>fn(i)).join('');
  const rect = (x,y,w,h,c,opacity=1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${opacity}"/>`;
  const disk = (x,y,r,c,o=1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`;
  const poly = (d,c,o=1) => `<path d="${d}Z" fill="${c}" opacity="${o}"/>`;
  const stops = list => list.map(([at, color, alpha=1])=>`<stop offset="${at}" stop-color="${color}" stop-opacity="${alpha}"/>`).join('');
  const deep = key === 'books', night = deep || key === 'train', dusk = key === 'reading';
  const x = ({morning:1336,streets:980,lunch:1000,coffee:1340,reading:1340,train:1360,books:1250})[key];
  const y = deep ? 310 : night ? 224 : dusk ? 415 : 304;
  const radius = night ? 56 : dusk ? 90 : 116;
  const light = night ? '#defaff' : '#fff1af';
  let s = `<svg width="1680" height="900" xmlns="http://www.w3.org/2000/svg">
  <defs>
   <linearGradient id="sky" x2="0%" y2="100%">${stops([[0,colors[0]],[.31,colors[1]],[.55,colors[2]],[.7,colors[3]],[1,colors[6]]])}</linearGradient>
   <radialGradient id="glow">${stops([[0,light,.97],[.28,light,.5],[1,light,0]])}</radialGradient>
   <linearGradient id="sun" x2="0%" y2="100%">${stops([[0,'#fffefa'],[1,light]])}</linearGradient>
   <linearGradient id="river" x2="0%" y2="100%">${stops([[0,colors[5]],[1,colors[8]]])}</linearGradient>
  </defs>` + rect(0,0,1680,900,'url(#sky)');
  if (night || dusk) {
    s += rep(deep?2100:500,()=> {
      const px=rand()*1680, py=rand()*540;
      const r=rand()**4*1.7+.45;
      return disk(px,py,r,'#fcf7e1',.15+rand()*.85) + (r>1.85?disk(px,py,10,'url(#glow)',.6):'');
    });
  }
  if (deep) {
    s+=rep(3700,()=> {
      const a=rand()*1750,b=1070-.69*a+Math.sin(a/170)*64+145*(rand()+rand()+rand()-1.5);
      return disk(a,b,rand()**2*2.8+.45,pick(['#97e8ff','#ffe5bd','#fbd2ff']),rand()*.7);
    });
  } else {
    s += disk(x,y,night?245:466,'url(#glow)',.95) + disk(x,y,radius,'url(#sun)');
  }
  // Wind-swept cloud banks with long sunlit edges.
  s+=rep(night?11:27,()=>{
    const px=rand()*1900-120,py=rand()*406+53, w=rand()*312+90,h=rand()*28+3;
    let d=`M${px} ${py}`;
    for(let i=0;i<=58;i++){
      const p=i/58;
      d+=` L${px+p*w} ${py-h*Math.sin(p*Math.PI)*(.65+.3*Math.sin(i/3)+.29*rand())-14*p}`;
    }
    return poly(d+'l-36 5',pick([colors[3],colors[3],colors[2],colors[0]]),night?.09:.22);
  });
  s+=rep(62,()=>rect(rand()*1680,200+rand()*310,18+rand()*270,rand()*2.5,light,rand()*.5));
  for(let k=0;k<3;k++){
    let d='M0 900',jitter=0;
    for(let i=0;i<=1680;i+=3){
      jitter=.93*jitter+8*(rand()-.5);
      const alt=465+k*57+68*Math.cos(i/130+k*1.25)+19*Math.sin(i/30+k*5)+jitter;
      d+=' L'+i+' '+alt;
    }
    s+=poly(d+'L1680 900',colors[k+4],k===0?.76:1);
  }
  if (!deep) {
    for(let k=0;k<3;k++){
      const col=colors[6+k],bottom=636+31*k;
      let px=-30;
      while(px<1680){
        const w=(11+rand()*40)*(k*.37+.59), top=bottom-27-(35+rand()*127)*(.52+.43*Math.cos(px/139+k));
        s+=rect(px,top,w+1,bottom-top,col);
        s+=rect(px,top,w*.27,bottom-top,colors[3],.11);
        if(rand()>.45)s+=rect(px+4,top-8,w*.45,9,col)+rect(px+7,top-20,1,14,col);
        const stripe=rand()>.75;
        for(let wy=top+6;wy<bottom-7;wy+=8){
          if(stripe)s+=rect(px+3,wy,w-5,2,colors[k+4],rand()*.58);
          else for(let wx=px+4;wx<px+w-4;wx+=7){
            if(rand()>(night?.48:.78))s+=rect(wx,wy,3,4,pick(['#ffd58c','#ffaf64','#bacffe']),.32+.6*rand());
          }
        }
        px+=w;
      }
      if(k===1){
        const cx=(key==='reading'||key==='train')?1004:1488;
        const sk=night?'#141640':'#373c66';
        let tower=rect(-20,-113,40,114,sk)+rect(-3,-400,6,80,sk);
        tower+=rect(-1,-433,2,34,sk)+disk(0,-433,4,'#f88570')+rect(-8,-378,16,30,sk);
        for(let i=0;i<8;i++){
          const yy=-108-30*i;
          tower+=poly(`M-20 ${yy}l-5 -29h50l-5 29`,sk)+poly(`M-20 ${yy}l-5 -29h15l1 29`,colors[2],.23);
          tower+=rect(-24,yy-29,48,2,night?'#79dfef':'#ffdaa0',.9);
          for(let j=1;j<=4;j++) tower+=rect(-17,yy-27+5*j,34,1,colors[1],.55);
        }
        s+=`<g transform="translate(${cx} ${bottom}) scale(.88)">${tower}</g>`;
      }
    }
  }
  s+=rect(0,697,1680,204,'url(#river)');
  s+=rep(1150,()=>{
    const yy=rand()*201,px=rand()>.53?x+(rand()-.5)*(107+.98*yy):rand()*1680;
    return rect(px,697+yy,rand()*(18+yy*.15),.6+rand()*1.9,Math.abs(px-x)<59+yy*.26?light:pick([colors[8],colors[2]]),rand()*.55);
  });
  for(let j=0;j<2;j++){
    let d='M0 910',v=0;
    for(let i=0;i<=1680;i+=4){
      v=.82*v+rand()*9-4;
      const py=790+j*56+v+79*Math.sin((i-770)/266+j*.5);
      d+=`L${i} ${py}`;
    }
    s+=poly(d+'L1680 910',j?'#0a1022':colors[8]);
  }
  return s+'</svg>';
}

(async()=>{
  for(const [name,palette] of Object.entries(palettes)){
    const image=sharp(Buffer.from(draw(name,palette)));
    for(const width of [1680,840]){
      await image.clone().resize(width).webp({quality:89}).toFile(path.join(out,name+(width===840?'-sm':'')+'.webp'));
    }
  }
})();

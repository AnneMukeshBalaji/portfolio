(() => {
  'use strict';
  const canvas = document.querySelector('#particles'), ctx = canvas.getContext('2d');
  const frame = document.querySelector('.portrait'), img = frame.querySelector('img');
  const hero = document.querySelector('#home'), poster = hero.querySelector('.poster');
  const reduced=()=>document.documentElement.hasAttribute('data-still');
  const clamp = x=>Math.min(1,Math.max(0,x));
  let field, width, height, side, left, top, density, dots=[], start=null, raf=0, last=-1;
  // Use the portrait's real alpha and brightness. Never fetch a remote image.
  function sample() {
    const size=innerWidth<760?104:158;
    const source=document.createElement('canvas');source.width=source.height=size;
    const s=source.getContext('2d');s.drawImage(img,0,0,size,size);
    const pixels=s.getImageData(0,0,size,size).data;
    let seed=1593;
    const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
    dots=[];
    for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
      const i=(y*size+x)*4, lum=(.28*pixels[i]+.58*pixels[i+1]+.14*pixels[i+2])/255;
      if(pixels[i+3]<70 || rand()>.24+lum*.9)continue;
      const a=rand()*Math.PI*2, radius=rand()**.75;
      dots.push({x:x/size,y:y/size,sx:rand(),sy:rand(),dx:Math.cos(a)*radius,dy:Math.sin(a)*radius,
        delay:rand()*.18, light:Math.min(1,.1+lum*1.42),size:.72+rand()*.95});
    }
  }
  function measure() {
    const box=hero.getBoundingClientRect(), rect=frame.getBoundingClientRect();
    width=box.width;height=box.height;side=rect.width;left=rect.left-box.left;top=rect.top-box.top;
    density=Math.min(2,devicePixelRatio,2100/width);
    field=document.createElement('canvas');
    canvas.width=field.width=Math.round(width*density);canvas.height=field.height=Math.round(height*density);
    const g=field.getContext('2d');g.scale(density,density);
    const cx=left+side*.5,cy=top+side*.4;
    const halo=g.createRadialGradient(cx,cy,0,cx,cy,side*1.48);
    halo.addColorStop(0,'#99a6da30');halo.addColorStop(1,'#03030400');
    g.fillStyle=halo;g.fillRect(0,0,width,height);
    let seed=1841;
    const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
    // A long-exposure arc, picked up again by the dotted lettering in the game.
    const count=width<760?4100:11400;
    for(let i=0;i<count;i++) {
      const t=rand(),x=t*width,spread=(rand()+rand()+rand()-1.5);
      const y=cy+Math.sin((t-.81)*7.3)*side*.77+spread*side*(.06+rand()**2*1.56);
      const small=i%13!==0, d=small ? .46+rand()*.88 : 1+rand()*1.32;
      g.fillStyle=i%29===0?'#ff8656':'#d3dcff';
      g.globalAlpha=(.04+rand()**3*.78)*(.18+.82*t)*(.85-.34*Math.abs(spread));
      g.fillRect(x,y,d,d);
    }
    last=-1;request();
  }
  function render(now) {
    raf=0;
    const scatter=clamp((scrollY-4)/(top+side*.65));
    const t=start===null ? 1 : clamp((now-start)/1380);
    const assembling=start!==null && t<1;
    if(!assembling) start=null;
    if(!assembling && last===scatter) return;
    last=assembling ? -1 : scatter;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.globalAlpha=reduced()?1:clamp(t*2)*(1-scatter*.7);ctx.drawImage(field,0,0);
    ctx.setTransform(density,0,0,density,0,0);
    if(reduced()||!dots.length) {frame.style.opacity='1';return;}
    if(!assembling && scatter===0){frame.style.opacity='1';return;}
    const opacity=clamp((t-.72)/.28)*clamp(1-scatter*4.5);
    frame.style.opacity=opacity;
    if(scatter>=1) return;
    ctx.fillStyle='#edf1ff';
    for(const point of dots){
      const x=left+point.x*side,y=top+point.y*side;
      const k=clamp((t-point.delay)/.7), free=(1-k)**3;
      const drift=clamp((scatter-point.delay)*1.22)**1.6;
      const arc=free*(1-free)*side*2.3;
      const px=x+(point.sx*width-x)*free+point.dx*(width*.7*drift+arc);
      const py=y+(point.sy*height-y)*free+point.dy*(height*.55*drift+arc)+drift*side*.55;
      const d=point.size*(1.15+(.6-free*.56)*side/220);
      ctx.globalAlpha=point.light*(1-opacity)*(1-scatter**3)*(.5+.5*k);
      ctx.fillRect(px,py,d,d);
    }
    if(assembling)request();
  }
  function request(){if(field && !raf)raf=requestAnimationFrame(render);}
  function settle(){start=null;last=-1;frame.style.opacity='1';request();}
  document.addEventListener('portrait-in',()=>{
    if(reduced() || !dots.length)return;
    start=performance.now();frame.style.opacity='0';request();
  });
  document.addEventListener('portrait-settle',settle);document.addEventListener('motion-change',settle);
  window.addEventListener('scroll',()=>{if(!reduced()){if(scrollY>20)start=null;request();}},{passive:true});
  window.addEventListener('resize',measure);document.fonts.ready.then(measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(poster);
  measure();
  img.decode().then(()=>{sample();measure();}).catch(settle);
})();

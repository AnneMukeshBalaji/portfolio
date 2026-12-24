(() => {
  'use strict';
  const $ = selector=>document.querySelector(selector);
  const board=$('#board'), ctx=board.getContext('2d'), launch=$('#launch');
  if(!ctx) return;
  $('#play').hidden=false;$('nav a[href="#play"]').hidden=false;
  const width=board.width,height=board.height, paddle=158, radius=8, base=height-32;
  // Five-bit rows spell out this game's wall; every lit pixel can be broken.
  const alphabet={B:[30,17,30,17,30],U:[17,17,17,17,14],I:[31,4,4,4,31],
    L:[16,16,16,16,31],D:[30,17,17,17,30],A:[14,17,31,17,17],
    C:[15,16,16,16,15],O:[14,17,17,17,14],E:[31,16,30,16,31]};
  let blocks, lives, score, px, ball, state, previous, raf, left=false,right=false;
  const clamp=x=>Math.max(paddle/2,Math.min(width-paddle/2,x));
  function wall(){
    const list=[];
    ['BUILD','CODE'].forEach((line,row)=>{
      const start=(width-(line.length*6-1)*21)/2;
      [...line].forEach((letter,i)=>alphabet[letter].forEach((value,j)=>{
        for(let k=0;k<5;k++) if(value & (16>>k)) list.push({x:start+(6*i+k)*21,y:45+row*140+j*21});
      }));
    });return list;
  }
  function paint(){
    ctx.clearRect(0,0,width,height);ctx.fillStyle='#f5f6ff';
    for(const b of blocks)ctx.fillRect(b.x,b.y,18,18);
    ctx.fillStyle='#ff613e';ctx.shadowColor='#ff593966';ctx.shadowBlur=15;
    ctx.fillRect(px-paddle/2,base,paddle,10);
    ctx.beginPath();ctx.arc(ball.x,ball.y,radius,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  }
  function reflect(){
    $('#points').textContent='Score '+score;
    $('#lives').textContent=lives+(lives===1?' life':' lives');
    $('#result').textContent=({ready:'Ready',playing:'Playing',paused:'Paused',lost:'Game over',won:'All clear!',serve:'Ball lost'})[state];
    launch.textContent=({ready:'Play game',playing:'Pause',paused:'Resume',lost:'Play again',won:'Play again',serve:'Next ball'})[state];
    board.classList.toggle('live',state==='playing');
  }
  function serve(){px=width/2;ball={x:px,y:base-radius-5,vx:148,vy:-390};left=right=false;}
  function reset(){cancelAnimationFrame(raf);lives=3;score=0;blocks=wall();serve();state='ready';reflect();paint();}
  function pause(){if(state==='playing'){cancelAnimationFrame(raf);state='paused';left=right=false;reflect();}}
  function toggle(){
    if(state==='playing'){pause();return;}
    if(state==='lost'||state==='won')reset();
    state='playing';reflect();board.focus({preventScroll:true});previous=performance.now();raf=requestAnimationFrame(tick);
  }
  function step(dt){
    px=clamp(px+(Number(right)-Number(left))*680*dt);
    const b=ball,oldX=b.x,oldY=b.y;
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.x<radius || b.x>width-radius){b.vx*=-1;b.x=Math.min(width-radius,Math.max(radius,b.x));}
    if(b.y<radius){b.vy=Math.abs(b.vy);b.y=radius;}
    if(b.vy>0 && oldY+radius<=base && b.y+radius>=base && Math.abs(b.x-px)<=paddle/2+radius){
      const angle=(b.x-px)/(paddle/2+radius)*1.08;
      b.vx=Math.sin(angle)*440;b.vy=-Math.cos(angle)*440;b.y=base-radius;
    }
    if(b.y-radius>height){
      state=--lives ? 'serve' : 'lost';serve();reflect();return;
    }
    for(let i=blocks.length-1;i>=0;i--){
      const brick=blocks[i];
      if(b.x+radius<brick.x || b.x-radius>brick.x+18 || b.y+radius<brick.y || b.y-radius>brick.y+18)continue;
      if(oldY+radius<=brick.y || oldY-radius>=brick.y+18){b.vy*=-1;b.y=oldY;}
      else{b.vx*=-1;b.x=oldX;}
      blocks.splice(i,1);score++;
      if(!blocks.length)state='won';reflect();break;
    }
  }
  function tick(now){
    let dt=Math.min(.05,(now-previous)/1000);previous=now;
    while(dt>0 && state==='playing'){const slice=Math.min(dt,1/150);step(slice);dt-=slice;}
    paint();if(state==='playing')raf=requestAnimationFrame(tick);
  }
  function move(e){const rect=board.getBoundingClientRect();px=clamp((e.clientX-rect.left)*width/rect.width);}
  board.addEventListener('pointerdown',e=>{
    if(state!=='playing')toggle();move(e);board.setPointerCapture(e.pointerId);
  });
  board.addEventListener('pointermove',e=>{if(state==='playing')move(e);});
  board.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight',' ','Enter','Escape'].includes(e.key))e.preventDefault();
    if(e.key==='ArrowLeft')left=true;
    if(e.key==='ArrowRight')right=true;
    if(!e.repeat && (e.key===' '||e.key==='Enter'))toggle();
    if(e.key==='Escape')pause();
  });
  board.addEventListener('keyup',e=>{if(e.key==='ArrowLeft')left=false;if(e.key==='ArrowRight')right=false;});
  board.onblur=()=>{left=right=false;};
  launch.onclick=toggle;$('#reset').onclick=reset;window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  document.addEventListener('motion-change',pause);
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{if(e.intersectionRatio<.35)pause();},{threshold:.35}).observe(board);
  reset();
})();

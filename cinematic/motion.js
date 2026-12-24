(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  const system = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width:760px)');
  const toggle = $('.motion'), menu = $('.menu'), nav = $('#nav');
  const stage = $('#opening'), replay = $('.replay'), roll = $('.title-roll');
  const poster = $('.poster');
  const role = $('[data-typing]'), fullRole = role.textContent;
  const hero = $('#home');
  const links = $$('nav a'), glow = $('.light'), photo = $('.portrait');
  let paused = false, timer, endTimer, typing, painted, replaying = false;
  try { paused = localStorage.getItem('amb-pause') === 'yes'; } catch {}
  const quiet = () => paused || system.matches;
  const clamp = x => Math.max(0,Math.min(1,x));
  const emit = type => document.dispatchEvent(new Event(type));
  function word(text, i) {
    const el = document.createElement('span');
    el.style.setProperty('--n',i); el.textContent = text;
    return el;
  }
  let n = 0;
  $$('h1 > span').forEach(line => {
    line.setAttribute('aria-hidden','true');
    line.replaceChildren(...[...line.textContent].map(letter => {
      const el = word(letter,n++); el.className = letter === '.' ? 'glyph dot' : 'glyph'; return el;
    }));
  });
  const replayLabel = [...replay.childNodes];
  function finishTyping() {
    if (role.classList.contains('typing')) replay.replaceChildren(...replayLabel);
    clearTimeout(typing);role.textContent = fullRole;role.classList.remove('typing');
  }
  function closeIntro(animate = false) {
    clearTimeout(timer);clearTimeout(endTimer);
    const from = roll.getBoundingClientRect();
    poster.getAnimations().forEach(a=>a.cancel());
    stage.hidden = true; roll.replaceChildren();
    document.querySelector('main').inert = false;
    $('header').inert = false;$('#contact').inert = false;
    finishTyping();hero.classList.remove('appear');
    if (animate && !quiet()) {
      hero.classList.add('appear');
      const to = poster.getBoundingClientRect();
      const shift = from.top + from.height/2 - to.top - to.height/2;
      if(poster.animate && to.width) poster.animate([
        {transform:`translateY(${shift}px) scale(${from.width/to.width},${from.height/to.height*.9})`},
        {transform:'none'}
      ],{duration:650,easing:'cubic-bezier(.22,.75,.19,1)'});
      let length = 0;
      role.textContent = '';role.classList.add('typing');
      replay.replaceChildren(...[...$('#skip').childNodes].map(node=>node.cloneNode(true)));
      const tick = () => {
        role.textContent = fullRole.slice(0,++length);
        typing = setTimeout(length < fullRole.length ? tick : finishTyping, length < fullRole.length ? 51 : 480);
      };
      typing = setTimeout(tick,510);
      emit('portrait-in');
    } else emit('portrait-settle');
    if (replaying) {replay.focus({preventScroll:true});replaying = false;}
  }
  function intro() {
    if (quiet()) return;
    finishTyping(); hero.classList.remove('appear');
    roll.classList.remove('rolling');
    const cells = [...'PORTFOLIO'].map((to,i) => {
      const cell = document.createElement('div');cell.className = 'cell';cell.style.setProperty('--n',i);
      const from = word('MUKESH'[i] || '',i);
      const next = document.createElement('b');next.textContent = to;
      cell.append(from,next);return cell;
    });
    roll.replaceChildren(...cells);stage.hidden = false;
    document.querySelector('main').inert = true;$('header').inert = true;$('#contact').inert = true;
    const size = () => {
      const sizing = document.createElement('canvas').getContext('2d');
      sizing.font = '800 100px Manrope, sans-serif';
      cells.forEach(cell => {
        const part = cell.children[roll.classList.contains('rolling')?1:0];
        cell.style.width = part.textContent ? (sizing.measureText(part.textContent).width/100-.023)+'em' : '0';
      });
    };
    size();document.fonts.ready.then(size);
    timer = setTimeout(() => {roll.classList.add('rolling');size();}, 1500);
    endTimer = setTimeout(() => closeIntro(true),2660);
  }
  $('#skip').onclick = () => closeIntro();
  replay.onclick = () => {
    if(role.classList.contains('typing')) {closeIntro();return;}
    window.scrollTo({top:0,behavior:'instant'});replaying = true;intro();$('#skip').focus({preventScroll:true});
  };
  window.addEventListener('keydown', e => {
    if (e.key==='Escape' && role.classList.contains('typing')) closeIntro();
    else if (!stage.hidden && ['Escape','Tab','Enter',' ','PageDown','ArrowDown'].includes(e.key)) {
      if(e.key==='Enter' || e.key===' ')e.preventDefault();
      closeIntro();
    }
    else if (e.key === 'Escape' && nav.classList.contains('open')) {setMenu(false);menu.focus();}
  });
  function setMenu(open) {
    nav.classList.toggle('open',open); menu.setAttribute('aria-expanded',String(open));menu.textContent = open ? 'Close' : 'Menu';
  }
  menu.onclick = () => {setMenu(!nav.classList.contains('open'));if(nav.classList.contains('open')) nav.querySelector('a').focus({preventScroll:true});};
  document.addEventListener('click',e => {if (!menu.contains(e.target)) setMenu(false);});
  function layout() {menu.hidden = !narrow.matches;setMenu(false);queue();}
  narrow.addEventListener('change',layout);
  function update() {
    painted = 0;
    const max = root.scrollHeight-innerHeight;
    const progress = clamp(scrollY / Math.max(1,max));
    $('.progress').style.transform = `scaleX(${progress})`;
    const visible = links.filter(link => !link.hidden);
    let active = visible[0];
    visible.forEach(a=>{if($(a.hash).getBoundingClientRect().top <= innerHeight*.35) active = a;});
    if (scrollY >= max-3) active = visible.at(-1);
    for (const a of links) {
      if (a===active) a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
    }
    const line = $('.indicator');line.style.width=active.offsetWidth+'px';line.style.transform=`translateX(${active.offsetLeft}px)`;
  }
  function queue() {if(!painted) painted = requestAnimationFrame(update);}
  window.addEventListener('scroll',()=>{if(scrollY>4 && !stage.hidden) closeIntro();queue();},{passive:true});
  window.addEventListener('resize',queue);document.fonts.ready.then(queue);
  if ('ResizeObserver' in window) new ResizeObserver(queue).observe(document.body);
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries=>{
      for(const item of entries) if(item.isIntersecting){
        if(!quiet())item.target.classList.add('arrive');reveal.unobserve(item.target);
      }
    },{rootMargin:'0px 0px -4% 0px'});
    $$('[data-reveal]').forEach(el=>reveal.observe(el));

  }
  function leave() {
    glow.classList.remove('on');photo.style.removeProperty('--px');photo.style.removeProperty('--py');
  }
  document.addEventListener('pointermove',e=>{
    if (quiet() || e.pointerType!=='mouse' || !stage.hidden) return;
    glow.classList.add('on');glow.style.transform=`translate(${e.clientX-300}px,${e.clientY-300}px)`;
    if(scrollY<hero.offsetHeight) {
      photo.style.setProperty('--px',(e.clientX/innerWidth-.5)*5+'px');
      photo.style.setProperty('--py',(e.clientY/innerHeight-.5)*4+'px');
    }
  });
  document.addEventListener('pointerleave',leave);window.addEventListener('blur',leave);
  function sync() {
    root.toggleAttribute('data-still',quiet());toggle.hidden = system.matches;replay.hidden = quiet();
    toggle.title = paused ? 'Enable motion' : 'Pause motion';toggle.setAttribute('aria-label',toggle.title);
    if(quiet()) {closeIntro();leave();$$('.arrive').forEach(el=>el.classList.remove('arrive'));}
    emit('motion-change');queue();
  }
  toggle.onclick=()=>{paused=!paused;try{localStorage.setItem('amb-pause',paused?'yes':'no');}catch{}sync();};
  system.addEventListener('change',sync);
  const copy = $('#copy');copy.hidden = false;
  copy.onclick = async () => {
    const email = $('.email').href.slice(7);
    let ok = false;
    try {await navigator.clipboard.writeText(email);ok=true;}catch {
      const tmp=document.createElement('textarea');tmp.value=email;document.body.append(tmp);tmp.select();
      try {ok=document.execCommand('copy');}catch{}tmp.remove();copy.focus();
    }
    copy.textContent=ok?'Copied!':'Select email';$('#feedback').textContent=ok?'Email copied':'Select the address above to copy it.';
    if(!ok){const r=new Range();r.selectNodeContents($('.email'));getSelection().removeAllRanges();getSelection().addRange(r);}
    setTimeout(()=>copy.textContent='Copy email',2200);
  };
  layout();sync();
  if (!location.hash && scrollY < 4 && !quiet()) intro();
})();

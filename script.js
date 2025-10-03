// script.js
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Card stack interaction ---------- */
  (function(){
    const stack = document.getElementById('stack');
    const cards = Array.from(stack.querySelectorAll('.card'));
    const prevBtn = document.getElementById('card-prev');
    const nextBtn = document.getElementById('card-next');
    let idx = 0; // front card index (0..n-1)

    function refreshPositions(){
      const n = cards.length;
      for(let i=0;i<n;i++){
        const c = cards[i];
        const pos = (i - idx + n) % n;
        c.setAttribute('data-pos', String(pos));
        if(pos === 0){
          c.classList.add('active');
          c.setAttribute('aria-current','true');
        } else {
          c.classList.remove('active');
          c.removeAttribute('aria-current');
        }
      }
      const front = cards[idx];
      if(front && front.id === 'carCard'){
        startCarSequence();
      } else {
        const carText = document.getElementById('carText');
        carText && carText.classList.remove('show');
        const carEl = document.getElementById('car');
        carEl && carEl.classList.remove('drive');
      }
    }

    function goto(i){
      idx = ((i % cards.length) + cards.length)%cards.length;
      refreshPositions();
    }
    prevBtn.addEventListener('click', ()=> goto(idx - 1));
    nextBtn.addEventListener('click', ()=> goto(idx + 1));

    cards.forEach((c, i)=>{
      c.addEventListener('click', ()=> goto(i) );
      c.addEventListener('keydown', (e)=>{
        if(e.key === 'Enter' || e.key === ' '){
          e.preventDefault(); goto(i);
        }
      });
    });

    document.addEventListener('keydown',(e)=>{
      if(e.key === 'ArrowLeft') goto(idx - 1);
      if(e.key === 'ArrowRight') goto(idx + 1);
    });

    refreshPositions();

    /* ---------- Car animation sequence ---------- */
    let carAnimating = false;
    function startCarSequence(){
      if(carAnimating) return;
      const car = document.getElementById('car');
      const carText = document.getElementById('carText');
      if(!car) return;

      const track = car.closest('.car-track');
      const trackRect = track.getBoundingClientRect();
      const carRect = car.getBoundingClientRect();
      const distance = Math.round(trackRect.width + carRect.width + 20);
      car.style.setProperty('--tx', distance + 'px');

      car.classList.remove('drive');
      carText.classList.remove('show');

      void car.offsetWidth;
      carAnimating = true;
      car.classList.add('drive');

      const onEnd = (ev)=>{
        carText.classList.add('show');
        setTimeout(()=>{
          car.classList.remove('drive');
          setTimeout(()=>{ carText.classList.remove('show'); carAnimating=false; }, 900);
        }, 1200);
        car.removeEventListener('animationend', onEnd);
      };
      car.addEventListener('animationend', onEnd);
    }
  })();


  /* ---------- SLIDESHOW: captions tied to slide .active ---------- */
(function(){
  const container = document.getElementById('slides-container');
  if(!container) return;
  const slides = Array.from(container.querySelectorAll('.slide'));
  if(slides.length === 0) return;

  const prevBtn = document.getElementById('slide-prev');
  const nextBtn = document.getElementById('slide-next');
  const playBtn = document.getElementById('slide-play');

  let idx = slides.findIndex(s => s.classList.contains('active'));
  if(idx === -1) idx = 0;

  let timer = null;
  const displayTime = 7000; // ms each slide (and its caption) stays visible

  function show(i){
    i = ((i % slides.length) + slides.length) % slides.length;
    slides.forEach((s, j) => {
      s.classList.toggle('active', j === i);
    });
    idx = i;
  }

  function nextSlide(){ show(idx + 1); }
  function prevSlide(){ show(idx - 1); }

  prevBtn?.addEventListener('click', ()=> { stopAuto(); prevSlide(); });
  nextBtn?.addEventListener('click', ()=> { stopAuto(); nextSlide(); });
  playBtn?.addEventListener('click', ()=> toggleAuto());

  function startAuto(){
    if(timer) return;
    if(playBtn) playBtn.textContent = '⏸';
    timer = setInterval(()=> nextSlide(), displayTime);
  }
  function stopAuto(){
    if(timer){ clearInterval(timer); timer = null; if(playBtn) playBtn.textContent = '▶'; }
  }
  function toggleAuto(){ if(timer) stopAuto(); else startAuto(); }

  // pause autoplay while hovering
  container.addEventListener('mouseenter', ()=> stopAuto());
  container.addEventListener('mouseleave', ()=> startAuto());

  // keyboard controls
  document.addEventListener('keydown', e => {
    if(e.key === 'ArrowLeft'){ stopAuto(); prevSlide(); }
    if(e.key === 'ArrowRight'){ stopAuto(); nextSlide(); }
  });

  // init
  show(idx);
  startAuto();
})();

  /* ---------- Typewriter and pulsing heart ---------- */
  (function(){
    const typeEl = document.getElementById('typewriter');
    const heartWrap = document.getElementById('heart');
    const text = `Hi my little mushroom 🍄, my honey bear 🐻, my sweet pea 🌱, my snugglebug 🐞, my cupcake 🧁, my jellybean, my baby star
You’re my favorite person in the whole wide world. Every time I think of you, my heart gets all soft and giggly like a marshmallow. I just want to squeeze you tight like my cuddlebug burrito and keep you forever. You’re my safe place, my sunshine cookie, my sugarplum dream. I love you so much, my sweet honey bun 💕`;

    const speed = 28; // ms per char (tweak for faster/slower)
    let i = 0;
    function typeNext(){
      if(i <= text.length){
        typeEl.textContent = text.slice(0, i);
        i++;
        setTimeout(typeNext, speed);
      } else {
        setTimeout(()=> heartWrap.classList.add('pulse'), 400);
      }
    }
    setTimeout(typeNext, 700);
  })();

});

/* ---------- CARD STACK NAV (permanent robust wiring) ---------- */
(function(){
  const run = () => {
    const stack = document.getElementById('stack');
    if(!stack){ console.warn('card-stack: #stack missing'); return; }
    const cards = Array.from(stack.querySelectorAll('.card'));
    if(cards.length === 0){ console.warn('card-stack: no .card found'); return; }

    const prevBtn = document.getElementById('card-prev');
    const nextBtn = document.getElementById('card-next');

    // store index on the stack element so all handlers read/write the same value
    if(typeof stack._idx === 'undefined') stack._idx = cards.findIndex(c=>c.classList.contains('active')) || 0;

    const maxVisible = 4;

    function refresh(){
      const n = cards.length;
      for(let i=0;i<n;i++){
        const c = cards[i];
        const raw = (i - stack._idx + n) % n;
        const display = raw < maxVisible ? raw : (maxVisible - 1);
        c.setAttribute('data-pos', String(display));
        c.classList.toggle('stack-behind', raw >= maxVisible);
        if(display === 0){ c.classList.add('active'); c.setAttribute('aria-current','true'); }
        else { c.classList.remove('active'); c.removeAttribute('aria-current'); }
      }
    }

    function goto(i){
      const n = cards.length;
      stack._idx = ((i % n) + n) % n;
      refresh();
    }

    // safe handlers that always compute based on stack._idx
    if(prevBtn){
      prevBtn.addEventListener('click', (e) => {
        e.preventDefault();
        goto(stack._idx - 1);
      });
    } else {
      console.warn('card-stack: prev button (#card-prev) not found');
    }

    if(nextBtn){
      nextBtn.addEventListener('click', (e) => {
        e.preventDefault();
        goto(stack._idx + 1);
      });
    } else {
      console.warn('card-stack: next button (#card-next) not found');
    }

    // clicking a card brings it to front
    cards.forEach((c,i) => {
      c.addEventListener('click', () => goto(i));
      c.addEventListener('keydown', (ev) => {
        if(ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); goto(i); }
      });
    });

    // keyboard support
    document.addEventListener('keydown', (ev) => {
      if(ev.key === 'ArrowLeft') goto(stack._idx - 1);
      if(ev.key === 'ArrowRight') goto(stack._idx + 1);
    });

    // ensure controls visible
    const sc = document.querySelector('.stack-controls');
    if(sc) sc.style.zIndex = 9999;

    refresh();
  };

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
/* ---------- SLIDESHOW (permanent robust wiring) ---------- */
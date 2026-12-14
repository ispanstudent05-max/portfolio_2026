(() => {
  const carousel = document.querySelector('.daymate-showcase');
  const slides = [...carousel.querySelectorAll('.daymate-slide')];
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const slideDuration = 4500;
  let index = slides.findIndex(slide => slide.dataset.screen === 'logo');
  let inView = false;
  let movement = [];

  function activate() {
    slides.forEach((slide, position) => slide.setAttribute('aria-hidden', String(position !== index)));
  }

  function advance() {
    index = (index + 1) % slides.length;
    movement = [];

    slides.forEach((slide, position) => {
      const slot = (position - index + slides.length + 3) % slides.length - 3;
      slide.style.setProperty('--slot', slot);
      if (slot !== 3) {
        movement.push(slide.animate([
          {translate: 'var(--slide-pitch) 0'},
          {translate: '0 0'},
        ], {duration: slideDuration, easing: 'linear'}));
      }
    });

    Promise.all(movement.map(animation => animation.finished)).then(() => {
      movement = [];
      activate();
      if (isPlaying()) advance();
    });
  }

  function isPlaying() {
    return inView && motion.matches && !document.hidden;
  }

  function syncPlayback() {
    const running = isPlaying();

    for (const animation of movement) {
      if (running) animation.play();
      else animation.pause();
    }
    if (running && !movement.length) {
      activate();
      advance();
    }
  }

  document.addEventListener('visibilitychange', syncPlayback);
  motion.addEventListener('change', syncPlayback);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .35;
      syncPlayback();
    }, {threshold: .35}).observe(carousel);
  } else {
    inView = true;
  }
  syncPlayback();
})();

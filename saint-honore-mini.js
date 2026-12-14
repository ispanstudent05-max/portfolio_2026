(() => {
  const tablet = document.querySelector('.mini-tablet');
  if (!tablet || !('IntersectionObserver' in window)) return;

  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let visible = false;

  function update() {
    tablet.classList.toggle('has-screen-motion', motion.matches);
    tablet.classList.toggle('is-screen-playing', motion.matches && visible);
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio >= .35) visible = true;
    else if (!entry.isIntersecting) visible = false;
    update();
  }, {threshold: [0, .35]});

  update();
  observer.observe(tablet);
  motion.addEventListener('change', update);
})();

(() => {
  const showcase = document.querySelector('.mini-interface');
  if (!showcase) return;

  const panels = [...showcase.querySelectorAll('.mini-showcase-panel')];
  let activePanel;
  let pendingFrame;

  function update() {
    pendingFrame = undefined;
    const center = window.innerHeight / 2;
    let nextPanel;
    let nearest = Infinity;

    for (const panel of panels) {
      const {top, bottom} = panel.getBoundingClientRect();
      if (bottom <= 0 || top >= window.innerHeight) continue;

      const distance = Math.abs((top + bottom) / 2 - center);
      if (distance < nearest) {
        nearest = distance;
        nextPanel = panel;
      }
    }

    if (nextPanel === activePanel) return;
    activePanel?.classList.remove('is-active-panel');
    nextPanel?.classList.add('is-active-panel');
    activePanel = nextPanel;
  }

  function scheduleUpdate() {
    pendingFrame ??= requestAnimationFrame(update);
  }

  showcase.classList.add('has-active-panel');
  window.addEventListener('scroll', scheduleUpdate, {passive: true});
  window.addEventListener('resize', scheduleUpdate);
  update();
})();

(async () => {
  const photos = document.querySelector('.mini-story-photos');
  if (!photos || !('IntersectionObserver' in window)) return;

  const images = [...photos.querySelectorAll('img')];
  const decoded = await Promise.allSettled(images.map(image => image.decode()));
  if (decoded.some(result => result.status === 'rejected')) return;

  photos.classList.add('has-story-photos');
  const panel = photos.closest('.mini-web-shot');
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      photos.classList.remove('is-story-playing');
    } else if (entry.intersectionRatio >= .35) {
      photos.classList.add('is-story-playing');
    }
  }, {threshold: [0, .35]});
  observer.observe(panel);
})();

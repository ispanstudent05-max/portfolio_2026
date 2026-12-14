(() => {
  'use strict';

  if (!('IntersectionObserver' in window)) return;

  const threshold = .2;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const {target} = entry;
      if (!entry.isIntersecting) {
        target.classList.remove('is-scroll-revealing');
      } else if (entry.intersectionRatio >= threshold) {
        target.classList.add('is-scroll-revealing');
      }
    }
  }, {threshold: [0, threshold]});

  for (const box of document.querySelectorAll('[data-scroll-reveal]')) {
    box.classList.add('is-scroll-reveal-ready');
    observer.observe(box);
  }
})();

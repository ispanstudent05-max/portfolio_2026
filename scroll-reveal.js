(() => {
  'use strict';

  if (!('IntersectionObserver' in window)) return;

  const mobile = matchMedia('(max-width: 760px)');
  window.observeScrollReveal = (targets, onEntries, layout) => {
    let observer;
    function connect() {
      observer?.disconnect();
      const threshold = mobile.matches ? .1 : .2;
      observer = new IntersectionObserver(entries => onEntries(entries, threshold), {
        threshold: [0, threshold]
      });
      for (const target of targets) observer.observe(target);
    }
    mobile.addEventListener('change', connect);
    layout?.addEventListener('change', connect);
    connect();
  };

  // Space out mobile overview cards even when they enter in separate observer callbacks.
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pending = new Set();
  let frame = 0;
  let lastStart = -Infinity;
  let gap = 0;

  function resetQueue() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastStart = -Infinity;
    pending.clear();
    gap = mobile.matches && !reducedMotion.matches
      ? parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--card-reveal-gap')) || 0
      : 0;
  }

  function revealNext(now) {
    frame = 0;
    if (now - lastStart >= gap) {
      for (const card of pending) {
        pending.delete(card);
        const rect = card.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top >= innerHeight) continue;
        card.classList.add('is-scroll-revealing');
        lastStart = now;
        break;
      }
    }
    if (pending.size) frame = requestAnimationFrame(revealNext);
  }

  mobile.addEventListener('change', resetQueue);
  reducedMotion.addEventListener('change', () => {
    for (const card of pending) card.classList.add('is-scroll-revealing');
    resetQueue();
  });
  resetQueue();

  function handleEntries(entries, threshold) {
    for (const entry of entries) {
      const {target} = entry;
      if (!entry.isIntersecting) {
        pending.delete(target);
        target.classList.remove('is-scroll-revealing');
      } else if (entry.intersectionRatio >= threshold && !target.classList.contains('is-scroll-revealing')) {
        if (gap && target.matches('.portfolio-art, .yf-project figure, .yf-related-grid > a, .related-card, .mini-phone-card')) {
          pending.add(target);
        } else {
          target.classList.add('is-scroll-revealing');
        }
      }
    }
    if (pending.size && !frame) frame = requestAnimationFrame(revealNext);
  }

  // Gallery rows stack at 680px. The two-panel recommendations stack at 760px.
  const galleryMobile = matchMedia('(max-width: 680px)');
  const rows = '.collection-row, .yf-detail-group, .architecture-gallery, .plant-gallery, .yf-related-grid, .related-pair';
  const boxes = [...document.querySelectorAll('[data-scroll-reveal]')];
  const groups = boxes.filter(box => box.matches(rows));
  const single = boxes.filter(box => !box.matches(rows));
  for (const box of single) box.classList.add('is-scroll-reveal-ready');
  window.observeScrollReveal(single, handleEntries);

  if (!groups.length) return;
  const targets = new Set();
  function syncGroups() {
    const next = new Set();
    for (const group of groups) {
      const stacked = group.matches('.related-pair') ? mobile.matches : galleryMobile.matches;
      if (stacked) {
        for (const item of group.children) next.add(item);
      } else {
        next.add(group);
      }
    }
    for (const target of targets) {
      if (next.has(target)) continue;
      pending.delete(target);
      target.classList.remove('is-scroll-reveal-ready', 'is-scroll-revealing');
      target.removeAttribute('data-scroll-reveal');
      targets.delete(target);
    }
    for (const target of next) {
      target.setAttribute('data-scroll-reveal', '');
      target.classList.add('is-scroll-reveal-ready');
      targets.add(target);
    }
  }
  syncGroups();
  mobile.addEventListener('change', syncGroups);
  galleryMobile.addEventListener('change', syncGroups);
  window.observeScrollReveal(targets, handleEntries, galleryMobile);
})();

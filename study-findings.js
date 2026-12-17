(() => {
  if (!window.observeScrollReveal) return;
  const sections = new Map([
    [document.querySelector('[aria-labelledby="research-title"]'), '.study-methods, .study-findings'],
    [document.querySelector('.study-pains'), '.study-cards'],
  ].filter(([section]) => section));

  window.observeScrollReveal([...sections.keys()], (entries, threshold) => {
    for (const entry of entries) {
      const groups = entry.target.querySelectorAll(sections.get(entry.target));
      if (!entry.isIntersecting && groups[0].classList.contains('is-revealing')) {
        groups.forEach(group => group.classList.remove('is-reveal-ready', 'is-revealing'));
        // Commit the removal so the next entry starts at the first frame.
        void entry.target.offsetWidth;
        groups.forEach(group => group.classList.add('is-reveal-ready'));
      } else if (entry.intersectionRatio >= threshold) {
        groups.forEach(group => group.classList.add('is-revealing'));
      }
    }
  });

  for (const [section, selector] of sections) {
    section.querySelectorAll(selector).forEach(group => group.classList.add('is-reveal-ready'));
  }
})();

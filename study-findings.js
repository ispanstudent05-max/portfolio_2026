(() => {
  if (!('IntersectionObserver' in window)) return;
  const sections = new Map([
    [document.querySelector('[aria-labelledby="research-title"]'), '.study-methods, .study-findings'],
    [document.querySelector('.study-pains'), '.study-cards'],
  ].filter(([section]) => section));

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const groups = entry.target.querySelectorAll(sections.get(entry.target));
      if (!entry.isIntersecting && groups[0].classList.contains('is-revealing')) {
        groups.forEach(group => group.classList.remove('is-reveal-ready', 'is-revealing'));
        // Commit the removal so the next entry starts at the first frame.
        void entry.target.offsetWidth;
        groups.forEach(group => group.classList.add('is-reveal-ready'));
      } else if (entry.intersectionRatio >= .2) {
        groups.forEach(group => group.classList.add('is-revealing'));
      }
    }
  }, {threshold: [0, .2]});

  for (const [section, selector] of sections) {
    section.querySelectorAll(selector).forEach(group => group.classList.add('is-reveal-ready'));
    observer.observe(section);
  }
})();

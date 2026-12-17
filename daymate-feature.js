(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.daymate-feature-story').forEach(story => {
    const screens = story.querySelector('.daymate-feature-screen .daymate-feature-track').children;
    const steps = story.querySelectorAll('.daymate-feature-step');
    const pagination = document.createElement('div');
    pagination.className = 'feature-pagination';
    pagination.setAttribute('role', 'group');
    pagination.setAttribute('aria-labelledby', story.getAttribute('aria-labelledby'));
    const status = document.createElement('span');
    status.className = 'sr-only';
    status.setAttribute('aria-live', 'polite');
    let current = 0;
    let visible = false;
    let timer;
    let pause;

    const dots = Array.from(steps, (step, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      const title = step.querySelector('h3').textContent;
      dot.setAttribute('aria-label', `第 ${index + 1} 張，${title}`);
      if (!index) dot.setAttribute('aria-current', 'step');
      dot.addEventListener('click', () => {
        show(index);
        status.textContent = title;
      });
      pagination.append(dot);
      return dot;
    });
    pagination.append(status);
    story.querySelector('.daymate-feature-copy').append(pagination);

    function show(index) {
      if (index === current) return;
      for (const items of [screens, steps]) {
        items[current].setAttribute('aria-hidden', 'true');
        items[index].removeAttribute('aria-hidden');
      }
      dots[current].removeAttribute('aria-current');
      dots[index].setAttribute('aria-current', 'step');
      current = index;
    }

    function update() {
      clearInterval(timer);
      if (visible && !document.hidden && !reducedMotion.matches && !pause) {
        timer = setInterval(() => show((current + 1) % steps.length), 1500);
      }
    }

    story.addEventListener('click', () => {
      clearTimeout(pause);
      pause = setTimeout(() => {
        pause = null;
        update();
      }, 10000);
      update();
    });
    reducedMotion.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    new IntersectionObserver(entries => {
      visible = entries.at(-1).intersectionRatio >= 1 / 3;
      if (!visible) {
        clearTimeout(pause);
        pause = null;
      }
      update();
    }, {threshold: 1 / 3}).observe(story);
  });
})();

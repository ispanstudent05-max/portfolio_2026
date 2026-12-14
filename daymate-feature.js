(() => {
  const stories = [...document.querySelectorAll('.daymate-feature-story')].map(story => {
    const panel = story.querySelector('.daymate-feature-panel');
    const screens = [...story.querySelector('.daymate-feature-screen .daymate-feature-track').children];
    const descriptions = [...story.querySelectorAll('.daymate-feature-step')];
    story.style.setProperty('--feature-steps', screens.length - 1);
    story.classList.add('is-scroll-driven');
    return {story, panel, screens, descriptions, current: 0};
  });
  let frame;

  function render() {
    frame = undefined;
    for (const state of stories) {
      const {story, panel, screens, descriptions, current} = state;
      const top = parseFloat(getComputedStyle(panel).top);
      const stepDistance = parseFloat(getComputedStyle(story).getPropertyValue('--feature-step-distance'));
      const position = Math.round((top - story.getBoundingClientRect().top) / stepDistance - 1);
      const active = Math.max(0, Math.min(screens.length - 1, position));
      if (active === current) continue;

      for (const items of [screens, descriptions]) {
        items[current].setAttribute('aria-hidden', 'true');
        items[active].removeAttribute('aria-hidden');
      }
      state.current = active;
    }
  }

  function schedule() {
    if (frame === undefined) frame = requestAnimationFrame(render);
  }

  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  schedule();
})();

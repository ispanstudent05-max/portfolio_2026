(() => {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const logo = document.querySelector('.daymate-project-logo');
  const bell = logo.querySelector('.daymate-project-logo-bell');
  let bellAnimation;

  function ringBell(delay = 0) {
    if (!motion.matches) return;
    bellAnimation?.cancel();
    bellAnimation = bell.animate(
      [0, -18, 17, -10, 0].map(angle => ({rotate: `${angle}deg`})),
      {duration: 1000, delay, easing: 'ease-in-out'}
    );
  }

  ringBell(180);
  logo.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') ringBell();
  });
  if (logo.matches('button')) {
    logo.addEventListener('click', () => ringBell());
  }
  motion.addEventListener('change', () => {
    if (!motion.matches) bellAnimation?.cancel();
  });
})();

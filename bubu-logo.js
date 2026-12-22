(() => {
  'use strict';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const logoArea = document.querySelector('.bubu-logo-area');
  const logo = logoArea.querySelector('.bubu-logo');
  function bounceLogo() {
    if (reducedMotion.matches) return;
    const bounce = logo.getAnimations().find(animation => animation.animationName === 'bubu-logo-bounce');
    if (!bounce) return;
    bounce.currentTime = bounce.effect.getTiming().delay;
    bounce.play();
  }
  logoArea.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') bounceLogo();
  });
  logoArea.addEventListener('click', bounceLogo);
})();

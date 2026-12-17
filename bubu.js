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

  const viewport = document.querySelector('.showcase-viewport');
  const slides = [...viewport.querySelectorAll('.showcase-slides li')];
  const screen = viewport.querySelector('#showcaseScreen');
  const previousScreen = viewport.querySelector('#showcasePrevious');
  const screenFrames = slides.map(slide => slide.querySelector('img'));
  let selected = 0;

  function carouselPlayback(advance) {
    let visible = false;
    let timer = null;
    let manualPause = null;

    function update(inView = visible) {
      if (visible && !inView) {
        clearTimeout(manualPause);
        manualPause = null;
      }
      visible = inView;
      if (!visible || document.hidden || reducedMotion.matches || manualPause !== null) {
        clearInterval(timer);
        timer = null;
      } else if (timer === null) {
        timer = setInterval(advance, 1500);
      }
    }

    function pauseForInteraction() {
      clearTimeout(manualPause);
      manualPause = setTimeout(() => {
        manualPause = null;
        update();
      }, 10000);
      update();
    }

    return {update, pauseForInteraction};
  }

  const showcasePlayback = carouselPlayback(() => renderSlide(selected + 1));

  function renderSlide(index, direction = 1, {animate = true, fromPreview = false} = {}) {
    viewport.classList.toggle('is-preview-entering-from-right', fromPreview && direction > 0);
    selected = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      let slot = (i - selected + slides.length) % slides.length;
      if (slot > Math.floor(slides.length / 2)) slot -= slides.length;
      const previousSlot = Number(slide.style.getPropertyValue('--slot'));
      const wrapping = Math.abs(previousSlot - slot) > 1;
      if (wrapping) slide.classList.add('is-wrapping');
      slide.style.setProperty('--slot', slot);
      slide.style.setProperty('--center-position', Math.sign(slot));
      if (wrapping) {
        void slide.offsetWidth;
        slide.classList.remove('is-wrapping');
      }
      slide.classList.toggle('is-current', i === selected);
    });

    previousScreen.classList.remove('is-leaving');
    previousScreen.src = screen.src;
    screen.classList.remove('is-entering');
    screen.src = screenFrames[selected].src;
    screen.alt = screenFrames[selected].alt;
    if (animate && !reducedMotion.matches) {
      screen.parentElement.style.setProperty('--slide-distance', direction > 0 ? '100%' : '-100%');
      void screen.offsetWidth;
      screen.classList.add('is-entering');
      previousScreen.classList.add('is-leaving');
    }
  }

  function manualSlide(index, direction, options) {
    renderSlide(index, direction, options);
    showcasePlayback.pauseForInteraction();
  }

  viewport.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === 'ArrowLeft' || event.key === 'Home' ? -1 : 1;
    manualSlide(event.key === 'Home' ? 0 : event.key === 'End' ? slides.length - 1 : selected + direction, direction);
  });
  let pointerStart = null;
  viewport.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    pointerStart = {x: event.clientX, y: event.clientY, slide: event.target.closest('.showcase-slides li')};
    showcasePlayback.pauseForInteraction();
  });
  viewport.addEventListener('pointerup', event => {
    if (!pointerStart) return;
    const {x, y, slide} = pointerStart;
    const dx = event.clientX - x;
    const dy = event.clientY - y;
    pointerStart = null;
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
      const direction = dx < 0 ? 1 : -1;
      manualSlide(selected + direction, direction);
    } else if (Math.hypot(dx, dy) <= 10 && slide && slide === event.target.closest('.showcase-slides li')) {
      const index = slides.indexOf(slide);
      if (index !== selected) manualSlide(index, Math.sign(Number(slide.style.getPropertyValue('--slot'))), {fromPreview: true});
    }
  });
  viewport.addEventListener('pointercancel', () => {pointerStart = null;});
  const syncShowcasePlayback = () => showcasePlayback.update();
  document.addEventListener('visibilitychange', syncShowcasePlayback);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      showcasePlayback.update(entries[entries.length - 1].intersectionRatio >= .25);
    }, {threshold: .25}).observe(viewport);
  } else {
    showcasePlayback.update(true);
  }
  renderSlide(0, 1, {animate: false});
  reducedMotion.addEventListener('change', syncShowcasePlayback);

  const stories = [...document.querySelectorAll('.feature-story')].map(story => {
    const phone = story.querySelector('[data-feature-screen]');
    const steps = [...story.querySelector('.feature-screens').content.querySelectorAll('img')];
    const pagination = story.querySelector('.feature-pagination');
    const dots = [...pagination.querySelectorAll('button')];
    let activeStep = 0;
    const playback = carouselPlayback(() => showStep((activeStep + 1) % steps.length));
    function showStep(index) {
      if (activeStep === index) return;
      dots[activeStep].removeAttribute('aria-current');
      dots[index].setAttribute('aria-current', 'step');
      activeStep = index;
      const step = steps[index];
      phone.src = step.getAttribute('src');
      phone.alt = step.alt;
      if (phone.id === 'record-screen') {
        // Offsets are measured in the 552 × 1120 source exports.
        const display = phone.parentElement;
        display.style.setProperty('--record-offset-x', `${Number(step.dataset.alignX || 0) / 552 * 100}%`);
        display.style.setProperty('--record-offset-y', `${Number(step.dataset.alignY || 0) / 1120 * 100}%`);
        display.style.setProperty('--record-status-brightness', step.dataset.statusBrightness || '1');
        display.toggleAttribute('data-lighten-background', step.hasAttribute('data-lighten-background'));
      } else if (phone.id === 'shopping-screen') {
        phone.parentElement.toggleAttribute('data-scaled-screen', step.hasAttribute('data-screen-scale'));
        phone.style.setProperty('--shopping-screen-scale', step.dataset.screenScale || '1');
        phone.style.setProperty('--shopping-offset-y', `${Number(step.dataset.alignY || 0) / 1122 * 100}%`);
      }
    }

    function update() {
      const {top, bottom, height} = story.getBoundingClientRect();
      const inView = Math.min(bottom, window.innerHeight) - Math.max(top, 0) >= height / 3;
      playback.update(inView);
    }

    const status = pagination.querySelector('[data-feature-status]');
    story.addEventListener('click', playback.pauseForInteraction);
    dots.forEach((button, index) => {
      button.addEventListener('click', () => {
        showStep(index);
        status.textContent = steps[index].alt;
      });
    });

    return {story, steps, update};
  });

  let storyFrame = null;
  function updateStories() {
    storyFrame = null;
    stories.forEach(story => story.update());
  }

  reducedMotion.addEventListener('change', scheduleStoryUpdate);
  function scheduleStoryUpdate() {
    if (storyFrame === null) storyFrame = requestAnimationFrame(updateStories);
  }
  document.addEventListener('visibilitychange', scheduleStoryUpdate);
  window.addEventListener('scroll', scheduleStoryUpdate, {passive: true});
  window.addEventListener('resize', scheduleStoryUpdate);
  window.addEventListener('pageshow', scheduleStoryUpdate);
  scheduleStoryUpdate();

  if ('IntersectionObserver' in window) {
    // Warm up each set of screens before its sequence begins.
    const storyImages = new IntersectionObserver(entries => {
      entries.filter(entry => entry.isIntersecting).forEach(({target}) => {
        const {steps} = stories.find(({story}) => story === target);
        steps.slice(1).forEach(step => {
          const preview = new Image();
          preview.src = step.getAttribute('src');
        });
        storyImages.unobserve(target);
      });
    }, {rootMargin: '600px 0px'});
    stories.forEach(({story}) => storyImages.observe(story));
  }
})();

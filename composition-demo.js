(() => {
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (width > 680px)');
  if (!('IntersectionObserver' in window)) return;

  function storyboard(section, run, state) {
    function animate(element, frames, options) {
      const animation = element.animate(frames, options);
      run.animations.add(animation);
      if (state.hovered) animation.pause();
      animation.finished.then(() => run.animations.delete(animation), () => run.animations.delete(animation));
      return animation;
    }

    return {
      animate,
      wait: duration => animate(section, [], duration).finished,
      async reveal(callout) {
        callout.removeAttribute('data-demo-hidden');
        await animate(callout, {opacity: [0, 1]}, {duration: 520, easing: 'ease-out'}).finished;
      },
    };
  }

  async function demonstrateReminder(section, {animate, wait, reveal}) {
    const date = section.querySelector('.calendar-days');
    const time = section.querySelector('[data-demo-time]');
    const rows = section.querySelectorAll('.time-wheel > div > span');
    const pending = section.querySelector('.demo-reminder-pending');
    const toast = section.querySelector('.reminder-toast');
    const notification = section.querySelector('.reminder-notification');
    const windows = [...section.querySelectorAll('.composition-callout')];
    windows.forEach(window => window.setAttribute('data-demo-hidden', ''));
    pending.hidden = false;

    try {
      await reveal(date.closest('.composition-callout'));
      for (const day of [14, 15, 16, 14]) {
        if (!motion.matches) return;
        date.querySelector('.selected').classList.remove('selected');
        date.children[day + 6].classList.add('selected');
        await wait(650);
      }
      if (!motion.matches) return;

      time.textContent = '16:24';
      await reveal(time.closest('.composition-callout'));
      const wheels = [...rows].map(row => animate(row, [
        {translate: '0 1em'}, {translate: '0 -.55em', offset: .72}, {translate: '0 0'}
      ], {duration: 1200, easing: 'ease-in-out'}));
      await wait(650);
      time.textContent = '17:25';
      await Promise.all(wheels.map(wheel => wheel.finished));
      if (!motion.matches) return;

      await reveal(toast);
      await wait(800);
      if (!motion.matches) return;
      await reveal(pending.closest('.composition-callout'));
      const revealTime = animate(pending, {opacity: [1, 0]}, {duration: 380, fill: 'forwards'});
      await revealTime.finished;
      pending.hidden = true;
      revealTime.cancel();
      await wait(600);
      if (!motion.matches) return;
      await reveal(notification);
    } finally {
      date.querySelector('.selected').classList.remove('selected');
      date.children[20].classList.add('selected');
      time.textContent = '17:25';
      pending.hidden = true;
      windows.forEach(window => window.removeAttribute('data-demo-hidden'));
    }
  }

  async function demonstrateSpace(section, {animate, wait, reveal}) {
    const code = section.querySelector('.demo-space-code');
    const toast = section.querySelector('.space-toast');
    const windows = [...section.querySelectorAll('.composition-callout')];
    windows.forEach(window => window.setAttribute('data-demo-hidden', ''));
    code.style.clipPath = 'inset(0)';
    try {
      await reveal(code.closest('.composition-callout'));
      code.style.removeProperty('clip-path');
      const typing = animate(code, {clipPath: ['inset(0)', 'inset(0 0 0 100%)']}, {
        duration: 1600, easing: 'steps(8, end)', fill: 'both'
      });
      await typing.finished;
      typing.cancel();
      await wait(750);
      if (!motion.matches) return;
      await reveal(toast);
      for (const window of windows.slice(2)) {
        await wait(650);
        if (!motion.matches) return;
        await reveal(window);
      }
    } finally {
      code.style.removeProperty('clip-path');
      windows.forEach(window => window.removeAttribute('data-demo-hidden'));
    }
  }

  async function demonstrateDaymateExtras(section, {wait, reveal}) {
    const cards = [...section.querySelectorAll('.composition-callout')];
    cards.forEach(card => card.setAttribute('data-demo-hidden', ''));
    try {
      await wait(300);
      for (const [index, card] of cards.entries()) {
        if (index > 0) await wait(650);
        await reveal(card);
      }
    } finally {
      cards.forEach(card => card.removeAttribute('data-demo-hidden'));
    }
  }

  const demonstrations = new Map([
    [document.querySelector('.reminder-composition'), demonstrateReminder],
    [document.querySelector('.space-composition'), demonstrateSpace],
    [document.querySelector('.daymate-extras'), demonstrateDaymateExtras],
  ].filter(([section]) => section));

  const visible = new Set();
  const states = new Map([...demonstrations.keys()].map(section => [
    section, {run: null, hovered: null, completed: false}
  ]));

  function setHovered(state, callout) {
    state.hovered?.removeAttribute('data-demo-hover');
    state.hovered = callout;
    callout?.setAttribute('data-demo-hover', '');
    if (state.run?.stopping) return;
    for (const animation of state.run?.animations ?? []) {
      if (callout) animation.pause();
      else if (animation.playState === 'paused') animation.play();
    }
  }

  function stop(state) {
    if (!state.run) return;
    state.run.stopping = true;
    for (const animation of state.run.animations) animation.cancel();
  }

  async function replay(section) {
    const state = states.get(section);
    if (!visible.has(section) || !motion.matches || document.hidden || state.run) return;

    const run = {animations: new Set(), stopping: false};
    state.run = run;
    const demo = storyboard(section, run, state);
    const demonstrate = demonstrations.get(section);
    const holdDuration = demonstrate === demonstrateDaymateExtras ? 7000 : 10000;
    try {
      do {
        state.completed = false;
        const playback = demonstrate(section, demo);
        section.removeAttribute('data-demo-waiting');
        await playback;
        state.completed = true;
        await demo.wait(holdDuration);
      } while (visible.has(section) && motion.matches && !document.hidden);
    } catch (error) {
      if (!run.stopping) throw error;
    } finally {
      state.completed = false;
      state.run = null;
      if (run.stopping) replay(section);
    }
  }

  const observer = new IntersectionObserver(entries => {
    for (const {target, intersectionRatio, isIntersecting} of entries) {
      if (intersectionRatio >= .5) {
        visible.add(target);
        replay(target);
      } else if (!isIntersecting) {
        visible.delete(target);
        target.setAttribute('data-demo-waiting', '');
        const state = states.get(target);
        stop(state);
        setHovered(state, null);
      }
    }
  }, {threshold: [0, .5]});

  for (const [section, state] of states) {
    section.setAttribute('data-demo-waiting', '');
    observer.observe(section);
    const daymateExtras = demonstrations.get(section) === demonstrateDaymateExtras;
    const callouts = daymateExtras ? '.composition-callout' : '.composition-callout:has(.composition-tooltip)';
    for (const callout of section.querySelectorAll(callouts)) {
      callout.addEventListener('pointerenter', event => {
        if (daymateExtras && (!motion.matches || !state.completed)) return;
        if (event.pointerType === 'mouse' && !callout.hasAttribute('data-demo-hidden')) {
          setHovered(state, callout);
        }
      });
      callout.addEventListener('pointerleave', () => {
        if (state.hovered === callout) setHovered(state, null);
      });
    }
  }

  function syncPlayback() {
    for (const [section, state] of states) {
      if (!motion.matches || document.hidden) stop(state);
      else replay(section);
    }
  }
  motion.addEventListener('change', syncPlayback);
  document.addEventListener('visibilitychange', syncPlayback);
})();

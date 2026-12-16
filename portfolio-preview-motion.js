(() => {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const compact = matchMedia('(max-width: 900px)');
  const previews = document.querySelectorAll('.portfolio-preview');
  const playbackTimers = new Map();
  const taskScrollDuration = 5800;
  const bubuDesktopEntryDuration = 1350;
  const bubuDesktopSlideDuration = 750;
  const bubuDesktopHoldDuration = 3000;
  const bellDuration = 1000;
  const daymateLiftDuration = 650;
  const daymatePhoneStart = bellDuration + daymateLiftDuration;
  const daymatePhoneStagger = 250;
  const daymatePhoneDuration = 500;

  function playCompactPreview(preview, delay) {
    const brand = preview.querySelector('.portfolio-preview-brand');
    if (brand.getAnimations().some(animation => animation.playState === 'running')) return;

    const picture = preview.querySelector('picture');
    const logoDuration = 700;
    const moveDuration = 650;
    const duration = logoDuration + moveDuration + 550;
    const moveStart = logoDuration / duration;
    const moveEnd = (logoDuration + moveDuration) / duration;
    const centered = 'translateY(25.3%)';
    const timing = { duration, delay, fill: 'backwards' };

    brand.animate([
      { transform: centered },
      { transform: centered, offset: moveStart, easing: 'cubic-bezier(.45, 0, .25, 1)' },
      { transform: 'none', offset: moveEnd },
      { transform: 'none' }
    ], timing);
    picture.animate([
      { opacity: 0 },
      { opacity: 0, offset: moveEnd, easing: 'ease-in-out' },
      { opacity: 1 }
    ], timing);
    preview.classList.remove('is-preview-waiting');
    playLogo(preview, delay);
  }

  function playBubuDesktopPreview(preview) {
    const logo = preview.querySelector('.portfolio-preview-logo');
    if (preview.querySelector('.portfolio-preview-phones').getAnimations().length) return;

    preview.classList.remove('is-preview-waiting');
    const centered = 'translate(26.67cqw, 4.94cqw) scale(2)';
    logo.animate([
      { transform: centered },
      { transform: centered, offset: 700 / bubuDesktopEntryDuration, easing: 'cubic-bezier(.45, 0, .25, 1)' },
      { transform: 'none' }
    ], bubuDesktopEntryDuration);
    playLogo(preview);

    preview.querySelector('.portfolio-preview-copy').animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: 400, delay: bubuDesktopEntryDuration, fill: 'backwards', easing: 'ease-out' }
    );
    preview.querySelector('.portfolio-preview-phones').animate(
      [{ transform: 'translateX(62%)' }, { transform: 'none' }],
      { duration: bubuDesktopSlideDuration, delay: bubuDesktopEntryDuration, fill: 'backwards', easing: 'cubic-bezier(.25, .7, .25, 1)' }
    );
  }

  function playDaymateDesktopPreview(preview) {
    const phones = [...preview.querySelectorAll('.portfolio-preview-phones img')];
    if (phones.some(phone => phone.getAnimations().length)) return;

    preview.classList.remove('is-preview-waiting');
    playLogo(preview);
    const brand = preview.querySelector('.portfolio-preview-brand');
    brand.animate([{ transform: 'none' }, { transform: getComputedStyle(brand).transform }], {
      delay: bellDuration,
      duration: daymateLiftDuration,
      easing: 'cubic-bezier(.45, 0, .25, 1)',
      fill: 'backwards'
    });
    phones.forEach((phone, index) => {
      phone.animate(
        [{ opacity: 0, transform: 'translateY(24%)' }, { opacity: 1, transform: 'none' }],
        {
          duration: daymatePhoneDuration,
          delay: daymatePhoneStart + index * daymatePhoneStagger,
          fill: 'backwards',
          easing: 'ease-out'
        }
      );
    });
  }

  async function playPreview(preview, delay = 0) {
    if (!motion.matches) return;
    const tasks = preview.querySelector('.portfolio-preview-task-window img');
    if (compact.matches && tasks) {
      try {
        await tasks.decode();
      } catch {
        return;
      }
      if (!motion.matches || !compact.matches || !playbackTimers.has(preview) || tasks.getAnimations().length) return;
      preview.classList.add('is-scrolling-tasks');
      const taskFrames = [
        { top: 16.85, bottom: 55.7, position: 0 },
        { top: 44.3, bottom: 37, position: -35.8 },
        { top: 63, bottom: 24, position: -61.2 }
      ];
      const frames = taskFrames.flatMap(({ top, bottom, position }, index) => {
        const clipPath = `inset(${top}% 4.12% ${bottom}% 4.12%)`;
        const start = index / taskFrames.length;
        const end = (index + 1) / taskFrames.length;
        const frame = (offset, shift, opacity, easing = 'linear') => ({
          offset, clipPath, translate: `0 ${position + shift}cqw`, shift, opacity, easing
        });
        return [
          frame(start, index === 0 ? 0 : 9, index === 0 ? 1 : 0, 'ease-out'),
          frame(start + .08, 0, 1),
          frame(end - .08, 0, 1, 'ease-in'),
          frame(end, -9, 0)
        ];
      });
      const timing = { duration: taskScrollDuration, delay };
      const scroll = tasks.animate(frames.map(({ shift, ...frame }) => frame), timing);
      const bell = preview.querySelector('.portfolio-preview-bell');
      const swingAngles = [0, -18, 17, -10, 0];
      const bellDelay = 200;
      bell.animate(taskFrames.flatMap((_, taskIndex) => {
        const settledAt = frames[taskIndex * 4 + (taskIndex === 0 ? 0 : 1)].offset;
        return swingAngles.map((angle, swingIndex) => ({
          offset: settledAt + (bellDelay + swingIndex * 150) / taskScrollDuration,
          rotate: `${angle}deg`,
          easing: 'ease-in-out'
        }));
      }), timing);
      preview.querySelector('.portfolio-preview-task-card').animate(
        frames.map(({ offset, shift, opacity, easing }) => ({
          offset, translate: `0 ${shift}cqw`, opacity, easing
        })), timing
      );
      const reset = () => preview.classList.remove('is-scrolling-tasks');
      scroll.onfinish = reset;
      scroll.oncancel = reset;
    } else if (compact.matches) playCompactPreview(preview, delay);
    else if (preview.classList.contains('portfolio-preview-bubu')) playBubuDesktopPreview(preview);
    else playDaymateDesktopPreview(preview);
  }

  function playLogo(preview, delay = 0) {
    if (!motion.matches) return;

    const bell = preview.querySelector('.portfolio-preview-bell');
    if (bell) {
      bell.getAnimations().forEach(animation => animation.cancel());
      bell.animate(
        [0, -18, 17, -10, 0].map(angle => ({ rotate: `${angle}deg` })),
        { duration: bellDuration, delay, easing: 'ease-in-out' }
      );
      return;
    }

    const logo = preview.querySelector('.portfolio-preview-bounce');
    if (logo.getAnimations().some(animation => animation.playState === 'running')) return;
    logo.animate([
      { transform: 'none', offset: 0, easing: 'ease' },
      { transform: 'scale(1.06, .94)', offset: .16, easing: 'ease-out' },
      { transform: 'translateY(-9px) scale(.98, 1.02)', offset: .44, easing: 'ease-in' },
      { transform: 'scale(1.04, .96)', offset: .72, easing: 'ease-out' },
      { transform: 'none', offset: 1 }
    ], { duration: 700, delay });
  }

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) {
        clearTimeout(playbackTimers.get(target));
        playbackTimers.delete(target);
        target.classList.remove('is-preview-waiting');
      } else if (!playbackTimers.has(target)) {
        const delay = target.classList.contains('portfolio-preview-daymate') ? 1680 : 180;
        const isDaymate = target.classList.contains('portfolio-preview-daymate');
        if ((!isDaymate || !compact.matches) && motion.matches) target.classList.add('is-preview-waiting');
        function repeatPreview() {
          playPreview(target);
          let repeatDelay = 3000;
          if (isDaymate && compact.matches) {
            repeatDelay = taskScrollDuration + 500;
          } else if (isDaymate) {
            repeatDelay = daymatePhoneStart + 2 * daymatePhoneStagger + daymatePhoneDuration + 3000;
          } else if (!isDaymate && !compact.matches) {
            repeatDelay = bubuDesktopEntryDuration + bubuDesktopSlideDuration + bubuDesktopHoldDuration;
          }
          playbackTimers.set(target, setTimeout(repeatPreview, repeatDelay));
        }
        playbackTimers.set(target, setTimeout(repeatPreview, delay));
      }
    }
  }, { threshold: .25 });

  for (const preview of previews) {
    observer.observe(preview);
    preview.closest('.portfolio-art').addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      if (compact.matches) {
        playPreview(preview);
      } else if (preview.classList.contains('portfolio-preview-daymate') &&
        !preview.classList.contains('is-preview-waiting') &&
        !preview.querySelector('.portfolio-preview-phones').getAnimations({ subtree: true }).length) {
        playLogo(preview);
      }
    });
  }

  compact.addEventListener('change', () => {
    for (const preview of previews) {
      if (preview.classList.contains('portfolio-preview-daymate')) preview.classList.remove('is-preview-waiting');
      preview.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    }
  });

  motion.addEventListener('change', () => {
    if (motion.matches) return;
    for (const preview of previews) {
      preview.classList.remove('is-preview-waiting');
      preview.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    }
  });
})();

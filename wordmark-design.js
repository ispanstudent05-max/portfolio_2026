(() => {
  const hero = document.querySelector('.wordmark-hero');
  const track = hero.querySelector('.wordmark-track');
  const slides = [...track.children];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const firstSlide = slides[0].cloneNode(true);
  firstSlide.classList.add('wordmark-slide--repeat');
  firstSlide.setAttribute('aria-hidden', 'true');
  track.append(firstSlide);

  let motion;
  let visible = false;
  let ready = false;
  const frames = [];
  const frame = (step, position, easing = 'linear') => ({
    offset: step / slides.length,
    transform: `translateY(${position}%)`,
    easing,
  });

  slides.forEach((_, index) => {
    const position = -100 * index;
    frames.push(
      frame(index, position),
      frame(index + .56, position, 'ease-in-out'),
      frame(index + .7, position + 2, 'cubic-bezier(.4, 0, .2, 1)'),
    );
  });
  frames.push(frame(slides.length, -100 * slides.length));

  function sync() {
    if (!visible || reducedMotion.matches) {
      motion?.cancel();
      motion = undefined;
    } else if (ready && !motion) {
      motion = track.animate(frames, { duration: slides.length * 960, iterations: Infinity });
    }
  }

  reducedMotion.addEventListener('change', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(hero);

  Promise.all([...track.querySelectorAll('img')].map((image) => image.decode())).then(() => {
    ready = true;
    sync();
  }).catch(() => {});
})();

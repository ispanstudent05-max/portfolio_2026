(() => {
  const footer = document.querySelector('.page-footer');
  if (!footer) return;

  const brand = '03 design';
  const email = 'threee03.design@gmail.com';
  const resume = 'Resume_鄭梅芳.pdf';
  const mark = `
    <span class="footer-mark">
      <img class="footer-mark-art" src="./imgs2/site/footer-03.svg" alt="">
      <img class="footer-mark-dot" src="./imgs2/site/footer-dot.svg" alt="">
    </span>`;

  footer.innerHTML = `
    <div class="contact-band">
      <div class="contact-inner">
        <a class="contact-brand" href="./index.html">${brand}</a>
        <address>
          <span>Mei-Fang Zheng</span>
          <a href="mailto:${email}">${email}</a>
        </address>
        <div class="contact-links">
          <a href="https://www.instagram.com/threee___03" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="./imgs2/${resume}?v=b6b916afe837" download="${resume}" aria-label="下載履歷（PDF）">下載履歷</a>
        </div>
        <p class="copyright">Copyright &copy; 2026 ${brand}</p>
      </div>
    </div>
    <div class="footer-art" aria-hidden="true">
      <div class="footer-track">
        <div class="footer-sequence">${mark.repeat(5)}</div>
      </div>
    </div>`;

  const track = footer.querySelector('.footer-track');
  const sequence = track.querySelector('.footer-sequence');
  const copy = sequence.cloneNode(true);
  copy.classList.add('footer-sequence-copy');
  track.append(copy);
  track.classList.add('is-looping');

  const desktopPointer = window.matchMedia('(width > 680px) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
  const art = track.parentElement;
  const eyes = [...sequence.querySelectorAll('.footer-mark')].map(mark => ({
    mark,
    dot: mark.querySelector('.footer-mark-dot'),
  }));
  let frame = null;

  function blend(value) {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  }

  function reset() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    for (const {dot} of eyes) {
      dot.style.removeProperty('--dot-x');
      dot.style.removeProperty('--dot-y');
    }
  }

  footer.addEventListener('pointermove', event => {
    if (!desktopPointer.matches || event.pointerType !== 'mouse') return;
    if (frame !== null) cancelAnimationFrame(frame);
    const {clientX, clientY} = event;

    frame = requestAnimationFrame(() => {
      frame = null;
      const row = art.getBoundingClientRect();
      const pointer = (clientX - row.left) / row.width * 3;
      const bounds = eyes.map(({mark}) => mark.getBoundingClientRect());
      eyes.forEach(({dot}, index) => {
        const {left, top, width, height} = bounds[index];
        const eyeX = left + width * .237233;
        const zone = Math.max(0, Math.min(2, Math.floor((eyeX - row.left) / row.width * 3)));
        const enter = zone === 0 ? 1 : blend((pointer - zone + .15) / .3);
        const leave = zone === 2 ? 1 : blend((zone + 1 - pointer + .15) / .3);
        const weight = enter * leave;
        const dx = clientX - eyeX;
        const dy = clientY - (top + height / 2);
        const distance = Math.max(90, Math.hypot(dx, dy));
        // Preserve the limits of ±16.5px and ±36.5px at full size.
        dot.style.setProperty('--dot-x', `${dx / distance * width * .060293 * weight}px`);
        dot.style.setProperty('--dot-y', `${dy / distance * height * .210402 * weight}px`);
      });
    });
  }, {passive: true});

  footer.addEventListener('pointerleave', reset);
  desktopPointer.addEventListener('change', reset);
})();

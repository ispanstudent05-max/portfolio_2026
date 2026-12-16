document.querySelectorAll('dialog.reminder-gallery').forEach(dialog => {
  const openers = document.querySelectorAll(`button[aria-controls="${dialog.id}"]`);
  if (!openers.length) return;
  const stage = dialog.querySelector('.reminder-gallery-stage');
  if (!stage) return;
  const title = dialog.querySelector('h2');
  const slides = [...stage.querySelectorAll('[data-gallery-slide]')];
  const mobile = window.matchMedia('(max-width: 680px)');
  const allWidths = dialog.hasAttribute('data-gallery-all-widths');
  let selected = 0;
  let scale = 1;
  let x = 0;
  let y = 0;
  let gesture = null;

  function applyZoom(nextScale, nextX, nextY) {
    const image = slides[selected];
    scale = Math.min(4, Math.max(1, nextScale));
    const maxX = Math.max(0, (image.offsetWidth * scale - stage.clientWidth) / 2);
    const maxY = Math.max(0, (image.offsetHeight * scale - stage.clientHeight) / 2);
    x = Math.min(maxX, Math.max(-maxX, nextX));
    y = Math.min(maxY, Math.max(-maxY, nextY));
    stage.style.setProperty('--gallery-scale', scale);
    stage.style.setProperty('--gallery-x', `${x}px`);
    stage.style.setProperty('--gallery-y', `${y}px`);
  }

  function show(index) {
    slides[selected].hidden = true;
    selected = (index + slides.length) % slides.length;
    slides[selected].hidden = false;
    title.textContent = slides[selected].dataset.galleryTitle || slides[selected].alt;
    gesture = null;
    applyZoom(1, 0, 0);
  }

  for (const opener of openers) {
    opener.addEventListener('click', () => {
      if ((!allWidths && !mobile.matches) || dialog.open) return;
      dialog.showModal();
      show(Number(opener.dataset.galleryStart ?? 0));
    });
  }

  mobile.addEventListener('change', () => {
    if (!allWidths && !mobile.matches && dialog.open) dialog.close();
  });

  for (const button of dialog.querySelectorAll('[data-gallery-step]')) {
    button.addEventListener('click', () => show(selected + Number(button.dataset.galleryStep)));
  }

  dialog.addEventListener('keydown', event => {
    if (slides.length < 2 || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    event.preventDefault();
    show(selected + (event.key === 'ArrowLeft' ? -1 : 1));
  });

  function pinchPoints(touches) {
    const [first, second] = touches;
    const bounds = stage.getBoundingClientRect();
    return {
      x: (first.clientX + second.clientX) / 2 - (bounds.left + bounds.width / 2),
      y: (first.clientY + second.clientY) / 2 - (bounds.top + bounds.height / 2),
      distance: Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY)
    };
  }

  function startGesture(touches, canSwipe) {
    if (touches.length === 2) {
      gesture = {mode: 'pinch', ...pinchPoints(touches), scale, offsetX: x, offsetY: y};
    } else if (touches.length === 1) {
      const {clientX, clientY} = touches[0];
      gesture = {mode: scale > 1 ? 'pan' : 'swipe', clientX, clientY, offsetX: x, offsetY: y, canSwipe};
    } else {
      gesture = null;
    }
  }

  stage.addEventListener('touchstart', event => startGesture(event.touches, slides.length > 1), {passive: true});
  stage.addEventListener('touchmove', event => {
    if (!gesture) return;
    if (gesture.mode === 'pinch' && event.touches.length === 2) {
      const point = pinchPoints(event.touches);
      const nextScale = Math.min(4, Math.max(1, gesture.scale * point.distance / Math.max(1, gesture.distance)));
      const ratio = nextScale / gesture.scale;
      applyZoom(nextScale, point.x - (gesture.x - gesture.offsetX) * ratio, point.y - (gesture.y - gesture.offsetY) * ratio);
    } else if (gesture.mode === 'pan' && event.touches.length === 1) {
      const touch = event.touches[0];
      applyZoom(scale, gesture.offsetX + touch.clientX - gesture.clientX, gesture.offsetY + touch.clientY - gesture.clientY);
    }
  }, {passive: true});
  stage.addEventListener('touchend', event => {
    if (!event.touches.length && gesture?.mode === 'swipe' && gesture.canSwipe) {
      const touch = event.changedTouches[0];
      const dx = touch.clientX - gesture.clientX;
      const dy = touch.clientY - gesture.clientY;
      if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) show(selected + (dx < 0 ? 1 : -1));
    }
    startGesture(event.touches, false);
  }, {passive: true});
  stage.addEventListener('touchcancel', () => { gesture = null; }, {passive: true});
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
});

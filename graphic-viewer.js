// Build one slide before reminder-gallery.js binds the shared zoom gestures.
(() => {
  const project = document.querySelector('.yf-project');
  const dialog = document.createElement('dialog');
  dialog.id = 'graphic-viewer';
  dialog.className = 'reminder-gallery';
  dialog.setAttribute('aria-labelledby', 'graphic-viewer-title');
  dialog.innerHTML = `
    <div class="reminder-gallery-inner" tabindex="-1" autofocus>
      <form method="dialog" class="reminder-gallery-header">
        <button type="submit" aria-label="關閉"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
      </form>
      <div class="reminder-gallery-stage"><div data-gallery-slide></div></div>
      <h2 id="graphic-viewer-title" hidden></h2>
    </div>`;
  project.append(dialog);
  const slide = dialog.querySelector('[data-gallery-slide]');
  dialog.addEventListener('close', () => slide.replaceChildren());

  for (const figure of project.querySelectorAll('figure[data-static-art]')) {
    const frame = figure.closest('.spring-frame') || figure;
    const title = figure.getAttribute('aria-label') || figure.querySelector('img[alt]:not([alt=""])')?.alt || '作品';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'graphic-viewer-open';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', dialog.id);
    button.setAttribute('aria-label', '放大查看' + title);
    frame.append(button);

    button.addEventListener('click', () => {
      // Preserve layered artwork, its original crop and the surrounding backdrop.
      const copy = frame.cloneNode(true);
      copy.querySelector('.graphic-viewer-open').remove();
      copy.removeAttribute('id');
      for (const art of [copy, ...copy.querySelectorAll('figure')]) {
        art.removeAttribute('id');
        art.removeAttribute('data-scroll-reveal');
        art.removeAttribute('data-static-art');
        art.classList.remove('is-scroll-reveal-ready', 'is-scroll-revealing');
      }
      copy.querySelectorAll('img').forEach(image => image.loading = 'eager');
      slide.dataset.galleryTitle = title;
      slide.style.setProperty('--art-ratio', frame.offsetWidth / frame.offsetHeight);
      slide.replaceChildren(copy);
    });
  }
})();

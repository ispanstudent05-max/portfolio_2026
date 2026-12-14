(() => {
  'use strict';

  const dialog = document.querySelector('#desktop-video-dialog');
  const player = dialog.querySelector('video');
  const title = dialog.querySelector('h2');
  const mobile = matchMedia('(max-width: 680px)');
  let activeVideo;
  let resumePreview;

  for (const opener of document.querySelectorAll('.desktop-demo-open')) {
    opener.addEventListener('click', () => {
      if (!mobile.matches || dialog.open) return;

      activeVideo = opener.parentElement.querySelector('video');
      const source = activeVideo.currentSrc || activeVideo.src || activeVideo.querySelector('source').src;
      if (player.src !== source) player.src = source;
      if (opener.dataset.videoTitle) title.textContent = opener.dataset.videoTitle;

      player.currentTime = activeVideo.currentTime;
      resumePreview = !activeVideo.paused;
      activeVideo.pause();
      dialog.showModal();
      player.play().catch(() => {});
    });
  }

  dialog.addEventListener('close', () => {
    player.pause();
    activeVideo.currentTime = player.currentTime;
    if (resumePreview) activeVideo.play().catch(() => {});
  });

  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  mobile.addEventListener('change', () => {
    if (!mobile.matches && dialog.open) dialog.close();
  });
})();

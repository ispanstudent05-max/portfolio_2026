(() => {
  const back = document.querySelector('.project-back');
  if (!back) return;

  function isPortfolioPage(url) {
    if (!url) return false;
    const page = new URL(url);
    return new URL('.', page).href === new URL('.', location.href).href &&
      (page.pathname.endsWith('/') || page.pathname.endsWith('.html'));
  }

  back.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;

    // Skip fragment changes within the current work, but never leave the portfolio.
    const navigation = window.navigation;
    if (navigation?.currentEntry) {
      const entries = navigation.entries();
      const current = navigation.currentEntry.index;
      for (let i = current - 1; i >= 0; i--) {
        const url = entries[i].url;
        if (!isPortfolioPage(url)) return;
        if (new URL(url).pathname === location.pathname) continue;
        event.preventDefault();
        history.go(i - current);
        return;
      }
    } else if (history.length > 1 && isPortfolioPage(document.referrer)) {
      event.preventDefault();
      history.back();
    }
  });
})();

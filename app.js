(() => {
  'use strict';
  const sections = ['home', 'works', 'about', 'resume'];
  const titles = { home: '首頁', works: '作品集', about: '關於我', resume: '我的履歷' };
  const panels = {
    home: document.querySelector('.panel-works'),
    about: document.querySelector('#aboutPanel'),
    resume: document.querySelector('#resumePanel'),
    works: document.querySelector('.panel-category'),
  };
  const modal = document.querySelector('#contactModal');
  const contactOpen = document.querySelector('#contactOpen');
  const contactClose = document.querySelector('#contactClose');
  const homeCarousel = document.querySelector('#homeWorkCarousel');
  const overviewOnly = document.body.hasAttribute('data-overview-only');
  let current = overviewOnly ? 'works' : 'home';
  let previousFocus = null;

  function updateNav() {
    document.querySelectorAll('[data-go]').forEach(button => {
      const isActive = button.dataset.go === current && button.classList.contains('nav-link');
      button.classList.toggle('is-current', isActive);
      if(isActive) button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
    });
    const index = Math.max(0, sections.indexOf(current));
    document.querySelector('#previousLabel').textContent = titles[sections[(index + sections.length - 1) % sections.length]];
    document.querySelector('#nextLabel').textContent = titles[sections[(index + 1) % sections.length]];
    document.querySelector('#stepIndicator').textContent = `${String(index + 1).padStart(2,'0')} / ${String(sections.length).padStart(2,'0')}`;
  }
  function showPanel(next) {
    if (next === current && panels[next].classList.contains('is-active')) return;
    resetPointer();
    document.body.classList.toggle('is-home-view', next === 'home');
    document.body.classList.toggle('is-category-view', next === 'works');
    Object.entries(panels).forEach(([name,panel]) => {
      if(name !== next) { panel.classList.remove('is-active'); panel.setAttribute('hidden',''); }
    });
    const nextPanel = panels[next];
    nextPanel.removeAttribute('hidden');
    // Force style computation so entrance transition runs after the panel becomes visible.
    void nextPanel.offsetHeight;
    nextPanel.classList.add('is-active');
    current = next;
    startAutoplay();
    updateNav();
  }
  const categoryNav = document.querySelector('.portfolio-nav');
  const menuToggle = categoryNav.querySelector('.category-toggle');
  const menuIcon = menuToggle.querySelector('i');
  function setCategoryMenu(open) {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? '收合作品分類' : '展開作品分類');
    menuIcon.className = open ? 'fa-solid fa-bars-staggered' : 'fa-solid fa-bars';
  }
  const menuOpen = () => menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.addEventListener('click', () => setCategoryMenu(!menuOpen()));
  categoryNav.querySelector('.category-backdrop').addEventListener('click', () => {
    setCategoryMenu(false);
    menuToggle.focus({preventScroll: true});
  });
  function closeOutsideMenu(event) {
    if (menuOpen() && !categoryNav.contains(event.target)) setCategoryMenu(false);
  }
  document.addEventListener('click', closeOutsideMenu);
  document.addEventListener('focusin', closeOutsideMenu);
  window.matchMedia('(max-width: 760px)').addEventListener('change', () => setCategoryMenu(false));
  const categoryLinks = [...categoryNav.querySelectorAll('a[href^="#"]')];
  const categories = categoryLinks.map(link => document.getElementById(link.hash.slice(1)));
  let categoryFrame = 0;
  function updateCategory() {
    categoryFrame = 0;
    if (current !== 'works') return;
    const line = categoryNav.getBoundingClientRect().bottom + 16;
    let active = 0;
    categories.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= line) active = index;
    });
    categoryLinks.forEach((link, index) => {
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function scheduleCategoryUpdate() {
    if (current === 'works' && !categoryFrame) categoryFrame = requestAnimationFrame(updateCategory);
  }
  window.addEventListener('scroll', scheduleCategoryUpdate, {passive: true});
  window.addEventListener('resize', scheduleCategoryUpdate);
  window.addEventListener('pageshow', scheduleCategoryUpdate);
  categoryLinks.forEach(link => link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    renderRoute(false, !reducedMotion.matches);
  }));

  function renderRoute(restoreScroll = false, smooth = false) {
    const key = location.hash.slice(1);
    const category = categories.some(section => section.id === key);
    if (!category && menuOpen()) setCategoryMenu(false);
    const page = overviewOnly || category || key === 'overview' ? 'works'
      : sections.includes(key) ? key : 'home';
    if (!modal.hidden) closeModal();
    showPanel(page);
    document.title = page === 'home' ? '03 design Portfolio' : titles[page] + ' | 03 design Portfolio';
    scheduleCategoryUpdate();
    if (restoreScroll) return;
    if (category) {
      if (!menuOpen()) document.getElementById(key + 'Heading').focus({preventScroll: true});
      document.getElementById(key).scrollIntoView({block: 'start', behavior: smooth ? 'smooth' : 'auto'});
    } else {
      window.scrollTo(0, 0);
      if (page === 'works') document.getElementById('productHeading').focus({preventScroll: true});
    }
  }
  function navigate(page) {
    const hash = page === 'home' ? '' : '#' + page;
    if (location.hash !== hash) history.pushState(null, '', location.pathname + location.search + hash);
    renderRoute();
  }
  function returnHome() {
    navigate('home');
    document.querySelector('.sidebar-nav [data-go="home"]').focus();
  }
  function cycle(direction) {
    navigate(sections[(sections.indexOf(current) + direction + sections.length) % sections.length]);
  }
  window.addEventListener('hashchange', () => renderRoute());
  document.querySelectorAll('[data-go]').forEach(button => {
    button.addEventListener('click', () => navigate(button.dataset.go));
  });
  const portfolioLogo = categoryNav.querySelector('.back-link');
  const returnToStart = overviewOnly ? () => navigate('works') : returnHome;
  if (overviewOnly) portfolioLogo.setAttribute('aria-label', '回到作品集頂端');
  portfolioLogo.addEventListener('click', returnToStart);
  document.querySelector('.portfolio-footer').addEventListener('click', event => {
    if (!event.target.closest('.contact-brand')) return;
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey) return;
    event.preventDefault();
    returnToStart();
  });
  document.querySelector('#prevButton').addEventListener('click',()=>cycle(-1));
  document.querySelector('#nextButton').addEventListener('click',()=>cycle(1));
  const track = homeCarousel.querySelector('.home-work-track');
  const cards = [...track.children];
  const overview = new Map([...panels.works.querySelectorAll('.portfolio-art')].map(link => [
    link.getAttribute('href'), link,
  ]));
  const backdropLink = document.querySelector('#homeWorkLink');
  const backdrop = document.querySelector('#homeWorkBackdrop');
  const caption = document.querySelector('#homeWorkTitle');
  const metadata = document.querySelector('#homeWorkMeta');
  cards.forEach((card, index) => { card.dataset.workIndex = index; });
  let centeredIndex = 0;
  let selected = 0;
  let expandedCard = null;
  let centering = null;
  let backdropRequest = 0;

  function duplicateCards() {
    return cards.map(card => {
      const copy = card.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.tabIndex = -1;
      return copy;
    });
  }

  const previousCards = duplicateCards();
  const nextCards = duplicateCards();
  track.prepend(...previousCards);
  track.append(...nextCards);
  cards[0].setAttribute('aria-current', 'true');

  function selectCard(index) {
    if (index === selected) return;
    cards[selected].removeAttribute('aria-current');
    cards[index].setAttribute('aria-current', 'true');
    selected = index;

    const card = cards[index];
    const thumbnail = card.querySelector('img').src;
    const source = thumbnail.replace('/05-310x240px/', '/06-1080x600px/')
      .replace(/-310x240\.webp$/, '-1080x600.webp');
    const request = ++backdropRequest;
    const image = new Image();
    image.src = source;
    const showBackdrop = () => {
      if (request !== backdropRequest) return;
      backdrop.src = image.naturalWidth ? source : thumbnail;
      backdropLink.href = card.href;
      const entry = overview.get(card.getAttribute('href'));
      caption.textContent = entry?.querySelector('.yf-related-caption strong')?.textContent
        ?? card.getAttribute('aria-label').slice(2);
      metadata.replaceChildren(...[...entry?.querySelectorAll('.yf-related-meta span') ?? []]
        .map(label => label.cloneNode(true)));
    };
    image.decode().then(showBackdrop, showBackdrop);
  }

  function centerPosition(card) {
    return card.offsetLeft + (card.offsetWidth - homeCarousel.clientWidth) / 2;
  }

  function adjacentCard(direction) {
    return cards[centeredIndex + direction] ?? (direction < 0 ? previousCards.at(-1) : nextCards[0]);
  }

  function updateCarousel() {
    if (centering || !homeCarousel.clientWidth) return;
    const start = centerPosition(cards[0]);
    const loop = centerPosition(nextCards[0]) - start;
    const step = loop / cards.length;
    const offset = homeCarousel.scrollLeft - start;
    const wrap = offset < -step / 2 ? 1 : offset >= loop - step / 2 ? -1 : 0;
    if (wrap) {
      homeCarousel.scrollLeft += wrap * loop;
      if (expandedCard) {
        const position = Array.prototype.indexOf.call(track.children, expandedCard);
        expandedCard.classList.remove('is-expanded');
        expandedCard = track.children[position + wrap * cards.length] ?? null;
        expandedCard?.classList.add('is-expanded');
      }
    }
    const index = Math.round(offset / step);
    centeredIndex = (index % cards.length + cards.length) % cards.length;
    if (pointer) updatePointerCard();
    else selectCard(centeredIndex);
  }

  homeCarousel.scrollLeft = centerPosition(cards[0]);
  homeCarousel.addEventListener('scroll', updateCarousel, {passive: true});
  new ResizeObserver(() => {
    if (homeCarousel.clientWidth) homeCarousel.scrollLeft = centerPosition(cards[centeredIndex]);
  }).observe(homeCarousel);
  homeCarousel.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const direction = event.key === 'ArrowLeft' ? -1 : 1;
    resetPointer();
    const target = adjacentCard(direction);
    homeCarousel.scrollLeft = centerPosition(target);
    updateCarousel();
    if (event.target !== homeCarousel) cards[selected].focus({preventScroll: true});
  });

  const pointerMotion = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  const carouselSpeed = 24; // pixels per second
  let speed = 0;
  let distance = 0;
  let lastTime = 0;
  let pointer = null;
  let carouselVisible = false;
  let edgeDirection = 0;
  let edgeTimer = null;
  let drag = null;
  let dragged = false;

  function updatePointerCard() {
    if (edgeTimer !== null) return;
    const hit = document.elementFromPoint(pointer.x, pointer.y)?.closest('.home-work-card');
    if (track.contains(hit)) selectCard(Number(hit.dataset.workIndex));
  }

  function resetPointer() {
    if (drag) endDrag();
    pointer = null;
    stopCarousel();
  }

  function endDrag() {
    const {card, id} = drag;
    drag = null;
    homeCarousel.classList.remove('is-dragging');
    if (card.hasPointerCapture(id)) card.releasePointerCapture(id);
  }

  track.addEventListener('dragstart', event => {
    if (drag) event.preventDefault();
  });
  track.addEventListener('pointerdown', event => {
    dragged = false;
    const card = event.target.closest('.home-work-card');
    if (!card || event.pointerType !== 'mouse' || event.button !== 0 || !modal.hidden) return;
    stopCarousel();
    drag = {card, id: event.pointerId, x: event.clientX};
    card.setPointerCapture(event.pointerId);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    track.addEventListener(type, event => {
      if (drag?.id === event.pointerId) endDrag();
    });
  }

  track.addEventListener('click', event => {
    if (dragged && event.detail) {
      event.preventDefault();
      dragged = false;
      return;
    }
    const card = event.target.closest('.home-work-card');
    if (!card || event.defaultPrevented || event.button !== 0) return;
    if (card === expandedCard) return;

    event.preventDefault();
    const heldEdge = edgeDirection;
    stopCarousel();
    edgeDirection = heldEdge;
    expandedCard?.classList.remove('is-expanded');
    expandedCard = null;
    selectCard(Number(card.dataset.workIndex));
    const width = homeCarousel.clientWidth;
    const expandedWidth = parseFloat(getComputedStyle(track, '::before').width);
    const inset = Math.min(width / 2, expandedWidth / 2 + 2);
    const center = card.offsetLeft + card.offsetWidth / 2 - homeCarousel.scrollLeft;
    const shift = center - Math.max(inset, Math.min(center, width - inset));
    const motion = { from: homeCarousel.scrollLeft, start: performance.now() };
    centering = motion;

    function expand() {
      expandedCard = card;
      card.classList.add('is-expanded');
      centering = null;
      updateCarousel();
      selectCard(Number(card.dataset.workIndex));
    }

    if (!shift) return expand();

    function advance(time) {
      if (centering !== motion) return;
      const progress = reducedMotion.matches ? 1 : Math.min(Math.max(time - motion.start, 0) / 380, 1);
      homeCarousel.scrollLeft = motion.from + shift * (1 - (1 - progress) ** 3);
      if (progress < 1) {
        requestAnimationFrame(advance);
        return;
      }
      expand();
    }
    requestAnimationFrame(advance);
  });

  function startEdgeMotion() {
    edgeTimer = null;
    speed = carouselSpeed * edgeDirection;
    frame = requestAnimationFrame(moveCarousel);
  }

  function stopCarousel() {
    clearTimeout(edgeTimer);
    edgeTimer = null;
    edgeDirection = 0;
    cancelAnimationFrame(frame);
    frame = speed = distance = lastTime = 0;
  }

  function startAutoplay() {
    if (frame || centering || pointer || !carouselVisible || document.hidden ||
        current !== 'home' || !modal.hidden || !pointerMotion.matches || reducedMotion.matches) return;
    speed = carouselSpeed;
    frame = requestAnimationFrame(moveCarousel);
  }

  function moveCarousel(time) {
    const elapsed = lastTime ? Math.min(time - lastTime, 32) : 16;
    lastTime = time;
    distance += speed * elapsed / 1000;
    const pixels = Math.trunc(distance);
    distance -= pixels;
    if (pixels && expandedCard) {
      expandedCard.classList.remove('is-expanded');
      expandedCard = null;
    }
    homeCarousel.scrollLeft += pixels;
    updateCarousel();
    frame = requestAnimationFrame(moveCarousel);
  }

  function followPointer(event) {
    if (event.pointerType !== 'mouse' || !modal.hidden) return;
    if (drag?.id === event.pointerId) {
      const delta = drag.x - event.clientX;
      if (!dragged && Math.abs(delta) < 5) return;
      if (!dragged) {
        dragged = true;
        centering = null;
        expandedCard?.classList.remove('is-expanded');
        expandedCard = null;
        homeCarousel.classList.add('is-dragging');
      }
      drag.x = event.clientX;
      pointer = {x: event.clientX, y: event.clientY};
      homeCarousel.scrollLeft += delta;
      updateCarousel();
      return;
    }
    if (!pointerMotion.matches) return;
    pointer = {x: event.clientX, y: event.clientY};
    const {left, width} = homeCarousel.getBoundingClientRect();
    const edge = Math.min(120, width * .18);
    const x = event.clientX - left;
    const direction = reducedMotion.matches ? 0 : x < edge ? -1 : x > width - edge ? 1 : 0;
    if (centering) return;
    if (direction !== edgeDirection || (!direction && frame)) {
      stopCarousel();
      edgeDirection = direction;
      if (direction) edgeTimer = setTimeout(startEdgeMotion, 500);
    }
    updatePointerCard();
  }
  homeCarousel.addEventListener('pointerenter', followPointer);
  homeCarousel.addEventListener('pointermove', followPointer);

  function resumeAutoplay() {
    resetPointer();
    startAutoplay();
  }
  homeCarousel.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') {
      expandedCard?.classList.remove('is-expanded');
      expandedCard = null;
    }
    if (event.pointerType === 'mouse') centering = null;
    resumeAutoplay();
  });
  pointerMotion.addEventListener('change', resumeAutoplay);
  reducedMotion.addEventListener('change', resumeAutoplay);
  document.addEventListener('visibilitychange', resumeAutoplay);
  new IntersectionObserver(([entry]) => {
    carouselVisible = entry.isIntersecting;
    if (carouselVisible) startAutoplay();
    else resetPointer();
  }).observe(homeCarousel);
  window.addEventListener('focus', startAutoplay);
  window.addEventListener('blur', resetPointer);
  contactOpen.addEventListener('click',()=>{
    previousFocus = document.activeElement;
    resetPointer();
    modal.hidden=false;
    document.body.style.overflow='hidden';
    contactClose.focus();
  });
  function closeModal() {
    modal.hidden=true;
    document.body.style.overflow='';
    previousFocus?.focus();
    startAutoplay();
  }
  contactClose.addEventListener('click',closeModal);
  modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});
  document.addEventListener('keydown',e=>{
    if(!modal.hidden){
      if(e.key==='Escape')closeModal();
      if(e.key==='Tab'){
        const focusable=Array.from(modal.querySelectorAll('button,a[href],input')).filter(el=>!el.disabled);
        if(focusable.length){const first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
      }
      return;
    }
    if (current === 'works') {
      if (e.key === 'Escape' && menuOpen()) {
        setCategoryMenu(false);
        menuToggle.focus();
      } else if (!overviewOnly && e.key === 'Escape') returnHome();
      return; // keep native keyboard scrolling in the portfolio overview
    }
  });
  updateNav();
  renderRoute(performance.getEntriesByType('navigation')[0]?.type === 'back_forward');
})();

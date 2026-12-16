(() => {
  'use strict';
  const sections = ['works', 'about', 'resume'];
  const titles = { works: '作品集', about: '關於我', resume: '我的履歷' };
  const panels = {
    works: document.querySelector('#worksPanel'),
    about: document.querySelector('#aboutPanel'),
    resume: document.querySelector('#resumePanel'),
    category: document.querySelector('#categoryPanel'),
  };
  const modal = document.querySelector('#contactModal');
  const contactOpen = document.querySelector('#contactOpen');
  const contactClose = document.querySelector('#contactClose');
  const viewWindow = document.querySelector('#viewWindow');
  const homeCarousel = document.querySelector('#homeWorkCarousel');
  const categoryKeys = ['product', 'ui', 'visual'];
  let categoryOrigin = null;
  const overviewOnly = document.body.hasAttribute('data-overview-only');
  let current = overviewOnly ? 'category' : 'works';
  let previousFocus = null;
  let lockedUntil = 0;
  let touchStartY = null;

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
    document.querySelector('#stepIndicator').textContent = `${String(index + 1).padStart(2,'0')} / 03`;
  }
  function showPanel(next, instant=false) {
    if (!panels[next] || (next === current && !panels.category.classList.contains('is-active'))) return;
    resetPointer();
    document.body.classList.toggle('is-home-view', next === 'works');
    document.body.classList.toggle('is-category-view', next === 'category');
    const previous = panels[current] || panels.works;
    if(!instant) {
      previous.classList.remove('is-active');
      previous.setAttribute('hidden', '');
    }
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
    if (next === 'works') window.scrollTo(0, 0);
    updateNav();
  }
  function cycle(direction) {
    if(!modal.hidden) return;
    const now=Date.now();
    if(now < lockedUntil) return;
    lockedUntil = now + 620;
    const index = sections.indexOf(current);
    showPanel(sections[((index < 0 ? 0 : index) + direction + sections.length) % sections.length]);
  }
  function openCategory(key, {updateHash = true, smooth = true, restoreScroll = false, origin = document.activeElement} = {}) {
    if (!categoryKeys.includes(key)) return;
    if (current !== 'category') categoryOrigin = origin;
    showPanel('category');
    document.querySelectorAll('[data-category-link]').forEach(link => {
      if (link.dataset.categoryLink === key) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (updateHash) history.replaceState(null, '', `#${key}`);
    // Let the browser restore the original card position on history traversal.
    if (restoreScroll) return;
    const heading = document.querySelector(`#${key}Heading`);
    heading.focus({preventScroll: true});
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelector(`#${key}`).scrollIntoView({behavior: smooth && !reducedMotion ? 'smooth' : 'auto', block: 'start'});
  }
  function returnToWorks() {
    showPanel('works');
    history.replaceState(null, '', location.pathname + location.search);
    if (categoryOrigin?.isConnected && categoryOrigin.closest('.sidebar, #worksPanel')) categoryOrigin.focus();
    else document.querySelector('.sidebar-nav [data-go="works"]').focus();
  }
  document.querySelectorAll('[data-category-link]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      openCategory(link.dataset.categoryLink);
    });
  });
  function showLinkedCategory(restoreScroll = false) {
    const key = location.hash.slice(1);
    if (key === 'overview' || (overviewOnly && !categoryKeys.includes(key))) {
      showPanel('category');
      document.querySelectorAll('[data-category-link]').forEach(link => link.removeAttribute('aria-current'));
    } else if (categoryKeys.includes(key)) {
      openCategory(key, {updateHash: false, smooth: false, restoreScroll});
    } else if (current === 'category') {
      returnToWorks();
    }
  }
  window.addEventListener('hashchange', () => showLinkedCategory());
  document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click',() => showPanel(button.dataset.go)));
  document.querySelector('#backToWorks').addEventListener('click',returnToWorks);
  document.querySelector('#prevButton').addEventListener('click',()=>cycle(-1));
  document.querySelector('#nextButton').addEventListener('click',()=>cycle(1));
  const track = homeCarousel.querySelector('.home-work-track');
  const cards = [...track.children];
  const overview = new Map([...panels.category.querySelectorAll('.portfolio-art')].map(link => [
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
      .replace(/-310x240\.png$/, '-1080x600.png');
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
        current !== 'works' || !modal.hidden || !pointerMotion.matches || reducedMotion.matches) return;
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
  viewWindow.addEventListener('wheel', event => {
    if(!modal.hidden) return;
    if(current==='category'||current==='works') return; // allow native scrolling in category list
    if (homeCarousel.contains(event.target) && (event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY))) return;
    if(Math.abs(event.deltaY)<9) return;
    event.preventDefault();
    cycle(event.deltaY>0?1:-1);
  }, {passive:false});
  viewWindow.addEventListener('touchstart',e=>{touchStartY = homeCarousel.contains(e.target) ? null : e.touches[0]?.clientY ?? null},{passive:true});
  viewWindow.addEventListener('touchend',e=>{
    if(touchStartY===null||current==='category'||current==='works')return;
    const delta=touchStartY-(e.changedTouches[0]?.clientY??touchStartY);
    touchStartY=null;
    if(Math.abs(delta)>45)cycle(delta>0?1:-1);
  },{passive:true});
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
    if (current === 'category') {
      if (!overviewOnly && e.key === 'Escape') returnToWorks();
      return; // keep native keyboard scrolling in the portfolio overview
    }
    if (current === 'works') return;
    if(['ArrowUp','ArrowDown','PageUp','PageDown'].includes(e.key) && !['BUTTON','INPUT','TEXTAREA'].includes(document.activeElement?.tagName)) {
      e.preventDefault();cycle(['ArrowUp','PageUp'].includes(e.key)?-1:1);
    }
  });
  updateNav();
  showLinkedCategory(performance.getEntriesByType('navigation')[0]?.type === 'back_forward');
})();

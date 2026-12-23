(() => {
  const section = document.querySelector('[data-related-project]');
  if (!section) return;
  const recommendations = {
    'bubu': ['daymate'],
    'daymate': ['saint-honore-mini'],
    'saint-honore-mini': ['bubu'],
    'spring-festival-illustration': ['yung-feng', 'gold-museum', 'illustration-artworks'],
    'yung-feng': ['gold-museum', 'architecture-exhibition', 'wordmark-design'],
    'gold-museum': ['architecture-exhibition', 'shrine-plant-exhibition', 'zoo-magazine'],
    'architecture-exhibition': ['illustration-artworks', 'mining-lectures', 'beitou'],
    'beitou': ['mining-lectures', 'dapenkeng', 'yung-feng'],
    'shrine-plant-exhibition': ['zoo-magazine', 'mining-lectures', 'beitou'],
    'zoo-magazine': ['mining-lectures', 'dapenkeng', 'beitou'],
    'wordmark-design': ['yung-feng', 'gold-museum', 'illustration-artworks'],
    'illustration-artworks': ['yung-feng', 'gold-museum', 'spring-festival-illustration'],
    'mining-lectures': ['beitou', 'dapenkeng', 'yung-feng'],
    'dapenkeng': ['mining-lectures', 'beitou', 'gold-museum'],
  };
  const artwork = {
    'yung-feng': {"title": "永豐高中招生摺頁", "year": "2023", "kind": "視覺設計", "small": "./imgs2/00-作品預覽圖/07-332x173px/永豐-332x173.webp", "large": "./imgs2/00-作品預覽圖/03-418x258px/永豐-418x258.webp"},
    'gold-museum': {"title": "黃金博物館2024年報", "year": "2025", "kind": "視覺設計", "small": "./imgs2/00-作品預覽圖/07-332x173px/黃博年報-332x173.webp", "large": "./imgs2/00-作品預覽圖/03-418x258px/黃博年報-418x258.webp"},
    'illustration-artworks': {"title": "插畫", "year": "2024–2026", "kind": "插畫繪製", "small": "./imgs2/00-作品預覽圖/07-332x173px/插畫-332x173.webp", "large": "./imgs2/00-作品預覽圖/03-418x258px/插畫-418x258.webp"},
    'architecture-exhibition': {"title": "建築美學——時光流域地景再現特展", "year": "2026", "kind": "視覺設計", "small": "./imgs2/00-作品預覽圖/07-332x173px/建築美學-332x173.webp", "large": "./imgs2/00-作品預覽圖/03-418x258px/建築美學-418x258.webp"},
    'wordmark-design': {"title": "標準字設計", "year": "2024–2026", "kind": "視覺設計", "small": "./imgs2/00-作品預覽圖/07-332x173px/標準字-332x173.webp", "large": "./imgs2/00-作品預覽圖/03-418x258px/標準字-418x258.webp"},
    'shrine-plant-exhibition': {"title": "桃園神社與植物秘密特展", "year": "2023", "kind": "視覺設計", "small": "./imgs2/00-作品預覽圖/07-332x173px/植物-332x173.webp", "large": "./imgs2/00-作品預覽圖/03-418x258px/植物-418x258.webp"},
    'zoo-magazine': {"title": "臺北市立動物園雜誌", "year": "2023", "kind": "內頁編排、插畫繪製", "small": "./imgs2/00-作品預覽圖/07-332x173px/動物園雜誌-332x173.webp", "large": "./imgs2/00-作品預覽圖/03-418x258px/動物園雜誌-418x258.webp"},
    'mining-lectures': {"title": "礦山講堂", "year": "2025", "kind": "視覺設計", "small": "./imgs2/00-作品預覽圖/07-332x173px/礦山講堂-332x173.webp", "large": "./imgs2/00-作品預覽圖/03-418x258px/礦山講堂-418x258.webp"},
    'beitou': {"title": "浸北投 第10輯", "year": "2025", "kind": "插畫繪製", "small": "./imgs2/00-作品預覽圖/07-332x173px/浸北投-332x173.webp", "large": "./imgs2/00-作品預覽圖/03-418x258px/浸北投-418x258.webp"},
    'dapenkeng': {"title": "國定大坌坑考古遺址摺頁", "year": "2025", "kind": "視覺設計", "small": "./imgs2/00-作品預覽圖/07-332x173px/十三行-332x173.webp", "large": "./imgs2/00-作品預覽圖/03-418x258px/十三行-418x258.webp"},
    'spring-festival-illustration': {"title": "春節", "year": "2024–2026", "kind": "插畫繪製", "small": "./imgs2/00-作品預覽圖/07-332x173px/春節-332x173.webp", "large": "./imgs2/00-作品預覽圖/03-418x258px/春節-418x258.webp"},
  };
  const previewPath = './imgs2/00-作品預覽圖/09-628x390px/';
  const apps = {
    bubu: {
      still: '補補-628x390.webp',
      title: '補補 Bubu', year: '2026', kind: 'UI/UX 專案設計',
      tagline: '居家消耗品補貨管理',
      phone: './imgs2/1-專案設計/1-補補/0-主視覺/補補主視覺用.webp',
      logo: `<span class="bubu-preview-ball bubu-preview-ball-left"></span>
        <span class="bubu-preview-ball bubu-preview-ball-right"></span>
        <img class="bubu-preview-logo" src="./imgs2/1-專案設計/1-補補/logo.svg" alt="">`
    },
    daymate: {
      still: 'Daymate-628x390.webp',
      title: 'Daymate', year: '2026', kind: 'UI/UX 專案設計',
      tagline: '生活待辦與行程提醒',
      phone: './imgs2/1-專案設計/2-Daymate/0-主視覺/preview/phone.webp',
      logo: `<span class="daymate-preview-logo">
          <img class="daymate-preview-base" src="./imgs2/1-專案設計/2-Daymate/0-主視覺/preview/logo-base.svg" alt="">
          <img class="daymate-preview-mark" src="./imgs2/1-專案設計/2-Daymate/0-主視覺/preview/logo-mark.svg" alt="">
          <img class="daymate-preview-bell" src="./imgs2/1-專案設計/2-Daymate/0-主視覺/preview/bell.svg" alt="">
        </span>`
    },
    'saint-honore-mini': {
      title: '聖多 MINI', year: '2026', kind: '網站介面設計',
      tagline: '法式甜點品牌形象網站介面設計',
      cover: '聖多-628x390-1.webp',
      still: '聖多-628x390-2.webp'
    }
  };

  function staticFrame(file) {
    return `<img class="related-cover" src="${previewPath}${file}" width="1256" height="780" loading="lazy" decoding="async" alt="">`;
  }

  function setupSaintPreview(card) {
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    if (!('IntersectionObserver' in window)) return;
    const scene = document.createElement('span');
    scene.className = 'saint-scene';
    scene.innerHTML = `
      <span class="saint-device">
        <img src="./imgs2/site/saint-preview/tablet.webp" alt="">
        <span class="saint-viewport"><img src="./imgs2/site/saint-preview/page.webp" alt=""></span>
      </span>
      <span class="saint-identity">
        <img src="./imgs2/site/saint-preview/logo.webp" alt="">
        <strong>${apps['saint-honore-mini'].title}</strong>
      </span>
      <span class="saint-description"><span>法式甜點品牌形象網站<br>介面設計</span></span>`;
    let visible = false;
    let ready = false;
    function sync() {
      scene.classList.toggle('is-playing', visible && ready && motion.matches);
    }
    // The static card stays visible if loading fails or motion is disabled.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .2;
      sync();
    }, {threshold: [0, .2]});
    function observe() {
      if (!motion.matches) {
        observer.disconnect();
        visible = false;
        sync();
        return;
      }
      observer.observe(card);
      if (scene.isConnected) return;
      card.append(scene);
      Promise.all([...scene.querySelectorAll('img')].map(img => img.decode()))
        .then(() => { ready = true; sync(); })
        .catch(() => observer.disconnect());
    }
    motion.addEventListener('change', observe);
    observe();
  }

  function digitalCard(key) {
    const {title, year, kind, tagline, logo, phone, cover, still} = apps[key];
    const preview = cover ? staticFrame(cover)
      : `${logo}
         <span class="daymate-preview-copy">
           <span class="daymate-preview-title">${title}</span>
           <span class="daymate-preview-tagline">${tagline}</span>
         </span>
         <img class="daymate-preview-phone" src="${phone}" loading="lazy" alt="">`;
    return `<a class="related-pair" href="./${key}.html" aria-label="查看${title}，${tagline}" data-scroll-reveal>
      <span class="related-card ${key}-preview" aria-hidden="true">
        ${preview}
        <span class="yf-related-caption">
          <strong>${title}</strong>
          <span class="yf-related-meta"><span>${year}</span><span>${kind}</span></span>
        </span>
      </span>
      <span class="related-card" aria-hidden="true">
        ${staticFrame(still)}
        <span class="yf-related-caption"></span>
      </span>
    </a>`;
  }

  function artworkCard(key) {
    const {title, year, kind, small, large} = artwork[key];
    return `<a href="./${key}.html" aria-label="${title}">
      <picture>
        <source media="(max-width: 680px)" srcset="${small}">
        <img src="${large}" alt="" loading="lazy" decoding="async">
      </picture>
      <span class="yf-related-caption" aria-hidden="true">
        <strong>${title}</strong>
        <span class="yf-related-meta"><span>${year}</span><span>${kind}</span></span>
      </span>
    </a>`;
  }

  const key = section.dataset.relatedProject;
  const digital = Boolean(apps[key]);
  const grid = document.createElement('div');
  grid.className = digital ? 'digital-related-grid' : 'yf-related-grid';
  if (!digital) grid.setAttribute('data-scroll-reveal', '');
  grid.innerHTML = recommendations[key].map(digital ? digitalCard : artworkCard).join('');
  section.append(grid);
  const saint = grid.querySelector('.saint-honore-mini-preview');
  if (saint) setupSaintPreview(saint);
})();

/* Akram Elgadra Tennisplatz Service, Vanilla ES Module */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reducedMotion) {
  document.documentElement.classList.add('js-ready');
}

/* 1. Theme Toggle (Light / Dark) */
const themeBtn = document.getElementById('theme-toggle');
if (themeBtn) {
  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    themeBtn.setAttribute(
      'aria-label',
      theme === 'dark' ? 'Zum hellen Modus wechseln' : 'Zum dunklen Modus wechseln'
    );
    try {
      localStorage.setItem('elgadra-theme', theme);
    } catch {
      /* ignore storage restrictions */
    }
  };

  const current = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(current);

  themeBtn.addEventListener('click', () => {
    const next =
      document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });
}

/* 2. Mobile Navigation Drawer */
const menuBtn = document.getElementById('menu-toggle');
const mobileDrawer = document.getElementById('mobile-drawer');
if (menuBtn && mobileDrawer) {
  const setMenu = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    mobileDrawer.hidden = !open;
  };

  menuBtn.addEventListener('click', () => {
    const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
    setMenu(!isOpen);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuBtn.focus();
    }
  });
}

/* 3. Smooth Staggered Scroll Reveals (skipped cleanly on reduced-motion) */
const REVEAL_SELECTORS = [
  '.reveal',
  '.featured-service',
  '.photo-card',
  '.diagram-stage',
  '.diagram-panel',
  '.about-stat-col',
  '.about-story-col',
  '.contact-finale-inner',
  '.ruled-stage',
  '.compare-panel',
  '.step-col',
  '.zigzag-row',
  '.pillar-card',
  '.faq-item',
  '.channel-row',
  '.contact-form',
  '.spec-entry',
  '.routing-card',
  '.sheet-item',
  '.field-card',
  '.portrait-frame',
  '.bio-content',
  '.contact-strip',
];

const revealTargets = Array.from(
  new Set(document.querySelectorAll(REVEAL_SELECTORS.join(',')))
);

if (revealTargets.length > 0) {
  revealTargets.forEach((el) => el.setAttribute('data-reveal', ''));

  if (!reducedMotion && 'IntersectionObserver' in window) {
    const showElement = (el, delayMs) => {
      el.style.setProperty('--reveal-delay', `${delayMs}ms`);
      requestAnimationFrame(() => {
        el.classList.add('is-visible');
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        let batchIndex = 0;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const delay = Math.min(batchIndex * 75, 300);
            showElement(entry.target, delay);
            io.unobserve(entry.target);
            batchIndex++;
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -48px 0px' }
    );

    const vh = window.innerHeight || 800;
    let initialIndex = 0;
    for (const el of revealTargets) {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.94 && rect.bottom > 0) {
        showElement(el, Math.min(initialIndex * 60, 240));
        initialIndex++;
      } else {
        io.observe(el);
      }
    }
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }
}

/* 4. Calm Interactive Clay Court Cross-Section Plate */
const diagramRoot = document.getElementById('schichtenaufbau');
if (diagramRoot) {
  const LAYERS = [
    {
      id: 'deckschicht',
      step: 'Schicht 1',
      name: 'Ziegelmehl Deckschicht',
      depth: 'Spielschicht',
      material: 'Feinkörniges Ziegelmehl',
      desc: 'Oberste Spielschicht für gleichmäßigen Ballabsprung und kontrolliertes Gleiten.',
      note: 'Wird im Rahmen der Frühjahrsüberholung abgetragen und frisch eingebaut.',
      baseY: -28,
    },
    {
      id: 'dynamisch',
      step: 'Schicht 2',
      name: 'Dynamische Schicht',
      depth: 'Bindeschicht',
      material: 'Ziegelbrechsand',
      desc: 'Bindet Feuchtigkeit, sorgt für Trittfestigkeit und leitet Niederschlag nach unten ab.',
      note: 'Trägt maßgeblich zu einem ebenen und angenehmen Spielgefühl bei.',
      baseY: -14,
    },
    {
      id: 'tragschicht',
      step: 'Schicht 3',
      name: 'Tragschicht',
      depth: 'Stabilität',
      material: 'Gebrochenes Mineralgemisch',
      desc: 'Sichert dauerhafte Ebenheit und leitet Sickerwasser zuverlässig in den Unterbau.',
      note: 'Stabile Basis für den gesamten Platzaufbau.',
      baseY: 0,
    },
    {
      id: 'filterschicht',
      step: 'Schicht 4',
      name: 'Filterschicht',
      depth: 'Frostschutz',
      material: 'Wasserdurchlässiger Kies',
      desc: 'Schützt vor Frosthebungen und verhindert das Aufsteigen feiner Bodenteilchen.',
      note: 'Erhält die Wasserdurchlässigkeit des Platzes langfristig.',
      baseY: 14,
    },
    {
      id: 'drainage',
      step: 'Schicht 5',
      name: 'Drainage',
      depth: 'Entwässerung',
      material: 'Dränrohre im Untergrund',
      desc: 'Führt Sickerwasser gezielt ab, damit der Platz nach Regen rasch abtrocknet.',
      note: 'Grundlage für verlässliche Bespielbarkeit während der gesamten Saison.',
      baseY: 28,
    },
  ];

  let activeIdx = 0;

  const svgGroups = diagramRoot.querySelectorAll('.layer-group');
  const tabs = diagramRoot.querySelectorAll('.layer-tab');

  const specDin = diagramRoot.querySelector('#spec-din');
  const specDepth = diagramRoot.querySelector('#spec-depth');
  const specName = diagramRoot.querySelector('#spec-name');
  const specMat = diagramRoot.querySelector('#spec-mat');
  const specDesc = diagramRoot.querySelector('#spec-desc');
  const specNote = diagramRoot.querySelector('#spec-note');

  const renderDiagram = () => {
    const active = LAYERS[activeIdx];

    svgGroups.forEach((group) => {
      const idx = Number(group.getAttribute('data-layer-index'));
      const isCurrent = idx === activeIdx;
      const offsetY = LAYERS[idx].baseY + (isCurrent ? -3 : 0);
      group.style.transform = `translateY(${offsetY}px)`;
      group.classList.toggle('is-active', isCurrent);
    });

    tabs.forEach((tab) => {
      const idx = Number(tab.getAttribute('data-layer-index'));
      tab.setAttribute('aria-selected', String(idx === activeIdx));
    });

    if (specDin) specDin.textContent = active.step;
    if (specDepth) specDepth.textContent = active.depth;
    if (specName) specName.textContent = active.name;
    if (specMat) specMat.textContent = active.material;
    if (specDesc) specDesc.textContent = active.desc;
    if (specNote) specNote.textContent = active.note;
  };

  svgGroups.forEach((group) => {
    const idx = Number(group.getAttribute('data-layer-index'));
    group.addEventListener('click', () => {
      activeIdx = idx;
      renderDiagram();
    });
    group.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activeIdx = idx;
        renderDiagram();
      }
    });
  });

  tabs.forEach((tab) => {
    const idx = Number(tab.getAttribute('data-layer-index'));
    tab.addEventListener('click', () => {
      activeIdx = idx;
      renderDiagram();
    });
  });

  renderDiagram();
}

/* 5. Projects Category Filter & Accessible Lightbox */
const filterBtns = document.querySelectorAll('.filter-btn');
const galleryItems = document.querySelectorAll('.sheet-item');
const lightbox = document.getElementById('lightbox');

if (filterBtns.length > 0 && galleryItems.length > 0) {
  let visibleList = Array.from(galleryItems);
  let activeLightboxIdx = -1;
  let lastTrigger = null;

  const applyFilter = (cat) => {
    filterBtns.forEach((b) => {
      b.setAttribute('aria-selected', String(b.dataset.filter === cat));
    });
    visibleList = [];
    galleryItems.forEach((item) => {
      const match = cat === 'alle' || item.dataset.category === cat;
      item.hidden = !match;
      if (match) {
        visibleList.push(item);
        item.classList.add('is-visible');
      }
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter || 'alle'));
  });

  if (lightbox) {
    const lbImg = lightbox.querySelector('#lb-img');
    const lbTitle = lightbox.querySelector('#lb-title');
    const lbText = lightbox.querySelector('#lb-text');
    const lbCat = lightbox.querySelector('#lb-cat');
    const lbClose = lightbox.querySelector('#lb-close');
    const lbPrev = lightbox.querySelector('#lb-prev');
    const lbNext = lightbox.querySelector('#lb-next');

    const showItem = (index) => {
      if (visibleList.length === 0) return;
      activeLightboxIdx = (index + visibleList.length) % visibleList.length;
      const card = visibleList[activeLightboxIdx];
      const img = card.querySelector('img');
      const title = card.querySelector('h2');
      const text = card.querySelector('p');
      const cat = card.querySelector('.sheet-cat');

      if (lbImg && img) {
        lbImg.src = img.src;
        lbImg.alt = img.alt;
      }
      if (lbTitle && title) lbTitle.textContent = title.textContent;
      if (lbText && text) lbText.textContent = text.textContent;
      if (lbCat && cat) lbCat.textContent = cat.textContent;
    };

    const closeLightbox = () => {
      lightbox.hidden = true;
      document.body.style.overflow = '';
      if (lastTrigger) lastTrigger.focus();
    };

    galleryItems.forEach((item) => {
      const trigger = item.querySelector('.sheet-trigger');
      if (!trigger) return;
      trigger.addEventListener('click', () => {
        const idx = visibleList.indexOf(item);
        if (idx === -1) return;
        lastTrigger = trigger;
        showItem(idx);
        lightbox.hidden = false;
        document.body.style.overflow = 'hidden';
        if (lbClose) lbClose.focus();
      });
    });

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', () => showItem(activeLightboxIdx - 1));
    if (lbNext) lbNext.addEventListener('click', () => showItem(activeLightboxIdx + 1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') showItem(activeLightboxIdx + 1);
      if (e.key === 'ArrowLeft') showItem(activeLightboxIdx - 1);
    });
  }
}

/* 6. Contact Form Handling & Subject Pre-Fill */
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  const subjectInput = contactForm.querySelector('#f-subject');
  const params = new URLSearchParams(window.location.search);
  const preTopic = params.get('thema');
  if (subjectInput && preTopic) {
    subjectInput.value = preTopic;
  }

  const alertBox = document.getElementById('form-alert');
  const doneBox = document.getElementById('form-done');
  const mailBtn = document.getElementById('done-mailto');
  const waBtn = document.getElementById('done-wa');
  const resetBtn = document.getElementById('done-reset');

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (alertBox) alertBox.hidden = true;

    const name = contactForm.querySelector('#f-name').value.trim();
    const phone = contactForm.querySelector('#f-phone').value.trim();
    const email = contactForm.querySelector('#f-email').value.trim();
    const subject = contactForm.querySelector('#f-subject').value.trim();
    const msg = contactForm.querySelector('#f-msg').value.trim();
    const consent = contactForm.querySelector('#f-consent').checked;

    if (!name || !phone || !email || !subject || !msg) {
      if (alertBox) {
        alertBox.textContent = 'Bitte füllen Sie alle Pflichtfelder aus.';
        alertBox.hidden = false;
      }
      return;
    }

    if (!consent) {
      if (alertBox) {
        alertBox.textContent = 'Bitte bestätigen Sie die Kenntnisnahme der Datenschutzerklärung.';
        alertBox.hidden = false;
      }
      return;
    }

    const bodyText =
      `Guten Tag Herr Elgadra,\n\n` +
      `Name: ${name}\n` +
      `Telefon: ${phone}\n` +
      `E-Mail: ${email}\n` +
      `Betreff: ${subject}\n\n` +
      `Nachricht:\n${msg}\n`;

    if (mailBtn) {
      mailBtn.href = `mailto:akram@elgadra-tennis.de?subject=${encodeURIComponent(
        `${subject}, ${name}`
      )}&body=${encodeURIComponent(bodyText)}`;
    }
    if (waBtn) {
      waBtn.href = `https://wa.me/491775596650?text=${encodeURIComponent(bodyText)}`;
    }

    contactForm.hidden = true;
    if (doneBox) doneBox.hidden = false;
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (doneBox) doneBox.hidden = true;
      contactForm.hidden = false;
    });
  }
}

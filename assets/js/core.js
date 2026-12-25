/* ═══════════════════════════════════════════════════════════════
   NOJAID.LY — SHARED CORE RUNTIME (Root-Relative Routing, Header,
   Footer, Theme, i18n, Typewriter, Modals, Lightbox, Toast,
   Lazy PDF Viewer, Contact Form)
   ═══════════════════════════════════════════════════════════════ */

(function () {
  const ROOT = window.PORTFOLIO_ROOT || './';
  const DATA = window.PORTFOLIO_DATA;
  const IS_HTTP = /^https?:$/i.test(window.location.protocol);

  /* Resolve asset files using root-relative URLs on HTTP/HTTPS (safe on nested routes) */
  function assetUrl(rel) {
    if (!rel) return '';
    if (/^(https?:|mailto:)/i.test(rel)) return rel;
    if (rel.startsWith('#')) return homeSectionUrl(rel.slice(1));
    const clean = rel.replace(/^\/+/, '');
    if (IS_HTTP) return '/' + clean;
    return ROOT + clean;
  }

  /* Resolve internal page links using root-relative URLs on HTTP/HTTPS */
  function pageUrl(rel = '') {
    const clean = rel.replace(/^\/+/, '');
    if (IS_HTTP) return '/' + clean;
    return ROOT + clean;
  }

  /* Always point section navigation to the homepage when on nested pages */
  function homeSectionUrl(id) {
    const isHome = (document.body.dataset.page || 'home') === 'home';
    const clean = String(id || '').replace(/^#/, '');
    if (isHome) return clean ? `#${clean}` : '#hero';
    if (IS_HTTP) return clean ? `/#${clean}` : '/';
    return clean ? `${ROOT}index.html#${clean}` : `${ROOT}index.html`;
  }

  function resolveKey(key, obj) {
    return key.split('.').reduce((acc, part) => (acc != null ? acc[part] : undefined), obj);
  }

  function getLang() {
    try {
      const saved = localStorage.getItem('lang');
      return saved === 'ar' || saved === 'en' ? saved : 'en';
    } catch {
      return 'en';
    }
  }

  function getTheme() {
    try {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {}
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('theme', theme);
    } catch {}
  }

  function toggleTheme() {
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    document.body.classList.add('theme-transitioning');
    applyTheme(next);
    setTimeout(() => document.body.classList.remove('theme-transitioning'), 260);
  }

  function applyLang(lang) {
    if (!DATA || !DATA.ui[lang]) return;
    try {
      localStorage.setItem('lang', lang);
    } catch {}

    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';

    const dict = DATA.ui[lang];
    document.querySelectorAll('[data-i18n], [data-i18n-placeholder], [data-i18n-aria]').forEach((el) => {
      if (el.dataset.i18n) {
        const val = resolveKey(el.dataset.i18n, dict);
        if (typeof val === 'string') el.textContent = val;
      }
      if (el.dataset.i18nPlaceholder) {
        const val = resolveKey(el.dataset.i18nPlaceholder, dict);
        if (typeof val === 'string') el.placeholder = val;
      }
      if (el.dataset.i18nAria) {
        const val = resolveKey(el.dataset.i18nAria, dict);
        if (typeof val === 'string') el.setAttribute('aria-label', val);
      }
    });

    window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang } }));
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function pick(val, lang) {
    if (val && typeof val === 'object' && ('en' in val || 'ar' in val)) {
      return val[lang] ?? val.en ?? val.ar ?? '';
    }
    return val ?? '';
  }

  /* ───── Toast ───── */
  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById('siteToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'siteToast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('visible'), 3600);
  }

  /* ───── Smooth Unicode-Safe Typewriter ───── */
  let typewriterTimer = null;
  let typewriterToken = 0;

  function splitGraphemes(text) {
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
      return Array.from(seg.segment(text), (s) => s.segment);
    }
    return Array.from(text);
  }

  function startTypewriter(el, fullText) {
    if (typewriterTimer) {
      clearTimeout(typewriterTimer);
      typewriterTimer = null;
    }
    const myToken = ++typewriterToken;
    if (!el) return;

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      el.textContent = fullText;
      el.classList.add('is-static');
      return;
    }

    el.classList.remove('is-static');
    const graphemes = splitGraphemes(fullText);
    let idx = 0;
    let deleting = false;
    el.textContent = '';

    const tick = () => {
      if (myToken !== typewriterToken || !el.isConnected) return;
      if (!deleting) {
        idx++;
        el.textContent = graphemes.slice(0, idx).join('');
        if (idx >= graphemes.length) {
          deleting = true;
          typewriterTimer = setTimeout(tick, 2200);
          return;
        }
        typewriterTimer = setTimeout(tick, 82);
      } else {
        idx--;
        el.textContent = graphemes.slice(0, idx).join('');
        if (idx <= 0) {
          deleting = false;
          typewriterTimer = setTimeout(tick, 450);
          return;
        }
        typewriterTimer = setTimeout(tick, 44);
      }
    };

    typewriterTimer = setTimeout(tick, 220);
  }

  /* ───── Shared Header & Footer Renderer ───── */
  function renderShell() {
    const lang = getLang();
    const t = DATA.ui[lang];
    const pageType = document.body.dataset.page || 'home';
    const isHome = pageType === 'home';
    const homeHref = isHome ? '#hero' : pageUrl('');
    const sec = (id) => homeSectionUrl(id);
    const isKnowledge = ['research', 'graduation', 'book'].includes(pageType);

    const headerMount = document.getElementById('siteHeader');
    if (headerMount) {
      headerMount.className = 'main-header';
      headerMount.innerHTML = `
        <a href="#mainContent" class="skip-link">${esc(t.skipToContent)}</a>
        <div class="header-inner">
          <div class="header-left">
            <button type="button" class="mobile-menu-btn" id="mobileMenuBtn" aria-label="${esc(t.a11y.toggleMenu)}" aria-expanded="false" aria-controls="mainNav">
              <span class="bar"></span>
              <span class="bar"></span>
              <span class="bar"></span>
            </button>
            <a href="${homeHref}" class="logo" aria-label="N0JAID Home">N<span class="logo-accent">0</span>JAID</a>
          </div>

          <nav class="main-nav" id="mainNav" aria-label="${lang === 'ar' ? 'التنقل الرئيسي' : 'Primary navigation'}">
            <a href="${homeHref}" class="${isHome ? 'active' : ''}">${esc(t.nav.home)}</a>
            <a href="${sec('about')}">${esc(t.nav.about)}</a>
            <a href="${sec('skills')}">${esc(t.nav.skills)}</a>
            <a href="${sec('projects')}" class="${pageType === 'project' ? 'active' : ''}">${esc(t.nav.projects)}</a>

            <div class="nav-dropdown" id="knowledgeDropdown">
              <button type="button" class="nav-dropdown-trigger ${isKnowledge ? 'active' : ''}" id="knowledgeTrigger" aria-expanded="false" aria-haspopup="true">
                <span>${esc(t.nav.knowledge)}</span>
                <i class="fa-solid fa-chevron-down chevron" aria-hidden="true"></i>
              </button>
              <div class="nav-dropdown-menu" role="menu">
                <a href="${sec('research')}" class="${pageType === 'research' ? 'active' : ''}" role="menuitem">
                  <i class="fa-solid fa-file-lines" aria-hidden="true"></i>
                  <span><strong>${esc(t.nav.research)}</strong><small>${esc(t.nav.researchSub)}</small></span>
                </a>
                <a href="${pageUrl('graduation/libyan-smart-meter/')}" class="${pageType === 'graduation' ? 'active' : ''}" role="menuitem">
                  <i class="fa-solid fa-graduation-cap" aria-hidden="true"></i>
                  <span><strong>${esc(t.nav.graduation)}</strong><small>${esc(t.nav.graduationSub)}</small></span>
                </a>
                <a href="${pageUrl('books/the-road-to-the-beginning-flutter/')}" class="${pageType === 'book' ? 'active' : ''}" role="menuitem">
                  <i class="fa-solid fa-book-open" aria-hidden="true"></i>
                  <span><strong>${esc(t.nav.books)}</strong><small>${esc(t.nav.booksSub)}</small></span>
                </a>
              </div>
            </div>

            <a href="${sec('education')}">${esc(t.nav.education)}</a>
            <a href="${sec('contact')}">${esc(t.nav.contact)}</a>
          </nav>

          <div class="header-actions">
            <div class="lang-dropdown" id="langDropdown">
              <button type="button" class="lang-switch-btn" id="langSwitchBtn" aria-label="${esc(t.a11y.switchLang)}" aria-expanded="false">
                <i class="fa-solid fa-globe" aria-hidden="true"></i>
                <span class="ltr-inline">${lang === 'ar' ? 'AR' : 'EN'}</span>
                <i class="fa-solid fa-chevron-down" style="font-size:0.68rem" aria-hidden="true"></i>
              </button>
              <div class="lang-menu" role="menu">
                <button type="button" class="lang-option ${lang === 'en' ? 'is-active' : ''}" data-lang="en" role="menuitem">
                  <span>English</span>${lang === 'en' ? '<i class="fa-solid fa-check" aria-hidden="true"></i>' : ''}
                </button>
                <button type="button" class="lang-option ${lang === 'ar' ? 'is-active' : ''}" data-lang="ar" role="menuitem">
                  <span>العربية</span>${lang === 'ar' ? '<i class="fa-solid fa-check" aria-hidden="true"></i>' : ''}
                </button>
              </div>
            </div>

            <button type="button" class="theme-toggle-btn" id="themeToggleBtn" aria-label="${esc(t.a11y.toggleTheme)}">
              <i class="fa-regular fa-moon theme-icon-moon" aria-hidden="true"></i>
              <i class="fa-solid fa-sun theme-icon-sun" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      `;
      bindHeaderEvents(isHome);
    }

    const footerMount = document.getElementById('siteFooter');
    if (footerMount) {
      const year = new Date().getFullYear();
      footerMount.className = 'main-footer';
      footerMount.innerHTML = `
        <div class="footer-inner">
          <div class="footer-brand">
            <a href="${homeHref}" class="footer-logo">N<span class="footer-logo-accent">0</span>JAID</a>
            <p>${esc(t.footer.description)}</p>
          </div>
          <div class="footer-col">
            <h4>${esc(t.footer.navTitle)}</h4>
            <ul>
              <li><a href="${homeHref}">${esc(t.nav.home)}</a></li>
              <li><a href="${sec('about')}">${esc(t.nav.about)}</a></li>
              <li><a href="${sec('skills')}">${esc(t.nav.skills)}</a></li>
              <li><a href="${sec('projects')}">${esc(t.nav.projects)}</a></li>
              <li><a href="${sec('education')}">${esc(t.nav.education)}</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>${esc(t.footer.knowledgeTitle)}</h4>
            <ul>
              <li><a href="${sec('research')}">${esc(t.nav.research)}</a></li>
              <li><a href="${pageUrl('graduation/libyan-smart-meter/')}">${esc(t.nav.graduation)}</a></li>
              <li><a href="${pageUrl('books/the-road-to-the-beginning-flutter/')}">${esc(t.nav.books)}</a></li>
              <li><a href="${assetUrl(DATA.site.cvPdf)}" target="_blank" rel="noopener">${esc(t.hero.cvBtn)}</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>${esc(t.footer.contactTitle)}</h4>
            <ul>
              <li><a href="mailto:${DATA.site.email}"><i class="fa-solid fa-envelope" aria-hidden="true"></i><span>${esc(t.social.email)}</span></a></li>
              <li><a href="${DATA.site.telegram}" target="_blank" rel="noopener noreferrer"><i class="fa-brands fa-telegram" aria-hidden="true"></i><span>${esc(t.social.telegram)}</span></a></li>
              <li><a href="${DATA.site.github}" target="_blank" rel="noopener noreferrer"><i class="fa-brands fa-github" aria-hidden="true"></i><span>${esc(t.social.github)}</span></a></li>
              <li><a href="${DATA.site.linkedin}" target="_blank" rel="noopener noreferrer"><i class="fa-brands fa-linkedin" aria-hidden="true"></i><span>${esc(t.social.linkedin)}</span></a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <p class="footer-credit-author">${esc(t.footer.developedLine)}</p>
          <p class="footer-credit-copy"><span class="ltr-inline">© ${year}</span> ${esc(t.footer.rightsLine)}</p>
        </div>
      `;
    }

    let btt = document.getElementById('backToTopBtn');
    if (!btt) {
      btt = document.createElement('button');
      btt.id = 'backToTopBtn';
      btt.type = 'button';
      btt.className = 'back-to-top';
      btt.innerHTML = '<i class="fa-solid fa-chevron-up" aria-hidden="true"></i>';
      btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
      document.body.appendChild(btt);
    }
    btt.setAttribute('aria-label', t.a11y.backToTop);
  }

  let docListenersBound = false;
  let lastScrollY = 0;
  let scrollTicking = false;
  let suppressHeaderHideUntil = 0;

  function suppressHeaderHide(ms = 900) {
    suppressHeaderHideUntil = Date.now() + ms;
    const h = document.getElementById('siteHeader');
    if (h) h.classList.remove('is-hidden');
  }

  function bindHeaderEvents(isHome) {
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const nav = document.getElementById('mainNav');
    const knowWrap = document.getElementById('knowledgeDropdown');
    const knowTrig = document.getElementById('knowledgeTrigger');
    const langWrap = document.getElementById('langDropdown');
    const langBtn = document.getElementById('langSwitchBtn');
    const themeBtn = document.getElementById('themeToggleBtn');

    if (mobileBtn && nav) {
      mobileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = nav.classList.toggle('open');
        mobileBtn.classList.toggle('open', open);
        mobileBtn.setAttribute('aria-expanded', String(open));
        suppressHeaderHide(600);
      });
      nav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          nav.classList.remove('open');
          mobileBtn.classList.remove('open');
          mobileBtn.setAttribute('aria-expanded', 'false');
          suppressHeaderHide(1100);
        });
      });
    }

    if (knowTrig && knowWrap) {
      knowTrig.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = knowWrap.classList.toggle('open');
        knowTrig.setAttribute('aria-expanded', String(open));
        if (langWrap) {
          langWrap.classList.remove('active');
          if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    if (langBtn && langWrap) {
      langBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = langWrap.classList.toggle('active');
        langBtn.setAttribute('aria-expanded', String(open));
        if (knowWrap) {
          knowWrap.classList.remove('open');
          if (knowTrig) knowTrig.setAttribute('aria-expanded', 'false');
        }
      });
      langWrap.querySelectorAll('.lang-option').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = btn.dataset.lang;
          langWrap.classList.remove('active');
          if (next !== getLang()) applyLang(next);
        });
      });
    }

    if (themeBtn) {
      themeBtn.addEventListener('click', toggleTheme);
    }

    // Keep header visible whenever focus enters it via keyboard
    const headerEl = document.getElementById('siteHeader');
    if (headerEl) {
      headerEl.addEventListener('focusin', () => headerEl.classList.remove('is-hidden'));
    }

    if (!docListenersBound) {
      docListenersBound = true;
      lastScrollY = window.scrollY || 0;

      document.addEventListener('click', () => {
        const kw = document.getElementById('knowledgeDropdown');
        const lw = document.getElementById('langDropdown');
        const kt = document.getElementById('knowledgeTrigger');
        const lb = document.getElementById('langSwitchBtn');
        if (kw) {
          kw.classList.remove('open');
          if (kt) kt.setAttribute('aria-expanded', 'false');
        }
        if (lw) {
          lw.classList.remove('active');
          if (lb) lb.setAttribute('aria-expanded', 'false');
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          const navEl = document.getElementById('mainNav');
          const mBtn = document.getElementById('mobileMenuBtn');
          if (navEl && navEl.classList.contains('open')) {
            navEl.classList.remove('open');
            if (mBtn) {
              mBtn.classList.remove('open');
              mBtn.setAttribute('aria-expanded', 'false');
            }
          }
          const kw = document.getElementById('knowledgeDropdown');
          if (kw) kw.classList.remove('open');
          const lw = document.getElementById('langDropdown');
          if (lw) lw.classList.remove('active');
          closeModal();
          closeLightbox();
          document.querySelectorAll('.pdf-viewer.is-fullscreen').forEach((v) => v.classList.remove('is-fullscreen'));
        }
      });

      const handleScrollFrame = () => {
        scrollTicking = false;
        const y = window.scrollY || 0;
        const h = document.getElementById('siteHeader');
        const btt = document.getElementById('backToTopBtn');
        const scrollInd = document.getElementById('heroScrollIndicator');

        if (h) {
          h.classList.toggle('scrolled', y > 12);

          const navOpen = !!document.querySelector('#mainNav.open');
          const dropdownOpen = !!document.querySelector('#knowledgeDropdown.open, #langDropdown.active');
          const focusInside = h.contains(document.activeElement) && document.activeElement !== document.body;

          if (y <= 80 || navOpen || dropdownOpen || focusInside || Date.now() < suppressHeaderHideUntil) {
            h.classList.remove('is-hidden');
          } else {
            const delta = y - lastScrollY;
            if (delta > 6) {
              h.classList.add('is-hidden');
            } else if (delta < -6) {
              h.classList.remove('is-hidden');
            }
          }
        }

        if (btt) btt.classList.toggle('visible', y > 400);
        if (scrollInd) scrollInd.classList.toggle('is-faded', y > 90);
        if (isHome) updateScrollSpy();

        if (Math.abs(y - lastScrollY) > 4 || y <= 80) {
          lastScrollY = Math.max(0, y);
        }
      };

      window.addEventListener(
        'scroll',
        () => {
          if (!scrollTicking) {
            scrollTicking = true;
            window.requestAnimationFrame(handleScrollFrame);
          }
        },
        { passive: true }
      );
    }
  }

  function updateScrollSpy() {
    const nav = document.getElementById('mainNav');
    if (!nav) return;
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const y = window.scrollY + 120;
    let current = 'hero';
    for (const s of sections) {
      if (y >= s.offsetTop) current = s.id;
    }
    nav.querySelectorAll(':scope > a').forEach((a) => {
      const href = a.getAttribute('href') || '';
      const active =
        href === `#${current}` ||
        (current === 'collaboration' && href === '#contact') ||
        (current === 'hero' && href === '#hero');
      a.classList.toggle('active', active);
    });
    const kt = document.getElementById('knowledgeTrigger');
    if (kt) kt.classList.toggle('active', current === 'research' || current === 'books');
  }

  /* ───── Scroll Reveal ───── */
  function initReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('active'));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
    );
    els.forEach((el) => obs.observe(el));
  }

  /* ───── Summary Modal ───── */
  function openModal({ title, bodyHtml, footerHtml }) {
    let backdrop = document.getElementById('siteModal');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'siteModal';
      backdrop.className = 'modal-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal();
      });
      document.body.appendChild(backdrop);
    }
    const t = DATA.ui[getLang()];
    backdrop.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-header">
          <h3>${title}</h3>
          <button type="button" class="modal-close" aria-label="${esc(t.a11y.closeModal)}">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        <div class="modal-footer">${footerHtml || ''}</div>
      </div>
    `;
    backdrop.querySelector('.modal-close').addEventListener('click', closeModal);
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const backdrop = document.getElementById('siteModal');
    if (backdrop && backdrop.classList.contains('open')) {
      backdrop.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  /* ───── Image Lightbox ───── */
  function openLightbox(src, caption) {
    let lb = document.getElementById('siteLightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.id = 'siteLightbox';
      lb.className = 'lightbox-backdrop';
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.addEventListener('click', (e) => {
        if (e.target === lb) closeLightbox();
      });
      document.body.appendChild(lb);
    }
    const t = DATA.ui[getLang()];
    lb.innerHTML = `
      <button type="button" class="lightbox-close" aria-label="${esc(t.a11y.closeLightbox)}">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
      <div class="lightbox-inner">
        <img src="${esc(src)}" alt="${esc(caption || '')}" />
        ${caption ? `<p class="lightbox-caption">${esc(caption)}</p>` : ''}
      </div>
    `;
    lb.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    const lb = document.getElementById('siteLightbox');
    if (lb && lb.classList.contains('open')) {
      lb.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  /* ───── Lazy PDF Viewer Component ───── */
  function buildPdfViewerHtml({ pdfPath, title, pages, sizeLabel, idPrefix = 'pdf' }) {
    const lang = getLang();
    const d = DATA.ui[lang].detail;
    const url = assetUrl(pdfPath);
    return `
      <div class="pdf-viewer" id="${idPrefix}Viewer" data-pdf-url="${esc(url)}">
        <div class="pdf-toolbar">
          <div class="pdf-toolbar-info">
            <i class="fa-regular fa-file-pdf" aria-hidden="true"></i>
            <span>${esc(title)} · <span class="ltr-inline">${pages} ${esc(DATA.ui[lang].research.pagesLabel)} (${esc(sizeLabel)})</span></span>
          </div>
          <div class="pdf-toolbar-actions">
            <button type="button" class="pdf-control-btn" data-pdf-action="zoom-out" title="${esc(d.pdfZoomOut)}" aria-label="${esc(d.pdfZoomOut)}"><i class="fa-solid fa-magnifying-glass-minus" aria-hidden="true"></i></button>
            <button type="button" class="pdf-control-btn" data-pdf-action="zoom-reset" title="${esc(d.pdfZoomReset)}" aria-label="${esc(d.pdfZoomReset)}"><span class="ltr-inline" data-zoom-label>100%</span></button>
            <button type="button" class="pdf-control-btn" data-pdf-action="zoom-in" title="${esc(d.pdfZoomIn)}" aria-label="${esc(d.pdfZoomIn)}"><i class="fa-solid fa-magnifying-glass-plus" aria-hidden="true"></i></button>
            <button type="button" class="pdf-control-btn" data-pdf-action="fullscreen" title="${esc(d.pdfFullscreen)}" aria-label="${esc(d.pdfFullscreen)}"><i class="fa-solid fa-expand" aria-hidden="true"></i></button>
            <a href="${esc(url)}" target="_blank" rel="noopener" class="pdf-control-btn"><i class="fa-solid fa-up-right-from-square" aria-hidden="true"></i><span>${esc(d.pdfOpenTab)}</span></a>
            <a href="${esc(url)}" download class="pdf-control-btn"><i class="fa-solid fa-download" aria-hidden="true"></i><span>${esc(d.pdfDownload)}</span></a>
          </div>
        </div>
        <div class="pdf-stage" data-pdf-stage>
          <div class="pdf-placeholder" data-pdf-placeholder>
            <i class="fa-regular fa-file-pdf" aria-hidden="true"></i>
            <h3>${esc(d.fullPdfReader)}</h3>
            <p>${esc(d.pdfLazyHint)}</p>
            <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;">
              <button type="button" class="btn btn-primary" data-pdf-action="load"><i class="fa-solid fa-eye" aria-hidden="true"></i><span>${esc(d.pdfLoadBtn)}</span></button>
              <a href="${esc(url)}" download class="btn btn-secondary"><i class="fa-solid fa-download" aria-hidden="true"></i><span>${esc(d.pdfDownload)}</span></a>
            </div>
          </div>
        </div>
        <div class="pdf-mobile-fallback">
          <i class="fa-solid fa-circle-info" aria-hidden="true"></i> ${esc(d.pdfMobileHint)}
        </div>
      </div>
    `;
  }

  function bindPdfViewers(scope = document) {
    scope.querySelectorAll('.pdf-viewer').forEach((viewer) => {
      if (viewer.dataset.bound === '1') return;
      viewer.dataset.bound = '1';
      const url = viewer.dataset.pdfUrl;
      const stage = viewer.querySelector('[data-pdf-stage]');
      const zoomLabel = viewer.querySelector('[data-zoom-label]');
      let zoom = 1;
      let loaded = false;

      const updateZoom = () => {
        const frame = viewer.querySelector('.pdf-frame');
        if (zoomLabel) zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
        if (frame) {
          frame.style.width = `${Math.round(zoom * 100)}%`;
          frame.style.minWidth = zoom > 1 ? `${Math.round(zoom * 100)}%` : '100%';
        }
      };

      const loadPdf = async () => {
        if (loaded) return;
        const lang = getLang();
        const d = DATA.ui[lang].detail;
        stage.innerHTML = `<div class="pdf-placeholder"><span class="spinner" aria-hidden="true"></span><p>${esc(d.pdfLoading)}</p></div>`;
        try {
          if (location.protocol.startsWith('http')) {
            const res = await fetch(url, { method: 'HEAD' });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
          }
          loaded = true;
          stage.innerHTML = `<iframe class="pdf-frame" src="${esc(url)}#view=FitH" title="${esc(d.fullPdfReader)}" loading="lazy"></iframe>`;
          updateZoom();
        } catch {
          stage.innerHTML = `
            <div class="pdf-placeholder">
              <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
              <h3>${esc(d.pdfUnavailableTitle)}</h3>
              <p>${esc(d.pdfUnavailableDesc)}</p>
              <a href="${esc(url)}" target="_blank" rel="noopener" class="btn btn-secondary"><i class="fa-solid fa-up-right-from-square" aria-hidden="true"></i><span>${esc(d.pdfOpenTab)}</span></a>
            </div>`;
        }
      };

      viewer.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pdf-action]');
        if (!btn) return;
        e.stopPropagation();
        const action = btn.dataset.pdfAction;
        if (action === 'load') loadPdf();
        else if (action === 'zoom-in') {
          if (!loaded) loadPdf();
          zoom = Math.min(2.0, +(zoom + 0.2).toFixed(2));
          updateZoom();
        } else if (action === 'zoom-out') {
          zoom = Math.max(0.8, +(zoom - 0.2).toFixed(2));
          updateZoom();
        } else if (action === 'zoom-reset') {
          zoom = 1;
          updateZoom();
        } else if (action === 'fullscreen') {
          const fs = viewer.classList.toggle('is-fullscreen');
          const icon = btn.querySelector('i');
          if (icon) icon.className = fs ? 'fa-solid fa-compress' : 'fa-solid fa-expand';
          if (fs && !loaded) loadPdf();
        }
      });
    });
  }

  /* ───── Contact Form Handler (Truthful, Provider-Clean, No Duplicates) ───── */
  function bindContactForm(form) {
    if (!form) return;
    const nameInput = form.querySelector('input[name="fullname"]');
    const emailInput = form.querySelector('input[name="email"]');
    const phoneInput = form.querySelector('input[name="phone"]');
    const subjectInput = form.querySelector('input[name="subject"]');
    const messageInput = form.querySelector('textarea[name="message"]');
    const sendBtn = form.querySelector('.send-btn');
    const formMsg = form.querySelector('.form-message');
    let isSubmitting = false;

    const applyPhoneDirection = () => {
      if (!phoneInput) return;
      const lang = getLang();
      phoneInput.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
      phoneInput.style.textAlign = lang === 'ar' ? 'right' : 'left';
    };
    applyPhoneDirection();

    const rules = [
      {
        input: nameInput,
        err: form.querySelector('#fullnameError'),
        check: (v) => {
          const t = v.trim();
          if (!t) return 'required';
          const words = t.split(/\s+/).filter((w) => w.length >= 2);
          return words.length < 2 ? 'nameInvalid' : null;
        },
      },
      {
        input: emailInput,
        err: form.querySelector('#emailError'),
        check: (v) => {
          const t = v.trim();
          if (!t) return 'required';
          return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(t) ? null : 'emailInvalid';
        },
      },
      {
        input: phoneInput,
        err: form.querySelector('#phoneError'),
        check: (v) => {
          const t = v.trim();
          if (!t) return null; // Optional
          const norm = t.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
          const digits = norm.replace(/\D/g, '');
          return digits.length >= 8 && digits.length <= 15 ? null : 'phoneInvalid';
        },
      },
      {
        input: subjectInput,
        err: form.querySelector('#subjectError'),
        check: (v) => {
          const t = v.trim();
          if (!t) return 'required';
          return t.length < 4 ? 'subjectTooShort' : null;
        },
      },
      {
        input: messageInput,
        err: form.querySelector('#messageError'),
        check: (v) => {
          const t = v.trim();
          if (!t) return 'required';
          return t.length < 10 ? 'messageTooShort' : null;
        },
      },
    ];

    const validateOne = (item) => {
      if (!item.input) return true;
      const vt = DATA.ui[getLang()].contact.form.validation;
      const code = item.check(item.input.value);
      if (code) {
        item.input.classList.add('is-invalid');
        item.input.classList.remove('is-valid');
        if (item.err) {
          item.err.textContent = vt[code];
          item.err.classList.add('visible');
        }
        return false;
      }
      item.input.classList.remove('is-invalid');
      if (item.input.value.trim()) item.input.classList.add('is-valid');
      else item.input.classList.remove('is-valid');
      if (item.err) {
        item.err.textContent = '';
        item.err.classList.remove('visible');
      }
      return true;
    };

    rules.forEach((r) => {
      if (!r.input) return;
      r.input.addEventListener('blur', () => validateOne(r));
      r.input.addEventListener('input', () => {
        if (r.input.classList.contains('is-invalid') || r.input.classList.contains('is-valid')) {
          validateOne(r);
        }
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      let ok = true;
      let firstBad = null;
      rules.forEach((r) => {
        if (!validateOne(r)) {
          ok = false;
          if (!firstBad) firstBad = r.input;
        }
      });
      if (!ok) {
        if (firstBad) firstBad.focus();
        return;
      }

      isSubmitting = true;
      const ft = DATA.ui[getLang()].contact.form;
      formMsg.className = 'form-message';
      formMsg.textContent = '';
      sendBtn.disabled = true;
      sendBtn.innerHTML = `<span class="spinner" aria-hidden="true"></span><span>${esc(ft.sendingBtn)}</span>`;

      const portfolioUrl = DATA.site.url;
      const payload = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput ? phoneInput.value.trim() : '',
        subject: subjectInput.value.trim(),
        message: messageInput.value.trim(),
        portfolio_url: portfolioUrl,
        _url: portfolioUrl,
        _next: portfolioUrl,
        _subject: `New Portfolio Message: ${subjectInput.value.trim()} (${nameInput.value.trim()})`,
        _template: 'table',
        _captcha: 'false',
      };

      const mailtoHref = `mailto:${DATA.site.email}?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(`From: ${payload.name} <${payload.email}>\nPhone: ${payload.phone || '-'}\n\n${payload.message}`)}`;

      try {
        const res = await fetch(`https://formsubmit.co/ajax/${DATA.site.email}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          referrerPolicy: 'unsafe-url',
          body: JSON.stringify(payload),
        });
        const json = await res.json().catch(() => null);
        // Only show success when endpoint explicitly confirms success
        if (res.ok && (json?.success === true || json?.success === 'true')) {
          formMsg.className = 'form-message success';
          formMsg.textContent = ft.successMsg;
          form.reset();
          applyPhoneDirection();
          rules.forEach((r) => r.input && r.input.classList.remove('is-valid', 'is-invalid'));
          showToast(ft.successMsg);
        } else {
          throw new Error('Submission not confirmed');
        }
      } catch {
        formMsg.className = 'form-message error';
        formMsg.innerHTML = `${esc(ft.errorMsg)} <a href="${mailtoHref}">${esc(ft.mailtoFallback)} (<span class="ltr-inline">${DATA.site.email}</span>)</a>`;
      } finally {
        isSubmitting = false;
        sendBtn.disabled = false;
        sendBtn.textContent = ft.sendBtn;
      }
    });
  }

  /* ───── Public API ───── */
  window.PortfolioCore = {
    assetUrl,
    pageUrl,
    homeSectionUrl,
    getLang,
    getTheme,
    applyLang,
    applyTheme,
    toggleTheme,
    startTypewriter,
    esc,
    pick,
    showToast,
    renderShell,
    initReveal,
    openModal,
    closeModal,
    openLightbox,
    buildPdfViewerHtml,
    bindPdfViewers,
    bindContactForm,
  };

  applyTheme(getTheme());
  document.documentElement.lang = getLang();
  document.documentElement.dir = getLang() === 'ar' ? 'rtl' : 'ltr';
})();

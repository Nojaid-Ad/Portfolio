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
      return saved === 'ar' || saved === 'en' ? saved : 'ar';
    } catch {
      return 'ar';
    }
  }

  function getTheme() {
    try {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {}
    return 'light';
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
            <button type="button" class="mobile-menu-btn" id="mobileMenuBtn" aria-label="${esc(t.a11y.toggleMenu)}" aria-expanded="false" aria-controls="mobileDrawer">
              <svg class="icon-menu" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
              <svg class="icon-close" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
            <a href="${homeHref}" class="logo" aria-label="N0JAID Home">N<span class="logo-accent">0</span>JAID</a>
          </div>

          <nav class="main-nav" id="mainNav" aria-label="${lang === 'ar' ? 'التنقل الرئيسي' : 'Primary navigation'}">
            <div class="drawer-links">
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
            </div>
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
      renderMobileDrawer({ lang, t, pageType, isHome, homeHref, sec, isKnowledge });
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
          <div class="footer-col footer-col-nav">
            <h4>${esc(t.footer.navTitle)}</h4>
            <ul>
              <li><a href="${homeHref}">${esc(t.nav.home)}</a></li>
              <li><a href="${sec('about')}">${esc(t.nav.about)}</a></li>
              <li><a href="${sec('skills')}">${esc(t.nav.skills)}</a></li>
              <li><a href="${sec('projects')}">${esc(t.nav.projects)}</a></li>
              <li><a href="${sec('education')}">${esc(t.nav.education)}</a></li>
            </ul>
          </div>
          <div class="footer-col footer-col-knowledge">
            <h4>${esc(t.footer.knowledgeTitle)}</h4>
            <ul>
              <li><a href="${sec('research')}">${esc(t.nav.research)}</a></li>
              <li><a href="${pageUrl('graduation/libyan-smart-meter/')}">${esc(t.nav.graduation)}</a></li>
              <li><a href="${pageUrl('books/the-road-to-the-beginning-flutter/')}">${esc(t.nav.books)}</a></li>
              <li><a href="${assetUrl(DATA.site.cvPdf)}" target="_blank" rel="noopener">${esc(t.hero.cvBtn)}</a></li>
            </ul>
          </div>
          <div class="footer-col footer-col-contact">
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

  function ensureDrawerBackdrop() {
    let bd = document.getElementById('drawerBackdrop');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'drawerBackdrop';
      bd.className = 'drawer-backdrop';
      bd.setAttribute('aria-hidden', 'true');
      bd.addEventListener('click', (e) => {
        if (e.target === bd) setDrawerOpen(false, true);
      });
      document.body.appendChild(bd);
    }
    return bd;
  }

  function renderMobileDrawer({ lang, t, pageType, isHome, homeHref, sec, isKnowledge }) {
    const bd = ensureDrawerBackdrop();
    let drawer = document.getElementById('mobileDrawer');
    const wasOpen = !!(drawer && drawer.classList.contains('open'));
    if (!drawer) {
      drawer = document.createElement('aside');
      drawer.id = 'mobileDrawer';
      drawer.className = 'mobile-drawer';
      drawer.setAttribute('role', 'dialog');
      drawer.setAttribute('aria-modal', 'true');
      drawer.setAttribute('aria-hidden', 'true');
      drawer.inert = true;
      // Stop any inside interaction from bubbling to backdrop/document handlers
      drawer.addEventListener('click', (e) => e.stopPropagation());
      bd.insertAdjacentElement('afterend', drawer);
    }
    drawer.setAttribute('aria-label', lang === 'ar' ? 'قائمة التنقل' : 'Navigation menu');

    drawer.innerHTML = `
      <div class="drawer-header">
        <a href="${homeHref}" class="logo" aria-label="N0JAID Home">N<span class="logo-accent">0</span>JAID</a>
        <button type="button" class="drawer-close-btn" id="drawerCloseBtn" aria-label="${esc(t.a11y.closeMenu)}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>

      <nav class="drawer-nav" aria-label="${lang === 'ar' ? 'التنقل الرئيسي للجوال' : 'Mobile navigation'}">
        <a href="${homeHref}" class="drawer-item ${isHome ? 'active' : ''}" data-drawer-link>
          <i class="fa-solid fa-house" aria-hidden="true"></i>
          <span>${esc(t.nav.home)}</span>
        </a>
        <a href="${sec('about')}" class="drawer-item" data-drawer-link>
          <i class="fa-solid fa-user" aria-hidden="true"></i>
          <span>${esc(t.nav.about)}</span>
        </a>
        <a href="${sec('skills')}" class="drawer-item" data-drawer-link>
          <i class="fa-solid fa-sitemap" aria-hidden="true"></i>
          <span>${esc(t.nav.skills)}</span>
        </a>
        <a href="${sec('projects')}" class="drawer-item ${pageType === 'project' ? 'active' : ''}" data-drawer-link>
          <i class="fa-solid fa-code" aria-hidden="true"></i>
          <span>${esc(t.nav.projects)}</span>
        </a>

        <div class="drawer-accordion ${isKnowledge ? 'open' : ''}" id="drawerKnowledgeAccordion">
          <button type="button" class="drawer-item drawer-accordion-trigger ${isKnowledge ? 'active' : ''}" id="drawerKnowledgeTrigger" aria-expanded="${isKnowledge ? 'true' : 'false'}" aria-controls="drawerKnowledgePanel">
            <span class="drawer-item-main">
              <i class="fa-solid fa-book-open" aria-hidden="true"></i>
              <span>${esc(t.nav.knowledge)}</span>
            </span>
            <i class="fa-solid fa-chevron-down chevron" aria-hidden="true"></i>
          </button>
          <div class="drawer-accordion-panel" id="drawerKnowledgePanel">
            <a href="${sec('research')}" class="drawer-subitem ${pageType === 'research' ? 'active' : ''}" data-drawer-link>
              <i class="fa-solid fa-file-lines" aria-hidden="true"></i>
              <span><strong>${esc(t.nav.research)}</strong><small>${esc(t.nav.researchSub)}</small></span>
            </a>
            <a href="${pageUrl('graduation/libyan-smart-meter/')}" class="drawer-subitem ${pageType === 'graduation' ? 'active' : ''}" data-drawer-link>
              <i class="fa-solid fa-graduation-cap" aria-hidden="true"></i>
              <span><strong>${esc(t.nav.graduation)}</strong><small>${esc(t.nav.graduationSub)}</small></span>
            </a>
            <a href="${pageUrl('books/the-road-to-the-beginning-flutter/')}" class="drawer-subitem ${pageType === 'book' ? 'active' : ''}" data-drawer-link>
              <i class="fa-solid fa-book" aria-hidden="true"></i>
              <span><strong>${esc(t.nav.books)}</strong><small>${esc(t.nav.booksSub)}</small></span>
            </a>
          </div>
        </div>

        <a href="${sec('education')}" class="drawer-item" data-drawer-link>
          <i class="fa-solid fa-graduation-cap" aria-hidden="true"></i>
          <span>${esc(t.nav.education)}</span>
        </a>
        <a href="${sec('contact')}" class="drawer-item" data-drawer-link>
          <i class="fa-solid fa-envelope" aria-hidden="true"></i>
          <span>${esc(t.nav.contact)}</span>
        </a>
      </nav>
    `;

    const closeBtn = drawer.querySelector('#drawerCloseBtn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => setDrawerOpen(false, true));
    }

    const acc = drawer.querySelector('#drawerKnowledgeAccordion');
    const accTrig = drawer.querySelector('#drawerKnowledgeTrigger');
    if (acc && accTrig) {
      accTrig.addEventListener('click', () => {
        const open = acc.classList.toggle('open');
        accTrig.setAttribute('aria-expanded', String(open));
      });
    }

    // Bulletproof drawer link handling: always navigate/scroll to target before/with close
    drawer.querySelectorAll('a[data-drawer-link], .drawer-header a.logo').forEach((link) => {
      link.addEventListener('click', (e) => {
        const rawHref = link.getAttribute('href') || '';
        const hashIdx = rawHref.indexOf('#');
        const isSamePageHash =
          rawHref.startsWith('#') ||
          (isHome && hashIdx !== -1 && (rawHref.slice(0, hashIdx) === '' || rawHref.slice(0, hashIdx) === '/'));

        if (isSamePageHash) {
          const targetId = rawHref.slice(hashIdx + 1);
          const target = targetId ? document.getElementById(targetId) : null;
          if (target) {
            e.preventDefault();
            // Unlock body scroll & close drawer FIRST so scrollIntoView always executes
            setDrawerOpen(false, false);
            suppressHeaderHide(1200);
            try {
              if (window.location.hash !== `#${targetId}`) {
                history.pushState(null, '', `#${targetId}`);
              }
            } catch {}
            requestAnimationFrame(() => {
              const headerH = document.getElementById('siteHeader')?.offsetHeight || 64;
              const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerH);
              window.scrollTo({ top, behavior: 'smooth' });
              if (isHome) updateScrollSpy();
            });
            return;
          }
        }
        // Cross-page link: simply close drawer and let browser follow href normally
        setDrawerOpen(false, false);
        suppressHeaderHide(1200);
      });
    });

    if (wasOpen) {
      drawer.inert = false;
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
      bd.classList.add('visible');
      bd.setAttribute('aria-hidden', 'false');
      document.body.classList.add('drawer-open');
    }
  }

  function setDrawerOpen(open, restoreFocus = false) {
    const drawer = document.getElementById('mobileDrawer');
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const bd = ensureDrawerBackdrop();
    if (!drawer || !mobileBtn) return;

    // Move or clear focus BEFORE hiding the drawer (prevents WAI-ARIA aria-hidden warning)
    if (!open && drawer.contains(document.activeElement)) {
      if (restoreFocus) {
        mobileBtn.focus({ preventScroll: true });
      } else {
        document.activeElement.blur();
      }
    }

    drawer.inert = !open;
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    mobileBtn.classList.toggle('open', open);
    mobileBtn.setAttribute('aria-expanded', String(open));
    bd.classList.toggle('visible', open);
    bd.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('drawer-open', open);

    if (open) {
      suppressHeaderHide(600);
      const closeBtn = document.getElementById('drawerCloseBtn');
      if (closeBtn) closeBtn.focus();
    } else if (restoreFocus && document.activeElement !== mobileBtn) {
      mobileBtn.focus({ preventScroll: true });
    }
  }

  function bindHeaderEvents(isHome) {
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const drawer = document.getElementById('mobileDrawer');
    const knowWrap = document.getElementById('knowledgeDropdown');
    const knowTrig = document.getElementById('knowledgeTrigger');
    const langWrap = document.getElementById('langDropdown');
    const langBtn = document.getElementById('langSwitchBtn');
    const themeBtn = document.getElementById('themeToggleBtn');

    if (mobileBtn && drawer) {
      mobileBtn.setAttribute('aria-expanded', String(drawer.classList.contains('open')));
      mobileBtn.classList.toggle('open', drawer.classList.contains('open'));
      mobileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setDrawerOpen(!drawer.classList.contains('open'));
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
          const navEl = document.getElementById('mobileDrawer');
          if (navEl && navEl.classList.contains('open')) {
            setDrawerOpen(false, true);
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

          const navOpen = !!document.querySelector('#mobileDrawer.open');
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
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const y = window.scrollY + 120;
    let current = 'hero';
    for (const s of sections) {
      if (y >= s.offsetTop) current = s.id;
    }
    const isMatch = (href) =>
      href === `#${current}` ||
      (current === 'collaboration' && href === '#contact') ||
      (current === 'hero' && href === '#hero');

    const nav = document.getElementById('mainNav');
    if (nav) {
      nav.querySelectorAll('.drawer-links > a').forEach((a) => {
        a.classList.toggle('active', isMatch(a.getAttribute('href') || ''));
      });
    }
    const kt = document.getElementById('knowledgeTrigger');
    if (kt) kt.classList.toggle('active', current === 'research' || current === 'books');

    const drawer = document.getElementById('mobileDrawer');
    if (drawer) {
      drawer.querySelectorAll('a.drawer-item').forEach((a) => {
        a.classList.toggle('active', isMatch(a.getAttribute('href') || ''));
      });
      const dkt = document.getElementById('drawerKnowledgeTrigger');
      if (dkt) dkt.classList.toggle('active', current === 'research' || current === 'books');
    }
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

  /* ───── Lazy PDF Viewer Component (Consistent Lucide-style SVGs) ───── */
  const PDF_ICONS = {
    doc: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>',
    eye: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    download: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    external: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    zoomOut: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>',
    zoomIn: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>',
    expand: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
    compress: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
    alert: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    retry: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>',
  };

  function buildPdfViewerHtml({ pdfPath, title, pages, sizeLabel, idPrefix = 'pdf' }) {
    const lang = getLang();
    const d = DATA.ui[lang].detail;
    const pagesLabel = DATA.ui[lang].research.pagesLabel;
    const url = assetUrl(pdfPath);
    return `
      <div class="pdf-viewer" id="${idPrefix}Viewer" data-pdf-url="${esc(url)}" data-pdf-title="${esc(title)}">
        <div class="pdf-toolbar">
          <div class="pdf-toolbar-info">
            <span class="pdf-toolbar-icon">${PDF_ICONS.doc}</span>
            <span class="pdf-toolbar-text">
              <strong class="pdf-toolbar-title">${esc(title)}</strong>
              <span class="pdf-toolbar-meta ltr-inline">${pages} ${esc(pagesLabel)} · ${esc(sizeLabel)}</span>
            </span>
          </div>
          <div class="pdf-toolbar-actions">
            <div class="pdf-zoom-group" role="group" aria-label="Zoom controls">
              <button type="button" class="pdf-control-btn icon-only" data-pdf-action="zoom-out" title="${esc(d.pdfZoomOut)}" aria-label="${esc(d.pdfZoomOut)}">${PDF_ICONS.zoomOut}</button>
              <button type="button" class="pdf-control-btn zoom-readout" data-pdf-action="zoom-reset" title="${esc(d.pdfZoomReset)}" aria-label="${esc(d.pdfZoomReset)}"><span class="ltr-inline" data-zoom-label>100%</span></button>
              <button type="button" class="pdf-control-btn icon-only" data-pdf-action="zoom-in" title="${esc(d.pdfZoomIn)}" aria-label="${esc(d.pdfZoomIn)}">${PDF_ICONS.zoomIn}</button>
            </div>
            <button type="button" class="pdf-control-btn icon-only" data-pdf-action="fullscreen" title="${esc(d.pdfFullscreen)}" aria-label="${esc(d.pdfFullscreen)}">${PDF_ICONS.expand}</button>
            <a href="${esc(url)}" target="_blank" rel="noopener" class="pdf-control-btn" title="${esc(d.pdfOpenTab)}">${PDF_ICONS.external}<span class="pdf-btn-label">${esc(d.pdfOpenTab)}</span></a>
            <a href="${esc(url)}" download class="pdf-control-btn" title="${esc(d.pdfDownload)}">${PDF_ICONS.download}<span class="pdf-btn-label">${esc(d.pdfDownload)}</span></a>
          </div>
        </div>
        <div class="pdf-stage" data-pdf-stage>
          <div class="pdf-placeholder" data-pdf-placeholder>
            <div class="pdf-doc-preview">
              <div class="pdf-doc-icon">${PDF_ICONS.doc}</div>
              <div class="pdf-doc-details">
                <h3>${esc(title)}</h3>
                <p class="pdf-doc-meta"><span class="ltr-inline">PDF · ${pages} ${esc(pagesLabel)} · ${esc(sizeLabel)}</span></p>
                <p class="pdf-doc-hint">${esc(d.pdfLazyHint)}</p>
                <div class="pdf-doc-actions">
                  <button type="button" class="btn btn-primary btn-sm" data-pdf-action="load">${PDF_ICONS.eye}<span>${esc(d.pdfLoadBtn)}</span></button>
                  <a href="${esc(url)}" download class="btn btn-outline btn-sm">${PDF_ICONS.download}<span>${esc(d.pdfDownload)}</span></a>
                  <a href="${esc(url)}" target="_blank" rel="noopener" class="pdf-inline-link">${PDF_ICONS.external}<span>${esc(d.pdfOpenTab)}</span></a>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="pdf-mobile-fallback">
          <span>${esc(d.pdfMobileHint)}</span>
        </div>
      </div>
    `;
  }

  function bindPdfViewers(scope = document) {
    scope.querySelectorAll('.pdf-viewer').forEach((viewer) => {
      if (viewer.dataset.bound === '1') return;
      viewer.dataset.bound = '1';
      const url = viewer.dataset.pdfUrl;
      const docTitle = viewer.dataset.pdfTitle || 'PDF';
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
        stage.innerHTML = `<div class="pdf-placeholder is-loading"><span class="spinner" aria-hidden="true"></span><p class="pdf-doc-hint">${esc(d.pdfLoading)}</p></div>`;
        try {
          if (location.protocol.startsWith('http')) {
            const res = await fetch(url, { method: 'HEAD' });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
          }
          loaded = true;
          viewer.classList.add('is-loaded');
          stage.innerHTML = `<iframe class="pdf-frame" src="${esc(url)}#view=FitH" title="${esc(docTitle)}" loading="lazy"></iframe>`;
          updateZoom();
        } catch {
          stage.innerHTML = `
            <div class="pdf-placeholder is-error">
              <div class="pdf-doc-preview">
                <div class="pdf-doc-icon is-warn">${PDF_ICONS.alert}</div>
                <div class="pdf-doc-details">
                  <h3>${esc(d.pdfUnavailableTitle)}</h3>
                  <p class="pdf-doc-hint">${esc(d.pdfUnavailableDesc)}</p>
                  <div class="pdf-doc-actions">
                    <button type="button" class="btn btn-primary btn-sm" data-pdf-action="load">${PDF_ICONS.retry}<span>${esc(d.pdfRetryBtn)}</span></button>
                    <a href="${esc(url)}" download class="btn btn-outline btn-sm">${PDF_ICONS.download}<span>${esc(d.pdfDownload)}</span></a>
                    <a href="${esc(url)}" target="_blank" rel="noopener" class="pdf-inline-link">${PDF_ICONS.external}<span>${esc(d.pdfOpenTab)}</span></a>
                  </div>
                </div>
              </div>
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
          btn.innerHTML = fs ? PDF_ICONS.compress : PDF_ICONS.expand;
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

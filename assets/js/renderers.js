/* ═══════════════════════════════════════════════════════════════
   NOJAID.LY — PAGE RENDERERS
   Homepage + 6 Project Pages + 4 Research Pages +
   Graduation Project Page + Book Page.
   Uses root-relative links via C.pageUrl / C.homeSectionUrl.
   ═══════════════════════════════════════════════════════════════ */

(function () {
  const C = window.PortfolioCore;
  const D = window.PORTFOLIO_DATA;
  const { esc, pick, assetUrl, pageUrl, homeSectionUrl, getLang } = C;

  function bindGallery(scope = document) {
    scope.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
      btn.addEventListener('click', () => {
        C.openLightbox(btn.dataset.lightboxSrc, btn.dataset.lightboxCaption || '');
      });
    });
  }

  /* ═══════════════════════════════════════════════════════════════
     HOMEPAGE RENDERER
     ═══════════════════════════════════════════════════════════════ */
  let projFilter = 'all';
  let resLangFilter = 'all';
  let resYearFilter = 'all';
  let initialHashScrolled = false;

  function renderHome() {
    const main = document.getElementById('mainContent');
    if (!main) return;
    const lang = getLang();
    const t = D.ui[lang];
    const s = D.site;
    const fullName = pick(s.name, lang);
    const phoneImg = assetUrl(s.phoneImage[lang] || s.phoneImage.en);

    main.innerHTML = `
      <!-- HERO (Full Viewport, Clean, Bare Phone Visual on Desktop Only) -->
      <section class="hero-section" id="hero">
        <div class="container">
          <div class="hero-grid">
            <div class="hero-text">
              <h1 class="hero-title-group">
                <span class="sr-only">${esc(fullName)}</span>
                <span class="hero-name" id="heroTypedName" aria-hidden="true">${esc(fullName)}</span>
                <span class="hero-role">${esc(pick(s.role, lang))}</span>
              </h1>
              <p class="hero-description">${esc(t.hero.description)}</p>
              <div class="hero-buttons">
                <a href="#projects" class="btn btn-primary">
                  <span>${esc(t.hero.projectsBtn)}</span>
                  <i class="fa-solid fa-arrow-right dir-arrow" aria-hidden="true"></i>
                </a>
                <a href="${assetUrl(s.cvPdf)}" download class="btn btn-outline">
                  <i class="fa-solid fa-download" aria-hidden="true"></i>
                  <span>${esc(t.hero.cvBtn)}</span>
                </a>
              </div>
              <div class="hero-social hero-social-icons" role="list" aria-label="${esc(t.contact.cardTitle)}">
                <a href="${s.github}" target="_blank" rel="noopener noreferrer" aria-label="${lang === 'ar' ? 'جيت هب' : 'GitHub'}" title="${esc(t.social.github)}" role="listitem">
                  <i class="fa-brands fa-github" aria-hidden="true"></i>
                </a>
                <a href="${s.linkedin}" target="_blank" rel="noopener noreferrer" aria-label="${lang === 'ar' ? 'لينكدإن' : 'LinkedIn'}" title="${esc(t.social.linkedin)}" role="listitem">
                  <i class="fa-brands fa-linkedin-in" aria-hidden="true"></i>
                </a>
                <a href="${s.telegram}" target="_blank" rel="noopener noreferrer" aria-label="${lang === 'ar' ? 'تيليجرام' : 'Telegram'}" title="${esc(t.social.telegram)}" role="listitem">
                  <i class="fa-brands fa-telegram" aria-hidden="true"></i>
                </a>
                <a href="mailto:${s.email}" aria-label="${lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}" title="${esc(t.social.email)}" role="listitem">
                  <i class="fa-solid fa-envelope" aria-hidden="true"></i>
                </a>
              </div>
            </div>

            <div class="hero-media" aria-hidden="true">
              <img
                class="hero-phone-img"
                src="${phoneImg}"
                alt="${esc(t.hero.phoneAlt)}"
                loading="eager"
                fetchpriority="high"
                decoding="async"
              />
            </div>
          </div>
        </div>

        <a href="#about" class="hero-scroll-indicator" id="heroScrollIndicator" aria-label="${esc(t.hero.scrollDown)}">
          <span class="hero-scroll-label">${esc(t.hero.scrollDown)}</span>
          <i class="fa-solid fa-chevron-down hero-scroll-arrow" aria-hidden="true"></i>
        </a>
      </section>

      <!-- ABOUT (Top-Aligned Lead + Profile Summary, Interests & 4 Highlights) -->
      <section class="section section-alt" id="about">
        <div class="container">
          <div class="section-header">
            <h2 class="section-title">${esc(t.about.title)}</h2>
          </div>

          <div class="about-grid reveal">
            <div class="about-prose">
              <p class="about-lead">${esc(t.about.lead)}</p>
              <p class="justify-text">${esc(t.about.p1)}</p>
              <p class="justify-text">${esc(t.about.p2)}</p>
              <div class="about-interests">
                <h3>${esc(t.about.interestsTitle)}</h3>
                <div class="tags-wrap">
                  ${t.about.interests.map((it) => `<span class="tag">${esc(it)}</span>`).join('')}
                </div>
              </div>
            </div>

            <aside class="facts-card">
              <h3>${esc(t.about.factsTitle)}</h3>
              <dl class="facts-list">
                ${t.about.facts
                  .map(
                    (f) => `
                  <div class="facts-row">
                    <dt class="facts-label">${esc(f.label)}</dt>
                    <dd class="facts-value">${esc(f.value)}</dd>
                  </div>`
                  )
                  .join('')}
              </dl>
            </aside>
          </div>

          <div class="about-highlights reveal">
            ${t.about.highlights
              .map(
                (h) => `
              <article class="highlight-card">
                <div class="highlight-icon"><i class="${h.icon}" aria-hidden="true"></i></div>
                <div class="highlight-body">
                  <h3>${esc(h.title)}</h3>
                  <p>${esc(h.desc)}</p>
                </div>
              </article>`
              )
              .join('')}
          </div>
        </div>
      </section>

      <!-- SKILLS (Alternating Branching Tree — Distinct from Research Timeline) -->
      <section class="section" id="skills">
        <div class="container">
          <div class="section-header">
            <h2 class="section-title">${esc(t.skills.title)}</h2>
            <p class="section-subtitle">${esc(t.skills.subtitle)}</p>
          </div>

          <div class="skills-tree reveal">
            ${t.skills.groups
              .map((group, idx) => {
                const side = idx % 2 === 0 ? 'right' : 'left';
                const num = String(idx + 1).padStart(2, '0');
                return `
                  <div class="tree-branch" data-side="${side}">
                    <div class="tree-node-wrap">
                      <span class="tree-node" aria-hidden="true">
                        <i class="${group.icon}"></i>
                        <span class="tree-num">${num}</span>
                      </span>
                    </div>
                    <article class="tree-card">
                      <div class="tree-card-head">
                        <i class="${group.icon}" aria-hidden="true"></i>
                        <h3>${esc(group.title)}</h3>
                      </div>
                      <div class="tree-tags">
                        ${group.items.map((item) => `<span class="tag">${esc(item)}</span>`).join('')}
                      </div>
                    </article>
                  </div>`;
              })
              .join('')}
          </div>
        </div>
      </section>

      <!-- PROJECTS (Responsive 3/2/1 CSS Grid) -->
      <section class="section section-alt" id="projects">
        <div class="container">
          <div class="section-header">
            <h2 class="section-title">${esc(t.projects.title)}</h2>
            <p class="section-subtitle">${esc(t.projects.subtitle)}</p>
          </div>

          <div class="filter-bar" role="group" aria-label="${esc(t.projects.title)}">
            ${['all', 'fullstack', 'mobile', 'desktop', 'game']
              .map(
                (key) => `
              <button type="button" class="filter-btn ${projFilter === key ? 'active' : ''}" data-proj-filter="${key}">
                ${esc(t.projects.filters[key])}
              </button>`
              )
              .join('')}
          </div>

          <div class="projects-grid reveal" id="projectsGrid">
            ${D.projects
              .map((p) => {
                const detailHref = pageUrl(`projects/${p.slug}/`);
                const hidden = projFilter !== 'all' && p.category !== projFilter;
                return `
                  <article class="project-card ${hidden ? 'is-hidden' : ''}" data-category="${p.category}">
                    <a href="${detailHref}" class="project-card-media">
                      <img src="${assetUrl(p.image)}" alt="${esc(pick(p.title, lang))}" loading="lazy" decoding="async" />
                      ${p.featured ? `<span class="project-card-flag">${esc(t.projects.gradBadge)}</span>` : ''}
                    </a>
                    <div class="project-card-body">
                      <div class="project-card-meta">
                        <span class="tag tag-accent">${esc(pick(p.type, lang))}</span>
                        <span class="tag ltr-inline">${esc(pick(p.year, lang))}</span>
                      </div>
                      <h3 class="project-card-title"><a href="${detailHref}">${esc(pick(p.title, lang))}</a></h3>
                      <p class="project-card-summary">${esc(pick(p.summary, lang))}</p>
                      <div class="project-card-stack">
                        ${p.stack.slice(0, 4).map((tech) => `<span class="tag ltr-inline">${esc(tech)}</span>`).join('')}
                      </div>
                    </div>
                    <div class="project-card-footer">
                      <a href="${detailHref}" class="project-card-cta">
                        <span>${esc(t.projects.viewDetails)}</span>
                        <i class="fa-solid fa-arrow-right dir-arrow" aria-hidden="true"></i>
                      </a>
                      ${
                        p.github
                          ? `<a href="${p.github}" target="_blank" rel="noopener noreferrer" class="project-card-repo"><i class="fa-brands fa-github" aria-hidden="true"></i><span>${esc(t.projects.githubRepo)}</span></a>`
                          : `<span class="project-card-repo muted"><i class="fa-solid fa-lock" aria-hidden="true"></i><span>${esc(t.projects.privateRepo)}</span></span>`
                      }
                    </div>
                  </article>`;
              })
              .join('')}
          </div>
        </div>
      </section>

      <!-- INDEPENDENT RESEARCH (Alternating Vertical Timeline) -->
      <section class="section" id="research">
        <div class="container">
          <div class="section-header">
            <h2 class="section-title">${esc(t.research.title)}</h2>
            <p class="section-subtitle justify-text">${esc(t.research.subtitle)}</p>
            <p class="research-transparency-note justify-text">
              <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
              <span>${esc(t.research.transparencyNotice)}</span>
            </p>
          </div>

          <div class="filter-bar">
            <div class="filter-group" role="group" aria-label="Language filter">
              <span class="filter-label">${esc(t.research.filterLangLabel)}</span>
              <button type="button" class="filter-btn ${resLangFilter === 'all' ? 'active' : ''}" data-res-lang="all">${esc(t.research.filterAll)}</button>
              <button type="button" class="filter-btn ${resLangFilter === 'en' ? 'active' : ''}" data-res-lang="en">${esc(t.research.filterEn)}</button>
              <button type="button" class="filter-btn ${resLangFilter === 'ar' ? 'active' : ''}" data-res-lang="ar">${esc(t.research.filterAr)}</button>
            </div>
            <span class="filter-divider" aria-hidden="true"></span>
            <div class="filter-group" role="group" aria-label="Year filter">
              <span class="filter-label">${esc(t.research.filterYearLabel)}</span>
              <button type="button" class="filter-btn ${resYearFilter === 'all' ? 'active' : ''}" data-res-year="all">${esc(t.research.filterAll)}</button>
              <button type="button" class="filter-btn ${resYearFilter === '2026' ? 'active' : ''}" data-res-year="2026"><span class="ltr-inline">2026</span></button>
            </div>
          </div>

          <div class="research-timeline" id="researchTimeline">
            ${D.research
              .map((r) => {
                const detailHref = pageUrl(`research/${r.slug}/`);
                const pdfHref = assetUrl(r.pdf);
                const hidden =
                  (resLangFilter !== 'all' && r.langCode !== resLangFilter) ||
                  (resYearFilter !== 'all' && String(r.year) !== resYearFilter);
                const toneClass = r.statusTone === 'warn' ? 'tag-warn' : 'tag-info';
                return `
                  <article class="timeline-item ${hidden ? 'is-hidden' : ''}" data-side="${r.side}" data-lang="${r.langCode}" data-year="${r.year}">
                    <div class="timeline-marker">
                      <span class="timeline-dot" aria-hidden="true"></span>
                      <span class="timeline-year">${r.year}</span>
                    </div>
                    <div class="research-card">
                      <div class="research-card-top">
                        <a href="${detailHref}" class="research-preview-link" aria-label="${esc(pick(r.title, lang))}">
                          <img src="${assetUrl(r.preview)}" alt="${esc(pick(r.title, lang))}" loading="lazy" decoding="async" />
                        </a>
                        <div class="research-card-heading">
                          <div class="research-badges">
                            <span class="tag ${toneClass}">${esc(pick(r.statusBadge, lang))}</span>
                            ${r.extraStatusTag ? `<span class="tag">${esc(pick(r.extraStatusTag, lang))}</span>` : ''}
                            <span class="tag">${esc(pick(r.languageLabel, lang))}</span>
                          </div>
                          <h3 class="research-title"><a href="${detailHref}">${esc(pick(r.title, lang))}</a></h3>
                          <div class="research-meta-row">
                            <span><i class="fa-regular fa-calendar" aria-hidden="true"></i><span class="ltr-inline">${r.year}</span></span>
                            <span><i class="fa-regular fa-file-pdf" aria-hidden="true"></i><span class="ltr-inline">${r.pages}</span> ${esc(t.research.pagesLabel)}</span>
                            <span><i class="fa-solid fa-flask" aria-hidden="true"></i>${esc(pick(r.studyType, lang))}</span>
                          </div>
                        </div>
                      </div>
                      <p class="research-abstract justify-text">${esc(pick(r.abstract, lang))}</p>
                      <div class="tags-wrap">
                        ${r.keywords.slice(0, 6).map((k) => `<span class="tag">${esc(k)}</span>`).join('')}
                      </div>
                      <div class="research-actions">
                        <button type="button" class="btn btn-secondary btn-sm" data-summary-slug="${r.slug}">
                          <i class="fa-solid fa-align-left" aria-hidden="true"></i>
                          <span>${esc(t.research.readSummary)}</span>
                        </button>
                        <a href="${detailHref}" class="btn btn-primary btn-sm">
                          <i class="fa-solid fa-book-open-reader" aria-hidden="true"></i>
                          <span>${esc(t.research.readPaper)}</span>
                        </a>
                        <a href="${pdfHref}" download class="btn btn-outline btn-sm">
                          <i class="fa-solid fa-download" aria-hidden="true"></i>
                          <span>${esc(t.research.downloadPdf)}</span>
                        </a>
                      </div>
                    </div>
                  </article>`;
              })
              .join('')}
          </div>
          <div class="research-empty" id="researchEmpty">${esc(t.research.emptyState)}</div>
        </div>
      </section>

      <!-- EDUCATION -->
      <section class="section section-alt" id="education">
        <div class="container">
          <div class="section-header">
            <h2 class="section-title">${esc(t.education.title)}</h2>
            <p class="section-subtitle">${esc(t.education.subtitle)}</p>
          </div>

          <div class="education-layout reveal">
            <div class="edu-card">
              <div class="edu-header">
                <div class="edu-header-main">
                  <div class="edu-icon"><i class="fa-solid fa-user-graduate" aria-hidden="true"></i></div>
                  <div>
                    <h3 class="edu-college">${esc(t.education.institution)}</h3>
                    <p class="edu-degree">${esc(t.education.degree)}</p>
                  </div>
                </div>
                <div class="edu-badges">
                  <span class="tag tag-ok">${esc(t.education.statusBadge)}</span>
                </div>
              </div>

              <div class="edu-meta-grid edu-meta-grid-2">
                ${t.education.meta
                  .map(
                    (m) => `
                  <div class="edu-meta-box">
                    <small>${esc(m.label)}</small>
                    <strong>${esc(m.value)}</strong>
                  </div>`
                  )
                  .join('')}
              </div>

              <p class="edu-desc-text justify-text">
                ${esc(t.education.details)}
                <a href="https://www.facebook.com/p/%D9%83%D9%84%D9%8A%D8%A9-%D8%AA%D9%82%D9%86%D9%8A%D8%A9-%D8%A7%D9%84%D9%85%D8%B9%D9%84%D9%88%D9%85%D8%A7%D8%AA-%D8%A7%D9%84%D8%AC%D9%85%D9%8A%D9%84-%D8%AC%D8%A7%D9%85%D8%B9%D8%A9-%D8%B5%D8%A8%D8%B1%D8%A7%D8%AA%D8%A9-61566172146606/" target="_blank" rel="noopener noreferrer" class="edu-college-link">${esc(t.education.collegeLink)}</a>
              </p>

              <div class="grad-highlight">
                <div class="grad-highlight-content">
                  <span class="tag tag-accent" style="width:fit-content">${esc(t.nav.graduation)}</span>
                  <h4>${esc(t.education.gradTitle)}</h4>
                  <p>${esc(t.education.gradDesc)}</p>
                </div>
                <div class="grad-highlight-actions">
                  <a href="${pageUrl('graduation/libyan-smart-meter/')}" class="btn btn-primary btn-sm">
                    <i class="fa-solid fa-graduation-cap" aria-hidden="true"></i>
                    <span>${esc(t.education.gradPageBtn)}</span>
                  </a>
                  <a href="${assetUrl(s.graduationPdf)}" download class="btn btn-secondary btn-sm">
                    <i class="fa-solid fa-file-pdf" aria-hidden="true"></i>
                    <span>${esc(t.education.gradPdfBtn)}</span>
                  </a>
                </div>
              </div>

              <div class="courses-block">
                <h4>${esc(t.education.coursesTitle)}</h4>
                <ul class="courses-grid">
                  ${t.education.courses
                    .map(
                      (c) => `
                    <li class="course-item">
                      <i class="fa-solid fa-check" aria-hidden="true"></i>
                      <span>${esc(c)}</span>
                    </li>`
                    )
                    .join('')}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- BOOKS & WRITING -->
      <section class="section" id="books">
        <div class="container">
          <div class="section-header">
            <h2 class="section-title">${esc(t.books.title)}</h2>
            <p class="section-subtitle">${esc(t.books.subtitle)}</p>
          </div>

          <article class="book-showcase reveal">
            <a href="${pageUrl('books/the-road-to-the-beginning-flutter/')}" class="book-cover-frame">
              <img src="${assetUrl(D.book.cover)}" alt="${esc(pick(D.book.title, lang))}" loading="lazy" decoding="async" />
            </a>
            <div class="book-info">
              <span class="tag tag-warn" style="width:fit-content">${esc(t.books.statusBadge)}</span>
              <h3 class="book-title">${esc(t.books.titleMain)}</h3>
              <p class="book-subtitle">${esc(t.books.subtitleMain)}</p>
              <p class="book-desc justify-text">${esc(t.books.desc)}</p>
              <div class="book-meta-grid">
                ${t.books.meta
                  .map(
                    (m) => `
                  <div class="book-meta-cell">
                    <small>${esc(m.label)}</small>
                    <strong>${esc(m.value)}</strong>
                  </div>`
                  )
                  .join('')}
              </div>
              <div class="book-actions">
                <a href="${pageUrl('books/the-road-to-the-beginning-flutter/')}" class="btn btn-primary">
                  <i class="fa-solid fa-book-open" aria-hidden="true"></i>
                  <span>${esc(t.books.viewBtn)}</span>
                </a>
                <a href="${assetUrl(D.book.pdf)}" download class="btn btn-secondary">
                  <i class="fa-solid fa-download" aria-hidden="true"></i>
                  <span>${esc(t.books.downloadBtn)}</span>
                </a>
              </div>
            </div>
          </article>
        </div>
      </section>

      <!-- CONTACT (Equal-Height 2-Col Grid, Clean Form, Proper Phone RTL) -->
      <section class="section section-alt" id="contact">
        <div class="container">
          <div class="section-header">
            <h2 class="section-title">${esc(t.contact.title)}</h2>
            <p class="section-subtitle">${esc(t.contact.subtitle)}</p>
          </div>

          <div class="contact-grid reveal">
            <aside class="contact-info-card">
              <div class="contact-info-head">
                <h3>${esc(t.contact.cardTitle)}</h3>
                <p>${esc(t.contact.cardDesc)}</p>
              </div>
              <div class="contact-channel-list">
                <a href="mailto:${s.email}" class="contact-channel">
                  <div class="contact-channel-icon"><i class="fa-solid fa-envelope" aria-hidden="true"></i></div>
                  <div class="contact-channel-text"><small>${esc(t.social.email)}</small><strong class="ltr-inline">${s.email}</strong></div>
                </a>
                <a href="${s.telegram}" target="_blank" rel="noopener noreferrer" class="contact-channel">
                  <div class="contact-channel-icon"><i class="fa-brands fa-telegram" aria-hidden="true"></i></div>
                  <div class="contact-channel-text"><small>${esc(t.social.telegram)}</small><strong class="ltr-inline">${s.telegramDisplay}</strong></div>
                </a>
                <a href="${s.github}" target="_blank" rel="noopener noreferrer" class="contact-channel">
                  <div class="contact-channel-icon"><i class="fa-brands fa-github" aria-hidden="true"></i></div>
                  <div class="contact-channel-text"><small>${esc(t.social.github)}</small><strong class="ltr-inline">${s.githubDisplay}</strong></div>
                </a>
                <a href="${s.linkedin}" target="_blank" rel="noopener noreferrer" class="contact-channel">
                  <div class="contact-channel-icon"><i class="fa-brands fa-linkedin" aria-hidden="true"></i></div>
                  <div class="contact-channel-text"><small>${esc(t.social.linkedin)}</small><strong class="ltr-inline">${s.linkedinDisplay}</strong></div>
                </a>
              </div>
            </aside>

            <div class="contact-form-card">
              <form class="contact-form" id="contactForm" novalidate>
                <input type="hidden" name="_url" value="${s.url}" />
                <input type="hidden" name="_next" value="${s.url}" />
                <input type="hidden" name="Portfolio_URL" value="${s.url}" />
                <input type="hidden" name="portfolio_page" value="${s.url}" />
                <div class="form-row">
                  <div class="form-group">
                    <label for="fullname" class="form-label">${esc(t.contact.form.nameLabel)}</label>
                    <input type="text" id="fullname" name="fullname" placeholder="${esc(t.contact.form.namePh)}" autocomplete="name" required />
                    <span class="field-error" id="fullnameError" role="alert"></span>
                  </div>
                  <div class="form-group">
                    <label for="email" class="form-label">${esc(t.contact.form.emailLabel)}</label>
                    <input type="email" id="email" name="email" placeholder="${esc(t.contact.form.emailPh)}" autocomplete="email" required />
                    <span class="field-error" id="emailError" role="alert"></span>
                  </div>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label for="phone" class="form-label">${esc(t.contact.form.phoneLabel)}</label>
                    <input type="tel" id="phone" name="phone" placeholder="${esc(t.contact.form.phonePh)}" autocomplete="tel" dir="${lang === 'ar' ? 'rtl' : 'ltr'}" />
                    <span class="field-error" id="phoneError" role="alert"></span>
                  </div>
                  <div class="form-group">
                    <label for="subject" class="form-label">${esc(t.contact.form.subjectLabel)}</label>
                    <input type="text" id="subject" name="subject" placeholder="${esc(t.contact.form.subjectPh)}" required />
                    <span class="field-error" id="subjectError" role="alert"></span>
                  </div>
                </div>
                <div class="form-group form-group-grow">
                  <label for="message" class="form-label">${esc(t.contact.form.messageLabel)}</label>
                  <textarea id="message" name="message" rows="5" placeholder="${esc(t.contact.form.messagePh)}" required></textarea>
                  <span class="field-error" id="messageError" role="alert"></span>
                </div>
                <div class="form-message" role="alert" aria-live="polite"></div>
                <button type="submit" class="btn btn-primary send-btn submit-button">${esc(t.contact.form.sendBtn)}</button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <!-- AREAS OF COLLABORATION / SERVICES (Compact) -->
      <section class="section collaboration-section" id="collaboration">
        <div class="container">
          <div class="section-header">
            <h2 class="section-title">${esc(t.collaboration.title)}</h2>
            <p class="section-subtitle">${esc(t.collaboration.subtitle)}</p>
          </div>

          <div class="collab-grid reveal">
            ${t.collaboration.items
              .map(
                (item) => `
              <article class="collab-card">
                <div class="collab-head">
                  <span class="collab-icon" aria-hidden="true"><i class="${item.icon}"></i></span>
                  <h3>${esc(item.title)}</h3>
                </div>
                <p>${esc(item.desc)}</p>
              </article>`
              )
              .join('')}
          </div>
        </div>
      </section>
    `;

    // Start smooth Unicode-safe typewriter animation
    C.startTypewriter(document.getElementById('heroTypedName'), fullName);

    // Project filters
    main.querySelectorAll('[data-proj-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        projFilter = btn.dataset.projFilter;
        main.querySelectorAll('[data-proj-filter]').forEach((b) => b.classList.toggle('active', b === btn));
        main.querySelectorAll('#projectsGrid .project-card').forEach((card) => {
          card.classList.toggle('is-hidden', projFilter !== 'all' && card.dataset.category !== projFilter);
        });
      });
    });

    // Research filters
    const applyResFilters = () => {
      let visible = 0;
      main.querySelectorAll('#researchTimeline .timeline-item').forEach((item) => {
        const okLang = resLangFilter === 'all' || item.dataset.lang === resLangFilter;
        const okYear = resYearFilter === 'all' || item.dataset.year === resYearFilter;
        const show = okLang && okYear;
        item.classList.toggle('is-hidden', !show);
        if (show) visible++;
      });
      const empty = document.getElementById('researchEmpty');
      if (empty) empty.classList.toggle('is-visible', visible === 0);
    };

    main.querySelectorAll('[data-res-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        resLangFilter = btn.dataset.resLang;
        main.querySelectorAll('[data-res-lang]').forEach((b) => b.classList.toggle('active', b === btn));
        applyResFilters();
      });
    });
    main.querySelectorAll('[data-res-year]').forEach((btn) => {
      btn.addEventListener('click', () => {
        resYearFilter = btn.dataset.resYear;
        main.querySelectorAll('[data-res-year]').forEach((b) => b.classList.toggle('active', b === btn));
        applyResFilters();
      });
    });

    // Research summary modal
    main.querySelectorAll('[data-summary-slug]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const paper = D.research.find((x) => x.slug === btn.dataset.summarySlug);
        if (!paper) return;
        const l = getLang();
        const tt = D.ui[l];
        const bodyHtml = `
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            <span class="tag ${paper.statusTone === 'warn' ? 'tag-warn' : 'tag-info'}">${esc(pick(paper.statusBadge, l))}</span>
            <span class="tag">${esc(pick(paper.languageLabel, l))}</span>
            <span class="tag ltr-inline">${paper.year} · ${paper.pages} ${esc(tt.research.pagesLabel)}</span>
          </div>
          <p>${esc(pick(paper.abstract, l))}</p>
          <div class="callout ${paper.statusTone === 'warn' ? 'warn' : ''}">
            <strong><i class="fa-solid fa-circle-info" aria-hidden="true"></i>${esc(tt.detail.limitations)}</strong>
            ${esc(pick(paper.limitations, l))}
          </div>
          <p style="font-size:0.82rem;color:var(--text-muted);">${esc(tt.research.modalNote)}</p>
        `;
        const footerHtml = `
          <a href="${assetUrl(paper.pdf)}" download class="btn btn-secondary btn-sm"><i class="fa-solid fa-download" aria-hidden="true"></i><span>${esc(tt.research.downloadPdf)}</span></a>
          <a href="${pageUrl(`research/${paper.slug}/`)}" class="btn btn-primary btn-sm"><i class="fa-solid fa-book-open-reader" aria-hidden="true"></i><span>${esc(tt.research.modalOpenFull)}</span></a>
        `;
        C.openModal({ title: esc(pick(paper.title, l)), bodyHtml, footerHtml });
      });
    });

    C.bindContactForm(document.getElementById('contactForm'));
    C.initReveal();

    // Ensure arriving at /#section from a nested page scrolls straight to that section
    if (!initialHashScrolled && window.location.hash) {
      initialHashScrolled = true;
      const targetId = window.location.hash.slice(1);
      const target = document.getElementById(targetId);
      if (target) {
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
        });
      }
    }
  }

  /* ═══════════════════════════════════════════════════════════════
     PROJECT DETAIL PAGE RENDERER
     ═══════════════════════════════════════════════════════════════ */
  function renderProject(slug) {
    const main = document.getElementById('mainContent');
    const p = D.projects.find((x) => x.slug === slug);
    if (!main || !p) return;
    const lang = getLang();
    const d = D.ui[lang].detail;

    main.innerHTML = `
      <section class="page-hero">
        <div class="container">
          <nav class="breadcrumbs" aria-label="Breadcrumb">
            <a href="${pageUrl('')}">${esc(d.home)}</a>
            <span class="sep">/</span>
            <a href="${homeSectionUrl('projects')}">${esc(d.projects)}</a>
            <span class="sep">/</span>
            <span class="current">${esc(pick(p.title, lang))}</span>
          </nav>
          <div class="page-hero-grid">
            <div>
              <div class="page-hero-badges">
                <span class="tag tag-accent">${esc(pick(p.type, lang))}</span>
                <span class="tag">${esc(pick(p.status, lang))}</span>
              </div>
              <h1 class="page-hero-title">${esc(pick(p.title, lang))}</h1>
              <p class="page-hero-summary">${esc(pick(p.summary, lang))}</p>
              <div class="page-hero-actions">
                ${p.github ? `<a href="${p.github}" target="_blank" rel="noopener noreferrer" class="btn btn-primary"><i class="fa-brands fa-github" aria-hidden="true"></i><span>${esc(d.githubRepo)}</span></a>` : ''}
                ${p.graduationPage ? `<a href="${pageUrl(p.graduationPage)}" class="btn btn-secondary"><i class="fa-solid fa-graduation-cap" aria-hidden="true"></i><span>${esc(d.relatedGradBtn)}</span></a>` : ''}
                <a href="${homeSectionUrl('projects')}" class="btn btn-outline"><i class="fa-solid fa-arrow-left dir-arrow" aria-hidden="true"></i><span>${esc(d.backToProjects)}</span></a>
              </div>
            </div>
            <div class="page-hero-media">
              <img src="${assetUrl(p.image)}" alt="${esc(pick(p.title, lang))}" loading="eager" />
            </div>
          </div>
        </div>
      </section>

      <div class="detail-body">
        <div class="container">
          <div class="detail-layout">
            <div class="detail-main">
              <section class="detail-section">
                <h2><i class="fa-solid fa-circle-info" aria-hidden="true"></i>${esc(d.overview)}</h2>
                <p class="justify-text">${esc(pick(p.overview, lang))}</p>
                <h3>${esc(d.objective)}</h3>
                <p class="justify-text">${esc(pick(p.objective, lang))}</p>
              </section>

              <section class="detail-section">
                <h2><i class="fa-solid fa-scale-balanced" aria-hidden="true"></i>${esc(d.problemSolution)}</h2>
                <div class="detail-two-col">
                  <div class="detail-subbox">
                    <h3>${esc(d.problem)}</h3>
                    <p>${esc(pick(p.problem, lang))}</p>
                  </div>
                  <div class="detail-subbox">
                    <h3>${esc(d.solution)}</h3>
                    <p>${esc(pick(p.solution, lang))}</p>
                  </div>
                </div>
                ${p.formula ? `<h3>${esc(d.formulaTitle)}</h3><pre class="formula-box">${esc(p.formula)}</pre>` : ''}
              </section>

              <section class="detail-section">
                <h2><i class="fa-solid fa-list-check" aria-hidden="true"></i>${esc(d.features)}</h2>
                <ul class="detail-list">
                  ${pick(p.features, lang).map((f) => `<li>${esc(f)}</li>`).join('')}
                </ul>
              </section>

              <section class="detail-section">
                <h2><i class="fa-solid fa-code" aria-hidden="true"></i>${esc(d.implementation)}</h2>
                <p>${esc(pick(p.implementation, lang))}</p>
                ${
                  p.architectureLayers
                    ? `<h3 style="margin-top:8px;">${esc(d.architecture)}</h3>
                       <div class="arch-layers">
                         ${p.architectureLayers
                           .map(
                             (l) => `
                           <div class="arch-layer">
                             <strong>${esc(pick(l.name, lang))}</strong>
                             <p>${esc(pick(l.desc, lang))}</p>
                           </div>`
                           )
                           .join('')}
                       </div>`
                    : ''
                }
              </section>

              ${
                p.gallery && p.gallery.length
                  ? `<section class="detail-section">
                       <h2><i class="fa-regular fa-images" aria-hidden="true"></i>${esc(d.screenshots)}</h2>
                       <div class="gallery-grid ${p.gallery.length === 1 ? 'single' : ''}">
                         ${p.gallery
                           .map(
                             (g) => `
                           <figure class="gallery-item">
                             <button type="button" class="gallery-item-btn" data-lightbox-src="${assetUrl(g.src)}" data-lightbox-caption="${esc(pick(g.caption, lang))}" aria-label="${esc(D.ui[lang].a11y.enlargeImage)}">
                               <img src="${assetUrl(g.src)}" alt="${esc(pick(g.caption, lang))}" loading="lazy" />
                             </button>
                             <figcaption class="gallery-caption">${esc(pick(g.caption, lang))}</figcaption>
                           </figure>`
                           )
                           .join('')}
                       </div>
                     </section>`
                  : ''
              }

              <section class="detail-section">
                <h2><i class="fa-solid fa-lightbulb" aria-hidden="true"></i>${esc(d.challenges)} &amp; ${esc(d.lessons)}</h2>
                <div class="detail-two-col">
                  <div class="detail-subbox">
                    <h3>${esc(d.challenges)}</h3>
                    <ul class="detail-list" style="margin-top:8px;">
                      ${pick(p.challenges, lang).map((c) => `<li>${esc(c)}</li>`).join('')}
                    </ul>
                  </div>
                  <div class="detail-subbox">
                    <h3>${esc(d.lessons)}</h3>
                    <ul class="detail-list" style="margin-top:8px;">
                      ${pick(p.lessons, lang).map((c) => `<li>${esc(c)}</li>`).join('')}
                    </ul>
                  </div>
                </div>
                ${
                  p.limitations
                    ? `<div class="callout warn"><strong><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>${esc(d.limitations)}</strong>${esc(pick(p.limitations, lang))}</div>`
                    : ''
                }
              </section>
            </div>

            <aside class="detail-sidebar">
              <div class="sidebar-card">
                <h3>${esc(d.metadata)}</h3>
                <div class="sidebar-meta">
                  <div class="sidebar-meta-row"><small>${esc(d.type)}</small><strong>${esc(pick(p.type, lang))}</strong></div>
                  <div class="sidebar-meta-row"><small>${esc(d.status)}</small><strong>${esc(pick(p.status, lang))}</strong></div>
                  <div class="sidebar-meta-row"><small>${esc(d.year)}</small><strong>${esc(pick(p.year, lang))}</strong></div>
                  <div class="sidebar-meta-row"><small>${esc(d.platform)}</small><strong>${esc(pick(p.platform, lang))}</strong></div>
                  <div class="sidebar-meta-row"><small>${esc(d.role)}</small><strong>${esc(pick(p.role, lang))}</strong></div>
                </div>
              </div>

              <div class="sidebar-card">
                <h3>${esc(d.techStack)}</h3>
                <div class="tags-wrap">
                  ${p.stack.map((tech) => `<span class="tag tag-accent ltr-inline">${esc(tech)}</span>`).join('')}
                </div>
              </div>

              <div class="sidebar-card">
                <h3>${esc(d.links)}</h3>
                <div class="sidebar-actions">
                  ${
                    p.github
                      ? `<a href="${p.github}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm"><i class="fa-brands fa-github" aria-hidden="true"></i><span>${esc(d.githubRepo)}</span></a>`
                      : `<div class="tag" style="justify-content:center;padding:8px;"><i class="fa-solid fa-lock" aria-hidden="true"></i>${esc(d.noPublicRepo)}</div>`
                  }
                  <div class="tag" style="justify-content:center;padding:8px;">${esc(d.noLiveDemo)}</div>
                  ${p.graduationPage ? `<a href="${pageUrl(p.graduationPage)}" class="btn btn-secondary btn-sm"><i class="fa-solid fa-graduation-cap" aria-hidden="true"></i><span>${esc(d.backToGraduation)}</span></a>` : ''}
                  <a href="${homeSectionUrl('projects')}" class="btn btn-outline btn-sm"><i class="fa-solid fa-arrow-left dir-arrow" aria-hidden="true"></i><span>${esc(d.backToProjects)}</span></a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    `;
    bindGallery(main);
  }

  /* ═══════════════════════════════════════════════════════════════
     RESEARCH DETAIL PAGE RENDERER
     ═══════════════════════════════════════════════════════════════ */
  function renderResearch(slug) {
    const main = document.getElementById('mainContent');
    const r = D.research.find((x) => x.slug === slug);
    if (!main || !r) return;
    const lang = getLang();
    const d = D.ui[lang].detail;
    const pdfUrl = assetUrl(r.pdf);

    main.innerHTML = `
      <section class="page-hero">
        <div class="container">
          <nav class="breadcrumbs" aria-label="Breadcrumb">
            <a href="${pageUrl('')}">${esc(d.home)}</a>
            <span class="sep">/</span>
            <a href="${homeSectionUrl('research')}">${esc(d.research)}</a>
            <span class="sep">/</span>
            <span class="current">${esc(r.year)}</span>
          </nav>
          <div class="page-hero-grid single">
            <div>
              <div class="page-hero-badges">
                <span class="tag ${r.statusTone === 'warn' ? 'tag-warn' : 'tag-info'}">${esc(pick(r.statusBadge, lang))}</span>
                ${r.extraStatusTag ? `<span class="tag">${esc(pick(r.extraStatusTag, lang))}</span>` : ''}
                <span class="tag">${esc(pick(r.languageLabel, lang))}</span>
                <span class="tag">${esc(pick(r.studyType, lang))}</span>
                <span class="tag ltr-inline">${r.year} · ${r.pages} ${esc(D.ui[lang].research.pagesLabel)}</span>
              </div>
              <h1 class="page-hero-title">${esc(pick(r.title, lang))}</h1>
              ${pick(r.title, lang) !== r.originalTitle ? `<p class="page-hero-subtitle">${esc(r.originalTitle)}</p>` : ''}
              <p class="page-hero-summary justify-text">${esc(pick(r.abstract, lang))}</p>
              <div class="page-hero-actions">
                <a href="#pdfReaderSection" class="btn btn-primary"><i class="fa-solid fa-book-open-reader" aria-hidden="true"></i><span>${esc(d.fullPdfReader)}</span></a>
                <a href="${pdfUrl}" download class="btn btn-secondary"><i class="fa-solid fa-download" aria-hidden="true"></i><span>${esc(d.pdfDownload)}</span></a>
                <a href="${pdfUrl}" target="_blank" rel="noopener" class="btn btn-outline"><i class="fa-solid fa-up-right-from-square" aria-hidden="true"></i><span>${esc(d.pdfOpenTab)}</span></a>
                <a href="${homeSectionUrl('research')}" class="btn btn-ghost"><i class="fa-solid fa-arrow-left dir-arrow" aria-hidden="true"></i><span>${esc(d.backToResearch)}</span></a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div class="detail-body">
        <div class="container">
          <div class="detail-layout">
            <div class="detail-main">
              ${
                r.statusTone === 'warn'
                  ? `<div class="callout warn"><strong><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>${esc(pick(r.statusBadge, lang))}</strong>${esc(pick(r.limitations, lang))}</div>`
                  : ''
              }

              <section class="detail-section">
                <h2><i class="fa-solid fa-align-left" aria-hidden="true"></i>${esc(d.abstract)}</h2>
                <p class="justify-text">${esc(pick(r.abstract, lang))}</p>
                <p class="research-transparency-note justify-text">
                  <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
                  <span>${esc(D.ui[lang].research.transparencyNotice)}</span>
                </p>
                <h3>${esc(d.keywords)}</h3>
                <div class="tags-wrap">
                  ${r.keywords.map((k) => `<span class="tag">${esc(k)}</span>`).join('')}
                </div>
              </section>

              <section class="detail-section">
                <h2><i class="fa-solid fa-bullseye" aria-hidden="true"></i>${esc(d.objectives)}</h2>
                <ul class="detail-list">
                  ${pick(r.objectives, lang).map((o) => `<li>${esc(o)}</li>`).join('')}
                </ul>
              </section>

              ${
                r.questions
                  ? `<section class="detail-section">
                       <h2><i class="fa-solid fa-circle-question" aria-hidden="true"></i>${esc(d.questions)}</h2>
                       <div class="rq-list">
                         ${pick(r.questions, lang)
                           .map(
                             (q) => `
                           <div class="rq-item">
                             <span class="rq-badge">${esc(q.id)}</span>
                             <p>${esc(q.text)}</p>
                           </div>`
                           )
                           .join('')}
                       </div>
                     </section>`
                  : ''
              }

              <section class="detail-section">
                <h2><i class="fa-solid fa-flask" aria-hidden="true"></i>${esc(d.methodology)}</h2>
                <p>${esc(pick(r.methodology, lang))}</p>
              </section>

              <section class="detail-section">
                <h2><i class="fa-solid fa-chart-simple" aria-hidden="true"></i>${esc(d.findingsOrStatus)}</h2>
                <ul class="detail-list">
                  ${pick(r.findings, lang).map((f) => `<li>${esc(f)}</li>`).join('')}
                </ul>
              </section>

              <section class="detail-section">
                <h2><i class="fa-solid fa-shield-halved" aria-hidden="true"></i>${esc(d.limitations)}</h2>
                <div class="callout warn">
                  <strong><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>${esc(d.limitations)}</strong>
                  ${esc(pick(r.limitations, lang))}
                </div>
                ${
                  r.aiDisclosure
                    ? `<div class="callout">
                         <strong><i class="fa-solid fa-file-shield" aria-hidden="true"></i>${esc(d.aiDisclosure)}</strong>
                         ${esc(pick(r.aiDisclosure, lang))}
                       </div>`
                    : ''
                }
                <p style="font-size:0.88rem;color:var(--text-muted);">${esc(d.referencesNote)}: ${esc(pick(r.referencesNote, lang))}</p>
              </section>

              <section class="detail-section" id="pdfReaderSection">
                <h2><i class="fa-regular fa-file-pdf" aria-hidden="true"></i>${esc(d.fullPdfReader)}</h2>
                ${C.buildPdfViewerHtml({
                  pdfPath: r.pdf,
                  title: pick(r.title, lang),
                  pages: r.pages,
                  sizeLabel: r.sizeLabel,
                  idPrefix: 'researchPdf',
                })}
              </section>
            </div>

            <aside class="detail-sidebar">
              <div class="sidebar-card">
                <a href="${pdfUrl}" target="_blank" rel="noopener" style="display:block;border:1px solid var(--border-strong);border-radius:var(--radius-img);overflow:hidden;">
                  <img src="${assetUrl(r.preview)}" alt="${esc(pick(r.title, lang))}" loading="lazy" />
                </a>
                <div class="sidebar-meta">
                  <div class="sidebar-meta-row"><small>${esc(d.author)}</small><strong>${esc(pick(r.author, lang))}</strong></div>
                  <div class="sidebar-meta-row"><small>${esc(d.language)}</small><strong>${esc(pick(r.languageLabel, lang))}</strong></div>
                  <div class="sidebar-meta-row"><small>${esc(d.year)}</small><strong class="ltr-inline">${r.year}</strong></div>
                  <div class="sidebar-meta-row"><small>${esc(d.pageCount)}</small><strong class="ltr-inline">${r.pages} ${esc(D.ui[lang].research.pagesLabel)}</strong></div>
                  <div class="sidebar-meta-row"><small>${esc(d.fileSize)}</small><strong class="ltr-inline">${esc(r.sizeLabel)}</strong></div>
                  <div class="sidebar-meta-row"><small>${esc(d.studyType)}</small><strong>${esc(pick(r.studyType, lang))}</strong></div>
                  <div class="sidebar-meta-row"><small>${esc(d.researchStatus)}</small><strong>${esc(pick(r.statusBadge, lang))}</strong></div>
                </div>
                <div class="sidebar-actions">
                  <a href="${pdfUrl}" download class="btn btn-primary btn-sm"><i class="fa-solid fa-download" aria-hidden="true"></i><span>${esc(d.pdfDownload)}</span></a>
                  <a href="${pdfUrl}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm"><i class="fa-solid fa-up-right-from-square" aria-hidden="true"></i><span>${esc(d.pdfOpenTab)}</span></a>
                  ${r.relatedGraduation ? `<a href="${pageUrl(r.relatedGraduation)}" class="btn btn-outline btn-sm"><i class="fa-solid fa-graduation-cap" aria-hidden="true"></i><span>${esc(d.backToGraduation)}</span></a>` : ''}
                  <a href="${homeSectionUrl('research')}" class="btn btn-ghost btn-sm"><i class="fa-solid fa-arrow-left dir-arrow" aria-hidden="true"></i><span>${esc(d.backToResearch)}</span></a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    `;
    C.bindPdfViewers(main);
  }

  /* ═══════════════════════════════════════════════════════════════
     GRADUATION PROJECT DEDICATED PAGE
     ═══════════════════════════════════════════════════════════════ */
  function renderGraduation() {
    const main = document.getElementById('mainContent');
    if (!main) return;
    const g = D.graduation;
    const lang = getLang();
    const d = D.ui[lang].detail;
    const pdfUrl = assetUrl(g.pdf);

    main.innerHTML = `
      <section class="page-hero">
        <div class="container">
          <nav class="breadcrumbs" aria-label="Breadcrumb">
            <a href="${pageUrl('')}">${esc(d.home)}</a>
            <span class="sep">/</span>
            <a href="${homeSectionUrl('education')}">${esc(D.ui[lang].nav.education)}</a>
            <span class="sep">/</span>
            <span class="current">${esc(d.graduation)}</span>
          </nav>
          <div class="page-hero-grid">
            <div>
              <div class="page-hero-badges">
                <span class="tag tag-accent">${esc(d.graduation)}</span>
                <span class="tag tag-ok">${lang === 'ar' ? 'ربيع 2026' : 'Spring 2026'}</span>
                <span class="tag ltr-inline">${g.pages} ${esc(D.ui[lang].research.pagesLabel)}</span>
              </div>
              <h1 class="page-hero-title">${esc(pick(g.title, lang))}</h1>
              <p class="page-hero-subtitle">${esc(pick(g.subtitle, lang))}</p>
              <p class="page-hero-summary justify-text">${esc(pick(g.summary, lang))}</p>
              <div class="page-hero-actions">
                <a href="#gradPdfSection" class="btn btn-primary"><i class="fa-solid fa-book-open-reader" aria-hidden="true"></i><span>${esc(d.readFullReport)}</span></a>
                <a href="${pdfUrl}" download class="btn btn-secondary"><i class="fa-solid fa-download" aria-hidden="true"></i><span>${esc(d.downloadFullReport)}</span></a>
                <a href="${pageUrl('projects/libyan-smart-meter/')}" class="btn btn-outline"><i class="fa-solid fa-diagram-project" aria-hidden="true"></i><span>${esc(d.projects)}</span></a>
              </div>
            </div>
            <div class="page-hero-media">
              <img src="${assetUrl(g.heroImage)}" alt="${esc(pick(g.title, lang))}" loading="eager" />
            </div>
          </div>
        </div>
      </section>

      <div class="detail-body">
        <div class="container">
          <div class="detail-layout">
            <div class="detail-main">
              <section class="detail-section">
                <div class="metrics-grid">
                  ${g.metrics
                    .map(
                      (m) => `
                    <div class="metric-card">
                      <span class="val">${esc(m.value)}</span>
                      <span class="lbl">${esc(pick(m.label, lang))}</span>
                    </div>`
                    )
                    .join('')}
                </div>
              </section>

              <section class="detail-section">
                <h2><i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i>${esc(d.problem)} &amp; ${esc(d.objectives)}</h2>
                <p class="justify-text">${esc(pick(g.problem, lang))}</p>
                <h3>${esc(d.objectives)}</h3>
                <ul class="detail-list">
                  ${pick(g.objectives, lang).map((o) => `<li>${esc(o)}</li>`).join('')}
                </ul>
              </section>

              <section class="detail-section">
                <h2><i class="fa-solid fa-sitemap" aria-hidden="true"></i>${esc(d.architecture)}</h2>
                <figure class="gallery-item" style="margin-bottom:8px;">
                  <button type="button" class="gallery-item-btn" data-lightbox-src="${assetUrl('assets/images/graduation/architecture.png')}" data-lightbox-caption="${esc(lang === 'ar' ? 'المعمارية الرباعية للنظام' : 'Four-tier system architecture')}">
                    <img src="${assetUrl('assets/images/graduation/architecture.png')}" alt="Libyan Smart Meter system architecture" loading="lazy" />
                  </button>
                </figure>
                <div class="arch-layers">
                  ${g.architectureLayers
                    .map(
                      (l) => `
                    <div class="arch-layer">
                      <strong>${esc(pick(l.name, lang))}</strong>
                      <p>${esc(pick(l.desc, lang))}</p>
                    </div>`
                    )
                    .join('')}
                </div>
              </section>

              <section class="detail-section">
                <h2><i class="fa-solid fa-cubes" aria-hidden="true"></i>${esc(d.components)}</h2>
                <div class="detail-two-col">
                  ${pick(g.components, lang)
                    .map(
                      (c) => `
                    <div class="detail-subbox">
                      <h3>${esc(c.title)}</h3>
                      <p>${esc(c.desc)}</p>
                    </div>`
                    )
                    .join('')}
                </div>
              </section>

              <section class="detail-section">
                <h2><i class="fa-regular fa-images" aria-hidden="true"></i>${esc(d.screenshots)}</h2>
                <div class="gallery-grid">
                  ${g.gallery
                    .map(
                      (item) => `
                    <figure class="gallery-item">
                      <button type="button" class="gallery-item-btn" data-lightbox-src="${assetUrl(item.src)}" data-lightbox-caption="${esc(pick(item.caption, lang))}">
                        <img src="${assetUrl(item.src)}" alt="${esc(pick(item.caption, lang))}" loading="lazy" />
                      </button>
                      <figcaption class="gallery-caption">${esc(pick(item.caption, lang))}</figcaption>
                    </figure>`
                    )
                    .join('')}
                </div>
              </section>

              <section class="detail-section">
                <h2><i class="fa-solid fa-vial-circle-check" aria-hidden="true"></i>${esc(d.testing)}</h2>
                <div class="table-wrap">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>${lang === 'ar' ? 'نطاق الاختبار' : 'Test Layer'}</th>
                        <th>${lang === 'ar' ? 'الأداة' : 'Tool'}</th>
                        <th>${lang === 'ar' ? 'ظروف التشغيل' : 'Condition'}</th>
                        <th>${lang === 'ar' ? 'النتيجة' : 'Reported Result'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${g.testTable
                        .map(
                          (row) => `
                        <tr>
                          <td><strong>${esc(pick(row.layer, lang))}</strong></td>
                          <td class="num">${esc(row.tool)}</td>
                          <td>${esc(pick(row.condition, lang))}</td>
                          <td class="num">${esc(pick(row.result, lang))}</td>
                        </tr>`
                        )
                        .join('')}
                    </tbody>
                  </table>
                </div>
                <p style="font-size:0.82rem;color:var(--text-muted);">${esc(pick(g.testFootnote, lang))}</p>
              </section>

              <section class="detail-section">
                <h2><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>${esc(d.limitations)} &amp; ${esc(d.futureWork)}</h2>
                <div class="callout warn">
                  <strong><i class="fa-solid fa-shield-halved" aria-hidden="true"></i>${esc(d.limitations)}</strong>
                  <ul class="detail-list" style="margin-top:8px;">
                    ${pick(g.limitations, lang).map((l) => `<li>${esc(l)}</li>`).join('')}
                  </ul>
                </div>
                <h3>${esc(d.futureWork)}</h3>
                <ul class="detail-list">
                  ${pick(g.futureWork, lang).map((f) => `<li>${esc(f)}</li>`).join('')}
                </ul>
              </section>

              <section class="detail-section" id="gradPdfSection">
                <h2><i class="fa-regular fa-file-pdf" aria-hidden="true"></i>${esc(d.fullPdfReader)} (${g.pages} ${esc(D.ui[lang].research.pagesLabel)})</h2>
                ${C.buildPdfViewerHtml({
                  pdfPath: g.pdf,
                  title: 'Libyan Smart Meter — B.Sc. Graduation Report',
                  pages: g.pages,
                  sizeLabel: g.sizeLabel,
                  idPrefix: 'gradPdf',
                })}
              </section>
            </div>

            <aside class="detail-sidebar">
              <div class="sidebar-card">
                <h3>${esc(d.metadata)}</h3>
                <div class="sidebar-meta">
                  ${g.meta
                    .map(
                      (m) => `
                    <div class="sidebar-meta-row">
                      <small>${esc(pick(m.label, lang))}</small>
                      <strong>${esc(pick(m.value, lang))}</strong>
                    </div>`
                    )
                    .join('')}
                </div>
              </div>
              <div class="sidebar-card">
                <h3>${esc(d.links)}</h3>
                <div class="sidebar-actions">
                  <a href="${pdfUrl}" download class="btn btn-primary btn-sm"><i class="fa-solid fa-download" aria-hidden="true"></i><span>${esc(d.downloadFullReport)}</span></a>
                  <a href="${pdfUrl}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm"><i class="fa-solid fa-up-right-from-square" aria-hidden="true"></i><span>${esc(d.pdfOpenTab)}</span></a>
                  <a href="https://github.com/Nojaid-Ad/Graduation_Project" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm"><i class="fa-brands fa-github" aria-hidden="true"></i><span>${esc(d.githubRepo)}</span></a>
                  <a href="${pageUrl('research/libyan-smart-meter/')}" class="btn btn-ghost btn-sm"><i class="fa-solid fa-file-lines" aria-hidden="true"></i><span>${lang === 'ar' ? 'الورقة البحثية المرافقة (8 ص)' : 'Companion Paper (8p)'}</span></a>
                  <a href="${homeSectionUrl('projects')}" class="btn btn-ghost btn-sm"><i class="fa-solid fa-arrow-left dir-arrow" aria-hidden="true"></i><span>${esc(d.backToProjects)}</span></a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    `;
    bindGallery(main);
    C.bindPdfViewers(main);
  }

  /* ═══════════════════════════════════════════════════════════════
     BOOK / MANUSCRIPT PAGE RENDERER
     ═══════════════════════════════════════════════════════════════ */
  function renderBook() {
    const main = document.getElementById('mainContent');
    if (!main) return;
    const b = D.book;
    const lang = getLang();
    const d = D.ui[lang].detail;
    const pdfUrl = assetUrl(b.pdf);

    main.innerHTML = `
      <section class="page-hero">
        <div class="container">
          <nav class="breadcrumbs" aria-label="Breadcrumb">
            <a href="${pageUrl('')}">${esc(d.home)}</a>
            <span class="sep">/</span>
            <a href="${homeSectionUrl('books')}">${esc(d.books)}</a>
            <span class="sep">/</span>
            <span class="current">Flutter</span>
          </nav>
          <div class="page-hero-grid">
            <div>
              <div class="page-hero-badges">
                <span class="tag tag-warn">${esc(pick(b.status, lang))}</span>
                <span class="tag">${lang === 'ar' ? 'العربية' : 'Arabic'}</span>
                <span class="tag ltr-inline">${b.pages} ${esc(D.ui[lang].research.pagesLabel)}</span>
              </div>
              <h1 class="page-hero-title">${esc(pick(b.title, lang))}</h1>
              <p class="page-hero-summary justify-text">${esc(pick(b.summary, lang))}</p>
              <div class="page-hero-actions">
                <a href="#bookPdfSection" class="btn btn-primary"><i class="fa-solid fa-eye" aria-hidden="true"></i><span>${esc(d.previewPdf)}</span></a>
                <a href="${pdfUrl}" download class="btn btn-secondary"><i class="fa-solid fa-download" aria-hidden="true"></i><span>${esc(d.downloadManuscript)}</span></a>
                <a href="${homeSectionUrl('books')}" class="btn btn-outline"><i class="fa-solid fa-arrow-left dir-arrow" aria-hidden="true"></i><span>${esc(d.backToBooks)}</span></a>
              </div>
            </div>
            <div class="page-hero-media portrait">
              <img src="${assetUrl(b.cover)}" alt="${esc(pick(b.title, lang))}" loading="eager" />
            </div>
          </div>
        </div>
      </section>

      <div class="detail-body">
        <div class="container">
          <div class="detail-layout">
            <div class="detail-main">
              <div class="callout warn">
                <strong><i class="fa-solid fa-pen-nib" aria-hidden="true"></i>${esc(pick(b.status, lang))}</strong>
                ${esc(pick(b.disclaimer, lang))}
              </div>

              <section class="detail-section">
                <h2><i class="fa-solid fa-users" aria-hidden="true"></i>${esc(d.intendedReaders)}</h2>
                <ul class="detail-list">
                  ${pick(b.readers, lang).map((x) => `<li>${esc(x)}</li>`).join('')}
                </ul>
              </section>

              <section class="detail-section">
                <h2><i class="fa-solid fa-bullseye" aria-hidden="true"></i>${esc(d.learningObjectives)}</h2>
                <ul class="detail-list">
                  ${pick(b.objectives, lang).map((x) => `<li>${esc(x)}</li>`).join('')}
                </ul>
              </section>

              <section class="detail-section">
                <h2><i class="fa-solid fa-file-lines" aria-hidden="true"></i>${esc(d.availablePages)}</h2>
                <ul class="detail-list">
                  ${pick(b.availablePages, lang).map((x) => `<li>${esc(x)}</li>`).join('')}
                </ul>
              </section>

              <section class="detail-section">
                <h2><i class="fa-solid fa-route" aria-hidden="true"></i>${esc(d.plannedPath)}</h2>
                <ul class="detail-list">
                  ${pick(b.plannedPath, lang).map((x) => `<li>${esc(x)}</li>`).join('')}
                </ul>
              </section>

              <section class="detail-section" id="bookPdfSection">
                <h2><i class="fa-regular fa-file-pdf" aria-hidden="true"></i>${esc(d.previewPdf)}</h2>
                ${C.buildPdfViewerHtml({
                  pdfPath: b.pdf,
                  title: pick(b.title, lang),
                  pages: b.pages,
                  sizeLabel: b.sizeLabel,
                  idPrefix: 'bookPdf',
                })}
              </section>
            </div>

            <aside class="detail-sidebar">
              <div class="sidebar-card">
                <h3>${esc(d.metadata)}</h3>
                <div class="sidebar-meta">
                  <div class="sidebar-meta-row"><small>${esc(d.author)}</small><strong>${esc(pick(b.author, lang))}</strong></div>
                  <div class="sidebar-meta-row"><small>${esc(d.status)}</small><strong>${esc(pick(b.status, lang))}</strong></div>
                  <div class="sidebar-meta-row"><small>${esc(d.language)}</small><strong>${lang === 'ar' ? 'العربية' : 'Arabic'}</strong></div>
                  <div class="sidebar-meta-row"><small>${esc(d.pageCount)}</small><strong class="ltr-inline">${b.pages} ${esc(D.ui[lang].research.pagesLabel)}</strong></div>
                  <div class="sidebar-meta-row"><small>${esc(d.fileSize)}</small><strong class="ltr-inline">${esc(b.sizeLabel)}</strong></div>
                </div>
                <div class="sidebar-actions">
                  <a href="${pdfUrl}" download class="btn btn-primary btn-sm"><i class="fa-solid fa-download" aria-hidden="true"></i><span>${esc(d.downloadManuscript)}</span></a>
                  <a href="${pdfUrl}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm"><i class="fa-solid fa-up-right-from-square" aria-hidden="true"></i><span>${esc(d.pdfOpenTab)}</span></a>
                  <a href="${homeSectionUrl('books')}" class="btn btn-ghost btn-sm"><i class="fa-solid fa-arrow-left dir-arrow" aria-hidden="true"></i><span>${esc(d.backToBooks)}</span></a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    `;
    C.bindPdfViewers(main);
  }

  /* ───── Dispatcher ───── */
  function renderCurrentPage() {
    const type = document.body.dataset.page || 'home';
    const slug = document.body.dataset.slug || '';
    C.renderShell();
    if (type === 'home') renderHome();
    else if (type === 'project') renderProject(slug);
    else if (type === 'research') renderResearch(slug);
    else if (type === 'graduation') renderGraduation();
    else if (type === 'book') renderBook();
  }

  document.addEventListener('DOMContentLoaded', renderCurrentPage);
  window.addEventListener('languageChanged', renderCurrentPage);
})();

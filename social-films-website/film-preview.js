/* Social Films — film preview window, shared by the Work page and the homepage.
   Any element with data-film="YouTube ID" opens it. */
(function () {
  'use strict';
  // A page can swap the "Book a call" button for a link to the Work page: <script src="film-preview.js" data-cta="work">
  var ctaWork = !!(document.currentScript && document.currentScript.getAttribute('data-cta') === 'work');

  // ── Film preview window (Work and Studio pages): opens on click and plays straight away ──
  // One list of films for every page. To add a film, add it here and as a tile (data-film="ID") in work.html or index.html.
  var FILMS = [
    { id: 'XUd0sNe3_0s', title: 'Meet the Community', tag: 'BANGKOK COMMUNITY HELP', meta: 'Bangkok Community Help Foundation · Khlong Toei, Bangkok',
      desc: 'Co-founder Friso’s dream is a society where foundations like his aren’t needed anymore. Filmed in Khlong Toei, Bangkok.',
      img: 'assets/home/bangkok-community-help-sm.jpg' },
    { id: '4KKgpWyeHsA', title: 'Fiercely Strong & Resilient', tag: 'AMAL NONPROFIT', meta: 'Mission film · Marrakech, Morocco',
      desc: 'A mission film for Amal, a non-profit in Marrakech, Morocco.',
      img: 'assets/home/amal-fiercely-strong.jpg' },
    { id: 'rMMjKdblm54', title: 'Pack for a Purpose', tag: 'RELAIS & CHÂTEAUX', meta: 'Relais & Châteaux × non-profit Pack for a Purpose · Galápagos, Ecuador',
      desc: 'Hospitality meets purpose: Relais & Châteaux and the non-profit Pack for a Purpose, filmed together in the Galápagos, Ecuador.',
      img: 'assets/home/pack-for-a-purpose.jpg' },
    { id: 'pNAEqzWI60A', title: 'Inclusive Care', tag: 'THE CMA', meta: 'Canadian Medical Association · St. John’s, Newfoundland',
      desc: 'Physicians, patients and outreach providers on what inclusive care means in practice, filmed in St. John’s, Newfoundland.',
      img: 'assets/home/inclusive-care.jpg' },
    { id: 'pcd5yo7Gl_c', title: 'The Value of Perspective', tag: 'THE CMA', meta: 'Canadian Medical Association · Winkler, Manitoba', workOnly: true,
      desc: 'Dr. Dipeeka Kumari on moving from Pakistan to Canada, and practising rural medicine in both.',
      img: 'assets/home/value-of-perspective.jpg' },
    { id: 'isZqpC0MnEg', title: 'Designing the Front Lines', tag: 'THE CMA', meta: 'Canadian Medical Association · Whitehorse, Yukon', workOnly: true,
      desc: 'Facing a shortage of clinic space, physicians in Whitehorse, Yukon designed and built their own.',
      img: 'assets/home/designing-the-front-lines.jpg' },
    { id: 'adBSNQKS7Aw', title: 'Choices for Youth', tag: 'THE CMA', meta: 'Canadian Medical Association · St. John’s, Newfoundland', workOnly: true,
      desc: 'A docu-series with the Canadian Medical Association, filmed in St. John’s, Newfoundland.',
      img: 'assets/home/choices-for-youth.webp' },
    { id: 'FzKT_gkv2Pk', title: 'Morocco Post-Earthquake', tag: 'SELINA', meta: 'Selina × Amal · Post-earthquake tourism film · Morocco',
      desc: 'Selina × Amal: a post-earthquake tourism film from Morocco.',
      img: 'assets/home/selina.webp' }
  ];
  var filmById = function (id) { return FILMS.filter(function (f) { return f.id === id; })[0]; };
  var triggers = document.querySelectorAll('[data-film]');
  if (triggers.length) {
    var pv = document.createElement('div');
    pv.className = 'pv'; pv.id = 'preview'; pv.hidden = true;
    pv.innerHTML =
      '<div class="pv-backdrop" data-close></div>' +
      '<div class="pv-panel" role="dialog" aria-modal="true" aria-labelledby="pv-title">' +
        '<button class="pv-close" type="button" data-close aria-label="Close preview">×</button>' +
        '<div class="pv-top"><div class="pv-info">' +
          '<div class="showcase-kicker"><span class="showcase-mark" aria-hidden="true">SF</span><span>Social Films</span></div>' +
          '<h2 id="pv-title" class="pv-title"></h2>' +
          '<div class="showcase-meta"><span class="showcase-tag pv-tag"></span><span class="pv-where"></span></div>' +
          '<p class="pv-desc"></p>' +
          (ctaWork
            ? '<a class="btn btn-light pv-book" href="work.html">Our work</a>'
            : '<a class="btn btn-light pv-book" href="https://calendly.com/socialfilms-ca/30min" target="_blank" rel="noopener">Book a call</a>') +
        '</div><div class="pv-video"></div></div>' +
        '<div class="pv-more"><h3 class="pv-more-title">More like this</h3><div class="pv-more-row"></div></div>' +
      '</div>';
    document.body.appendChild(pv);
    var pvVideo = pv.querySelector('.pv-video');
    var pvMore = pv.querySelector('.pv-more-row');
    var lastFocus = null;
    var closePreview = function () {
      pvVideo.innerHTML = '';
      pv.hidden = true;
      document.documentElement.classList.remove('pv-open');
      if (location.hash && history.replaceState) history.replaceState(null, '', location.pathname + location.search);
      if (lastFocus) lastFocus.focus();
    };
    var openPreview = function (film) {
      if (!film) return;
      if (pv.hidden) lastFocus = document.activeElement;
      pv.querySelector('.pv-title').textContent = film.title;
      pv.querySelector('.pv-tag').textContent = film.tag;
      pv.querySelector('.pv-where').textContent = film.meta;
      pv.querySelector('.pv-desc').textContent = film.desc;
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + film.id + '?autoplay=1&rel=0&playsinline=1&iv_load_policy=3&color=white&vq=hd1080';
      f.allow = 'autoplay; fullscreen; picture-in-picture';
      f.setAttribute('allowfullscreen', '');
      f.title = film.title;
      pvVideo.innerHTML = '';
      pvVideo.appendChild(f);
      // "More like this": every other film, each opening its own preview
      pvMore.innerHTML = '';
      FILMS.forEach(function (other) {
        if (other === film) return;
        // Films marked workOnly show here only on a page that has their tile
        if (other.workOnly && !document.querySelector('[data-film="' + other.id + '"]')) return;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'pv-card';
        b.innerHTML = '<img alt="" loading="lazy"><span class="tile-shade" aria-hidden="true"></span><span class="tile-copy"><span class="tile-tag"></span><span class="tile-title"></span></span>';
        b.querySelector('img').src = other.img;
        b.querySelector('.tile-tag').textContent = other.tag;
        b.querySelector('.tile-title').textContent = other.title;
        b.setAttribute('aria-label', 'Preview ' + other.title);
        b.addEventListener('click', function () { openPreview(other); });
        pvMore.appendChild(b);
      });
      pv.hidden = false;
      document.documentElement.classList.add('pv-open');
      pv.querySelector('.pv-panel').scrollTop = 0;
      pv.querySelector('.pv-close').focus();
    };
    triggers.forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();                       // stay on this page
        openPreview(filmById(el.getAttribute('data-film')));
      });
    });
    pv.querySelectorAll('[data-close]').forEach(function (el) { el.addEventListener('click', closePreview); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pv.hidden) closePreview(); });
    // A link with a film in the address (e.g. work.html#rMMjKdblm54) opens that film's preview
    // Old video IDs, still used by links in the partnership kit PDF, open the film's current video
    var MOVED = { '1qZLS0R7xnE': '4KKgpWyeHsA', 'lx7WtMI8dM4': 'rMMjKdblm54', '3RZTWwOD4mw': 'FzKT_gkv2Pk' };
    var openFromAddress = function () { var id = location.hash.slice(1); openPreview(filmById(MOVED[id] || id)); };
    openFromAddress();
    window.addEventListener('hashchange', openFromAddress);
  }
})();

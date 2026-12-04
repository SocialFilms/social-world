/* Social Films — shared behaviour */
(function () {
  'use strict';

  // ── Click-to-play Vimeo and YouTube facades ──────────────────────
  // No iframe loads until the user hits play, keeping pages light.
  document.querySelectorAll('.video').forEach(function (el) {
    el.addEventListener('click', function () {
      if (el.dataset.playing) return;
      el.dataset.playing = '1';
      var yt = el.getAttribute('data-youtube');
      var id = yt || el.getAttribute('data-vimeo');
      var iframe = document.createElement('iframe');
      iframe.src = yt
        ? 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1&iv_load_policy=3&color=white&vq=hd1080'
        : 'https://player.vimeo.com/video/' + id + '?autoplay=1&title=0&byline=0&portrait=0&dnt=1';
      iframe.allow = 'autoplay; fullscreen; picture-in-picture';
      iframe.setAttribute('allowfullscreen', '');
      iframe.title = el.getAttribute('aria-label') || 'Video';
      el.appendChild(iframe);
      var play = el.querySelector('.play');
      if (play) play.style.display = 'none';
      var featured = el.closest('.featured');
      if (featured) featured.classList.add('is-playing');
    });
  });

  // ── Film preview window (Work and Studio pages): opens on click and plays straight away ──
  // One list of films for every page. To add a film, add it here and as a tile in work.html.
  var FILMS = [
    { id: '1qZLS0R7xnE', title: 'Fiercely Strong & Resilient', tag: 'AMAL NONPROFIT', meta: 'Mission film · Marrakech, Morocco',
      desc: 'A mission film for Amal, a non-profit in Marrakech, Morocco.',
      img: 'https://i.ytimg.com/vi/1qZLS0R7xnE/maxresdefault.jpg' },
    { id: 'lx7WtMI8dM4', title: 'Pack for a Purpose', tag: 'RELAIS & CHÂTEAUX', meta: 'Relais & Châteaux × non-profit Pack for a Purpose · Galápagos, Ecuador',
      desc: 'Hospitality meets purpose: Relais & Châteaux and the non-profit Pack for a Purpose, filmed together in the Galápagos, Ecuador.',
      img: 'https://i.ytimg.com/vi/lx7WtMI8dM4/maxresdefault.jpg' },
    { id: 'adBSNQKS7Aw', title: 'Choices for Youth', tag: 'THE CMA', meta: 'Canadian Medical Association · St. John’s, Newfoundland',
      desc: 'A docu-series with the Canadian Medical Association, filmed in St. John’s, Newfoundland.',
      img: 'assets/home/choices-for-youth.webp' },
    { id: '3RZTWwOD4mw', title: 'Morocco Post-Earthquake', tag: 'SELINA', meta: 'Selina × Amal · Post-earthquake tourism film · Morocco',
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
          '<a class="btn btn-light pv-book" href="https://calendly.com/socialfilms-ca/30min" target="_blank" rel="noopener">Book a call</a>' +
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
    // A link with a film in the address (e.g. work.html#lx7WtMI8dM4) opens that film's preview
    var openFromAddress = function () { openPreview(filmById(location.hash.slice(1))); };
    openFromAddress();
    window.addEventListener('hashchange', openFromAddress);
  }

  // ── Work page film row: on phones it loops when you swipe (no auto-scroll) ──
  var row = document.querySelector('.shelf-row');
  if (row) {
    var originals = Array.prototype.slice.call(row.children);
    for (var n = 0; n < 2; n++) {
      originals.forEach(function (el) {
        var copy = el.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        copy.setAttribute('data-copy', '');
        copy.removeAttribute('aria-current');
        copy.tabIndex = -1;
        copy.addEventListener('click', function () { el.click(); });   // a copy plays its original
        row.appendChild(copy);
      });
    }
    var phone = window.matchMedia('(max-width: 760px)');
    var setW = 0;
    var measureRow = function () { setW = phone.matches ? row.children[originals.length].offsetLeft - originals[0].offsetLeft : 0; };
    measureRow();
    window.addEventListener('resize', measureRow);
    row.addEventListener('scroll', function () {
      if (setW && row.scrollLeft >= setW * 2) row.scrollLeft -= setW;
      else if (setW && row.scrollLeft < 1) row.scrollLeft += setW;
    }, { passive: true });
  }

  // ── Category filter (Work page) ──────────────────────
  var chips = document.querySelectorAll('.chip');
  var cards = document.querySelectorAll('.card');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      chip.setAttribute('aria-pressed', 'true');
      var f = chip.getAttribute('data-filter');
      cards.forEach(function (card) {
        var match = f === 'all' || card.getAttribute('data-category') === f;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  // ── Hero reel: sound toggle + reduced-motion respect ──
  var reel = document.querySelector('.hero-reel video');
  var toggle = document.querySelector('.sound-toggle');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reel) {
    reel.muted = true;
    if (still) { reel.removeAttribute('autoplay'); reel.pause(); }
    else reel.play().catch(function () {});
  }
  if (reel && toggle) {
    toggle.addEventListener('click', function () {
      var on = reel.muted;                 // turning sound ON
      reel.muted = !on;
      if (on) reel.play().catch(function () {});
      toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
      toggle.querySelector('.label').textContent = on ? 'Sound on' : 'Watch with sound';
    });
  }

  // ── Contact form: Netlify Forms saves it; a server function emails the thank-you ──
  var form = document.querySelector("form[data-project-form]");
  if (!form) return;
  // contact.html?topic=initiative (or sponsor, brand…) preselects the topic
  var want = new URLSearchParams(location.search).get("topic");
  if (want && form.elements.topic) {
    var opt = form.elements.topic.querySelector('option[value="' + want + '"]');
    if (opt) opt.selected = true;
  }
  var thanks = form.parentNode.querySelector(".form-thanks");
  var status = form.querySelector(".form-status");
  function showThanks() { form.hidden = true; thanks.hidden = false; }
  if (new URLSearchParams(location.search).get("sent") === "1") showThanks();
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var hp = form.elements["sf-hp-check"]; if (hp) hp.value = ""; // browser autofill can fill the hidden spam trap
    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true; btn.textContent = "Sending…"; status.hidden = true;
    fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(new FormData(form)).toString()
    }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      showThanks(); thanks.scrollIntoView({ behavior: "smooth", block: "center" });
    }).catch(function () {
      btn.disabled = false; btn.textContent = "Send inquiry";
      status.hidden = false;
      status.innerHTML = 'Something went wrong sending your inquiry. Please try again, or email <a href="mailto:info@socialfilms.ca">info@socialfilms.ca</a>.';
    });
  });
})();

/* Social Films — phones and tablets: open and close the menu (☰) */
(function () {
  "use strict";
  document.querySelectorAll(".menu-toggle").forEach(function (btn) {
    var bar = btn.closest(".topbar, .nav");
    if (!bar) return;
    function set(open) {
      bar.classList.toggle("menu-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    btn.addEventListener("click", function (e) { e.stopPropagation(); set(!bar.classList.contains("menu-open")); });
    // a link in the menu closes it (important for links to sections on the same page)
    bar.querySelectorAll("#site-menu a").forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && bar.classList.contains("menu-open")) { set(false); btn.focus(); } });
    document.addEventListener("click", function (e) { if (bar.classList.contains("menu-open") && !bar.contains(e.target)) set(false); });
  });
})();

// ── Upcoming missions carousel: moves to the next mission every 20 seconds ──
(function () {
  var box = document.querySelector('.mission-carousel');
  if (!box) return;
  var track = box.querySelector('.mc-track');
  var slides = Array.prototype.slice.call(track.children);
  if (slides.length < 2) return;
  var i = 0, timer = null, held = false;
  function show(n) {
    i = (n + slides.length) % slides.length;
    track.style.transform = 'translateX(' + (-100 * i) + '%)';
    slides.forEach(function (s, k) {
      var on = k === i;
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
      s.querySelectorAll('a, button').forEach(function (el) { el.tabIndex = on ? 0 : -1; });
    });
  }
  function restart() { clearInterval(timer); timer = setInterval(function () { if (!held && !document.hidden) show(i + 1); }, 20000); }
  box.querySelector('.mc-prev').addEventListener('click', function () { show(i - 1); restart(); });
  box.querySelector('.mc-next').addEventListener('click', function () { show(i + 1); restart(); });
  box.addEventListener('mouseenter', function () { held = true; });
  box.addEventListener('mouseleave', function () { held = false; });
  box.addEventListener('focusin', function () { held = true; });
  box.addEventListener('focusout', function () { held = false; });
  // swipe on phones
  var x0 = null;
  box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) { show(dx < 0 ? i + 1 : i - 1); restart(); }
  }, { passive: true });
  show(0);
  restart();
})();

/* Social Films — Work page: Shorts carousel (hover preview, slow auto-drift on computers only, full-screen player) */
(function () {
  "use strict";
  var rail = document.getElementById("shortsRail");
  if (!rail) return;
  var reels = [].slice.call(rail.querySelectorAll("button.short"));
  /* One hidden copy of the set follows the originals, so the drift loops seamlessly with no rewind */
  reels.forEach(function (r) {
    var c = r.cloneNode(true);
    c.setAttribute("aria-hidden", "true"); c.tabIndex = -1; c.classList.add("short--copy");
    rail.appendChild(c);
  });
  var setW = 0;
  function measure() { var first = rail.querySelector(".short--copy"); setW = first ? first.offsetLeft - reels[0].offsetLeft : 0; }
  measure(); window.addEventListener("resize", measure);
  var pl = document.getElementById("sPlayer"), pv = document.getElementById("spVideo"), cur = 0, last = null;
  var fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  rail.querySelectorAll(".short").forEach(function (r) {
    var v = r.querySelector("video");
    if (fine && v) {
      r.addEventListener("mouseenter", function () { var p = v.play(); if (p && p.then) p.then(function () { r.classList.add("previewing"); }, function () {}); });
      r.addEventListener("mouseleave", function () { v.pause(); r.classList.remove("previewing"); });
    }
    if (v) r.addEventListener("click", function () { v.pause(); r.classList.remove("previewing"); open(+r.dataset.i); });
  });
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var phone = window.matchMedia("(max-width: 760px)");   // no auto-drift on phones
  var pos = rail.scrollLeft, hovering = false, until = 0, visible = true, lastT = 0, SPEED = 26;
  function hold(ms) { until = Math.max(until, performance.now() + ms); }
  function step(d) {
    hold(4000);
    if (setW && d < 0 && rail.scrollLeft < rail.clientWidth) { rail.scrollLeft += setW; pos = rail.scrollLeft; }
    if (setW && d > 0 && rail.scrollLeft >= setW) { rail.scrollLeft -= setW; pos = rail.scrollLeft; }
    rail.scrollBy({ left: d * rail.clientWidth * 0.8, behavior: "smooth" });
  }
  var sp = document.getElementById("sPrev"), sn = document.getElementById("sNext");
  if (sp) sp.onclick = function () { step(-1); };
  if (sn) sn.onclick = function () { step(1); };
  rail.addEventListener("mouseenter", function () { hovering = true; });
  rail.addEventListener("mouseleave", function () { hovering = false; });
  rail.addEventListener("touchstart", function () { hold(5000); }, { passive: true });
  rail.addEventListener("wheel", function () { hold(4000); }, { passive: true });
  /* Click and drag with the mouse to move through the reels (touch already swipes natively) */
  var drag = null, dragged = false;
  rail.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag = { x: e.clientX, left: rail.scrollLeft }; dragged = false; hold(4000);
  });
  window.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x;
    if (!dragged && Math.abs(dx) < 6) return;
    if (!dragged) { dragged = true; rail.classList.add("dragging"); }
    var left = drag.left - dx;
    if (setW) {   // keep looping while dragging past either end
      while (left >= setW) { left -= setW; drag.left -= setW; }
      while (left < 0) { left += setW; drag.left += setW; }
    }
    rail.scrollLeft = left; pos = left; hold(4000);
  });
  window.addEventListener("pointerup", function () {
    if (!drag) return;
    drag = null; rail.classList.remove("dragging");
  });
  rail.addEventListener("click", function (e) {   // a drag should not also open the video
    if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; }
  }, true);
  rail.addEventListener("dragstart", function (e) { e.preventDefault(); });
  rail.addEventListener("focusin", function () { hold(6000); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(rail);
  function tick(t) {
    var dt = lastT ? Math.min(t - lastT, 100) : 0; lastT = t;
    if (Math.abs(rail.scrollLeft - Math.round(pos)) > 2) pos = rail.scrollLeft;
    if (!reduce && !phone.matches && visible && !hovering && pl.hidden && t > until && setW > 0) {
      pos += SPEED * dt / 1000;
      if (pos >= setW) pos -= setW;   // copies look identical, so the jump back is invisible
      rail.scrollLeft = pos;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  function load(i) {
    cur = (i + reels.length) % reels.length; var r = reels[cur];
    pv.src = r.dataset.src; pv.poster = r.querySelector("video").getAttribute("poster");
    document.getElementById("spTitle").textContent = r.querySelector(".st").textContent;
    document.getElementById("spPlace").textContent = r.querySelector(".sp").textContent;
    document.getElementById("spIg").href = r.dataset.ig;
    pv.muted = false; var p = pv.play(); if (p && p.catch) p.catch(function () {});
  }
  function open(i) { last = document.activeElement; pl.hidden = false; document.body.style.overflow = "hidden"; load(i); document.getElementById("spClose").focus(); }
  function close() { pv.pause(); pv.removeAttribute("src"); pv.load(); pl.hidden = true; document.body.style.overflow = ""; if (last) last.focus(); }
  document.getElementById("spClose").onclick = close;
  document.getElementById("spPrev").onclick = function () { load(cur - 1); };
  document.getElementById("spNext").onclick = function () { load(cur + 1); };
  pl.addEventListener("click", function (e) { if (e.target === pl) close(); });
  document.addEventListener("keydown", function (e) {
    if (pl.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") load(cur + 1);
    if (e.key === "ArrowLeft") load(cur - 1);
  });
})();

/* Social Films — Creator Collective application (Netlify Forms; a server function emails the confirmation) */
(function () {
  "use strict";
  var form = document.querySelector("form[data-creator-form]");
  if (!form) return;
  var thanks = form.parentNode.querySelector(".form-thanks");
  var status = form.querySelector(".form-status");
  var group = form.querySelector("[data-required-group]");
  var err = group.querySelector(".checks-err");
  function showThanks() { form.hidden = true; thanks.hidden = false; }
  if (new URLSearchParams(location.search).get("sent") === "1") showThanks();
  /* Mission dropdown: lists every slide in the "Upcoming missions" slider, so adding or removing a slide updates it */
  var missionSel = form.querySelector("[data-mission-select]");
  var regionsField = form.querySelector("[data-tags]");
  var regionsErr = form.querySelector(".regions-err");
  if (missionSel) {
    var anyOpt = missionSel.querySelector('option[value="Any upcoming mission"]');
    document.querySelectorAll(".mc-slide[data-mission]").forEach(function (slide) {
      var o = document.createElement("option");
      o.value = o.textContent = slide.getAttribute("data-mission");
      missionSel.insertBefore(o, anyOpt);
      var btn = slide.querySelector("[data-apply-mission]");
      if (btn) btn.addEventListener("click", function () { missionSel.value = o.value; missionSel.dispatchEvent(new Event("change")); });
    });
    missionSel.addEventListener("change", function () {
      var other = missionSel.value === "Somewhere else";
      regionsField.hidden = !other;
      if (!other && regionsErr) regionsErr.hidden = true;
    });
  }
  var otherBox = group.querySelector('input[value="Other"]');
  var otherField = group.querySelector(".other-field");
  var otherInput = otherField && otherField.querySelector("input");
  group.addEventListener("change", function () {
    if (group.querySelector("input[type=checkbox]:checked")) err.hidden = true;
    if (otherBox && otherField) {
      otherField.hidden = !otherBox.checked;
      otherInput.required = otherBox.checked;
      if (otherBox.checked) otherInput.focus(); else otherInput.value = "";
    }
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!group.querySelector("input[type=checkbox]:checked")) { err.hidden = false; group.querySelector("input").focus(); return; }
    if (!form.reportValidity()) return;
    var regions = form.elements.regions;
    if (missionSel && missionSel.value === "Somewhere else" && regions && !regions.value) {
      regionsErr.hidden = false; form.querySelector("#region-input").focus(); return;
    }
    var data = new FormData(form);
    if (missionSel && missionSel.value !== "Somewhere else") data.set("regions", "");
    var hp = form.elements["sf-hp-check"]; if (hp) { hp.value = ""; data.set("sf-hp-check", ""); } // browser autofill can fill the hidden spam trap
    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true; btn.textContent = "Sending…"; status.hidden = true;
    fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(data).toString()
    }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      showThanks(); thanks.scrollIntoView({ behavior: "smooth", block: "center" });
    }).catch(function () {
      btn.disabled = false; btn.textContent = "Apply now";
      status.hidden = false;
      status.innerHTML = 'Something went wrong sending your application. Please try again, or email <a href="mailto:info@socialfilms.ca">info@socialfilms.ca</a>.';
    });
  });
})();

/* Social Films — Creator form: preferred regions tag picker (type, pick from the list, add as many as you like) */
(function () {
  "use strict";
  var root = document.querySelector("[data-tags]");
  if (!root) return;
  var REGIONS = ["Anywhere", "Africa", "North Africa", "West Africa", "East Africa", "Central Africa", "Southern Africa", "Middle East", "Central Asia", "South Asia", "Southeast Asia", "East Asia", "Oceania", "Pacific Islands", "Europe", "Western Europe", "Eastern Europe", "Scandinavia", "Mediterranean", "North America", "Central America", "Caribbean", "South America", "Latin America", "Arctic"];
  var COUNTRIES = ["Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Côte d’Ivoire", "Croatia", "Cuba", "Cyprus", "Czechia", "Democratic Republic of the Congo", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Greenland", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana", "Haiti", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Kosovo", "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar", "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway", "Oman", "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Puerto Rico", "Qatar", "Romania", "Russia", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "São Tomé and Príncipe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria", "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Türkiye", "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City", "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"];
  var ALL = REGIONS.map(function (n) { return { n: n, k: "Region" }; }).concat(COUNTRIES.map(function (n) { return { n: n, k: "" }; }));
  var input = root.querySelector("#region-input");
  var list = root.querySelector(".tags-list");
  var box = root.querySelector(".tags-box");
  var menu = root.querySelector(".tags-options");
  var hidden = root.querySelector('input[type="hidden"]');
  var picked = [], shown = [], active = -1;
  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function sync() { hidden.value = picked.join("; "); var e = root.querySelector(".regions-err"); if (e && picked.length) e.hidden = true; }
  function render() {
    list.innerHTML = "";
    picked.forEach(function (name, i) {
      var li = document.createElement("li"); li.className = "tag";
      li.appendChild(document.createTextNode(name));
      var x = document.createElement("button"); x.type = "button"; x.setAttribute("aria-label", "Remove " + name); x.textContent = "×";
      x.addEventListener("click", function (e) { e.stopPropagation(); picked.splice(i, 1); render(); input.focus(); });
      li.appendChild(x); list.appendChild(li);
    });
    input.placeholder = picked.length ? "Add another" : "Start typing a country or region";
    sync();
  }
  function close() { menu.hidden = true; input.setAttribute("aria-expanded", "false"); active = -1; }
  function open() {
    var q = norm(input.value.trim());
    if (!q) { close(); return; }
    var starts = [], has = [];
    ALL.forEach(function (o) {
      if (picked.indexOf(o.n) > -1) return;
      var n = norm(o.n);
      if (n.indexOf(q) === 0) starts.push(o); else if (n.indexOf(q) > -1) has.push(o);
    });
    shown = starts.concat(has).slice(0, 8);
    menu.innerHTML = "";
    if (!shown.length) {
      var e = document.createElement("li"); e.className = "tags-empty"; e.textContent = "No matches. Try a country or a region like “East Africa”.";
      menu.appendChild(e);
    }
    shown.forEach(function (o, i) {
      var li = document.createElement("li"); li.id = "region-opt-" + i; li.setAttribute("role", "option");
      li.textContent = o.n;
      if (o.k) { var s = document.createElement("small"); s.textContent = o.k; li.appendChild(s); }
      li.addEventListener("mousedown", function (e) { e.preventDefault(); add(o.n); });
      menu.appendChild(li);
    });
    active = shown.length ? 0 : -1;
    highlight();
    menu.hidden = false; input.setAttribute("aria-expanded", "true");
  }
  function highlight() {
    [].forEach.call(menu.querySelectorAll('[role="option"]'), function (li, i) { li.setAttribute("aria-selected", i === active ? "true" : "false"); });
    if (active > -1) { input.setAttribute("aria-activedescendant", "region-opt-" + active); var el = document.getElementById("region-opt-" + active); if (el) el.scrollIntoView({ block: "nearest" }); }
    else input.removeAttribute("aria-activedescendant");
  }
  function add(name) {
    if (picked.indexOf(name) === -1) picked.push(name);
    input.value = ""; close(); render(); input.focus();
  }
  input.addEventListener("input", open);
  input.addEventListener("focus", function () { if (input.value.trim()) open(); });
  input.addEventListener("blur", function () { setTimeout(close, 100); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" && !menu.hidden && shown.length) { e.preventDefault(); active = (active + 1) % shown.length; highlight(); }
    else if (e.key === "ArrowUp" && !menu.hidden && shown.length) { e.preventDefault(); active = (active - 1 + shown.length) % shown.length; highlight(); }
    else if (e.key === "Enter") { e.preventDefault(); if (!menu.hidden && active > -1) add(shown[active].n); }
    else if (e.key === "Escape") { close(); }
    else if (e.key === "Backspace" && !input.value && picked.length) { picked.pop(); render(); }
  });
  box.addEventListener("click", function () { input.focus(); });
  render();
})();

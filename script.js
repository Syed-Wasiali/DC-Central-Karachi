document.addEventListener("DOMContentLoaded", function () {
  if (!document.querySelector(".floating-gov-logo")) {
    const badge = document.createElement("a");
    badge.className = "floating-gov-logo";
    badge.href = "https://www.sindh.gov.pk/";
    badge.target = "_blank";
    badge.rel = "noopener";
    badge.setAttribute("aria-label", "Government of Sindh website");
    badge.innerHTML = '<img src="images/sindh-govt-logo.png" alt="Government of Sindh logo">';
    document.body.appendChild(badge);
  }

  if (window.AOS) {
    AOS.init({
      duration: 750,
      once: true,
      offset: 80
    });
  }

  const modal = document.getElementById("welcomeModal");
  const closeBtn = document.getElementById("welcomeClose");
  const continueBtn = document.getElementById("continueBtn");
  const dontShowAgain = document.getElementById("dontShowAgain");

  function closeWelcome() {
    if (dontShowAgain.checked) {
      localStorage.setItem("dcPortalWelcomeHidden", "true");
    }
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
  }

  if (modal && closeBtn && continueBtn && dontShowAgain) {
    if (localStorage.getItem("dcPortalWelcomeHidden") !== "true") {
      setTimeout(function () {
        modal.classList.add("show");
        modal.setAttribute("aria-hidden", "false");
      }, 450);
    }

    closeBtn.addEventListener("click", closeWelcome);
    continueBtn.addEventListener("click", closeWelcome);
    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        closeWelcome();
      }
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      const href = this.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  const dropdownItems = document.querySelectorAll(".sticky-nav .nav-item.dropdown");
  const desktopQuery = window.matchMedia("(min-width: 1200px)");

  function alignDropdown(menu) {
    if (!menu || !desktopQuery.matches) {
      return;
    }

    menu.removeAttribute("data-align");
    const rect = menu.getBoundingClientRect();
    const margin = 12;

    if (rect.left < margin) {
      menu.setAttribute("data-align", "left");
    } else if (rect.right > window.innerWidth - margin) {
      menu.setAttribute("data-align", "right");
    }
  }

  dropdownItems.forEach(function (item) {
    const toggle = item.querySelector("[data-bs-toggle='dropdown']");
    const menu = item.querySelector(".dropdown-menu");
    const dropdown = toggle && window.bootstrap ? bootstrap.Dropdown.getOrCreateInstance(toggle) : null;

    item.addEventListener("mouseenter", function () {
      if (!desktopQuery.matches || !dropdown) return;
      dropdown.show();
      requestAnimationFrame(function () {
        alignDropdown(menu);
      });
    });

    item.addEventListener("mouseleave", function () {
      if (!desktopQuery.matches || !dropdown) return;
      dropdown.hide();
      if (menu) menu.removeAttribute("data-align");
    });

    if (toggle) {
      toggle.addEventListener("shown.bs.dropdown", function () {
        alignDropdown(menu);
      });
    }
  });

  window.addEventListener("resize", function () {
    document.querySelectorAll(".sticky-nav .dropdown-menu.show").forEach(alignDropdown);
  });

  const backToTop = document.getElementById("backToTop");
  if (backToTop) {
    window.addEventListener("scroll", function () {
      backToTop.classList.toggle("show", window.scrollY > 520);
    });
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  const counters = document.querySelectorAll("[data-counter]");
  const counterObserver = new IntersectionObserver(function (entries, observer) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      const target = Number(element.dataset.counter);
      const duration = 1200;
      const startTime = performance.now();

      function update(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        element.textContent = Math.floor(progress * target).toString();
        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          element.textContent = element.dataset.display || target.toString();
        }
      }

      requestAnimationFrame(update);
      observer.unobserve(element);
    });
  }, { threshold: 0.5 });

  counters.forEach(function (counter) {
    counterObserver.observe(counter);
  });
});

/* Photo lightbox and gallery filters */
document.addEventListener("click", function (event) {
  const filter = event.target.closest(".dc-photo-filters button");
  if (filter) {
    const wrap = filter.parentElement;
    wrap.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === filter));
    const grid = wrap.nextElementSibling;
    grid.querySelectorAll(".dc-photo").forEach((tile) => {
      tile.classList.toggle("d-none", filter.dataset.filter !== "all" && tile.dataset.cat !== filter.dataset.filter);
    });
    return;
  }
  const tile = event.target.closest(".dc-photo");
  if (tile) {
    const tiles = [...tile.parentElement.querySelectorAll(".dc-photo:not(.d-none)")];
    let index = tiles.indexOf(tile);
    const box = document.createElement("div");
    box.className = "dc-lightbox";
    box.innerHTML = '<button class="dc-lb-close" aria-label="Close">&times;</button><button class="dc-lb-prev" aria-label="Previous">&#8249;</button><figure><img alt=""><figcaption></figcaption></figure><button class="dc-lb-next" aria-label="Next">&#8250;</button>';
    const show = () => { const img = tiles[index].querySelector("img"); box.querySelector("img").src = img.src; box.querySelector("img").alt = img.alt; box.querySelector("figcaption").textContent = img.alt; };
    show();
    document.body.appendChild(box);
    const close = () => { box.remove(); document.removeEventListener("keydown", keys); };
    const keys = (e) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") { index = (index + 1) % tiles.length; show(); } if (e.key === "ArrowLeft") { index = (index - 1 + tiles.length) % tiles.length; show(); } };
    document.addEventListener("keydown", keys);
    box.addEventListener("click", (e) => {
      if (e.target.closest(".dc-lb-next")) { index = (index + 1) % tiles.length; show(); }
      else if (e.target.closest(".dc-lb-prev")) { index = (index - 1 + tiles.length) % tiles.length; show(); }
      else if (e.target === box || e.target.closest(".dc-lb-close")) close();
    });
  }
});

// Site-wide search and "coming soon" notices
(function () {
  const toast = (msg) => { const t = document.createElement("div"); t.className = "dc-toast"; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); };
  document.addEventListener("submit", (e) => {
    const form = e.target.closest(".header-search");
    if (!form) return;
    e.preventDefault();
    const q = (form.querySelector("input").value || "").trim();
    const go = { noc: "noc.html", "no objection": "noc.html", domicile: "domicile.html", prc: "prc.html", "arms": "arms-license.html", "arms licence": "arms-license.html", "arms license": "arms-license.html", "price list": "price-list.html", prices: "price-list.html", complaint: "complaint-registration.html", "track complaint": "complaint-registration.html#track", "revenue certificate": "revenue-certificate.html", utilities: "utilities.html", "k-electric": "utilities.html", police: "law-order.html", uc: "deputy-commissioner.html#union-committees" }[q.toLowerCase()];
    location.href = go || "search.html" + (q ? "?q=" + encodeURIComponent(q) : "");
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest(".lang-soon")) { toast("Urdu and Sindhi versions of the website are coming soon."); return; }
    if (e.target.closest(".social-soon")) { toast("This account is coming soon. Follow us on Facebook for now."); return; }
    const btn = e.target.closest('.top-link[aria-label="Search"]');
    if (btn) { const inp = document.querySelector(".header-search input"); if (inp && inp.offsetParent) inp.focus(); else location.href = "search.html"; }
  });
})();

// Balance card grids: pick a column count that avoids lonely last rows (e.g. 3 + 3 instead of 4 + 2) and centre any short last row.
(function () {
  function bestCols(n, max) {
    if (n <= max) return max;
    if (n % max === 0) return max;
    var alt = max - 1;
    if (max >= 4 && n % alt === 0) return alt;
    if (max >= 4 && (n % alt) / alt > (n % max) / max) return alt;
    return max;
  }
  function balance() {
    if (window.innerWidth < 992) return;
    document.querySelectorAll(".card-grid, .service-grid, .download-grid").forEach(function (g) {
      if (g.dataset.balanced) return;
      var items = Array.prototype.filter.call(g.children, function (c) { return c.offsetParent !== null || c.style.display !== "none"; });
      var max = getComputedStyle(g).gridTemplateColumns.split(" ").length;
      var n = items.length; if (n < 2 || max < 2) return;
      var cols = Math.min(bestCols(n, max), n);
      g.dataset.balanced = "1"; g.classList.add("balanced-grid"); g.style.setProperty("--cols", cols);
    });
    document.querySelectorAll(".row").forEach(function (r) {
      if (r.dataset.balanced) return;
      var items = Array.prototype.filter.call(r.children, function (c) { return /\bcol-/.test(c.className) && c.querySelector("article, .card, .org-card, .dept-card, .initiative-card, .price-card, .content-card, a > article"); });
      if (items.length < 2 || items.length !== r.children.length) return;
      var span = 12;
      ["xl", "lg"].some(function (bp) { var m = items[0].className.match(new RegExp("col-" + bp + "-(\\d+)")); if (m) { span = +m[1]; return true; } return false; });
      if (span === 12) { var m = items[0].className.match(/col-md-(\d+)/); if (m) span = +m[1]; }
      var max = Math.round(12 / span); if (max < 2 || 12 % span) return;
      var n = items.length, cols = bestCols(n, max);
      if (12 % cols) cols = max;
      items.forEach(function (c) {
        c.className = c.className.replace(/\bcol-(lg|xl)-\d+\b/g, "").replace(/\s+/g, " ").trim() + " col-lg-" + (12 / cols);
        if (!/col-md-/.test(c.className) && cols > 1) c.className += " col-md-6";
      });
      r.classList.add("justify-content-center"); r.dataset.balanced = "1";
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(balance, 0); }); else setTimeout(balance, 0);
  window.addEventListener("load", balance);
  window.DC_balanceGrids = balance;
})();

// Live Karachi time, weather and map in the top bar and footer
(function () {
  var TZ = "Asia/Karachi";
  var WX = { 0: ["Clear", "bi-sun"], 1: ["Mainly clear", "bi-sun"], 2: ["Partly cloudy", "bi-cloud-sun"], 3: ["Cloudy", "bi-clouds"], 45: ["Fog", "bi-cloud-fog"], 48: ["Fog", "bi-cloud-fog"], 51: ["Drizzle", "bi-cloud-drizzle"], 53: ["Drizzle", "bi-cloud-drizzle"], 55: ["Drizzle", "bi-cloud-drizzle"], 61: ["Light rain", "bi-cloud-rain"], 63: ["Rain", "bi-cloud-rain"], 65: ["Heavy rain", "bi-cloud-rain-heavy"], 80: ["Showers", "bi-cloud-rain"], 81: ["Showers", "bi-cloud-rain"], 82: ["Heavy showers", "bi-cloud-rain-heavy"], 95: ["Thunderstorm", "bi-cloud-lightning-rain"], 96: ["Thunderstorm", "bi-cloud-lightning-rain"], 99: ["Thunderstorm", "bi-cloud-lightning-rain"] };
  function timeStr() { return new Date().toLocaleTimeString("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit", hour12: true }); }
  function dateStr() { return new Date().toLocaleDateString("en-GB", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" }); }
  function tick() { document.querySelectorAll("[data-live-time]").forEach(function (e) { e.textContent = timeStr(); }); document.querySelectorAll("[data-live-date]").forEach(function (e) { e.textContent = dateStr(); }); }
  function showWeather(w) {
    var c = WX[w.weather_code] || ["", "bi-cloud-sun"], t = Math.round(w.temperature_2m);
    document.querySelectorAll("[data-live-weather]").forEach(function (e) { e.innerHTML = '<i class="bi ' + c[1] + '"></i> Karachi ' + t + "°C"; e.title = c[0]; });
    document.querySelectorAll("[data-live-weather-full]").forEach(function (e) { e.innerHTML = '<i class="bi ' + c[1] + ' wx-icon"></i><div><strong>' + t + '°C</strong> <span>' + c[0] + '</span><small>Humidity ' + w.relative_humidity_2m + '% · Wind ' + Math.round(w.wind_speed_10m) + ' km/h</small></div>'; });
  }
  function loadWeather() {
    try { var c = JSON.parse(sessionStorage.getItem("dcWx") || "null"); if (c && Date.now() - c.at < 15 * 60 * 1000) return showWeather(c.w); } catch (e) {}
    fetch("https://api.open-meteo.com/v1/forecast?latitude=24.93&longitude=67.06&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia%2FKarachi")
      .then(function (r) { return r.json(); }).then(function (j) { if (!j.current) return; showWeather(j.current); try { sessionStorage.setItem("dcWx", JSON.stringify({ at: Date.now(), w: j.current })); } catch (e) {} }).catch(function () {});
  }
  function inject() {
    var bar = document.querySelector(".top-gov-bar");
    if (bar && !bar.querySelector("[data-live-time]")) {
      var clock = [].slice.call(bar.querySelectorAll("span")).find(function (s) { return /Mon-Fri/.test(s.textContent); });
      var html = '<span class="live-chip"><i class="bi bi-clock-history"></i> <span data-live-time></span> PKT</span><span class="live-chip" data-live-weather><i class="bi bi-cloud-sun"></i> Karachi</span>';
      if (clock) clock.insertAdjacentHTML("beforebegin", html); else bar.querySelector(".d-flex:last-child, .container-fluid") && bar.querySelector(".d-flex:last-child").insertAdjacentHTML("afterbegin", html);
    }
    var fb = document.querySelector(".site-footer .footer-bottom");
    if (fb && !document.querySelector(".footer-live")) {
      fb.insertAdjacentHTML("beforebegin", '<div class="footer-live"><div class="footer-live-info"><div class="fl-block"><span class="fl-label">Karachi time</span><strong class="fl-time" data-live-time></strong><span data-live-date></span></div><div class="fl-block"><span class="fl-label">Weather now</span><div class="fl-weather" data-live-weather-full><i class="bi bi-cloud-sun wx-icon"></i><div><strong>Karachi</strong></div></div></div><div class="fl-block"><span class="fl-label">DC Office</span><span>Sector 15-A/1, Buffer Zone, Karachi</span><span>Mon–Fri, 9:00 AM – 5:00 PM</span><a href="https://www.google.com/maps/dir/?api=1&destination=Deputy+Commissioner+Office+District+Central+Buffer+Zone+Karachi" target="_blank" rel="noopener"><i class="bi bi-sign-turn-right"></i> Get directions</a></div></div><div class="footer-map"><iframe src="https://www.google.com/maps?q=Deputy+Commissioner+Office+District+Central+Buffer+Zone+Karachi&z=13&output=embed" title="Map of the DC Office, District Central" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div></div>');
    }
    tick(); loadWeather();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(inject, 0); }); else setTimeout(inject, 0);
  setInterval(tick, 15000);
})();

// Inner page banners: a real District Central photo for each type of page
(function () {
  var P = "images/gallery/";
  var groups = [
    [/^(citizen-services|domicile|prc|noc|arms-license|revenue-certificate|land-revenue|complaint-registration|track-complaint|downloads|public-assistance|price-list)$/, "dc-a1.jpg", "center 35%"],
    [/^(directory|academic-institutions|libraries|health|sports|parks|entertainment|emergency-safety|monsoon|markets-commerce|union-committees|uc-.*|personalities)$/, "gallery-10.jpg", "center 40%"],
    [/^(initiatives|news|residents-associations|blue-plaques|css-corner)$/, "dc-12.jpg", "center 40%"]
  ];
  function apply() {
    var bg = document.querySelector(".page-hero .hero-bg");
    if (!bg) return;
    var page = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "");
    return; // banner photos switched off site-wide
    if (/^(branches|.*-branch|revenue|it-cell|complaint-cell|control-room|public-relations|benevolent-fund)$/.test(page)) return; // branch pages keep the plain green banner
    var pick = ["dc-09.jpg", "center 45%"];
    groups.some(function (g) { if (g[0].test(page)) { pick = [g[1], g[2]]; return true; } return false; });
    bg.classList.add("hero-photo");
    bg.style.backgroundImage = 'url("' + P + pick[0] + '")';
    bg.style.backgroundPosition = pick[1];
    var hero = bg.closest(".page-hero"); if (hero) hero.classList.add("has-photo");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(apply, 0); }); else setTimeout(apply, 0);
})();

/* Cinematic video bands: load only when near the screen, play while visible, pause button, respect reduced motion */
(function () {
  const bands = document.querySelectorAll(".video-band");
  if (!bands.length) return;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  bands.forEach((band) => {
    const v = band.querySelector("video"), btn = band.querySelector(".vb-toggle");
    if (!v) return;
    let userPaused = reduce;
    const setBtn = () => { if (btn) { btn.innerHTML = v.paused ? '<i class="bi bi-play-fill"></i>' : '<i class="bi bi-pause-fill"></i>'; btn.setAttribute("aria-label", v.paused ? "Play background video" : "Pause background video"); } };
    const load = () => { if (!v.src && v.dataset.src) { v.src = v.dataset.src; v.addEventListener("loadedmetadata", () => { const st = parseFloat(v.dataset.start || 0); if (st && st < v.duration) v.currentTime = st; }, { once: true }); } };
    if (btn) btn.addEventListener("click", () => { load(); if (v.paused) { userPaused = false; v.play().catch(() => {}); } else { userPaused = true; v.pause(); } setTimeout(setBtn, 50); });
    v.addEventListener("play", setBtn); v.addEventListener("pause", setBtn);
    if (reduce) { setBtn(); return; }
    if (!("IntersectionObserver" in window)) { load(); v.play().catch(() => {}); return; }
    new IntersectionObserver((ents) => ents.forEach((e) => {
      if (e.isIntersecting) { load(); if (!userPaused) v.play().catch(() => {}); } else if (!v.paused) v.pause();
    }), { rootMargin: "200px 0px" }).observe(band);
  });
})();

/* Home page: moving "Latest" headline bar from the newsroom stories */
(function () {
  const bar = document.getElementById("homeTicker"); if (!bar) return;
  const N = (window.DC_NEWS || []).slice(0, 12); if (!N.length) { bar.remove(); return; }
  const item = (n) => `<a href="${n.link || "news.html#newsroom"}"><b>${n.d}</b> ${n.title}</a>`;
  bar.querySelector(".nr-ticker-move").innerHTML = N.map(item).join("") + N.map(item).join("");
})();

/* ---- Input masks for CNIC and mobile on every complaint form ---- */
(function () {
  const fmtCnic = (v) => { const d = v.replace(/\D/g, "").slice(0, 13); return d.length > 12 ? `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}` : d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d; };
  const fmtPhone = (v) => { const d = v.replace(/\D/g, "").slice(0, 11); return d.length > 4 ? `${d.slice(0, 4)}-${d.slice(4)}` : d; };
  window.DC_MASK = { fmtCnic, fmtPhone };
  document.addEventListener("input", (e) => {
    const el = e.target; if (!(el instanceof HTMLInputElement)) return;
    if (el.name === "cnic") el.value = fmtCnic(el.value);
    else if (el.name === "phone") el.value = fmtPhone(el.value);
  });
  document.addEventListener("keypress", (e) => {
    const el = e.target; if (!(el instanceof HTMLInputElement) || !["cnic", "phone"].includes(el.name)) return;
    if (e.key.length === 1 && !/[0-9]/.test(e.key)) e.preventDefault();
  });
})();

/* ---- Home page complaint form: full validation, no page reload ---- */
(function () {
  const form = document.getElementById("homeComplaintForm"); if (!form) return;
  const msg = form.querySelector(".hf-msg"), API = (window.DC_COMPLAINT_API || "").replace(/\/$/, "");
  const rules = {
    hfName: [(v) => v.trim().length >= 3, "Please enter your full name."],
    hfCnic: [(v) => /^\d{5}-\d{7}-\d$/.test(v), "Enter your 13-digit CNIC, e.g. 42101-1234567-1."],
    hfPhone: [(v) => /^03\d{2}-\d{7}$/.test(v), "Enter an 11-digit mobile number starting with 03, e.g. 0300-1234567."],
    hfEmail: [(v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), "Enter a valid email address, or leave it empty."],
    hfCat: [(v) => !!v, "Choose the type of complaint."],
    hfSub: [(v) => !!v, "Choose your sub-division."],
    hfAddress: [(v) => v.trim().length >= 5, "Enter the street, block or a nearby landmark."],
    hfTitle: [(v) => v.trim().length >= 4, "Enter a short subject."],
    hfDesc: [(v) => v.trim().length >= 15, "Describe the problem (at least 15 characters)."],
    hfConsent: [(v, el) => el.checked, "Please confirm the information is accurate."]
  };
  const check = (id) => { const el = document.getElementById(id); const [ok, text] = rules[id]; const good = ok(el.value, el); el.classList.toggle("is-invalid", !good); el.classList.toggle("is-valid", good && el.type !== "checkbox" && !!el.value); form.querySelector(`[data-err="${id}"]`).textContent = good ? "" : text; return good; };
  Object.keys(rules).forEach((id) => { const el = document.getElementById(id); el.addEventListener("blur", () => check(id)); el.addEventListener("change", () => check(id)); el.addEventListener("input", () => { if (el.classList.contains("is-invalid")) check(id); }); });
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); msg.innerHTML = "";
    const bad = Object.keys(rules).filter((id) => !check(id));
    if (bad.length) { document.getElementById(bad[0]).focus(); msg.innerHTML = `<div class="hf-alert">Please correct the ${bad.length} highlighted field${bad.length > 1 ? "s" : ""}.</div>`; return; }
    if (!API) { msg.innerHTML = `<div class="hf-alert info"><i class="bi bi-info-circle"></i> Online submission opens soon. Until then, please register your complaint on <a href="tel:02199260049">(021) 99260049</a> or at the Complaint Cell, DC Office, Sector 15-A/1, Buffer Zone.</div>`; return; }
    const btn = form.querySelector('button[type="submit"]'); btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Sending…';
    try {
      const fd = new FormData(form); fd.set("phone", fd.get("phone").replace(/\D/g, "")); fd.set("cnic", fd.get("cnic").replace(/\D/g, ""));
      const j = await fetch(API + "/api/submit.php", { method: "POST", body: fd }).then((r) => r.json());
      if (j.ok) { form.innerHTML = `<div class="cf-done"><i class="bi bi-check-circle-fill"></i><h3>Complaint registered</h3><p>Your reference number is</p><div class="cf-ref">${j.ref}</div><p>Category: <strong>${j.category}</strong></p><a class="btn btn-outline-primary" href="track-complaint.html?ref=${encodeURIComponent(j.ref)}">Track this complaint</a></div>`; return; }
      msg.innerHTML = `<div class="hf-alert">${j.error || Object.values(j.errors || {}).join(" ") || "Something went wrong. Please try again."}</div>`;
    } catch (err) { msg.innerHTML = '<div class="hf-alert">Could not reach the complaint system. Please try again or call (021) 99260049.</div>'; }
    btn.disabled = false; btn.innerHTML = '<i class="bi bi-send"></i> Submit Complaint';
  });
})();

/* Complaint forms: typing only, no paste or drag-and-drop of text */
(function () {
  var SEL = "#homeComplaintForm, form.cf";
  function block(e) {
    var f = e.target.closest && e.target.closest(SEL);
    if (!f || !e.target.matches("input:not([type=file]):not([type=checkbox]), textarea")) return;
    e.preventDefault();
    var n = f.querySelector(".no-paste-note");
    if (!n) { n = document.createElement("p"); n.className = "no-paste-note"; n.setAttribute("role", "status"); f.insertBefore(n, f.firstChild); }
    n.textContent = "For security, pasting is turned off on this form. Please type your details.";
    clearTimeout(n._t); n._t = setTimeout(function () { n.textContent = ""; }, 4000);
  }
  ["paste", "drop"].forEach(function (ev) { document.addEventListener(ev, block, true); });
  document.addEventListener("contextmenu", function (e) { if (e.target.closest && e.target.closest(SEL) && e.target.matches("input, textarea")) e.preventDefault(); }, true);
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(SEL).forEach(function (f) { f.querySelectorAll("input, textarea").forEach(function (i) { i.setAttribute("autocomplete", "off"); }); });
  });
})();

/* Home: complaint tracking form */
document.addEventListener("DOMContentLoaded", function () {
  var h = document.getElementById("homeTrackForm");
  if (h && window.trackForm) h.innerHTML = window.trackForm();
});

/* Content protection: no right-click saving, dragging, copying, saving or printing (price list pages excepted) */
(function () {
  if (/price/i.test(location.pathname)) return;
  document.documentElement.classList.add("protected");
  var inForm = function (t) { return t.closest && t.closest("input, textarea, select, [contenteditable]"); };
  document.addEventListener("contextmenu", function (e) { if (!inForm(e.target)) e.preventDefault(); });
  document.addEventListener("dragstart", function (e) { if (!inForm(e.target)) e.preventDefault(); });
  ["copy", "cut"].forEach(function (ev) { document.addEventListener(ev, function (e) { if (!inForm(e.target)) e.preventDefault(); }); });
  document.addEventListener("keydown", function (e) {
    var k = (e.key || "").toLowerCase(), mod = e.ctrlKey || e.metaKey;
    if ((mod && ["s", "p", "u"].indexOf(k) > -1) || (mod && e.shiftKey && ["i", "j", "c"].indexOf(k) > -1) || k === "f12") e.preventDefault();
  });
})();

/* Home: latest news from the DC Central Facebook page, with a photo viewer */
document.addEventListener("DOMContentLoaded", function () {
  var box = document.getElementById("fbNews"), N = window.DC_FB_NEWS;
  if (!box || !N) return;
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  box.innerHTML = N.slice(0, 8).map(function (n, i) {
    return '<div class="col-md-6"><article class="news-card fb-card h-100"><button type="button" class="fb-cover" data-fb="' + i + '"><img src="' + n.photos[0] + '" alt="' + esc(n.title) + '" loading="lazy"><span class="act-count"><i class="bi bi-images"></i> ' + n.photos.length + '</span></button>' +
      '<div><span class="section-kicker">District Central</span><time>' + n.date + '</time><h3>' + esc(n.title) + '</h3><p>' + esc(n.text.length > 120 ? n.text.slice(0, 117).replace(/\s+\S*$/, "") + "…" : n.text) + '</p>' +
      '<button type="button" class="fb-more" data-fb="' + i + '">Read more <i class="bi bi-arrow-right"></i></button></div></article></div>';
  }).join("");
  function open(i) {
    var n = N[i], el = document.getElementById("fbBox");
    if (!el) { el = document.createElement("div"); el.id = "fbBox"; el.className = "act-box"; document.body.appendChild(el); }
    el.innerHTML = '<div class="act-dialog" role="dialog" aria-modal="true" aria-label="' + esc(n.title) + '"><button type="button" class="act-close" aria-label="Close"><i class="bi bi-x-lg"></i></button><div class="act-main"><img src="' + n.photos[0] + '" alt="' + esc(n.title) + '"></div><div class="act-side"><span class="section-kicker">' + n.date + '</span><h3>' + esc(n.title) + '</h3><p style="white-space:pre-line">' + esc(n.text) + '</p><div class="act-thumbs">' +
      n.photos.map(function (p, j) { return '<img src="' + p + '" class="' + (j ? "" : "on") + '" alt="Photo ' + (j + 1) + '">'; }).join("") + '</div><a class="btn btn-outline-primary btn-sm mt-3" href="' + n.link + '" target="_blank" rel="noopener"><i class="bi bi-facebook"></i> View post on Facebook</a></div></div>';
    el.classList.add("open"); document.body.style.overflow = "hidden";
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-fb]"); if (b) { open(+b.dataset.fb); return; }
    var el = document.getElementById("fbBox"); if (!el || !el.classList.contains("open")) return;
    var th = e.target.closest(".act-thumbs img");
    if (th) { el.querySelector(".act-main img").src = th.src; el.querySelectorAll(".act-thumbs img").forEach(function (x) { x.classList.toggle("on", x === th); }); return; }
    if (e.target.closest(".act-close") || e.target === el) { el.classList.remove("open"); document.body.style.overflow = ""; }
  });
  document.addEventListener("keydown", function (e) { var el = document.getElementById("fbBox"); if (e.key === "Escape" && el) { el.classList.remove("open"); document.body.style.overflow = ""; } });
});

/* Home complaint form: complaint types and Union Committees */
document.addEventListener("DOMContentLoaded", function () {
  var cat = document.getElementById("hfCat"), sub = document.getElementById("hfSub"), uc = document.getElementById("hfUc");
  if (cat && window.DC_COMPLAINT_CATS) cat.innerHTML = '<option value="">Choose…</option>' + window.DC_COMPLAINT_CATS.map(function (c) { return '<option value="' + c.key + '">' + c.label + "</option>"; }).join("");
  if (sub && uc) sub.addEventListener("change", function () {
    var t = ((window.DC_DIR || {}).towns || []).filter(function (x) { return x.name === sub.value; })[0];
    uc.innerHTML = t ? '<option value="">Choose your UC</option>' + t.ucs.map(function (u) { return "<option>UC-" + u[0] + " " + u[1] + "</option>"; }).join("") : '<option value="">Choose a sub-division first</option>';
  });
});

/* Home: today's notified price lists */
document.addEventListener("DOMContentLoaded", function () {
  var box = document.getElementById("hpLinks"), P = window.DC_PRICES;
  if (!box || !P) return;
  var icons = { fruits: "bi-apple", vegetables: "bi-flower1", chicken: "bi-egg-fried", meat: "bi-basket", flour: "bi-bag", atta: "bi-bag", grocery: "bi-cart3", milk: "bi-cup-straw" };
  var fmt = function (d) { var m = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]; var p = d.split("-"); return +p[2] + " " + m[+p[1] - 1] + " " + p[0]; };
  document.getElementById("hpDate").textContent = "Prices notified by the Commissioner Karachi, updated " + fmt(P.updated) + ". Select a list to open it.";
  var links = P.lists.map(function (l) {
    return '<a class="hp-link" href="price-list.html#price-' + l.key + '"><i class="bi ' + (icons[l.key] || "bi-tag") + '"></i><span><strong>' + l.title + " Prices</strong><small>" + (l.standing ? "In force" : fmt(l.date)) + '</small></span><i class="bi bi-chevron-right"></i></a>';
  }).join("");
  box.className = "hp-ticker"; box.title = "Hover or tap to stop";
  box.innerHTML = '<div class="hp-track">' + links + links + "</div>";
  box.addEventListener("touchstart", function () { box.classList.toggle("paused"); }, { passive: true });
  var names = { fruits: "Fruit", vegetables: "Vegetable", chicken: "Chicken", meat: "Meat", atta: "Flour (Atta)", grocery: "Grocery" };
  var bits = P.lists.map(function (l) { return '<a href="price-list.html#price-' + l.key + '"><i class="bi ' + (icons[l.key] || "bi-tag") + '"></i> Check ' + (names[l.key] || l.title) + " prices</a>"; }).join("");
  var bar = document.createElement("div"); bar.className = "price-topbar";
  bar.innerHTML = '<a class="ptb-label" href="price-list.html"><i class="bi bi-tags-fill"></i> Today\'s Price List</a><div class="ptb-ticker"><div class="ptb-track">' + bits + bits + "</div></div>";
  document.body.insertBefore(bar, document.body.firstChild);
});

/* Pages drawn by script: jump to #anchor once content exists */
window.addEventListener("load", function () {
  if (!location.hash || location.hash.length < 2) return;
  setTimeout(function () { var el = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (el) { el.scrollIntoView({ behavior: "smooth", block: "start" }); el.classList.add("hash-flash"); } }, 350);
});

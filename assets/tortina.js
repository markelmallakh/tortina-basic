/*
 * tortina.js — the Tortina brand layer on top of the OrderBase template (app.js).
 *   1. Branch stock: every product carries stock per branch (assets/store.js → products[].stock,
 *      keyed by branch id; -1 = made to order, 0 = sold out today). The branch picked in the
 *      location menu drives the tags on product cards, the shop bar and the product page.
 *   2. Home: collection banners, marquee, Cake on the Go jars that turn as you scroll, branches block.
 *   3. Small motion: reveal on scroll, count-up numbers. All of it respects reduced motion.
 */
(function () {
  "use strict";
  var S = window.OB_STORE || {}, OB = window.OB || {};
  var PRODUCTS = OB.PRODUCTS || S.products || [];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var byId = {}; PRODUCTS.forEach(function (p) { byId[p.id] = p; });
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var money = OB.money || function (n) { return Number(n).toLocaleString("en-US") + " EGP"; };
  var dotIcon = '<svg viewBox="0 0 39 39" aria-hidden="true"><path d="M10.84.3C26.16-.29 39.03-2.05 38.67 19.18c-.15 9.37-1.54 14.98-10.76 18.88-4.94.27-14.22.74-18.58-.7a12.04 12.04 0 0 1-7.65-7.1C-.58 25 -.55 13.97 1.73 8.61 3.86 3.63 6.1 2.28 10.84.3Z"/></svg>';

  /* ---------- Branches ---------- */
  var BRANCHES = [];
  Object.keys(S.branches || {}).forEach(function (city) {
    Object.keys(S.branches[city]).forEach(function (area) {
      S.branches[city][area].forEach(function (b) {
        BRANCHES.push({ id: String(b.id), name: b.name.replace(/^.*—\s*/, ""), full: b.name, addr: b.addr, hours: b.hours, city: city, area: area, nc: city === "North Coast", lat: b.lat, lng: b.lng });
      });
    });
  });
  function readLoc() { try { return JSON.parse(localStorage.getItem("ob-tortina-location") || "null"); } catch (e) { return null; } }
  function currentBranch() {
    var v = readLoc();
    if (v) { for (var i = 0; i < BRANCHES.length; i++) if (BRANCHES[i].name === v.district || (BRANCHES[i].area === v.area && BRANCHES[i].city === v.city && !v.district)) return BRANCHES[i]; }
    for (var j = 0; j < BRANCHES.length; j++) if (BRANCHES[j].name === "O1 Mall") return BRANCHES[j];
    return BRANCHES[0] || null;
  }
  function pickBranch(b) {
    localStorage.setItem("ob-tortina-location", JSON.stringify({ city: b.city, area: b.area, district: b.name }));
    location.reload();
  }
  // stock state for one product at one branch
  function stockAt(p, b) {
    if (!p || !p.stock || !b) return { k: "unknown" };
    var n = p.stock[b.id];
    if (n === undefined) return { k: "none", t: "Not on the " + b.name + " menu" };
    if (n === 0) return { k: "out", t: "Sold out today at " + b.name };
    if (n === -1) return { k: "made", t: "Made to order at " + b.name };
    if (n <= 2) return { k: "low", t: "Only " + n + " left at " + b.name, n: n };
    return { k: "in", t: "In stock at " + b.name, n: n };
  }
  function openNow(hours) {
    var m = String(hours || "").match(/(\d+)(?::(\d+))?\s*(AM|PM)\s*–\s*(\d+)(?::(\d+))?\s*(AM|PM)/);
    if (!m) return null;
    var t = function (h, mi, ap) { h = +h % 12 + (ap === "PM" ? 12 : 0); return h * 60 + (+mi || 0); };
    var o = t(m[1], m[2], m[3]), c = t(m[4], m[5], m[6]); if (c <= o) c += 1440;
    var d = new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Cairo" })), now = d.getHours() * 60 + d.getMinutes();
    if (now < o) now += 1440;
    return now >= o && now < c;
  }

  /* ---------- Product cards: stock tags for the chosen branch ---------- */
  var BR = currentBranch();
  function decorateCards() {
    if (!BR) return;
    $$(".pcard:not([data-t-stock])").forEach(function (card) {
      var a = card.querySelector('a[href*="product.html?id="]');
      if (!a) return;
      var id = (a.getAttribute("href").match(/id=([^&]+)/) || [])[1], p = byId[id];
      card.setAttribute("data-t-stock", "1");
      var s = stockAt(p, BR);
      if (s.k === "out" || s.k === "none") card.classList.add("t-soldout");
      if (s.k === "out" || s.k === "none" || s.k === "low") {
        var media = card.querySelector(".pcard__media");
        if (media) media.insertAdjacentHTML("beforeend", '<span class="t-stocktag t-stocktag--' + s.k + '">' + (s.k === "low" ? "Only " + s.n + " left" : s.k === "out" ? "Sold out today" : "Not at this branch") + "</span>");
      }
    });
  }
  var pending = false;
  function schedule() { if (pending) return; pending = true; requestAnimationFrame(function () { pending = false; decorateCards(); }); }
  if ("MutationObserver" in window) new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  decorateCards();

  /* ---------- Shop: which branch's stock you're looking at ---------- */
  var shopHead = document.body.dataset.page === "shop" && $(".page-head");
  if (shopHead && BR) {
    var inStock = PRODUCTS.filter(function (p) { var s = stockAt(p, BR); return s.k === "in" || s.k === "low" || s.k === "made"; }).length;
    shopHead.insertAdjacentHTML("beforeend", '<div class="t-branchbar"><span class="t-branchbar__dot">' + dotIcon + '</span><span>Showing today’s stock at <b>Tortina ' + esc(BR.name) + "</b> · " + inStock + " ready now, the rest can be ordered ahead.</span>" +
      '<button type="button" class="t-branchbar__btn" data-open="location">Change branch</button></div>');
  }

  /* ---------- Product page: availability by branch ---------- */
  if (document.body.dataset.page === "product") {
    var pid = (location.search.match(/id=([^&]+)/) || [])[1];
    var P = byId[pid] || PRODUCTS[0];
    var anchor = $("[data-p-buy]");
    if (P && P.stock && anchor) {
      var bellIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
      var here = stockAt(P, BR), gone = here.k === "out" || here.k === "none";
      var rows = function (nc) {
        return BRANCHES.filter(function (b) { return b.nc === nc; }).map(function (b) {
          var s = stockAt(P, b);
          var lbl = { in: "In stock", low: "Only " + s.n + " left", out: "Sold out today", none: "Not on menu", made: "Made to order", unknown: "—" }[s.k];
          return '<li class="t-avail__row t-avail__row--' + s.k + (b.id === BR.id ? " is-current" : "") + '"><span>' + esc(b.name) + (b.id === BR.id ? " <em>your branch</em>" : "") + "</span><b>" + lbl + "</b></li>";
        }).join("");
      };
      var ncPrice = P.priceNC && P.priceNC !== P.price ? '<p class="t-avail__note">North Coast branches: <b>' + money(P.priceNC) + "</b></p>" : "";
      anchor.insertAdjacentHTML("afterend",
        '<div class="t-avail t-avail--' + here.k + '"><div class="t-avail__head"><span class="t-avail__dot' + (gone ? " t-avail__dot--bell" : "") + '">' + (gone ? bellIcon : dotIcon) + "</span><div><b>" + esc(here.t || "") + "</b><small>" +
        (gone ? "Get an email the moment it’s back." : "Ready for pickup or delivery today.") + "</small></div>" +
        (gone ? '<button type="button" class="t-avail__notify" data-t-notify><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>Notify me</button></div>'
              : '<button type="button" class="t-avail__change" data-open="location">Change</button></div>') +
        '<details class="t-avail__all"><summary>Stock at all 22 branches</summary><div class="t-avail__cols"><div><h5>Cairo &amp; Giza</h5><ul>' + rows(false) + "</ul></div><div><h5>North Coast</h5><ul>" + rows(true) + "</ul></div></div></details>" + ncPrice + "</div>");
      if (gone) { document.body.classList.add("t-pdp-gone"); notifyPopup(P); }
    }
  }

  /* ---------- Sold out: "Notify me" popup collects an email ---------- */
  function notifyPopup(P) {
    var KEY = "ob-tortina-notify", where = BR ? "Tortina " + BR.name : "your branch";
    var list = function () { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } };
    var x = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    document.body.insertAdjacentHTML("beforeend",
      '<div class="modal modal--sm t-notify" data-modal="t-notify" role="dialog" aria-modal="true" aria-labelledby="t-notify-title">' +
        '<div class="modal__head"><div><h3 id="t-notify-title">Notify me</h3><p class="modal__sub">We’ll email you when it’s back at ' + esc(where) + '.</p></div><button type="button" class="icon-btn" data-close aria-label="Close">' + x + "</button></div>" +
        '<form class="modal__body t-notify__form" novalidate>' +
          '<div class="t-notify__item"><img alt="" data-t-notify-img><div><b>' + esc(P.name) + "</b><span>" + money(P.price) + "</span></div></div>" +
          '<label class="t-notify__field"><span>Your email</span><input type="email" name="email" autocomplete="email" inputmode="email" placeholder="name@example.com" required></label>' +
          '<p class="t-notify__err" role="alert" hidden>Please enter a valid email.</p>' +
          '<button type="submit" class="btn btn--primary btn--lg btn--block">Notify me</button>' +
          '<p class="t-notify__fine">One email when it’s back. Nothing else.</p>' +
        "</form>" +
        '<div class="modal__body t-notify__done" hidden><span class="t-notify__check" aria-hidden="true">' + dotIcon + '</span><h4>You’re on the list.</h4><p>We’ll email <b data-t-notify-to></b> as soon as ' + esc(P.name) + " is back at " + esc(where) + '.</p><button type="button" class="btn btn--secondary btn--block" data-close>Done</button></div>' +
      "</div>");
    var m = $('[data-modal="t-notify"]'), form = $(".t-notify__form", m), input = form.elements.email, err = $(".t-notify__err", m), done = $(".t-notify__done", m);
    document.addEventListener("click", function (e) {
      if (!e.target.closest("[data-t-notify]")) return;
      var pic = $(".pdp img"); $("[data-t-notify-img]", m).src = pic ? pic.currentSrc || pic.src : "";
      var mine = list().filter(function (r) { return r.id === P.id && r.branch === (BR && BR.id); })[0];
      form.hidden = !!mine; done.hidden = !mine; if (mine) $("[data-t-notify-to]", m).textContent = mine.email;
      var opener = document.querySelector('[data-open="t-notify"]') || document.createElement("button");
      opener.setAttribute("data-open", "t-notify"); opener.hidden = true; if (!opener.parentNode) document.body.appendChild(opener);
      opener.click();
      if (!mine) setTimeout(function () { input.focus(); }, 120);
    });
    input.addEventListener("input", function () { err.hidden = true; input.removeAttribute("aria-invalid"); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { err.hidden = false; input.setAttribute("aria-invalid", "true"); input.focus(); return; }
      var l = list(); l.push({ id: P.id, branch: BR && BR.id, email: v, at: Date.now() }); localStorage.setItem(KEY, JSON.stringify(l));
      $("[data-t-notify-to]", m).textContent = v; form.hidden = true; done.hidden = false;
      var btn = $("[data-t-notify]"); if (btn) { btn.classList.add("is-set"); btn.lastChild.textContent = "On the list"; }
    });
    if (list().some(function (r) { return r.id === P.id && r.branch === (BR && BR.id); })) { var b = $("[data-t-notify]"); if (b) { b.classList.add("is-set"); b.lastChild.textContent = "On the list"; } }
  }

  /* ---------- Reveal on scroll ---------- */
  function reveal(sel) {
    var els = $$(sel);
    if (still || !("IntersectionObserver" in window)) return;
    els.forEach(function (el) { el.classList.add("t-reveal"); });
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -10% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  if (!document.body.classList.contains("t-home")) { reveal(".section-head, .abx-split, .abx-values li, .t-avail"); return; }

  /* ---------- Home · marquee (duplicated for a seamless loop) ---------- */
  $$("[data-t-marquee]").forEach(function (t) {
    var html = t.innerHTML.replace(/<\/span>/g, "</span><i>" + dotIcon + "</i>");
    t.innerHTML = html + html + html;
  });

  /* ---------- Home · Cake on the Go jars turn as you scroll ---------- */
  (function () {
    var sec = $("[data-t-jars]"); if (!sec) return;
    var hdr = $(".header"); function setHdr() { if (hdr) document.documentElement.style.setProperty("--t-hdr", hdr.offsetHeight + "px"); } setHdr(); window.addEventListener("resize", setHdr);
    var jars = $$("[data-t-jar]", sec), dots = $$("[data-t-jar-dots] i", sec);
    var nm = $("[data-t-label-name]", sec), ds = $("[data-t-label-desc]", sec), label = $("[data-t-label]", sec);
    var n = jars.length, step = 360 / n, active = -1, ticking = false;
    function paint() {
      ticking = false;
      var r = sec.getBoundingClientRect(), vh = window.innerHeight;
      var total = Math.max(1, r.height - vh), p = Math.min(1, Math.max(0, -r.top / total));
      var ang = still ? 0 : p * step * (n - 1) + (still ? 0 : Math.sin(Date.now() / 1400) * 0);
      var wide = window.innerWidth >= 900, R = wide ? Math.min(280, sec.querySelector(".t-jars__stage").offsetWidth * .4) : Math.min(140, window.innerWidth * .3);
      sec.style.setProperty("--p", p.toFixed(3));
      jars.forEach(function (j, k) {
        var a = (k * step - ang) * Math.PI / 180, x = Math.sin(a) * R, z = Math.cos(a);
        var t = (z + 1) / 2, sc = .5 + .5 * t;
        j.style.transform = "translate3d(" + x.toFixed(1) + "px," + ((1 - t) * -46).toFixed(1) + "px,0) scale(" + sc.toFixed(3) + ") rotate(" + (Math.sin(a) * -9).toFixed(2) + "deg)";
        j.style.zIndex = Math.round(t * 10);
        j.style.opacity = (.6 + .4 * t).toFixed(2);
        j.style.filter = t > .97 ? "none" : "blur(" + ((1 - t) * 1.6).toFixed(1) + "px) saturate(" + (.75 + .25 * t).toFixed(2) + ")";
        j.tabIndex = t > .9 ? 0 : -1;
      });
      var act = Math.round(ang / step) % n;
      if (act !== active) {
        active = act;
        var j = jars[act];
        label.classList.remove("is-swap"); void label.offsetWidth; label.classList.add("is-swap");
        nm.textContent = j.dataset.name; ds.textContent = j.dataset.desc;
        dots.forEach(function (d, k) { d.classList.toggle("is-on", k === act); });
        sec.dataset.jar = act;
      }
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    paint();
  })();

  /* ---------- Home · count-up ---------- */
  (function () {
    var els = $$("[data-t-count]"); if (!els.length || still || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        var el = e.target, to = +el.dataset.tCount, t0 = performance.now();
        (function tick(t) { var k = Math.min(1, (t - t0) / 1200), v = Math.round(to * (1 - Math.pow(1 - k, 3))); el.textContent = v; if (k < 1) requestAnimationFrame(tick); })(t0);
      });
    }, { threshold: .6 });
    els.forEach(function (el) { el.textContent = "0"; io.observe(el); });
  })();

  /* ---------- Home · branches by region ---------- */
  (function () {
    var root = $("[data-t-branches]"); if (!root || !BRANCHES.length) return;
    var tabs = $("[data-t-region-tabs]", root), list = $("[data-t-branch-list]", root);
    var regions = [["cairo", "Cairo & Giza", function (b) { return !b.nc; }], ["nc", "North Coast", function (b) { return b.nc; }]];
    tabs.innerHTML = regions.map(function (r, k) { var c = BRANCHES.filter(r[2]).length; return '<button type="button" role="tab" class="t-tab' + (k ? "" : " is-active") + '" data-r="' + r[0] + '" aria-selected="' + (k ? "false" : "true") + '">' + r[1] + " <small>" + c + "</small></button>"; }).join("");
    function show(key) {
      var r = regions.filter(function (x) { return x[0] === key; })[0];
      list.innerHTML = BRANCHES.filter(r[2]).map(function (b, k) {
        var o = openNow(b.hours), mine = BR && BR.id === b.id;
        var count = PRODUCTS.filter(function (p) { var s = stockAt(p, b); return s.k === "in" || s.k === "low" || s.k === "made"; }).length;
        return '<article class="t-branch' + (mine ? " is-mine" : "") + '" style="--k:' + k + '"><div class="t-branch__top"><b>' + esc(b.name) + "</b>" +
          (o === null ? "" : '<span class="t-open t-open--' + (o ? "on" : "off") + '">' + (o ? "Open now" : "Closed") + "</span>") + "</div>" +
          '<span class="t-branch__area">' + esc(b.area) + "</span><p>" + esc(b.addr) + "</p>" +
          '<div class="t-branch__foot"><small>' + esc(b.hours || "") + (count ? " · " + count + " ready now" : "") + "</small>" +
          (mine ? '<span class="t-branch__mine">Your branch</span>' : '<button type="button" class="t-branch__pick" data-pick="' + b.id + '">Order from here</button>') + "</div></article>";
      }).join("");
    }
    tabs.addEventListener("click", function (e) {
      var b = e.target.closest("[data-r]"); if (!b) return;
      $$("[data-r]", tabs).forEach(function (x) { x.classList.toggle("is-active", x === b); x.setAttribute("aria-selected", x === b ? "true" : "false"); });
      show(b.dataset.r);
    });
    list.addEventListener("click", function (e) {
      var b = e.target.closest("[data-pick]"); if (!b) return;
      var br = BRANCHES.filter(function (x) { return x.id === b.dataset.pick; })[0]; if (br) pickBranch(br);
    });
    show(BR && BR.nc ? "nc" : "cairo");
    if (BR && BR.nc) $$("[data-r]", tabs).forEach(function (x) { x.classList.toggle("is-active", x.dataset.r === "nc"); });
  })();

  reveal(".t-cats .section-head, .t-shelf .section-head, .t-campaign__band, .t-branches__head, .t-ig__head, .t-ig__item, .feature");
})();

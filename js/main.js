/* Anshu Lal Gupta — portfolio interactions. No dependencies. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };

  /* ---------- Theme ---------- */
  var themeBtn = $('#theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      store.set('theme', next);
    });
  }

  /* ---------- Reading mode: Plain English / Technical ---------- */
  var viewBtns = $$('[data-view-btn]');
  function setView(v, save) {
    root.setAttribute('data-view', v);
    viewBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-view-btn') === v)); });
    if (save) store.set('view', v);
  }
  setView(root.getAttribute('data-view') || 'plain', false);
  viewBtns.forEach(function (b) {
    b.addEventListener('click', function () { setView(b.getAttribute('data-view-btn'), true); });
  });

  /* ---------- Nav: scrolled state, active section, mobile menu ---------- */
  var nav = $('#nav');
  var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var burger = $('#nav-burger');
  var links = $('#nav-links');
  if (burger && links) {
    burger.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    $$('a', links).forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
        burger.setAttribute('aria-label', 'Open menu');
      });
    });
  }

  if ('IntersectionObserver' in window) {
    var navMap = {};
    $$('a', links).forEach(function (a) { navMap[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        $$('a', links).forEach(function (a) { a.classList.remove('is-active'); });
        if (navMap[e.target.id]) navMap[e.target.id].classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(navMap).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- Reveal on scroll (with a small stagger between siblings) ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    reveals.forEach(function (el) {
      var sibs = $$(':scope > .reveal', el.parentElement);
      var i = sibs.indexOf(el);
      if (i > 0) el.style.transitionDelay = Math.min(i * 70, 350) + 'ms';
    });
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Count-up numbers ---------- */
  var counters = $$('[data-count]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        var el = e.target, end = parseInt(el.getAttribute('data-count'), 10), t0 = null, dur = 1400;
        var step = function (t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / dur, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { el.textContent = '0'; co.observe(el); });
  }

  /* ---------- Hero pipeline: draft → verify → approve, for each system ---------- */
  var PIPES = {
    rc: {
      steps: [
        'RFPs, job lists and rate sheets — PDF, Word or Excel',
        'GPT-6.1 Sol proposes W-2, 1099 and bill rates per position',
        "The client's official pay scale, found by web search, passes 8 code checks",
        'Every recommendation waits in a review queue, sources attached'
      ],
      result: '91% of prices within 10% of business-approved prices · 175 jobs'
    },
    bid: {
      steps: [
        'Tender files arrive by upload, link or email — processing starts on its own',
        'LLM output must match a versioned JSON schema, or it is retried and dead-lettered',
        'PostgreSQL enforces the rules: Row-Level Security per tenant, locked rubrics, SHA-256-sealed bids',
        "Overriding the AI's Go / No-Go needs a written reason — the database refuses otherwise"
      ],
      result: 'Hybrid search p95 283 ms · 236k records · 20 tenants'
    },
    rf: {
      steps: [
        'PDF, Word or scanned resumes — magic-byte checks, PaddleOCR for scans',
        "Sections are classified and poured into the client's own DOCX template",
        'Gemini quality checks run on every document, in parallel',
        'The recruiter reviews and edits in the browser before sending'
      ],
      result: 'Verification time cut from 95–135 s to 11–25 s'
    }
  };
  var ORDER = ['rc', 'bid', 'rf'];

  var pipe = $('#pipe');
  if (pipe) {
    var tabs = $$('.pipe-tab', pipe);
    var steps = $$('.pipe-step', pipe);
    var stepsList = $('.pipe-steps', pipe);
    var resultBox = $('.pipe-result', pipe);
    var details = $$('[data-k]', pipe);
    var current = 'rc', timers = [], auto = true, visible = true, running = false;

    var clearTimers = function () { timers.forEach(clearTimeout); timers = []; running = false; };
    var later = function (fn, ms) { timers.push(setTimeout(fn, ms)); };

    var paint = function (key) {
      var d = PIPES[key];
      details.forEach(function (el) {
        var k = el.getAttribute('data-k');
        el.textContent = k === 'result' ? d.result : d.steps[+k];
      });
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-pipe') === key;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });
    };

    var lightAll = function (on) {
      steps.forEach(function (s) { s.classList.toggle('is-on', on); });
      resultBox.classList.toggle('is-on', on);
      stepsList.style.setProperty('--p', on ? 1 : 0);
    };

    var run = function () {
      clearTimers();
      running = true;
      lightAll(false);
      steps.forEach(function (s, i) {
        later(function () {
          s.classList.add('is-on');
          stepsList.style.setProperty('--p', i / (steps.length - 1));
        }, 500 + i * 950);
      });
      later(function () { resultBox.classList.add('is-on'); }, 500 + steps.length * 950);
      later(function () {
        running = false;
        if (auto && visible) swapTo(ORDER[(ORDER.indexOf(current) + 1) % ORDER.length]);
      }, 500 + steps.length * 950 + 3200);
    };

    var swapTo = function (key) {
      clearTimers();
      pipe.classList.add('is-swapping');
      later(function () {
        current = key;
        paint(key);
        pipe.classList.remove('is-swapping');
        if (reduceMotion) lightAll(true); else run();
      }, 320);
    };

    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        auto = false; // the visitor is in control now
        swapTo(t.getAttribute('data-pipe'));
      });
    });

    paint(current);
    if (reduceMotion) {
      lightAll(true);
    } else {
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          visible = entries[0].isIntersecting;
          if (visible && !running) run();
          if (!visible) clearTimers();
        }, { threshold: 0.3 }).observe(pipe);
      } else {
        run();
      }
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) clearTimers(); else if (visible && !running) run();
      });
    }
  }

  /* ---------- Galleries + lightbox ---------- */
  var lb = $('#lightbox');
  var lbImg = $('#lb-img'), lbCap = $('#lb-cap'), lbCount = $('#lb-count');
  var lbSet = [], lbIndex = 0, lbName = '';

  var GALLERY_NAMES = { rc: 'RC Pricing', bid: 'Bid-management platform', rf: 'Resume Formatter Pro' };

  function showLb(i) {
    lbIndex = (i + lbSet.length) % lbSet.length;
    var item = lbSet[lbIndex];
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbImg.width = item.w; lbImg.height = item.h;
    lbCap.textContent = item.cap;
    lbCount.textContent = lbName + ' · ' + (lbIndex + 1) + ' / ' + lbSet.length;
    $('.lb-scroll', lb).scrollTop = 0;
  }

  $$('[data-gallery]').forEach(function (g) {
    var thumbs = $$('.thumb', g);
    var img = $('.frame-img', g);
    var cap = $('.gallery-cap', g);
    var url = $('.frame-url', g);
    var baseUrl = url ? url.textContent : '';
    var name = GALLERY_NAMES[g.getAttribute('data-gallery')] || '';
    var items = thumbs.map(function (t) {
      return {
        src: t.getAttribute('data-src'),
        w: +t.getAttribute('data-w'), h: +t.getAttribute('data-h'),
        label: t.getAttribute('data-label'),
        cap: t.getAttribute('data-cap'),
        alt: ($('img', t) || {}).alt || ''
      };
    });
    var active = 0;

    var select = function (i) {
      active = i;
      var it = items[i];
      thumbs.forEach(function (t, j) {
        t.classList.toggle('is-active', j === i);
        t.setAttribute('aria-current', j === i ? 'true' : 'false');
      });
      if (img.getAttribute('src') !== it.src) {
        img.classList.add('is-loading');
        img.onload = function () { img.classList.remove('is-loading'); };
        img.src = it.src;
      }
      img.alt = it.alt;
      cap.innerHTML = '';
      var b = document.createElement('b');
      b.textContent = it.label + '. ';
      cap.appendChild(b);
      cap.appendChild(document.createTextNode(it.cap));
      if (url) url.textContent = baseUrl + ' / ' + it.label.toLowerCase();
    };

    thumbs.forEach(function (t, i) { t.addEventListener('click', function () { select(i); }); });
    select(0);

    var opener = $('.frame-view', g);
    if (opener && lb && typeof lb.showModal === 'function') {
      opener.addEventListener('click', function () {
        lbSet = items; lbName = name;
        showLb(active);
        lb.showModal();
      });
    } else if (opener) {
      opener.addEventListener('click', function () { window.open(items[active].src, '_blank', 'noopener'); });
    }
  });

  if (lb) {
    $('#lb-close').addEventListener('click', function () { lb.close(); });
    $('#lb-prev').addEventListener('click', function () { showLb(lbIndex - 1); });
    $('#lb-next').addEventListener('click', function () { showLb(lbIndex + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); }); // backdrop
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); showLb(lbIndex - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); showLb(lbIndex + 1); }
    });
    // swipe on touch screens
    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) showLb(lbIndex + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  /* ---------- Copy email ---------- */
  var toast = $('#toast'), toastTimer;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-on'); }, 2200);
  }
  var copyBtn = $('#copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email');
      var done = function () { say('Email copied: ' + email); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(done, function () { say(email); });
      } else {
        var ta = document.createElement('textarea');
        ta.value = email; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { say(email); }
        document.body.removeChild(ta);
      }
    });
  }

  /* ---------- Footer year ---------- */
  var y = $('#year');
  if (y) y.textContent = String(new Date().getFullYear());
})();

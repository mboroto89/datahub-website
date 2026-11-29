(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var aliases = { 'case-studies': 'work' };
  var header = document.querySelector('header.site');
  var toggle = document.querySelector('.menu-toggle');

  function pageFor(id) {
    id = aliases[id] || id;
    return document.getElementById('page-' + id) ? id : 'home';
  }

  function closeMenu() {
    if (header.classList.contains('open')) {
      header.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  }

  function show(id, opts) {
    opts = opts || {};
    id = pageFor(id);
    var page = document.getElementById('page-' + id);
    document.querySelectorAll('.page.active').forEach(function (p) { p.classList.remove('active'); });
    page.classList.add('active');
    var navId = id.indexOf('case-') === 0 ? 'work' : id;
    document.querySelectorAll('nav.main a.nl').forEach(function (a) {
      var on = a.getAttribute('data-page') === navId;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.title = page.getAttribute('data-title') || document.title;
    closeMenu();
    reveal(page);
    var target = opts.scroll && document.getElementById(opts.scroll);
    if (target) {
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    } else if (!opts.initial) {
      window.scrollTo(0, 0);
    }
    if (opts.focus) {
      var h = (target && target.querySelector('h2')) || page.querySelector('h1');
      if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    }
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-page]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    var id = a.getAttribute('data-page');
    var hash = '#' + (aliases[id] || id);
    if (location.hash !== hash) history.pushState(null, '', hash);
    show(id, { scroll: a.getAttribute('data-scroll'), focus: true });
  });

  window.addEventListener('popstate', function () {
    show(location.hash.slice(1) || 'home', { focus: true });
  });

  toggle.addEventListener('click', function () {
    var open = header.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && header.classList.contains('open')) { closeMenu(); toggle.focus(); }
  });

  // work filters
  var chips = document.querySelectorAll('.chip[data-filter]');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.getAttribute('data-filter');
      chips.forEach(function (o) { o.setAttribute('aria-pressed', o === c ? 'true' : 'false'); });
      document.querySelectorAll('.work-grid .wcard').forEach(function (card) {
        card.hidden = !(f === 'all' || card.getAttribute('data-type') === f);
      });
    });
  });

  // reveal on scroll
  var io = null;
  if (!reduce && 'IntersectionObserver' in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
  }
  function reveal(scope) {
    scope.querySelectorAll('.reveal:not(.in)').forEach(function (el) {
      if (io) io.observe(el); else el.classList.add('in');
    });
  }

  // contact form: WhatsApp (free wa.me link) or email.
  // To receive submissions directly instead of opening an email app,
  // paste a Formspree form ID here (free plan: 50 submissions a month).
  var FORMSPREE_ID = '';
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = document.getElementById('cf-status');
      var via = (e.submitter && e.submitter.getAttribute('data-via')) || 'whatsapp';
      function say(t) { status.textContent = t; status.classList.add('show'); }
      if (!form.checkValidity()) {
        var bad = form.querySelector(':invalid');
        say('Please add your name, a valid email and a short message.');
        if (bad) bad.focus();
        return;
      }
      var d = new FormData(form);
      var body = 'Name: ' + d.get('name') + '\nEmail: ' + d.get('email') +
        (d.get('org') ? '\nOrganisation: ' + d.get('org') : '') +
        '\nTopic: ' + d.get('topic') + '\n\n' + d.get('message');
      if (via === 'whatsapp') {
        window.open('https://wa.me/254725598068?text=' + encodeURIComponent('Hi Steve,\n\n' + body), '_blank', 'noopener');
        say('WhatsApp should open with your message ready. Press send there to reach Steve.');
        return;
      }
      if (FORMSPREE_ID) {
        say('Sending…');
        fetch('https://formspree.io/f/' + FORMSPREE_ID, { method: 'POST', body: d, headers: { Accept: 'application/json' } })
          .then(function (r) {
            if (!r.ok) throw new Error();
            form.reset(); say('Thanks. Your message has been sent, and Steve will reply within one business day.');
          })
          .catch(function () { say('That did not send. Please email datahubresearchke@gmail.com or use WhatsApp.'); });
        return;
      }
      var subject = 'Enquiry: ' + d.get('topic') + ' (' + d.get('name') + ')';
      window.location.href = 'mailto:datahubresearchke@gmail.com?subject=' +
        encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      say('Your email app should open with the message ready. If nothing happens, email datahubresearchke@gmail.com.');
    });
  }

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  show(location.hash.slice(1) || 'home', { initial: true });
})();

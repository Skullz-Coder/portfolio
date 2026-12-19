/* Prashishya Parajuli — portfolio behaviour */
(function () {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'portfolio-theme';

  /* Theme ---------------------------------------------------------------- */
  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    var meta = document.getElementById('meta-theme');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#080a07' : '#f2f4ec');
    var button = document.getElementById('theme-toggle');
    if (button) {
      button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      button.setAttribute('title', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
    if (persist) {
      try { localStorage.setItem(THEME_KEY, theme); } catch (error) { /* storage can be blocked */ }
    }
  }

  var themeButton = document.getElementById('theme-toggle');
  applyTheme(root.getAttribute('data-theme') || 'dark', false);

  if (themeButton) {
    themeButton.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
    });
  }

  /* Mobile navigation ---------------------------------------------------- */
  var header = document.querySelector('.site-header');
  var navToggle = document.getElementById('nav-toggle');
  var siteNav = document.getElementById('site-nav');

  function setNav(open) {
    if (!header || !navToggle) return;
    header.classList.toggle('nav-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      setNav(!header.classList.contains('nav-open'));
    });
  }
  if (siteNav) {
    siteNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setNav(false); });
    });
  }
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') setNav(false);
  });
  document.addEventListener('click', function (event) {
    if (header && header.classList.contains('nav-open') && !header.contains(event.target)) setNav(false);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 880) setNav(false);
  });

  /* Live clock in Nepal Time --------------------------------------------- */
  var clockFormatter = null;
  try {
    clockFormatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kathmandu',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23'
    });
  } catch (error) { /* keep the placeholder */ }

  function updateClock() {
    if (!clockFormatter) return;
    var time = clockFormatter.format(new Date());
    document.querySelectorAll('[data-clock]').forEach(function (node) {
      node.textContent = time;
    });
  }
  updateClock();
  window.setInterval(updateClock, 1000);

  /* Current year --------------------------------------------------------- */
  document.querySelectorAll('[data-year]').forEach(function (node) {
    node.textContent = new Date().getFullYear();
  });

  /* Scroll reveal -------------------------------------------------------- */
  var revealItems = document.querySelectorAll('.reveal');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (item) { item.classList.add('in'); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach(function (item) { observer.observe(item); });
  }

  /* Project filters ------------------------------------------------------ */
  var filterButtons = document.querySelectorAll('.filter');
  var projectGrid = document.getElementById('project-grid');
  var projects = projectGrid ? Array.prototype.slice.call(projectGrid.querySelectorAll('.project')) : [];
  var filterStatus = document.getElementById('filter-status');
  var filterTimer = null;

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var filter = button.getAttribute('data-filter');
      var shown = 0;

      filterButtons.forEach(function (other) {
        other.setAttribute('aria-pressed', other === button ? 'true' : 'false');
      });

      projects.forEach(function (card) {
        var matches = filter === 'all' || card.getAttribute('data-category') === filter;
        card.hidden = !matches;
        if (matches) {
          shown += 1;
          card.classList.add('in');
        }
      });

      if (filterStatus) {
        filterStatus.textContent = filter === 'all'
          ? 'Showing all ' + shown + ' projects'
          : 'Showing ' + shown + ' ' + filter + (shown === 1 ? ' project' : ' projects');
      }

      if (projectGrid) {
        projectGrid.classList.toggle('is-single', shown === 1);
        projectGrid.classList.remove('filtering');
        void projectGrid.offsetWidth;
        projectGrid.classList.add('filtering');
        window.clearTimeout(filterTimer);
        filterTimer = window.setTimeout(function () {
          projectGrid.classList.remove('filtering');
        }, 360);
      }
    });
  });

  /* Live project preview dialog ------------------------------------------ */
  var previewDialog = document.getElementById('pv-dlg');
  var previewFrame = document.getElementById('pv-frame');
  var previewTitle = document.getElementById('pv-title');
  var previewNewTab = document.getElementById('pv-new');
  var previewClose = document.getElementById('pv-close');

  document.querySelectorAll('a.open').forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (!previewDialog || typeof previewDialog.showModal !== 'function') return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      var source = link.getAttribute('data-src') || link.getAttribute('href');
      previewTitle.textContent = link.getAttribute('data-title') || 'Live preview';
      previewNewTab.setAttribute('href', link.getAttribute('href'));
      previewFrame.setAttribute('src', source);
      previewDialog.showModal();
      document.body.classList.add('dialog-open');
    });
  });

  if (previewDialog) {
    if (previewClose) {
      previewClose.addEventListener('click', function () { previewDialog.close(); });
    }
    previewDialog.addEventListener('click', function (event) {
      if (event.target === previewDialog) previewDialog.close();
    });
    previewDialog.addEventListener('close', function () {
      if (previewDialog.open) return;
      previewFrame.setAttribute('src', 'about:blank');
      if (previewTitle) previewTitle.textContent = 'Live preview';
      document.body.classList.remove('dialog-open');
    });
  }

  window.addEventListener('message', function (event) {
    if (previewFrame && event.source === previewFrame.contentWindow && event.data === 'close-preview' && previewDialog) {
      previewDialog.close();
    }
  });

  /* Spot-the-trap dialog ------------------------------------------------- */
  var trapForm = document.getElementById('trap-form');
  var trapName = document.getElementById('trap-name');
  var trapMessage = document.getElementById('trap-msg');
  var warnDialog = document.getElementById('warn');

  if (trapForm) {
    trapForm.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!trapName.value.trim()) {
        trapMessage.textContent = 'Type a name first, then press Start.';
        trapName.focus();
        return;
      }
      trapMessage.textContent = '';
      trapName.value = '';
      if (warnDialog && typeof warnDialog.showModal === 'function') {
        warnDialog.showModal();
        document.body.classList.add('dialog-open');
      } else {
        window.alert('Never share personal details on random websites. Fake sites collect them to scam or track people.');
      }
    });
  }

  var warnClose = document.getElementById('warn-close');
  if (warnDialog) {
    if (warnClose) {
      warnClose.addEventListener('click', function () { warnDialog.close(); });
    }
    warnDialog.addEventListener('click', function (event) {
      if (event.target === warnDialog) warnDialog.close();
    });
    warnDialog.addEventListener('close', function () {
      document.body.classList.remove('dialog-open');
    });
  }

  /* Load maps only when an education entry is opened --------------------- */
  document.querySelectorAll('details.edu').forEach(function (details) {
    details.addEventListener('toggle', function () {
      if (!details.open) return;
      details.querySelectorAll('iframe[data-src]').forEach(function (frame) {
        if (!frame.getAttribute('src')) frame.setAttribute('src', frame.getAttribute('data-src'));
      });
    });
  });

  /* Contact form --------------------------------------------------------- */
  var contactForm = document.getElementById('contact-form');
  var contactStatus = document.getElementById('status');

  if (contactForm && contactStatus) {
    var submitButton = contactForm.querySelector('button[type="submit"]');

    contactForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      contactStatus.textContent = 'Sending your message...';
      if (submitButton) submitButton.disabled = true;

      try {
        var response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: new FormData(contactForm)
        });
        var data = await response.json();

        if (data.success) {
          contactStatus.textContent = 'Message sent. Thank you — I will reply soon.';
          contactForm.reset();
        } else {
          contactStatus.textContent = 'The message was not sent. Please email me directly.';
        }
      } catch (error) {
        contactStatus.textContent = 'The message was not sent. Check your connection, or email me directly.';
      } finally {
        if (submitButton) submitButton.disabled = false;
      }
    });
  }
})();

(function () {
  'use strict';

  var root = document.documentElement;
  var header = document.getElementById('siteHeader');
  var progressBar = document.getElementById('scrollProgress');
  var themeToggle = document.getElementById('themeToggle');
  var menuToggle = document.getElementById('menuToggle');
  var siteNav = document.getElementById('siteNav');
  var printBtn = document.getElementById('printBtn');
  var copyEmailBtn = document.getElementById('copyEmailBtn');
  var toast = document.getElementById('toast');
  var yearEl = document.getElementById('currentYear');

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Theme toggle */
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem('ap-theme', next);
      } catch (e) {}
    });
  }

  /* Mobile menu */
  function closeMenu() {
    if (!siteNav || !menuToggle) return;
    siteNav.classList.remove('is-open');
    menuToggle.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
  }

  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', function () {
      var open = siteNav.classList.toggle('is-open');
      menuToggle.classList.toggle('is-open', open);
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    });

    siteNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMenu();
    });
  }

  /* Scroll progress & header shadow */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav .nav-link[href^="#"]'));
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute('href').slice(1);
      var el = document.getElementById(id);
      return el ? { link: link, el: el } : null;
    })
    .filter(Boolean);

  function onScroll() {
    var scrollTop = window.scrollY || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (progressBar) {
      progressBar.style.width = pct + '%';
    }
    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 8);
    }

    var activeId = '';
    var offset = scrollTop + 140;
    sections.forEach(function (item) {
      if (item.el.offsetTop <= offset) {
        activeId = item.el.id;
      }
    });

    navLinks.forEach(function (link) {
      var isMatch = link.getAttribute('href') === '#' + activeId;
      link.classList.toggle('is-active', isMatch && !link.classList.contains('nav-cta'));
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Reveal on scroll */
  var revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealItems.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealItems.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* Skill category filters */
  var filterButtons = document.querySelectorAll('.filter-pill');
  var skillCards = document.querySelectorAll('.skill-card');

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');

      filterButtons.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      skillCards.forEach(function (card) {
        var category = card.getAttribute('data-category');
        var show = filter === 'all' || category === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* Print / PDF */
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  /* Copy email with toast */
  var toastTimer = null;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2400);
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', function () {
      var value = copyEmailBtn.getAttribute('data-copy') || '';
      var label = copyEmailBtn.querySelector('span');

      function markCopied() {
        showToast('Email copied to clipboard');
        if (label) {
          var original = label.textContent;
          label.textContent = 'Copied!';
          setTimeout(function () {
            label.textContent = original;
          }, 1800);
        }
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(markCopied).catch(function () {
          fallbackCopy(value, markCopied);
        });
      } else {
        fallbackCopy(value, markCopied);
      }
    });
  }

  function fallbackCopy(text, onSuccess) {
    var input = document.createElement('textarea');
    input.value = text;
    input.setAttribute('readonly', '');
    input.style.position = 'absolute';
    input.style.left = '-9999px';
    document.body.appendChild(input);
    input.select();
    try {
      document.execCommand('copy');
      if (onSuccess) onSuccess();
    } catch (e) {
      showToast('Copy failed — please copy manually');
    }
    document.body.removeChild(input);
  }
})();

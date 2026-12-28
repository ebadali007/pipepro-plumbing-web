/**
 * Motion Director — Bespoke GSAP + ScrollTrigger + Lenis Micro-Interaction Layer
 * Brand: Trifecta Plumbing, Sewer & Drain Repair (#7144F2)
 */
(function () {
  'use strict';

  var CONFIG = {
    brand: 'Trifecta Plumbing, Sewer & Drain Repair',
    accent: '#7144F2',
    secondary: '#18181B',
    ease: 'power3.out',
    heroDuration: 0.62,
    heroScope: '.pipe-hero-bg',
    heroMedia: '.pipe-hero-bg .rounded-\\[14px\\] img',
    heroParallaxScale: true,
    magnetic: '.pipe-btn-lime, .pipe-btn-dark',
    tiltCards: '.pipe-row',
    staggerGroups: ['#why .grid.sm\\:grid-cols-2 > div', '#services .space-y-4 > .pipe-row'],
    counters: ''
  };

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isFinePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function revealVisibleNow() {
    var reveals = document.querySelectorAll('.reveal');
    var vh = window.innerHeight || document.documentElement.clientHeight;
    reveals.forEach(function (el) {
      if (prefersReduced) { el.classList.add('is-visible'); return; }
      if (el.getBoundingClientRect().top < vh * 1.12) el.classList.add('is-visible');
    });
  }

  function ensureProgressBar() {
    var bar = document.getElementById('md-progress');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'md-progress';
      bar.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bar);
    }
    return bar;
  }

  function initFallbackScrollProgress(bar) {
    function update() {
      var doc = document.documentElement;
      var max = (doc.scrollHeight - window.innerHeight) || 1;
      bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, (window.scrollY || doc.scrollTop) / max)) + ')';
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  function initRevealFallback() {
    revealVisibleNow();
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.06, rootMargin: '0px 0px -40px 0px' });
      document.querySelectorAll('.reveal:not(.is-visible)').forEach(function (el) { io.observe(el); });
    }
    window.addEventListener('scroll', revealVisibleNow, { passive: true });
    window.setTimeout(revealVisibleNow, 1500);
  }

  function init() {
    var progressBar = ensureProgressBar();
    initRevealFallback();

    if (prefersReduced) {
      initFallbackScrollProgress(progressBar);
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var hasGsap = typeof window.gsap !== 'undefined';
    var hasST = typeof window.ScrollTrigger !== 'undefined';
    var hasLenis = typeof window.Lenis !== 'undefined';
    if (!hasGsap) { initFallbackScrollProgress(progressBar); return; }

    var gsap = window.gsap;
    if (hasST) gsap.registerPlugin(window.ScrollTrigger);

    if (hasST) {
      gsap.to(progressBar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.14 }
      });
    } else {
      initFallbackScrollProgress(progressBar);
    }

    if (hasLenis) {
      document.documentElement.style.scrollBehavior = 'auto';
      var lenis = new window.Lenis({
        duration: 1.05,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        smoothWheel: true,
        touchMultiplier: 1.5,
        prevent: function (node) {
          return Boolean(node && node.closest && node.closest('#booking-modal, [role="dialog"], .overflow-y-auto, [data-lenis-prevent]'));
        }
      });
      if (hasST) {
        lenis.on('scroll', window.ScrollTrigger.update);
        gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
        gsap.ticker.lagSmoothing(0);
      } else {
        (function raf(time) { lenis.raf(time); requestAnimationFrame(raf); })(0);
      }
      document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
          var href = anchor.getAttribute('href');
          if (href === '#') { e.preventDefault(); lenis.scrollTo(0); return; }
          var target = href && document.querySelector(href);
          if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -96 }); }
        });
      });
      if ('MutationObserver' in window) {
        var modalEl = document.getElementById('booking-modal');
        if (modalEl) {
          new MutationObserver(function () {
            if (document.body.style.overflow === 'hidden' || !modalEl.classList.contains('hidden')) lenis.stop();
            else lenis.start();
          }).observe(modalEl, { attributes: true, attributeFilter: ['class'] });
        }
      }
    }

    if (isFinePointer) {
      var cursor = document.createElement('div');
      cursor.className = 'md-cursor';
      cursor.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cursor);
      var xTo = gsap.quickTo(cursor, 'x', { duration: 0.22, ease: 'power3.out' });
      var yTo = gsap.quickTo(cursor, 'y', { duration: 0.22, ease: 'power3.out' });
      window.addEventListener('pointermove', function (e) {
        if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
        cursor.classList.add('is-active');
        xTo(e.clientX); yTo(e.clientY);
      }, { passive: true });
      document.addEventListener('mouseleave', function () { cursor.classList.remove('is-active'); });
      var sel = 'a, button, summary, [onclick], input[type="range"], label';
      document.addEventListener('pointerover', function (e) {
        if (e.target && e.target.closest && e.target.closest(sel)) cursor.classList.add('is-hovering');
      });
      document.addEventListener('pointerout', function (e) {
        if (e.target && e.target.closest && e.target.closest(sel)) cursor.classList.remove('is-hovering');
      });
    }

    var heroScope = document.querySelector(CONFIG.heroScope);
    if (heroScope) {
      var heroH1 = heroScope.querySelector('h1');
      var heroP = heroScope.querySelector('p');
      var heroItems = [];
      if (heroH1) heroItems.push(heroH1);
      if (heroP) heroItems.push(heroP);
      heroScope.querySelectorAll('a, button').forEach(function (el) {
        if ((heroH1 && heroH1.contains(el)) || el.closest('header')) return;
        heroItems.push(el);
      });
      if (heroItems.length) {
        gsap.from(heroItems, { y: 20, opacity: 0, duration: CONFIG.heroDuration, stagger: 0.07, ease: CONFIG.ease, clearProps: 'transform,opacity,visibility' });
      }
      if (hasST && CONFIG.heroMedia) {
        var heroImg = document.querySelector(CONFIG.heroMedia);
        if (heroImg) {
          gsap.set(heroImg, { scale: 1.07, transformOrigin: 'center center' });
          gsap.to(heroImg, {
            yPercent: 8, ease: 'none',
            scrollTrigger: { trigger: heroScope, start: 'top top', end: 'bottom top', scrub: true }
          });
        }
      }
    }

    if (hasST) {
      document.querySelectorAll('.reveal').forEach(function (el) {
        window.ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: function () { el.classList.add('is-visible'); } });
      });
      CONFIG.staggerGroups.forEach(function (s) {
        var nodes = Array.prototype.slice.call(document.querySelectorAll(s));
        if (!nodes.length) return;
        gsap.from(nodes, {
          y: 22, opacity: 0, duration: 0.6, stagger: 0.07, ease: CONFIG.ease, clearProps: 'transform,opacity,visibility',
          scrollTrigger: { trigger: nodes[0].parentElement || nodes[0], start: 'top 90%', once: true }
        });
      });
      window.ScrollTrigger.refresh();
    }

    if (isFinePointer && CONFIG.magnetic) {
      document.querySelectorAll(CONFIG.magnetic).forEach(function (btn) {
        btn.addEventListener('pointermove', function (e) {
          var rect = btn.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          var x = Math.max(-5, Math.min(5, (((e.clientX - rect.left) / rect.width) - 0.5) * 10));
          var y = Math.max(-5, Math.min(5, (((e.clientY - rect.top) / rect.height) - 0.5) * 10));
          gsap.to(btn, { x: x, y: y, duration: 0.22, ease: 'power2.out', overwrite: 'auto' });
        });
        btn.addEventListener('pointerleave', function () {
          gsap.to(btn, { x: 0, y: 0, duration: 0.36, ease: 'power3.out', overwrite: 'auto', clearProps: 'transform' });
        });
      });
    }

    if (isFinePointer && CONFIG.tiltCards) {
      document.querySelectorAll(CONFIG.tiltCards).forEach(function (card) {
        card.addEventListener('pointermove', function (e) {
          var rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          var px = (e.clientX - rect.left) / rect.width - 0.5;
          var py = (e.clientY - rect.top) / rect.height - 0.5;
          gsap.to(card, {
            rotateX: Math.max(-2.6, Math.min(2.6, -py * 5.2)),
            rotateY: Math.max(-2.6, Math.min(2.6, px * 5.2)),
            transformPerspective: 800, duration: 0.26, ease: 'power2.out', overwrite: 'auto'
          });
        });
        card.addEventListener('pointerleave', function () {
          gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.4, ease: 'power3.out', overwrite: 'auto', clearProps: 'transform' });
        });
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

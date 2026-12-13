/**
 * S.4.9 Restaurante - Main JavaScript
 * Handles: mobile menu, tab switching, review slider, back to top, smooth scroll,
 * parallax hero, counter animations, scroll reveals, touch interactions
 */

(function() {
  'use strict';

  // ========================================
  // Utility Functions
  // ========================================
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

  const debounce = (fn, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn(...args), delay);
    };
  };

  const throttle = (fn, limit) => {
    let inThrottle;
    return (...args) => {
      if (!inThrottle) {
        fn(...args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  };

  // Easing functions for counters
  const easeOutQuart = (t) => 1 - --t * t * t * t;
  const easeOutExpo = (t) => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

  // Format number with commas
  const formatNumber = (num) => num.toLocaleString('pt-BR');

  // ========================================
  // Mobile Navigation
  // ========================================
  function initMobileNav() {
    const toggle = $('.nav__toggle');
    const menu = $('.nav__menu');
    const links = $$('.nav__link');
    const header = $('.header');

    if (!toggle || !menu) return;

    const closeMenu = () => {
      toggle.setAttribute('aria-expanded', 'false');
      menu.classList.remove('is-open');
      document.body.style.overflow = '';
      document.body.classList.remove('menu-open');
    };

    const openMenu = () => {
      toggle.setAttribute('aria-expanded', 'true');
      menu.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      document.body.classList.add('menu-open');
      
      // Animate menu items stagger
      const items = $$('.nav__menu .nav__link, .nav__menu .nav__phone');
      items.forEach((item, i) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';
        item.style.transition = `opacity 0.3s ease ${i * 50}ms, transform 0.3s ease ${i * 50}ms`;
        requestAnimationFrame(() => {
          item.style.opacity = '1';
          item.style.transform = 'translateY(0)';
        });
      });
    };

    toggle.addEventListener('click', () => {
      const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Close menu when clicking a link
    links.forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });

    // Close menu on resize to desktop
    window.addEventListener('resize', debounce(() => {
      if (window.innerWidth >= 768) closeMenu();
    }, 100));
  }

  // ========================================
  // Header Scroll Effect
  // ========================================
  function initHeaderScroll() {
    const header = $('.header');
    if (!header) return;

    const handleScroll = throttle(() => {
      if (window.scrollY > 20) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }, 50);

    window.addEventListener('scroll', handleScroll, { passive: true });
  }

  // ========================================
  // Parallax Hero Effect
  // ========================================
  function initParallaxHero() {
    const hero = $('.hero');
    const heroBg = $('.hero__background');
    const heroContent = $('.hero__content');
    const heroHighlights = $('.hero__highlights');
    
    if (!hero || !heroBg) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const handleScroll = throttle(() => {
      const scrollY = window.scrollY;
      const heroHeight = hero.offsetHeight;
      const progress = Math.min(scrollY / heroHeight, 1);
      
      // Parallax background - moves slower than scroll
      heroBg.style.transform = `translateY(${scrollY * 0.3}px)`;
      
      // Fade out hero content as user scrolls
      const opacity = 1 - progress * 1.5;
      if (heroContent) {
        heroContent.style.opacity = Math.max(0, opacity);
      }
      
      // Move highlights slightly
      if (heroHighlights) {
        heroHighlights.style.transform = `translateY(${scrollY * 0.15}px)`;
      }
    }, 16); // ~60fps

    window.addEventListener('scroll', handleScroll, { passive: true });
  }

  // ========================================
  // Menu Tabs
  // ========================================
  function initMenuTabs() {
    const tabs = $$('.menu__tab');
    const panels = $$('.menu__panel');

    if (!tabs.length || !panels.length) return;

    const activateTab = (tab) => {
      const targetId = tab.dataset.tab;
      const targetPanel = $(`#panel-${targetId}`);

      // Update tabs
      tabs.forEach(t => {
        t.classList.remove('menu__tab--active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('menu__tab--active');
      tab.setAttribute('aria-selected', 'true');

      // Update panels
      panels.forEach(p => {
        p.hidden = true;
        p.classList.remove('menu__panel--active');
      });
      if (targetPanel) {
        targetPanel.hidden = false;
        requestAnimationFrame(() => {
          targetPanel.classList.add('menu__panel--active');
        });
      }
    };

    tabs.forEach(tab => {
      tab.addEventListener('click', () => activateTab(tab));

      // Keyboard navigation
      tab.addEventListener('keydown', (e) => {
        const index = tabs.indexOf(tab);
        let newIndex = index;

        switch (e.key) {
          case 'ArrowRight':
            e.preventDefault();
            newIndex = (index + 1) % tabs.length;
            break;
          case 'ArrowLeft':
            e.preventDefault();
            newIndex = (index - 1 + tabs.length) % tabs.length;
            break;
          case 'Home':
            e.preventDefault();
            newIndex = 0;
            break;
          case 'End':
            e.preventDefault();
            newIndex = tabs.length - 1;
            break;
          default:
            return;
        }
        tabs[newIndex].focus();
        activateTab(tabs[newIndex]);
      });
    });

    // Handle footer menu links that should switch tabs
    $$('.footer__nav-col a[data-tab]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetTab = $(`.menu__tab[data-tab="${link.dataset.tab}"]`);
        if (targetTab) {
          activateTab(targetTab);
          document.getElementById('cardapio').scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  // ========================================
  // Reviews Slider
  // ========================================
  function initReviewsSlider() {
    const track = $('.reviews__track');
    const prevBtn = $('.reviews__nav--prev');
    const nextBtn = $('.reviews__nav--next');
    const reviews = $$('.review');

    if (!track || !reviews.length) return;

    let currentIndex = 0;
    let reviewsPerView = 1;
    let maxIndex = 0;

    const updateSlider = () => {
      // Calculate how many reviews fit
      const trackWidth = track.parentElement.clientWidth;
      const reviewWidth = reviews[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap) || 24;
      reviewsPerView = Math.max(1, Math.floor(trackWidth / reviewWidth));
      maxIndex = Math.max(0, reviews.length - reviewsPerView);

      // Clamp current index
      if (currentIndex > maxIndex) currentIndex = maxIndex;

      // Update position
      const offset = -(currentIndex * (100 / reviewsPerView));
      track.style.transform = `translateX(${offset}%)`;

      // Update nav buttons visibility
      if (prevBtn) prevBtn.hidden = currentIndex === 0;
      if (nextBtn) nextBtn.hidden = currentIndex >= maxIndex;
    };

    const goTo = (index) => {
      currentIndex = Math.max(0, Math.min(index, maxIndex));
      updateSlider();
    };

    const goNext = () => goTo(currentIndex + 1);
    const goPrev = () => goTo(currentIndex - 1);

    if (prevBtn) prevBtn.addEventListener('click', goPrev);
    if (nextBtn) nextBtn.addEventListener('click', goNext);

    // Keyboard navigation
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    });

    // Touch/swipe support
    let touchStartX = 0;
    let touchEndX = 0;

    track.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });

    const handleSwipe = () => {
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) goNext();
        else goPrev();
      }
    };

    // Auto-update on resize
    window.addEventListener('resize', debounce(updateSlider, 150));

    // Initial setup
    updateSlider();
  }

  // ========================================
  // Back to Top Button
  // ========================================
  function initBackToTop() {
    const btn = $('#back-to-top');
    if (!btn) return;

    const toggleVisibility = throttle(() => {
      if (window.scrollY > 300) {
        btn.classList.add('visible');
      } else {
        btn.classList.remove('visible');
      }
    }, 100);

    window.addEventListener('scroll', toggleVisibility, { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ========================================
  // Smooth Scroll for Anchor Links
  // ========================================
  function initSmoothScroll() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;

      const href = link.getAttribute('href');
      if (href === '#') return;

      const target = $(href);
      if (!target) return;

      e.preventDefault();

      const header = $('.header');
      const headerHeight = header ? header.offsetHeight : 0;
      const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;

      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });

      // Update URL without scrolling
      history.pushState(null, '', href);

      // Focus target for accessibility
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  }

  // ========================================
  // Counter Animation
  // ========================================
  function initCounterAnimation() {
    const counters = $$('.about__stat-number[data-count]');
    if (!counters.length) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      counters.forEach(counter => {
        counter.textContent = formatNumber(parseInt(counter.dataset.count, 10));
      });
      return;
    }

    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.5
    };

    const animateCounter = (counter) => {
      const target = parseInt(counter.dataset.count, 10);
      const duration = 2000; // 2 seconds
      const startTime = performance.now();
      const suffix = counter.dataset.suffix || '';
      const prefix = counter.dataset.prefix || '';

      const updateCounter = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easeOutExpo(progress);
        const current = Math.floor(target * easedProgress);
        counter.textContent = `${prefix}${formatNumber(current)}${suffix}`;

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = `${prefix}${formatNumber(target)}${suffix}`;
        }
      };

      requestAnimationFrame(updateCounter);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    counters.forEach(counter => observer.observe(counter));
  }

  // ========================================
  // Scroll-triggered Animations (Enhanced)
  // ========================================
  function initScrollAnimations() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      $$('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach(el => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -10% 0px',
      threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          // Add stagger delay based on index
          const delay = Math.min(index * 80, 400);
          entry.target.style.transitionDelay = `${delay}ms`;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    // Elements to animate - using CSS classes for different effects
    $$('.section-header').forEach(el => {
      el.classList.add('reveal');
      observer.observe(el);
    });

    $$('.about__feature').forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${i * 100}ms`;
      observer.observe(el);
    });

    $$('.menu__item').forEach((el, i) => {
      el.classList.add('reveal-scale');
      el.style.transitionDelay = `${i * 80}ms`;
      observer.observe(el);
    });

    $$('.review').forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${i * 100}ms`;
      observer.observe(el);
    });

    $$('.contact__card').forEach((el, i) => {
      el.classList.add(i % 2 === 0 ? 'reveal-left' : 'reveal-right');
      el.style.transitionDelay = `${i * 100}ms`;
      observer.observe(el);
    });

    $$('.footer__nav-col, .footer__contact, .footer__social').forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${i * 100}ms`;
      observer.observe(el);
    });
  }

  // ========================================
  // Touch Feedback Enhancements
  // ========================================
  function initTouchFeedback() {
    // Add ripple effect to buttons and interactive elements
    const createRipple = (e, element) => {
      const rect = element.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;

      const ripple = document.createElement('span');
      ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s ease-out;
        pointer-events: none;
      `;

      element.style.position = 'relative';
      element.style.overflow = 'hidden';
      element.appendChild(ripple);

      setTimeout(() => ripple.remove(), 600);
    };

    // Add ripple to buttons on mobile
    $$('.btn, .menu__tab, .reviews__nav, .contact__card-link, .footer__social-link').forEach(el => {
      el.addEventListener('touchstart', (e) => {
        if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
          createRipple(e.touches[0], el);
        }
      }, { passive: true });
    });

    // Active state feedback for touch
    $$('.menu__item, .about__feature, .review, .contact__card').forEach(el => {
      el.addEventListener('touchstart', () => {
        el.style.transition = 'transform 0.1s ease';
        el.style.transform = 'scale(0.98)';
      }, { passive: true });

      el.addEventListener('touchend', () => {
        setTimeout(() => {
          el.style.transition = '';
          el.style.transform = '';
        }, 100);
      }, { passive: true });

      el.addEventListener('touchcancel', () => {
        el.style.transition = '';
        el.style.transform = '';
      }, { passive: true });
    });
  }

  // ========================================
  // Image Loading Enhancement
  // ========================================
  function initImageLoading() {
    const images = $$('img[loading="lazy"]');
    
    images.forEach(img => {
      // Add skeleton while loading
      if (!img.complete) {
        img.style.opacity = '0';
        img.style.transition = 'opacity 0.4s ease';
      }

      img.addEventListener('load', () => {
        img.style.opacity = '1';
      });

      img.addEventListener('error', () => {
        img.style.opacity = '1';
        // Could add fallback here
      });
    });
  }

  // ========================================
  // Current Year in Footer
  // ========================================
  function initCurrentYear() {
    const yearEl = $('.footer__copyright');
    if (yearEl) {
      const currentYear = new Date().getFullYear();
      yearEl.textContent = yearEl.textContent.replace('2025', currentYear);
    }
  }

  // ========================================
  // Initialize All
  // ========================================
  function init() {
    // Wait for DOM
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
      return;
    }

    initMobileNav();
    initHeaderScroll();
    initParallaxHero();
    initMenuTabs();
    initReviewsSlider();
    initBackToTop();
    initSmoothScroll();
    initCounterAnimation();
    initScrollAnimations();
    initTouchFeedback();
    initImageLoading();
    initCurrentYear();

    // Announce JS loaded
    console.log('S.4.9 Restaurante - Site carregado com sucesso!');
  }

  // Start
  init();

})();
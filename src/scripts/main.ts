/**
 * The Intimate Desk — Minimal Vanilla Motion & Progressive Enhancement (< 15 KB)
 * Transform & opacity animations only. Zero third-party libraries.
 */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isDesktopPointer = () =>
  window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;

function initHeaderAndProgress(): void {
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  const progress = document.querySelector<HTMLElement>('[data-scroll-progress]');
  const stickyMobile = document.querySelector<HTMLElement>('[data-mobile-sticky]');
  const hero = document.querySelector<HTMLElement>('[data-hero-section]');
  const footer = document.querySelector<HTMLElement>('footer.site-footer');
  const forms = Array.from(document.querySelectorAll<HTMLElement>('form[data-tid-form]'));
  const path = window.location.pathname || '/';
  const isExcludedStickyPage =
    path.startsWith('/free-guide');

  let pastHero = false;
  let footerVisible = false;
  const visibleForms = new Set<Element>();
  let ticking = false;

  const updateStickyVisibility = () => {
    if (!stickyMobile) return;
    if (isExcludedStickyPage || !hero) {
      stickyMobile.setAttribute('data-visible', 'false');
      return;
    }
    pastHero = hero.getBoundingClientRect().bottom <= 0;
    const shouldShow = pastHero && !footerVisible && visibleForms.size === 0;
    stickyMobile.setAttribute('data-visible', shouldShow ? 'true' : 'false');
  };

  if (stickyMobile && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === footer) {
            footerVisible = entry.isIntersecting;
          } else if (entry.isIntersecting) {
            visibleForms.add(entry.target);
          } else {
            visibleForms.delete(entry.target);
          }
        });
        updateStickyVisibility();
      },
      { threshold: 0.01 }
    );
    if (footer) observer.observe(footer);
    forms.forEach((f) => observer.observe(f));
  }

  const update = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 40);
    }
    if (progress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      progress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    updateStickyVisibility();
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', updateStickyVisibility, { passive: true });
  update();
}

function initMobileDrawer(): void {
  const drawer = document.querySelector<HTMLElement>('#mobile-nav-drawer');
  const openBtn = document.querySelector<HTMLButtonElement>('[data-menu-open]');
  const closeBtn = document.querySelector<HTMLButtonElement>('[data-menu-close]');
  if (!drawer || !openBtn || !closeBtn) return;

  const setOpen = (isOpen: boolean) => {
    if (isOpen) {
      drawer.hidden = false;
      requestAnimationFrame(() => {
        drawer.setAttribute('data-open', 'true');
      });
      openBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    } else {
      drawer.setAttribute('data-open', 'false');
      openBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      setTimeout(() => {
        if (drawer.getAttribute('data-open') === 'false') {
          drawer.hidden = true;
        }
      }, 260);
      openBtn.focus();
    }
  };

  openBtn.addEventListener('click', () => setOpen(true));
  closeBtn.addEventListener('click', () => setOpen(false));
  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer.getAttribute('data-open') === 'true') {
      setOpen(false);
    }
  });
}

function initHeroMotion(): void {
  if (prefersReducedMotion) return;
  const hero = document.querySelector<HTMLElement>('[data-hero-section]');
  const motionLayer = document.querySelector<HTMLElement>('[data-hero-motion]');
  const heroText = document.querySelector<HTMLElement>('[data-hero-text]');
  const heroCards = document.querySelector<HTMLElement>('[data-hero-cards]');
  if (!hero || !motionLayer) return;

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let targetScroll = window.scrollY || window.pageYOffset || 0;
  let smoothScroll = targetScroll;
  let rafId = 0;

  const renderFrame = () => {
    const desktop = isDesktopPointer();
    const heroHeight = hero.offsetHeight || window.innerHeight || 720;
    const maxRange = heroHeight * 1.05;

    smoothScroll += (targetScroll - smoothScroll) * 0.26;
    if (Math.abs(targetScroll - smoothScroll) <= 0.4) {
      smoothScroll = targetScroll;
    }

    const clampedScroll = Math.min(maxRange, Math.max(0, smoothScroll));
    const progress = heroHeight > 0 ? Math.min(1, clampedScroll / heroHeight) : 0;
    const early = heroHeight > 0 ? Math.min(1, clampedScroll / (heroHeight * 0.55)) : 0;
    const easeEarly = 1 - Math.pow(1 - early, 2);

    if (desktop) {
      currentX += (targetX - currentX) * 0.09;
      currentY += (targetY - currentY) * 0.09;
    } else {
      currentX = 0;
      currentY = 0;
    }

    // Portrait moves steadily up (~0.78x scroll speed) with gentle editorial zoom
    const imageScrollOffset = clampedScroll * (desktop ? 0.22 : 0.2);
    const imageScale = 1 + progress * (desktop ? 0.035 : 0.04);
    const imageOpacity = Math.max(0.5, 1 - Math.max(0, progress - 0.45) * 0.9);
    motionLayer.style.transform = `translate3d(${currentX.toFixed(2)}px, ${(currentY + imageScrollOffset).toFixed(2)}px, 0) scale(${imageScale.toFixed(4)})`;
    motionLayer.style.opacity = imageOpacity.toFixed(3);

    // Text glides smoothly upward over the portrait (~1.34x scroll speed) without rushing
    if (heroText) {
      const textRise = -(clampedScroll * (desktop ? 0.34 : 0.32) + easeEarly * (desktop ? 18 : 16));
      const textOpacity = Math.max(0.18, 1 - Math.max(0, progress - 0.55) * 1.8);
      heroText.style.transform = `translate3d(0, ${textRise.toFixed(2)}px, 0)`;
      heroText.style.opacity = textOpacity.toFixed(3);
    }

    // Desktop glass cards drift at a slightly gentler foreground pace
    if (heroCards) {
      const cardsRise = desktop ? -(clampedScroll * 0.2 + easeEarly * 10) : 0;
      const cardsOpacity = desktop ? Math.max(0.2, 1 - Math.max(0, progress - 0.5) * 1.6) : 1;
      heroCards.style.transform = `translate3d(0, ${cardsRise.toFixed(2)}px, 0)`;
      heroCards.style.opacity = cardsOpacity.toFixed(3);
    }

    const scrollSettled = Math.abs(targetScroll - smoothScroll) <= 0.1;
    const pointerSettled = !desktop || (Math.abs(targetX - currentX) <= 0.05 && Math.abs(targetY - currentY) <= 0.05);

    if (!scrollSettled || !pointerSettled) {
      rafId = window.requestAnimationFrame(renderFrame);
    } else {
      rafId = 0;
    }
  };

  const schedule = () => {
    if (!rafId) rafId = window.requestAnimationFrame(renderFrame);
  };

  window.addEventListener(
    'mousemove',
    (e) => {
      if (!isDesktopPointer()) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetX = nx * 13;
      targetY = ny * 10;
      schedule();
    },
    { passive: true }
  );

  window.addEventListener(
    'scroll',
    () => {
      targetScroll = window.scrollY || window.pageYOffset || 0;
      schedule();
    },
    { passive: true }
  );

  window.addEventListener('resize', schedule, { passive: true });
  renderFrame();
}

function initCursorGlow(): void {
  if (prefersReducedMotion || !isDesktopPointer()) return;
  const glow = document.querySelector<HTMLElement>('[data-cursor-glow]');
  if (!glow) return;

  let tx = window.innerWidth * 0.5;
  let ty = window.innerHeight * 0.5;
  let cx = tx;
  let cy = ty;
  let rafId = 0;

  const tick = () => {
    cx += (tx - cx) * 0.14;
    cy += (ty - cy) * 0.14;
    glow.style.transform = `translate3d(${(cx - 180).toFixed(1)}px, ${(cy - 180).toFixed(1)}px, 0)`;
    if (Math.abs(tx - cx) > 0.4 || Math.abs(ty - cy) > 0.4) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  };

  window.addEventListener(
    'mousemove',
    (e) => {
      if (!isDesktopPointer()) return;
      tx = e.clientX;
      ty = e.clientY;
      glow.style.opacity = '1';
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', () => {
    glow.style.opacity = '0';
  });
}

function initScrollReveals(): void {
  const reveals = document.querySelectorAll<HTMLElement>('.reveal');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -32px 0px' }
  );

  reveals.forEach((el) => revealObserver.observe(el));
}

function initMagneticButtons(): void {
  if (prefersReducedMotion || !isDesktopPointer()) return;
  const targets = document.querySelectorAll<HTMLElement>('[data-magnetic]');
  targets.forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });
}

function initForms(): void {
  const forms = document.querySelectorAll<HTMLFormElement>('[data-tid-form]');
  const ERROR_MESSAGE = 'Something went wrong. Please try again, or email hello@theintimatedesk.com.';

  forms.forEach((form) => {
    if (form.dataset.formDisabled === 'true') {
      form.addEventListener('submit', (event) => event.preventDefault());
      return;
    }

    const consentCheckbox = form.querySelector<HTMLInputElement>('[data-consent-checkbox]');
    const submitBtn = form.querySelector<HTMLButtonElement>('[data-submit-btn]');
    const emailInput = form.querySelector<HTMLInputElement>('input[type="email"]');
    const honeypot = form.querySelector<HTMLInputElement>('input[name="website"]');
    const statusEl = form.querySelector<HTMLElement>('[data-form-status]');

    let isSubmitting = false;

    const syncSubmitState = () => {
      if (submitBtn) {
        submitBtn.disabled = isSubmitting || Boolean(consentCheckbox && !consentCheckbox.checked);
      }
    };

    if (consentCheckbox) {
      syncSubmitState();
      consentCheckbox.addEventListener('change', syncSubmitState);
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (isSubmitting) return;

      const website = honeypot ? honeypot.value : '';
      const consent = Boolean(consentCheckbox?.checked);
      const email = (emailInput?.value || '').trim().toLowerCase();
      const apiForm = form.dataset.apiForm || 'guide';
      const rawMarket = (form.dataset.market || '').trim().toLowerCase();
      const market = rawMarket === '' ? 'africa' : rawMarket;
      const rawRedirectUrl = (form.dataset.redirectUrl || '/').trim();
      const redirectUrl =
        rawRedirectUrl.startsWith('/') && !rawRedirectUrl.startsWith('//') ? rawRedirectUrl : '/';

      if (market !== 'africa' && market !== 'us') {
        if (statusEl) {
          statusEl.dataset.state = 'error';
          statusEl.textContent = ERROR_MESSAGE;
        }
        return;
      }

      if (!consent && website.trim() === '') {
        if (statusEl) {
          statusEl.dataset.state = 'error';
          statusEl.textContent = 'Please tick the consent box before submitting.';
        }
        consentCheckbox?.focus();
        return;
      }

      const emailParts = email.split('@');
      const isSimpleEmailValid =
        email.length > 0 &&
        !/\s/.test(email) &&
        emailParts.length === 2 &&
        emailParts[0].length > 0 &&
        emailParts[1].includes('.');

      if (website.trim() === '' && !isSimpleEmailValid) {
        if (statusEl) {
          statusEl.dataset.state = 'error';
          statusEl.textContent = 'Please enter a valid email address.';
        }
        emailInput?.focus();
        return;
      }

      isSubmitting = true;
      syncSubmitState();
      if (statusEl) {
        statusEl.dataset.state = '';
        statusEl.textContent = 'Sending...';
      }

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 12000);
      try {
        const response = await fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            form: apiForm,
            market,
            email,
            consent,
            website,
          }),
        });

        let data: { ok?: boolean; message?: string } | null = null;
        try {
          data = await response.json();
        } catch {
          data = null;
        }

        if (!response.ok || !data?.ok) {
          const safeMessage =
            typeof data?.message === 'string' &&
            data.message.trim().length > 0 &&
            data.message.trim().length <= 200
              ? data.message.trim()
              : ERROR_MESSAGE;
          if (statusEl) {
            statusEl.dataset.state = 'error';
            statusEl.textContent = safeMessage;
          }
          isSubmitting = false;
          syncSubmitState();
          return;
        }

        window.location.assign(redirectUrl);
      } catch {
        if (statusEl) {
          statusEl.dataset.state = 'error';
          statusEl.textContent = ERROR_MESSAGE;
        }
        isSubmitting = false;
        syncSubmitState();
      } finally {
        window.clearTimeout(timeoutId);
      }
    });
  });
}

function initJournalFilter(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-filter-pillar]');
  const cards = document.querySelectorAll<HTMLElement>('[data-article-pillar]');
  if (!buttons.length || !cards.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.filterPillar || 'all';
      buttons.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
      cards.forEach((card) => {
        const match = selected === 'all' || card.dataset.articlePillar === selected;
        card.hidden = !match;
      });
    });
  });
}

function initCopyButtons(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-copy-text]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copyText === '__URL__' ? window.location.href : btn.dataset.copyText || '';
      if (!text || !navigator.clipboard) return;
      const original = btn.textContent || 'Copy';
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied';
        setTimeout(() => {
          btn.textContent = original;
        }, 1800);
      } catch {
        btn.textContent = 'Copy manually';
      }
    });
  });
}

function initShareButtons(): void {
  document.querySelectorAll<HTMLAnchorElement>('[data-share-guide]').forEach((el) => {
    el.addEventListener('click', async (event) => {
      const text = el.dataset.shareText || '';
      if (!text || typeof navigator.share !== 'function') {
        return; // Falls back natively to the URL-encoded https://wa.me/ href
      }
      event.preventDefault();
      try {
        await navigator.share({ text });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        window.location.assign(el.href);
      }
    });
  });
}

function initHostImageFallback(): void {
  document.querySelectorAll<HTMLImageElement>('[data-host-wrap] img.hero__portrait').forEach((img) => {
    const markMissing = () => {
      img.style.display = 'none';
      img.closest('[data-host-wrap]')?.classList.add('is-missing');
    };
    if (img.complete && img.naturalWidth === 0) {
      markMissing();
    } else {
      img.addEventListener('error', markMissing, { once: true });
    }
  });
}

initHeaderAndProgress();
initMobileDrawer();
initHeroMotion();
initCursorGlow();
initScrollReveals();
initMagneticButtons();
initForms();
initJournalFilter();
initCopyButtons();
initShareButtons();
initHostImageFallback();

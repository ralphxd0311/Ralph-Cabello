/* ============================================================
   script.js — Ralph Cabello Portfolio
   Shared across all pages.
   ============================================================ */

/* ================================================================
   ACTIVE NAV DETECTION
   Highlights the current page link based on filename.
================================================================ */
(function setActiveNav() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  const links = document.querySelectorAll('.nav-links a, .nav-mobile a');

  if (page === 'index.html' || page === '') {
    // Single-page: highlight "Home" by default, track sections on scroll
    links.forEach(link => {
      if (link.getAttribute('href') === '#hero') link.classList.add('active');
    });

    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        links.forEach(l => l.classList.remove('active'));
        links.forEach(l => {
          if (l.getAttribute('href') === '#' + entry.target.id) l.classList.add('active');
        });
      });
    }, { rootMargin: '-20% 0px -70% 0px', threshold: 0 });

    ['hero', 'about', 'projects', 'contact'].forEach(id => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
  } else {
    links.forEach(link => {
      const href = link.getAttribute('href');
      if (href === page) link.classList.add('active');
    });
  }
})();

/* ================================================================
   NAV SCROLL EFFECT
   Adds .scrolled class once user scrolls past 20px.
================================================================ */
const navEl = document.querySelector('.nav');
if (navEl) {
  const onScroll = () => navEl.classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
}

/* ================================================================
   HAMBURGER MENU
================================================================ */
(function initHamburger() {
  const btn       = document.querySelector('.hamburger');
  const mobileNav = document.querySelector('.nav-mobile');
  if (!btn || !mobileNav) return;

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = btn.classList.toggle('open');
    mobileNav.classList.toggle('open', isOpen);
    btn.setAttribute('aria-expanded', String(isOpen));
  });

  // Close when clicking outside nav
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav') && btn.classList.contains('open')) {
      btn.classList.remove('open');
      mobileNav.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }
  });

  // Close when a mobile link is tapped
  mobileNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      btn.classList.remove('open');
      mobileNav.classList.remove('open');
    });
  });
})();

/* ================================================================
   RESUME MODAL
   Injected into the DOM once, shared across all pages.
   - Opens via .btn-resume button
   - Embeds PDF in <iframe>
   - ESC key and overlay click close the modal
   - Focus is trapped inside while open
================================================================ */
(function initResumeModal() {
  // Inject modal HTML into <body>
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay" id="resumeModal" role="dialog" aria-modal="true" aria-label="Resume Viewer">
      <div class="modal-box" id="modalBox">
        <div class="modal-header">
          <h3>Ralph Cabello &mdash; Resume</h3>
          <div class="modal-actions">
            <a class="btn-download"
               href="assets/Ralph_Cabello_Resume.pdf"
               download="Ralph_Cabello_Resume.pdf"
               aria-label="Download resume PDF">
              &#8595; Download
            </a>
            <button class="btn-modal-close" id="modalClose" aria-label="Close resume viewer">&#x2715;</button>
          </div>
        </div>
        <iframe
          class="modal-pdf-frame"
          id="modalPdfFrame"
          src=""
          title="Ralph Cabello Resume PDF"
        ></iframe>
      </div>
    </div>
  `);

  const overlay   = document.getElementById('resumeModal');
  const modalBox  = document.getElementById('modalBox');
  const closeBtn  = document.getElementById('modalClose');
  const pdfFrame  = document.getElementById('modalPdfFrame');
  const resumeBtn = document.querySelector('.btn-resume');

  if (!overlay || !resumeBtn) return;

  let previousFocus = null;

  function openModal() {
    previousFocus = document.activeElement;
    pdfFrame.src = 'assets/Ralph_Cabello_Resume.pdf';
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    // Small delay so the animation completes before focus moves
    setTimeout(() => closeBtn.focus(), 60);
    enableFocusTrap();
  }

  function closeModal() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    // Clear src after transition so it doesn't stay loaded
    setTimeout(() => { pdfFrame.src = ''; }, 320);
    disableFocusTrap();
    if (previousFocus) previousFocus.focus();
  }

  resumeBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);

  // Close on backdrop click (outside modal box)
  overlay.addEventListener('click', (e) => {
    if (!modalBox.contains(e.target)) closeModal();
  });

  // ESC key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal();
  });

  // ── Focus trap ──
  let trapHandler = null;

  function enableFocusTrap() {
    trapHandler = (e) => {
      if (e.key !== 'Tab') return;
      const focusable = Array.from(
        overlay.querySelectorAll('a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])')
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last  = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    overlay.addEventListener('keydown', trapHandler);
  }

  function disableFocusTrap() {
    if (trapHandler) overlay.removeEventListener('keydown', trapHandler);
    trapHandler = null;
  }
})();

/* ================================================================
   INTERSECTION OBSERVER — SCROLL FADE-IN ANIMATIONS
   Elements with .fade-in get .visible added when they enter view.
================================================================ */
(function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // fire once
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -36px 0px',
  });

  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
})();

/* ================================================================
   PARTICLE CANVAS — HERO BACKGROUND
   Floating dots connected by lines when close enough.
   Only renders on pages that have #particles-canvas.
================================================================ */
(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;

  // Respect prefers-reduced-motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  let W, H, particles = [], raf;

  const CFG = {
    count:          60,
    maxDist:        130,
    speed:          0.35,
    dotRadius:      1.6,
    dotOpacity:     0.45,
    lineOpacityMax: 0.16,
    color:          '0, 212, 255',
  };

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function makeParticle() {
    return {
      x:  Math.random() * W,
      y:  Math.random() * H,
      vx: (Math.random() - 0.5) * CFG.speed * 2,
      vy: (Math.random() - 0.5) * CFG.speed * 2,
      r:  Math.random() * CFG.dotRadius + 0.7,
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: CFG.count }, makeParticle);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // Move
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;

      // Draw dot
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${CFG.color}, ${CFG.dotOpacity})`;
      ctx.fill();

      // Draw lines to nearby particles
      for (let j = i + 1; j < particles.length; j++) {
        const q    = particles[j];
        const dx   = p.x - q.x;
        const dy   = p.y - q.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CFG.maxDist) {
          const alpha = (1 - dist / CFG.maxDist) * CFG.lineOpacityMax;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(${CFG.color}, ${alpha})`;
          ctx.lineWidth   = 0.8;
          ctx.stroke();
        }
      }
    }

    raf = requestAnimationFrame(draw);
  }

  // Pause when tab is hidden to save CPU
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else draw();
  });

  // Resize observer on hero section
  new ResizeObserver(resize).observe(canvas.parentElement);

  init();
  draw();
})();

/* ================================================================
   ANIMATED STAT COUNTERS
   Elements with data-target get counted up when they scroll into view.
================================================================ */
(function initCounters() {
  const counters = document.querySelectorAll('.stat-number[data-target]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el       = entry.target;
      const target   = parseInt(el.dataset.target, 10);
      const suffix   = el.dataset.suffix || '';
      const duration = 1500;
      const start    = performance.now();

      (function tick(now) {
        const elapsed  = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease-out cubic
        const eased    = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      })(start);

      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();

/* ================================================================
   TYPEWRITER EFFECT — Hero accent headline
================================================================ */
(function initTypewriter() {
  const el = document.querySelector('.line-accent');
  if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const text = el.textContent.trim();
  el.textContent = '';
  el.style.borderRight = '3px solid var(--accent)';
  el.style.paddingRight = '3px';

  let i = 0;
  setTimeout(() => {
    const timer = setInterval(() => {
      el.textContent += text[i++];
      if (i >= text.length) {
        clearInterval(timer);
        setTimeout(() => {
          el.style.borderRight = 'none';
          el.style.paddingRight = '';
        }, 2500);
      }
    }, 70);
  }, 500);
})();

/* ================================================================
   3D TILT EFFECT — Project & service cards
================================================================ */
(function initTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll('.project-card, .service-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - 0.5;
      const y = (e.clientY - r.top)  / r.height - 0.5;
      card.style.transform  = `perspective(800px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-5px)`;
      card.style.transition = 'transform 0.05s ease, box-shadow 0.3s ease, border-color 0.3s ease';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform 0.45s ease, box-shadow 0.3s ease, border-color 0.3s ease';
    });
  });
})();

/* ================================================================
   HERO CURSOR SPOTLIGHT
================================================================ */
(function initHeroSpotlight() {
  const hero = document.querySelector('.hero');
  if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const spot = document.createElement('div');
  spot.className = 'hero-spotlight';
  hero.appendChild(spot);

  hero.addEventListener('mousemove', (e) => {
    const r = hero.getBoundingClientRect();
    spot.style.left    = (e.clientX - r.left) + 'px';
    spot.style.top     = (e.clientY - r.top)  + 'px';
    spot.style.opacity = '1';
  });

  hero.addEventListener('mouseleave', () => {
    spot.style.opacity = '0';
  });
})();

/* ================================================================
   FLOATING CODE SYMBOLS — Page headers
================================================================ */
(function initCodeSymbols() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const symbols = ['</>', '{ }', '//', '( )', '=>', '&&', '[ ]', '!=', '++', '**', '01', '10'];

  document.querySelectorAll('.page-header').forEach(header => {
    for (let i = 0; i < 12; i++) {
      const el        = document.createElement('span');
      el.className    = 'float-symbol';
      el.textContent  = symbols[Math.floor(Math.random() * symbols.length)];
      const dur       = 8 + Math.random() * 10;
      const opacity   = 0.03 + Math.random() * 0.05;
      el.style.cssText = `left:${5 + Math.random() * 90}%;top:${5 + Math.random() * 90}%;animation-duration:${dur}s;animation-delay:${-Math.random() * dur}s;opacity:${opacity};`;
      header.appendChild(el);
    }
  });
})();

/* ================================================================
   CONTACT FORM VALIDATION
   Only runs on pages with #contactForm.
================================================================ */
(function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  // Wire up to Formspree (https://formspree.io) or a PHP mailer for actual email delivery
  // Example: form.action = 'https://formspree.io/f/YOUR_FORM_ID'; form.method = 'POST';

  const rules = {
    name:    { min: 2,  msg: 'Name must be at least 2 characters.' },
    email:   { regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, msg: 'Please enter a valid email address.' },
    subject: { min: 3,  msg: 'Subject must be at least 3 characters.' },
    message: { min: 15, msg: 'Message must be at least 15 characters.' },
  };

  function getError(id, value) {
    const rule = rules[id];
    if (!rule) return '';
    if (rule.min  && value.trim().length < rule.min)    return rule.msg;
    if (rule.regex && !rule.regex.test(value))          return rule.msg;
    return '';
  }

  function validateField(id) {
    const input = form.querySelector('#' + id);
    const errEl = form.querySelector('#' + id + 'Error');
    if (!input || !errEl) return true;

    const msg = getError(id, input.value);
    if (msg) {
      input.classList.add('error');
      errEl.textContent = msg;
      errEl.classList.add('visible');
      return false;
    } else {
      input.classList.remove('error');
      errEl.classList.remove('visible');
      return true;
    }
  }

  // Validate on blur & clear error on input
  Object.keys(rules).forEach(id => {
    const input = form.querySelector('#' + id);
    if (!input) return;
    input.addEventListener('blur', () => validateField(id));
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) validateField(id);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const allValid = Object.keys(rules).map(id => validateField(id)).every(Boolean);
    if (!allValid) return;

    // Submit handler — replace with Formspree fetch or PHP AJAX call
    const btn = form.querySelector('.btn-send');
    btn.textContent = 'Sending…';
    btn.disabled = true;

    // Simulated success — remove this timeout when wired to real backend
    setTimeout(() => {
      form.style.display = 'none';
      const successEl = document.getElementById('formSuccess');
      if (successEl) successEl.style.display = 'block';
    }, 900);
  });
})();

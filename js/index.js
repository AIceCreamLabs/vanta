// ── GSAP plugins ────────────────────────────────────────────────
gsap.registerPlugin(ScrollTrigger, ScrollSmoother, Flip, ScrambleTextPlugin);

// ── Theme toggle ─────────────────────────────────────────────────
(function () {
  const btn   = document.getElementById('theme-toggle');
  const html  = document.documentElement;
  const saved = localStorage.getItem('vanta-theme') || 'dark';
  if (saved === 'light') { html.dataset.theme = 'light'; }
  if (btn) btn.textContent = saved === 'light' ? '●' : '◐';
  if (btn) btn.addEventListener('click', () => {
    const isLight = html.dataset.theme === 'light';
    if (isLight) {
      delete html.dataset.theme;
      localStorage.setItem('vanta-theme', 'dark');
      btn.textContent = '◐';
    } else {
      html.dataset.theme = 'light';
      localStorage.setItem('vanta-theme', 'light');
      btn.textContent = '●';
    }
  });
}());

// ── ScrollSmoother ───────────────────────────────────────────────
ScrollSmoother.create({
  smooth: 1.2,
  normalizeScroll: true,
});

// ── DOM ──────────────────────────────────────────────────────────
const textElements = document.querySelectorAll('.el');
const logoEl       = document.querySelector('.logo > span');
const contactEl    = document.querySelector('.contact-section');
const heroEl       = document.querySelector('.hero');

// Cache text for scramble
textElements.forEach(el => { el.dataset.text = el.textContent; });
logoEl.dataset.text = logoEl.textContent;

// ── Hero entrance ─────────────────────────────────────────────────
function initHero() {
  if (!heroEl) return;
  const statement = heroEl.querySelector('.hero__statement');
  const body      = heroEl.querySelector('.hero__body');
  const scroll    = heroEl.querySelector('.hero__scroll');
  const corner    = heroEl.querySelector('.hero__corner');

  gsap.set([statement, body, scroll, corner], { opacity: 0, y: 18 });

  gsap.to([statement, body, scroll, corner], {
    opacity: 1, y: 0,
    duration: 0.9, ease: 'power3.out',
    stagger: 0.12,
    delay: 0.3,
  });
}

// ── Reset el styles (before Flip re-init) ────────────────────────
function resetTextElements() {
  textElements.forEach(el => {
    gsap.set(el, { clearProps: 'transform,opacity,filter' });
  });
}

// ── Flip animations ───────────────────────────────────────────────
function initFlips() {
  resetTextElements();

  textElements.forEach(el => {
    const originalClass = [...el.classList].find(c => c.startsWith('pos-'));
    const targetClass   = el.dataset.altPos;
    const flipEase      = el.dataset.flipEase || 'expo.inOut';

    el.classList.add(targetClass);
    el.classList.remove(originalClass);
    const flipState = Flip.getState(el, { props: 'opacity, filter, width' });
    el.classList.add(originalClass);
    el.classList.remove(targetClass);

    Flip.to(flipState, {
      ease: flipEase,
      scrollTrigger: {
        trigger: el,
        start: 'clamp(bottom bottom-=10%)',
        end: 'clamp(center center)',
        scrub: true,
      },
    });
    Flip.from(flipState, {
      ease: flipEase,
      scrollTrigger: {
        trigger: el,
        start: 'clamp(center center)',
        end: 'clamp(top top)',
        scrub: true,
      },
    });
  });
}

// ── Scramble text ────────────────────────────────────────────────
const scrambleChars = 'upperAndLowerCase';

function scramble(el, { duration, revealDelay = 0 } = {}) {
  const text = el.dataset.text ?? el.textContent;
  const finalDuration =
    duration ??
    (el.dataset.scrambleDuration ? parseFloat(el.dataset.scrambleDuration) : 1);
  gsap.killTweensOf(el);
  gsap.fromTo(
    el,
    { scrambleText: { text: '', chars: '' } },
    { scrambleText: { text, chars: scrambleChars, revealDelay }, duration: finalDuration }
  );
}

function killScrambleTriggers() {
  ScrollTrigger.getAll().forEach(st => {
    if (st.vars.id === 'scramble') st.kill();
  });
}

function initScramble() {
  killScrambleTriggers();
  textElements.forEach(el => {
    ScrollTrigger.create({
      id: 'scramble',
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      onEnter:      () => scramble(el),
      onEnterBack:  () => scramble(el),
    });
  });
  scramble(logoEl, { revealDelay: 0.5 });
}

// ── Sliced text effect ────────────────────────────────────────────
function initSlicedHeadlines() {
  document.querySelectorAll('.sliced-headline').forEach(headline => {
    const slices  = headline.querySelectorAll('.sh-slice');
    const offsets = [-38, 24, -24, 38];

    gsap.set(slices, (i) => ({ xPercent: offsets[i] }));

    ScrollTrigger.create({
      trigger: headline,
      start: 'top bottom-=5%',
      end: 'center center+=10%',
      scrub: 1.2,
      onUpdate(self) {
        slices.forEach((slice, i) => {
          gsap.set(slice, { xPercent: offsets[i] * (1 - self.progress) });
        });
      },
    });
  });
}

// ── Service card reveal ───────────────────────────────────────────
function initServiceCards() {
  const cards = document.querySelectorAll('.service-card');
  if (!cards.length) return;

  gsap.set(cards, { opacity: 0, y: 24 });

  ScrollTrigger.create({
    trigger: cards[0].closest('.services-section'),
    start: 'top bottom-=10%',
    onEnter() {
      gsap.to(cards, {
        opacity: 1, y: 0,
        duration: 0.7, ease: 'power3.out',
        stagger: 0.1,
      });
    },
  });
}

// ── Stats reveal ──────────────────────────────────────────────────
function initStats() {
  const stats = document.querySelectorAll('.stat');
  if (!stats.length) return;

  gsap.set(stats, { opacity: 0, y: 20 });

  ScrollTrigger.create({
    trigger: stats[0].closest('.stats-row'),
    start: 'top bottom-=10%',
    onEnter() {
      gsap.to(stats, {
        opacity: 1, y: 0,
        duration: 0.65, ease: 'power3.out',
        stagger: 0.08,
      });
    },
  });
}

// ── About block reveal ────────────────────────────────────────────
function initAbout() {
  const block = document.querySelector('.about-block');
  if (!block) return;
  const quote = block.querySelector('.about-block__quote');
  const body  = block.querySelector('.about-block__body');

  gsap.set([quote, body], { opacity: 0, y: 20 });

  ScrollTrigger.create({
    trigger: block,
    start: 'top bottom-=10%',
    onEnter() {
      gsap.to([quote, body], {
        opacity: 1, y: 0,
        duration: 0.75, ease: 'power3.out',
        stagger: 0.15,
      });
    },
  });
}

// ── Contact section entrance ──────────────────────────────────────
function initContact() {
  if (!contactEl) return;
  const label    = contactEl.querySelector('.contact-section__label');
  const heading  = contactEl.querySelector('.contact-section__heading');
  const body     = contactEl.querySelector('.contact-section__body');
  const link     = contactEl.querySelector('.contact-section__link');
  const services = contactEl.querySelector('.contact-section__services');
  const meta     = contactEl.querySelector('.contact-section__meta');

  gsap.set([label, heading, body, link, services, meta], { opacity: 0, y: 22 });

  ScrollTrigger.create({
    trigger: contactEl,
    start: 'top center+=25%',
    onEnter() {
      gsap.to(logoEl, { opacity: 0, duration: 0.7, ease: 'expo' });
      gsap.to([label, heading, body, link, services, meta], {
        opacity: 1, y: 0, duration: 0.75, ease: 'power3.out', stagger: 0.1,
      });
    },
    onLeaveBack() {
      gsap.to(logoEl, { opacity: 1, duration: 0.5, ease: 'power3.in' });
      gsap.to([label, heading, body, link, services, meta], {
        opacity: 0, y: 22, duration: 0.5, ease: 'power3.in', stagger: 0.05,
      });
    },
  });
}

// ── Visual break parallax ─────────────────────────────────────────
function initVisualBreak() {
  const img = document.querySelector('.visual-break__img');
  if (!img) return;

  gsap.to(img, {
    yPercent: -15,
    ease: 'none',
    scrollTrigger: {
      trigger: img.closest('.visual-break'),
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
    },
  });
}

// ── Resize ────────────────────────────────────────────────────────
window.addEventListener('resize', () => {
  ScrollTrigger.refresh(true);
  initFlips();
  initScramble();
});

// ── Init ──────────────────────────────────────────────────────────
initHero();
initVisualBreak();
initFlips();
initScramble();
initSlicedHeadlines();
initServiceCards();
initStats();
initAbout();
initContact();

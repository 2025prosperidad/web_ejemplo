/* ===========================
   NAVBAR: scroll effect + mobile menu
=========================== */
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');

window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

hamburger.addEventListener('click', () => {
  const expanded = hamburger.getAttribute('aria-expanded') === 'true';
  hamburger.setAttribute('aria-expanded', String(!expanded));

  // Toggle mobile nav
  let mobileNav = document.getElementById('mobile-nav');
  if (!mobileNav) {
    mobileNav = document.createElement('div');
    mobileNav.id = 'mobile-nav';
    mobileNav.style.cssText = `
      position: fixed; top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(10,10,10,0.98);
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      gap: 32px; z-index: 999;
      font-family: 'Playfair Display', serif;
    `;
    const links = ['Inicio', 'Modelos', 'Nosotros', 'Testimonios', 'Contacto'];
    const hrefs = ['#inicio', '#modelos', '#nosotros', '#testimonios', '#contacto'];
    links.forEach((text, i) => {
      const a = document.createElement('a');
      a.href = hrefs[i];
      a.textContent = text;
      a.style.cssText = `font-size: 2rem; font-weight: 700; color: #fff; text-decoration: none; letter-spacing: 0.05em; transition: color 0.3s;`;
      a.addEventListener('mouseover', () => a.style.color = '#c9a84c');
      a.addEventListener('mouseout', () => a.style.color = '#fff');
      a.addEventListener('click', () => {
        mobileNav.remove();
        hamburger.setAttribute('aria-expanded', 'false');
      });
      mobileNav.appendChild(a);
    });
    const closeBtn = document.createElement('button');
    closeBtn.textContent = '✕';
    closeBtn.style.cssText = `
      position: absolute; top: 28px; right: 32px;
      background: none; border: none; color: #888; font-size: 1.5rem; cursor: pointer;
    `;
    closeBtn.addEventListener('click', () => {
      mobileNav.remove();
      hamburger.setAttribute('aria-expanded', 'false');
    });
    mobileNav.appendChild(closeBtn);
    document.body.appendChild(mobileNav);
  } else {
    mobileNav.remove();
  }
});

/* ===========================
   HERO: Ken Burns effect
=========================== */
const heroImg = document.querySelector('.hero-img');
if (heroImg) {
  heroImg.addEventListener('load', () => heroImg.classList.add('loaded'));
  if (heroImg.complete) heroImg.classList.add('loaded');
}

/* ===========================
   FADE-IN on scroll (IntersectionObserver)
=========================== */
const fadeEls = document.querySelectorAll(
  '.stat-item, .model-card, .about-content, .about-img, .testimonial-card, .contact-info, .contact-form, .section-header'
);

fadeEls.forEach(el => el.classList.add('fade-in'));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

fadeEls.forEach(el => observer.observe(el));

/* ===========================
   STATS: count-up animation
=========================== */
const statNumbers = document.querySelectorAll('.stat-number');

const countUp = (el) => {
  const raw = el.textContent;
  const prefix = raw.match(/^[^\d]*/)?.[0] || '';
  const suffix = raw.match(/[^\d]*$/)?.[0] || '';
  const target = parseInt(raw.replace(/\D/g, ''), 10);
  if (isNaN(target)) return;

  let start = 0;
  const duration = 1800;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = prefix + Math.floor(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

const statsObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        countUp(entry.target);
        statsObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.5 }
);

statNumbers.forEach(el => statsObserver.observe(el));

/* ===========================
   TESTIMONIALS: auto-scroll + dots
=========================== */
const track = document.getElementById('testimonials-track');
const dotsContainer = document.getElementById('testimonials-dots');

if (track && dotsContainer) {
  const cards = track.querySelectorAll('.testimonial-card');
  let currentDot = 0;
  let autoTimer;

  // Create dots
  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Testimonio ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  });

  const dots = dotsContainer.querySelectorAll('.dot');

  function setDot(idx) {
    dots.forEach(d => d.classList.remove('active'));
    dots[idx]?.classList.add('active');
    currentDot = idx;
  }

  function goTo(idx) {
    const card = cards[idx];
    if (!card) return;
    track.scrollTo({ left: card.offsetLeft - 60, behavior: 'smooth' });
    setDot(idx);
    resetAuto();
  }

  function next() {
    const nextIdx = (currentDot + 1) % cards.length;
    goTo(nextIdx);
  }

  function resetAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(next, 4500);
  }

  resetAuto();

  // Update dot on manual scroll
  track.addEventListener('scroll', () => {
    const scrollLeft = track.scrollLeft;
    let closest = 0;
    let closestDist = Infinity;
    cards.forEach((card, i) => {
      const dist = Math.abs(card.offsetLeft - 60 - scrollLeft);
      if (dist < closestDist) { closestDist = dist; closest = i; }
    });
    setDot(closest);
  });
}

/* ===========================
   CONTACT FORM
=========================== */
const form = document.getElementById('contact-form');
const formSuccess = document.getElementById('form-success');

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    const required = form.querySelectorAll('[required]');
    required.forEach(field => {
      field.classList.remove('error');
      if (!field.value.trim()) {
        field.classList.add('error');
        valid = false;
      }
    });

    const emailInput = form.querySelector('#email');
    if (emailInput && emailInput.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value)) {
      emailInput.classList.add('error');
      valid = false;
    }

    if (!valid) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Enviando...';
    submitBtn.disabled = true;

    // Simulate async send
    setTimeout(() => {
      form.reset();
      submitBtn.textContent = 'Enviar Solicitud';
      submitBtn.disabled = false;
      formSuccess.classList.add('visible');
      setTimeout(() => formSuccess.classList.remove('visible'), 5000);
    }, 1200);
  });

  // Remove error on input
  form.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('input', () => field.classList.remove('error'));
  });
}

/* ===========================
   SMOOTH anchor scroll offset
=========================== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* AKT MART — Interactive Scripts */

document.addEventListener('DOMContentLoaded', () => {
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    setTimeout(() => {
      preloader.classList.add('hidden');
      animateCounters();
    }, 1600);
  });

  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 50);
    backToTop.classList.toggle('visible', y > 500);
    updateActiveNav();
  });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  const mobileToggle = document.getElementById('mobileToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  mobileToggle.addEventListener('click', () => mobileMenu.classList.toggle('open'));
  mobileMenu.querySelectorAll('a, button').forEach(el => {
    el.addEventListener('click', () => mobileMenu.classList.remove('open'));
  });

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        const top = target.getBoundingClientRect().top + window.scrollY - 72;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  function updateActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const pos = window.scrollY + 100;
    sections.forEach(sec => {
      const top = sec.offsetTop;
      const h = sec.offsetHeight;
      const id = sec.getAttribute('id');
      const link = document.querySelector(`.nav-link[href="#${id}"]`);
      if (link && pos >= top && pos < top + h) {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.store-card').forEach(el => observer.observe(el));

  let counted = false;
  function animateCounters() {
    if (counted) return;
    counted = true;
    document.querySelectorAll('.stat-number').forEach(el => {
      const target = parseInt(el.dataset.target, 10);
      const start = performance.now();
      const dur = 1800;
      function tick(now) {
        const p = Math.min((now - start) / dur, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.floor(ease * target);
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target;
      }
      requestAnimationFrame(tick);
    });
  }

  const catBtns = document.querySelectorAll('.cat-btn');
  const storeCards = document.querySelectorAll('.store-card');
  catBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      catBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      storeCards.forEach(card => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.style.display = show ? '' : 'none';
        if (show) {
          card.classList.remove('visible');
          setTimeout(() => card.classList.add('visible'), 40);
        }
      });
    });
  });

  const modal = document.getElementById('rewardModal');
  const stepForm = document.getElementById('stepForm');
  const stepSuccess = document.getElementById('stepSuccess');
  const rewardForm = document.getElementById('rewardForm');
  const staffRatingInput = document.getElementById('staffRating');

  const MALL_WHATSAPP = '2348000000000';

  function openModal() {
    modal.classList.add('open');
    stepForm.classList.remove('hidden');
    stepSuccess.classList.add('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => {
      rewardForm.reset();
      staffRatingInput.value = '';
      document.querySelectorAll('.rating-btn').forEach(b => b.classList.remove('selected'));
      stepForm.classList.remove('hidden');
      stepSuccess.classList.add('hidden');
    }, 300);
  }

  ['openRewardsBtn', 'heroScanBtn', 'scanNowBtn', 'qrTrigger', 'visitScanBtn', 'mobileRewardsBtn'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', openModal);
  });

  document.getElementById('closeModal').addEventListener('click', closeModal);
  document.getElementById('closeSuccess').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

  document.querySelectorAll('.rating-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.rating-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      staffRatingInput.value = btn.dataset.rating;
    });
  });

  function generateDiscounts(amountSpent, rating) {
    const spent = parseFloat(amountSpent) || 0;
    const rate = parseInt(rating) || 3;

    let nextOff = 5 + Math.floor(Math.random() * 16);
    if (spent >= 50000) nextOff += 15;
    else if (spent >= 20000) nextOff += 8;
    if (rate >= 4) nextOff += 5;
    nextOff = Math.min(nextOff, 50);

    let todayOff = 3 + Math.floor(Math.random() * 10);
    if (rate >= 5) todayOff += 3;
    todayOff = Math.min(todayOff, 20);

    const pctOptions = [0.001, 0.002, 0.005, 0.01, 0.015, 0.02, 0.025, 0.03, 0.04, 0.05];
    let pct = pctOptions[Math.floor(Math.random() * pctOptions.length)];
    if (rate >= 5 && spent >= 30000) pct = Math.max(pct, 0.02);

    const code = 'AKT-' + Math.random().toString(36).substring(2, 6).toUpperCase() + Math.floor(100 + Math.random() * 900);

    return { nextOff, todayOff, pct, code };
  }

  rewardForm.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('fullName').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const amountSpent = document.getElementById('amountSpent').value;
    const rating = staffRatingInput.value;
    const feedback = document.getElementById('feedback').value.trim();
    const joinLoyalty = document.getElementById('joinLoyalty').checked;

    if (!name || !phone || !rating) {
      alert('Please fill your name, phone number and rate our staff.');
      return;
    }

    const discounts = generateDiscounts(amountSpent, rating);

    document.getElementById('userNameDisplay').textContent = name.split(' ')[0];
    document.getElementById('dNext').textContent = '₦' + discounts.nextOff;
    document.getElementById('dToday').textContent = '₦' + discounts.todayOff;
    document.getElementById('dPct').textContent = discounts.pct + '%';
    document.getElementById('claimCode').textContent = discounts.code;

    const msg = [
      '🛒 *AKT MART Reward Claim*',
      '',
      `*Name:* ${name}`,
      `*Phone:* ${phone}`,
      email ? `*Email:* ${email}` : null,
      amountSpent ? `*Amount spent:* ₦${Number(amountSpent).toLocaleString()}` : null,
      `*Staff rating:* ${rating}/5`,
      feedback ? `*Comment:* ${feedback}` : null,
      `*Loyalty:* ${joinLoyalty ? 'Yes' : 'No'}`,
      '',
      `*Claim Code:* ${discounts.code}`,
      `*Discounts given:*`,
      `• ₦${discounts.nextOff} off next purchase`,
      `• ₦${discounts.todayOff} off today`,
      `• ${discounts.pct}% extra off bill`,
      '',
      '_Sent from AKT MART website_'
    ].filter(Boolean).join('\n');

    const waUrl = `https://wa.me/${MALL_WHATSAPP}?text=${encodeURIComponent(msg)}`;
    document.getElementById('waNotifyBtn').href = waUrl;

    stepForm.classList.add('hidden');
    stepSuccess.classList.remove('hidden');
  });
});

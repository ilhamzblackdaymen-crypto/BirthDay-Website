/* =========================================================
   HAPPY BIRTHDAY — Romantic & Premium
   Vanilla JS interactions
   ========================================================= */
(() => {
  'use strict';

  /* ---------- CONFIG (edit these to customize the card) ---------- */
  const CONFIG = {
    recipientName: 'Kamu',
    letterText: "Di hari spesialmu ini, aku ingin mengucapkan terima kasih karena sudah menjadi bagian yang sangat berarti dalam hidupku. Semoga semua impianmu tercapai dan kamu selalu bahagia, hari ini, esok, dan selamanya. You deserve all the happiness in the world!",
    countdownTarget: null, // set to a date string e.g. '2026-08-15T00:00:00' or leave null to auto-generate 5 days from now
    gallery: [
      { src: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=400&q=80', caption: 'Sunset ♥' },
      { src: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=400&q=80', caption: 'Together' },
      { src: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=400&q=80', caption: 'Fun day' },
      { src: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=400&q=80', caption: 'Us ♥' },
      { src: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=400&q=80', caption: 'Beach' },
      { src: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&q=80', caption: 'Forever' }
    ],
    wishes: [
      'Semoga semua mimpimu terwujud ✨',
      'Kamu pantas mendapatkan kebahagiaan ♥',
      'Tahun ini akan jadi tahun terbaikmu!',
      'Terima kasih sudah menjadi dirimu sendiri ♥',
      'Semoga selalu dikelilingi cinta dan tawa 🎈'
    ]
  };

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* Inject recipient name everywhere */
  $$('.recipient-name').forEach(el => el.textContent = CONFIG.recipientName);

  /* =========================================================
     SCREEN NAVIGATION
     ========================================================= */
  const screens = $$('.screen');
  const dotsNav = $('#sectionDots');
  let currentScreen = 0;

  // build progress dots
  screens.forEach((s, i) => {
    const dot = document.createElement('span');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.dataset.index = i;
    dotsNav.appendChild(dot);
  });

  function goToScreen(index) {
    if (index < 0 || index >= screens.length) return;
    screens[currentScreen].classList.remove('is-active');
    screens[index].classList.add('is-active');
    currentScreen = index;

    // update dots
    $$('.dot', dotsNav).forEach((d, i) => d.classList.toggle('active', i === index));

    // re-trigger fade animations
    const animated = screens[index].querySelectorAll('.fade-in-up, .fade-slide');
    animated.forEach(el => {
      el.style.animation = 'none';
      // force reflow
      void el.offsetWidth;
      el.style.animation = '';
    });

    // screen-specific init
    if (index === 2) initGallery();
    if (index === 4) startCountdown();

    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  // buttons with data-goto
  $$('[data-goto]').forEach(btn => {
    btn.addEventListener('click', () => goToScreen(parseInt(btn.dataset.goto, 10)));
  });

  // opening screen: gift box + open button both advance
  $('#openBtn').addEventListener('click', () => goToScreen(1));
  $('#giftBox').addEventListener('click', () => goToScreen(1));

  // restart
  $('#restartBtn').addEventListener('click', () => goToScreen(0));

  // show first screen
  screens[0].classList.add('is-active');

  /* =========================================================
     MUSIC TOGGLE
     ========================================================= */
  const musicBtn = $('#musicToggle');
  const bgMusic = $('#bgMusic');
  let isPlaying = false;

  musicBtn.addEventListener('click', () => {
    if (!isPlaying) {
      bgMusic.play().catch(() => { /* autoplay restrictions — silently ignore */ });
      isPlaying = true;
    } else {
      bgMusic.pause();
      isPlaying = false;
    }
    musicBtn.classList.toggle('playing', isPlaying);
    musicBtn.setAttribute('aria-pressed', String(isPlaying));
  });

  /* =========================================================
     GLOBAL SPARKLE FX (ambient, spawns occasionally)
     ========================================================= */
  const fxLayer = $('#globalFx');
  function spawnSparkle() {
    const s = document.createElement('span');
    s.className = 'spark';
    s.textContent = Math.random() > 0.5 ? '✦' : '♥';
    s.style.left = Math.random() * 100 + 'vw';
    s.style.top = Math.random() * 100 + 'vh';
    s.style.color = Math.random() > 0.5 ? '#f4c98a' : '#ee84af';
    fxLayer.appendChild(s);
    setTimeout(() => s.remove(), 900);
  }
  setInterval(spawnSparkle, 1400);

  /* =========================================================
     3. GALLERY — polaroid carousel + lightbox
     ========================================================= */
  const track = $('#galleryTrack');
  const dotsWrap = $('#galleryDots');
  let galIndex = 0;
  let galleryBuilt = false;

  function initGallery() {
    if (galleryBuilt) return;
    galleryBuilt = true;

    CONFIG.gallery.forEach((item, i) => {
      const card = document.createElement('div');
      card.className = 'polaroid';
      card.dataset.index = i;
      card.innerHTML = `<img src="${item.src}" alt="${item.caption}" loading="lazy"><span class="cap">${item.caption}</span>`;
      card.addEventListener('click', () => {
        if (card.classList.contains('is-active')) openLightbox(item.src);
        else showSlide(i);
      });
      track.appendChild(card);

      const d = document.createElement('span');
      d.className = 'gdot';
      dotsWrap.appendChild(d);
    });

    showSlide(0);
  }

  function showSlide(i) {
    const cards = $$('.polaroid', track);
    const total = cards.length;
    galIndex = (i + total) % total;

    cards.forEach((card, idx) => {
      let offset = idx - galIndex;
      if (offset > total / 2) offset -= total;
      if (offset < -total / 2) offset += total;

      const abs = Math.abs(offset);
      card.classList.toggle('is-active', offset === 0);

      if (abs > 2) {
        card.style.opacity = '0';
        card.style.zIndex = '0';
        card.style.transform = `translate(-50%,-50%) translateX(${offset * 60}px) scale(.5)`;
        card.style.pointerEvents = 'none';
      } else {
        card.style.opacity = String(1 - abs * 0.3);
        card.style.zIndex = String(10 - abs);
        const rot = offset === 0 ? 0 : (offset > 0 ? 6 : -6) * abs;
        card.style.transform = `translate(-50%,-50%) translateX(${offset * 92}px) rotate(${rot}deg) scale(${1 - abs * 0.14})`;
        card.style.pointerEvents = 'auto';
      }
      card.style.position = 'absolute';
      card.style.left = '50%';
      card.style.top = '50%';
    });

    $$('.gdot', dotsWrap).forEach((d, idx) => d.classList.toggle('active', idx === galIndex));
  }

  $('#galPrev').addEventListener('click', () => showSlide(galIndex - 1));
  $('#galNext').addEventListener('click', () => showSlide(galIndex + 1));

  // lightbox
  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightboxImg');
  function openLightbox(src) {
    lightboxImg.src = src;
    lightbox.classList.add('is-open');
  }
  $('#lightboxClose').addEventListener('click', () => lightbox.classList.remove('is-open'));
  lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.classList.remove('is-open'); });

  /* =========================================================
     4. LETTER — envelope open + typing animation + hearts
     ========================================================= */
  const envelope = $('#envelope');
  const envelopeLetter = $('#envelopeLetter');
  const typedLetterEl = $('#typedLetter');
  const envelopeHint = $('#envelopeHint');
  const letterContinueBtn = $('#letterContinueBtn');
  let letterOpened = false;
  let typing = false;

  function openEnvelope() {
    if (letterOpened) return;
    letterOpened = true;
    envelope.classList.add('is-open');
    envelopeHint.style.display = 'none';
    spawnHeartBurst();
    setTimeout(typeLetter, 500);
  }

  function typeLetter() {
    if (typing) return;
    typing = true;
    const text = CONFIG.letterText;
    let i = 0;
    typedLetterEl.innerHTML = '<span class="cursor"></span>';
    const interval = setInterval(() => {
      i++;
      typedLetterEl.innerHTML = text.slice(0, i) + '<span class="cursor"></span>';
      if (i >= text.length) {
        clearInterval(interval);
        typedLetterEl.innerHTML = text;
        letterContinueBtn.disabled = false;
      }
    }, 28);
  }

  function spawnHeartBurst() {
    for (let i = 0; i < 10; i++) {
      setTimeout(() => {
        const h = document.createElement('span');
        h.className = 'heart-particle';
        h.textContent = '♥';
        h.style.left = 40 + Math.random() * 20 + '%';
        h.style.top = '30%';
        h.style.fontSize = 12 + Math.random() * 14 + 'px';
        h.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px');
        envelope.appendChild(h);
        setTimeout(() => h.remove(), 1400);
      }, i * 90);
    }
  }

  envelope.addEventListener('click', (e) => {
    if (!letterOpened) openEnvelope();
  });
  $('#envelopeSeal').addEventListener('click', (e) => { e.stopPropagation(); openEnvelope(); });

  $('#closeLetterBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    envelope.classList.remove('is-open');
    letterOpened = false;
    envelopeHint.style.display = 'block';
    envelopeHint.textContent = 'Ketuk amplop untuk membaca lagi ✦';
  });

  /* =========================================================
     5. COUNTDOWN
     ========================================================= */
  let countdownInterval = null;
  let countdownTargetDate = null;

  function getTargetDate() {
    if (countdownTargetDate) return countdownTargetDate;
    if (CONFIG.countdownTarget) {
      countdownTargetDate = new Date(CONFIG.countdownTarget);
    } else {
      countdownTargetDate = new Date();
      countdownTargetDate.setDate(countdownTargetDate.getDate() + 5);
      countdownTargetDate.setHours(countdownTargetDate.getHours() + 12);
      countdownTargetDate.setMinutes(countdownTargetDate.getMinutes() + 45);
    }
    return countdownTargetDate;
  }

  function startCountdown() {
    if (countdownInterval) return;
    const target = getTargetDate();
    updateCountdown(target);
    countdownInterval = setInterval(() => updateCountdown(target), 1000);
  }

  function updateCountdown(target) {
    const now = new Date();
    let diff = Math.max(0, target - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    setCountdownValue('#cdDays', days);
    setCountdownValue('#cdHours', hours);
    setCountdownValue('#cdMinutes', minutes);
    setCountdownValue('#cdSeconds', seconds);
  }

  function setCountdownValue(sel, value) {
    const el = $(sel);
    const padded = String(value).padStart(2, '0');
    if (el.textContent !== padded) {
      el.textContent = padded;
      el.classList.remove('tick');
      void el.offsetWidth;
      el.classList.add('tick');
    }
  }

  /* gentle confetti drift in background of countdown screen */
  spawnAmbientConfetti('#countdownConfetti', 12);

  /* =========================================================
     6. SURPRISE BUTTON — confetti explosion + balloons + wish
     ========================================================= */
  const surpriseBtn = $('#surpriseBtn');
  const surpriseWish = $('#surpriseWish');
  const surpriseConfetti = $('#surpriseConfetti');
  const surpriseBalloons = $('#surpriseBalloons');

  surpriseBtn.addEventListener('click', () => {
    burstConfetti(surpriseConfetti, 60);
    launchBalloon(surpriseBalloons);
    launchBalloon(surpriseBalloons);

    const wish = CONFIG.wishes[Math.floor(Math.random() * CONFIG.wishes.length)];
    surpriseWish.textContent = wish;
    surpriseWish.classList.remove('show');
    void surpriseWish.offsetWidth;
    surpriseWish.classList.add('show');
  });

  function burstConfetti(container, count) {
    const colors = ['#ee84af', '#f4c98a', '#e6699e', '#f8c6dc', '#fff'];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + '%';
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDuration = (2.2 + Math.random() * 1.6) + 's';
      piece.style.animationDelay = (Math.random() * 0.4) + 's';
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      container.appendChild(piece);
      setTimeout(() => piece.remove(), 4200);
    }
  }

  function spawnAmbientConfetti(sel, count) {
    const container = $(sel);
    if (!container) return;
    const colors = ['#ee84af', '#f4c98a', '#e6699e'];
    setInterval(() => {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + '%';
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDuration = (3 + Math.random() * 2) + 's';
      piece.style.opacity = '.5';
      container.appendChild(piece);
      setTimeout(() => piece.remove(), 5200);
    }, 900);
  }

  function launchBalloon(container) {
    const colors = ['#f4a6c6', '#ee84af', '#e6699e', '#f8c6dc'];
    const b = document.createElement('span');
    b.className = 'balloon';
    b.style.left = (10 + Math.random() * 80) + '%';
    b.style.background = colors[Math.floor(Math.random() * colors.length)];
    b.style.animationDuration = (4 + Math.random() * 2) + 's';
    container.appendChild(b);
    setTimeout(() => b.remove(), 6200);
  }

  /* =========================================================
     KEYBOARD NAV (accessibility nicety — left/right arrows)
     ========================================================= */
  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('is-open')) {
      if (e.key === 'Escape') lightbox.classList.remove('is-open');
      return;
    }
    if (currentScreen === 2) {
      if (e.key === 'ArrowLeft') showSlide(galIndex - 1);
      if (e.key === 'ArrowRight') showSlide(galIndex + 1);
    }
  });

})();
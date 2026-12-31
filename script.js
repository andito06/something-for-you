(() => {
  'use strict';

  const slides = Array.from(document.querySelectorAll('.slide'));
  const progressBar = document.getElementById('progressBar');
  const slideCounter = document.getElementById('slideCounter');
  const music = document.getElementById('backgroundMusic');
  const musicToggle = document.getElementById('musicToggle');
  const musicLabel = document.getElementById('musicLabel');
  let currentSlide = 0;

  function showSlide(index) {
    currentSlide = Math.max(0, Math.min(index, slides.length - 1));
    slides.forEach((slide, i) => {
      const active = i === currentSlide;
      slide.hidden = !active;
      slide.classList.toggle('active', active);
      if (active) slide.scrollTop = 0;
    });
    progressBar.style.width = `${((currentSlide + 1) / slides.length) * 100}%`;
    slideCounter.textContent = `${String(currentSlide + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (currentSlide === slides.length - 1) celebrate();
  }

  document.querySelectorAll('.next-button').forEach(button => {
    button.addEventListener('click', () => showSlide(currentSlide + 1));
  });
  document.querySelectorAll('.back-button').forEach(button => {
    button.addEventListener('click', () => showSlide(currentSlide - 1));
  });
  document.getElementById('restartButton').addEventListener('click', () => showSlide(0));

  // Coba mulai musik pada interaksi pertama di halaman. Browser tetap tidak
  // mengizinkan suara autoplay sebelum ada interaksi pengguna.
  function updateMusicButton(playing) {
    musicToggle.classList.toggle('playing', playing);
    musicToggle.setAttribute('aria-pressed', String(playing));
    musicLabel.textContent = playing ? 'Matikan musik' : 'Putar musik';
  }

  async function startMusicAfterFirstInteraction(event) {
    // Jika pengguna memang menekan tombol musik, biarkan handler tombol yang mengurusnya.
    if (event && event.target && event.target.closest('#musicToggle')) return;
    try {
      await music.play();
      updateMusicButton(true);
      document.removeEventListener('pointerdown', startMusicAfterFirstInteraction, true);
      document.removeEventListener('keydown', startMusicAfterFirstInteraction, true);
    } catch (error) {
      console.warn('Musik belum bisa diputar. Pastikan assets/backsound.mp3 tersedia.', error);
    }
  }
  document.addEventListener('pointerdown', startMusicAfterFirstInteraction, true);
  document.addEventListener('keydown', startMusicAfterFirstInteraction, true);

  musicToggle.addEventListener('click', async () => {
    if (music.paused) {
      try {
        await music.play();
        updateMusicButton(true);
      } catch (error) {
        musicLabel.textContent = 'Cek file musik';
        console.warn('Musik belum bisa diputar. Pastikan assets/backsound.mp3 tersedia.', error);
      }
    } else {
      music.pause();
      updateMusicButton(false);
    }
  });

  document.getElementById('openLetter').addEventListener('click', () => {
    const letterCard = document.getElementById('letterCard');
    document.getElementById('letterPreview').hidden = true;
    document.getElementById('letterFull').hidden = false;
    // Hindari browser menggeser kartu setelah tombol pembuka disembunyikan.
    document.getElementById('openLetter').blur();
    letterCard.scrollTop = 0;
  });

  // Hitung mundur ke 1 Januari 2027 pukul 00.00 WIB.
  const newYear = new Date('2027-01-01T00:00:00+07:00').getTime();
  const pad = value => String(value).padStart(2, '0');
  function updateCountdown() {
    const distance = newYear - Date.now();
    if (distance <= 0) {
      document.getElementById('countdownCaption').textContent = 'Selamat datang, 2027!';
      document.getElementById('days').textContent = '00';
      document.getElementById('hours').textContent = '00';
      document.getElementById('minutes').textContent = '00';
      document.getElementById('seconds').textContent = '00';
      return;
    }
    document.getElementById('days').textContent = pad(Math.floor(distance / 86400000));
    document.getElementById('hours').textContent = pad(Math.floor((distance % 86400000) / 3600000));
    document.getElementById('minutes').textContent = pad(Math.floor((distance % 3600000) / 60000));
    document.getElementById('seconds').textContent = pad(Math.floor((distance % 60000) / 1000));
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // Kembang api dan confetti untuk suasana Tahun Baru.
  const canvas = document.getElementById('fireworks');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animationFrame = null;
  let celebrationTimer = null;
  let celebrationUntil = 0;
  const colors = ['#e9899e', '#f4b8a6', '#edc98e', '#d8a4b2', '#f6d8dc', '#f8df9d'];

  function resizeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * ratio);
    canvas.height = Math.floor(window.innerHeight * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function burst(x, y, amount = 58) {
    for (let i = 0; i < amount; i++) {
      const angle = (Math.PI * 2 * i) / amount;
      const speed = 1.2 + Math.random() * 3.5;
      particles.push({
        kind: 'spark', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life: 68 + Math.random() * 32, maxLife: 100, size: 1.4 + Math.random() * 2.4,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  function rainConfetti(amount = 110) {
    for (let i = 0; i < amount; i++) {
      particles.push({
        kind: 'confetti', x: Math.random() * window.innerWidth, y: -Math.random() * window.innerHeight,
        vx: (Math.random() - .5) * 1.8, vy: 1.2 + Math.random() * 2.6,
        life: 150 + Math.random() * 100, maxLife: 250,
        width: 3 + Math.random() * 4, height: 6 + Math.random() * 7,
        rotation: Math.random() * Math.PI, spin: (Math.random() - .5) * .12,
        sway: Math.random() * 2 + .5, phase: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  function animateFireworks() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles = particles.filter(p => p.life > 0 && p.y < window.innerHeight + 40);
    particles.forEach(p => {
      p.life--;
      ctx.globalAlpha = Math.min(1, p.life / (p.maxLife || 100));
      ctx.fillStyle = p.color;
      if (p.kind === 'confetti') {
        p.phase += .045;
        p.x += p.vx + Math.sin(p.phase) * p.sway * .24;
        p.y += p.vy;
        p.rotation += p.spin;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
        ctx.restore();
      } else {
        p.x += p.vx; p.y += p.vy; p.vy += .025; p.vx *= .992; p.vy *= .992;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      }
    });
    ctx.globalAlpha = 1;

    if (Date.now() < celebrationUntil && Math.random() < .10) {
      burst(window.innerWidth * (.15 + Math.random() * .7), window.innerHeight * (.12 + Math.random() * .42), 42);
    }
    if (particles.length || Date.now() < celebrationUntil) {
      animationFrame = requestAnimationFrame(animateFireworks);
    } else {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function celebrate() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    burst(w * .18, h * .25, 62);
    burst(w * .82, h * .22, 62);
    burst(w * .5, h * .16, 70);
    burst(w * .5, h * .5, 54);
    rainConfetti(115);
    celebrationUntil = Date.now() + 5200;
    if (celebrationTimer) window.clearTimeout(celebrationTimer);
    celebrationTimer = window.setTimeout(() => { celebrationUntil = 0; }, 5400);
    if (!animationFrame) animateFireworks();
  }
  document.getElementById('celebrateButton').addEventListener('click', celebrate);

  showSlide(0);
})();

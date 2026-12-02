/**
 * Luxury Fragrances - GSAP Animations & Atmospheric Smoke System
 */

document.addEventListener('DOMContentLoaded', () => {
  // Check if GSAP is available
  if (typeof gsap === 'undefined') {
    console.warn('GSAP library is not loaded.');
    return;
  }

  /* ==========================================================================
     1. Header Glassmorphism Scroll Interaction & Mobile Navigation Toggle
     ========================================================================== */
  const header = document.getElementById('main-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Mobile Hamburger Menu Toggle
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');

  if (mobileBtn && navLinks) {
    mobileBtn.addEventListener('click', () => {
      mobileBtn.classList.toggle('active');
      navLinks.classList.toggle('active');
    });

    // Close when clicking any nav link
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileBtn.classList.remove('active');
        navLinks.classList.remove('active');
      });
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (!navLinks.contains(e.target) && !mobileBtn.contains(e.target)) {
        mobileBtn.classList.remove('active');
        navLinks.classList.remove('active');
      }
    });
  }

  /* ==========================================================================
     2. Hero Background Image GSAP Animation
     ========================================================================== */
  const bgImg = document.querySelector('.hero-bg-img');

  if (bgImg) {
    // Cinematic entrance zoom & fade
    gsap.fromTo(
      bgImg,
      { scale: 1.2, opacity: 0 },
      { scale: 1.06, opacity: 1, duration: 2.4, ease: 'power2.out' }
    );

    // Continuous slow, luxurious breathing and pan motion
    gsap.to(bgImg, {
      scale: 1.12,
      y: -14,
      x: 10,
      duration: 11,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      delay: 2,
    });

    // Subtle 3D mouse parallax on hero section
    const heroSection = document.querySelector('.hero-section');
    if (heroSection) {
      heroSection.addEventListener('mousemove', (e) => {
        const { clientX, clientY } = e;
        const xPos = (clientX / window.innerWidth - 0.5) * 22;
        const yPos = (clientY / window.innerHeight - 0.5) * 16;
        gsap.to(bgImg, {
          x: xPos,
          y: yPos,
          duration: 1.4,
          ease: 'power1.out',
          overwrite: 'auto',
        });
      });

      // Smooth reset on mouse leave
      heroSection.addEventListener('mouseleave', () => {
        gsap.to(bgImg, {
          x: 0,
          y: 0,
          duration: 1.8,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      });
    }
  }

  /* ==========================================================================
     3. Volumetric Smoke Layers GSAP Animation
     ========================================================================== */
  const smoke1 = document.querySelector('.smoke-layer-1');
  const smoke2 = document.querySelector('.smoke-layer-2');

  if (smoke1) {
    gsap.to(smoke1, {
      x: '+=90',
      y: '-=45',
      scale: 1.25,
      opacity: 0.5,
      duration: 13,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }

  if (smoke2) {
    gsap.to(smoke2, {
      x: '-=70',
      y: '-=55',
      scale: 1.3,
      opacity: 0.45,
      duration: 10,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }

  /* ==========================================================================
     4. Atmospheric Particle Smoke Simulation (GSAP Ticker Driven)
     ========================================================================== */
  const canvas = document.getElementById('smokeCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;

    function resizeCanvas() {
      if (canvas.parentElement) {
        width = canvas.width = canvas.parentElement.offsetWidth;
        height = canvas.height = canvas.parentElement.offsetHeight;
      }
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Generate high-resolution soft smoke puff sprite on offscreen canvas
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 128;
    pCanvas.height = 128;
    const pCtx = pCanvas.getContext('2d');
    const grad = pCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(235, 220, 200, 0.75)');
    grad.addColorStop(0.3, 'rgba(215, 195, 165, 0.38)');
    grad.addColorStop(0.65, 'rgba(180, 165, 145, 0.12)');
    grad.addColorStop(1, 'rgba(150, 140, 130, 0)');
    pCtx.fillStyle = grad;
    pCtx.beginPath();
    pCtx.arc(64, 64, 64, 0, Math.PI * 2);
    pCtx.fill();

    // Particle definition
    class SmokeParticle {
      constructor() {
        this.reset(true);
      }

      reset(initial = false) {
        // Originates towards the right-center where fragrance mist curls
        const spawnCenter = width > 768 ? width * 0.68 : width * 0.5;
        this.x = spawnCenter + (Math.random() - 0.5) * (width * 0.42);
        this.y = initial
          ? Math.random() * height
          : height * 0.88 + Math.random() * 40;
        this.vx = (Math.random() - 0.48) * 0.45;
        this.vy = -(0.35 + Math.random() * 0.65); // Gentle upward drift
        this.baseSize = 45 + Math.random() * 45;
        this.size = initial
          ? this.baseSize + (1 - this.y / height) * 140
          : this.baseSize;
        this.growth = 0.32 + Math.random() * 0.28;
        this.alpha = 0;
        this.maxAlpha = 0.07 + Math.random() * 0.13;
        this.rotation = Math.random() * Math.PI * 2;
        this.vRot = (Math.random() - 0.5) * 0.005;
        this.life = initial ? Math.random() * 0.85 : 0;
        this.maxLife = 7 + Math.random() * 5;
        this.oscFreq = 0.6 + Math.random() * 0.8;
        this.oscAmp = 0.25 + Math.random() * 0.35;
      }

      update(dt, time) {
        this.life += dt;
        if (this.life >= this.maxLife || this.y < -this.size) {
          this.reset();
          return;
        }

        const progress = this.life / this.maxLife;

        // Smooth fade-in, sustain, and graceful fade-out
        if (progress < 0.2) {
          this.alpha = (progress / 0.2) * this.maxAlpha;
        } else if (progress > 0.65) {
          this.alpha = ((1 - progress) / 0.35) * this.maxAlpha;
        } else {
          this.alpha = this.maxAlpha;
        }

        this.x +=
          this.vx + Math.sin(time * this.oscFreq + this.rotation) * this.oscAmp;
        this.y += this.vy;
        this.size += this.growth;
        this.rotation += this.vRot;
      }

      draw() {
        if (this.alpha <= 0.002) return;
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.drawImage(
          pCanvas,
          -this.size / 2,
          -this.size / 2,
          this.size,
          this.size
        );
        ctx.restore();
      }
    }

    const particleCount = 42;
    const particles = Array.from(
      { length: particleCount },
      () => new SmokeParticle()
    );

    // GSAP Ticker animation loop
    gsap.ticker.add((time, deltaTime) => {
      const dt = deltaTime / 1000;
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        particles[i].update(dt, time);
        particles[i].draw();
      }
    });
  }
});


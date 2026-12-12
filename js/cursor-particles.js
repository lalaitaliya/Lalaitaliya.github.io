/* ==========================================================================
   Interactive Starfield Background (Desktop Mouse + Mobile Touch)
   - Black background with normal-sized white & warm yellow stars.
   - Faint by default; bright and softly glowing around cursor/touch point.
   - Smoothly fades when pointer moves away; 60fps requestAnimationFrame.
   ========================================================================== */

(function () {
  const canvas = document.getElementById('hobby-bg-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const pointer = {
    x: -9999,
    y: -9999,
    active: false,
    lastMoveTime: 0
  };

  const STAR_COLORS = [
    { r: 255, g: 255, b: 255 }, // Crisp white star
    { r: 254, g: 249, b: 195 }, // Soft pale yellow star
    { r: 253, g: 224, b: 71 }   // Warm golden yellow star
  ];

  const stars = [];

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createStar(i) {
    const col = STAR_COLORS[i % STAR_COLORS.length];
    // Balanced normal star radius (1.8px to 3.4px) across desktop & mobile
    const radius = 1.8 + (i % 5) * 0.36;
    return {
      x: Math.random() * (width || window.innerWidth),
      y: Math.random() * (height || window.innerHeight),
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      radius,
      col,
      boost: 0, // Smoothly rises near cursor/touch and fades away
      twinklePhase: Math.random() * Math.PI * 2
    };
  }

  function initStars() {
    stars.length = 0;
    const isMobile = width < 768;
    const count = isMobile ? 65 : 115;
    for (let i = 0; i < count; i++) {
      stars.push(createStar(i));
    }
  }

  function setPointer(x, y) {
    pointer.x = x;
    pointer.y = y;
    pointer.active = true;
    pointer.lastMoveTime = performance.now();
  }

  window.addEventListener('mousemove', function (e) {
    setPointer(e.clientX, e.clientY);
  }, { passive: true });

  window.addEventListener('mousedown', function (e) {
    setPointer(e.clientX, e.clientY);
  }, { passive: true });

  window.addEventListener('touchstart', function (e) {
    if (e.touches && e.touches.length > 0) {
      setPointer(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  window.addEventListener('touchmove', function (e) {
    if (e.touches && e.touches.length > 0) {
      setPointer(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  window.addEventListener('resize', function () {
    resize();
    if (stars.length === 0) initStars();
  }, { passive: true });

  function drawStar(s, alpha, glowStrength) {
    const { r, g, b } = s.col;
    const rad = s.radius * (1 + glowStrength * 0.35);

    ctx.save();
    if (glowStrength > 0.04) {
      ctx.shadowColor = 'rgba(' + r + ',' + g + ',' + b + ',' + Math.min(0.95, glowStrength * 0.85).toFixed(3) + ')';
      ctx.shadowBlur = 8 + glowStrength * 12;
    }

    ctx.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + alpha.toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(s.x, s.y, rad, 0, Math.PI * 2);
    ctx.fill();

    // Subtle 4-point star sparkle when highlighted near cursor/touch
    if (glowStrength > 0.25) {
      const arm = rad * (1.8 + glowStrength * 1.1);
      ctx.strokeStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + Math.min(0.85, glowStrength * 0.7).toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(s.x - arm, s.y);
      ctx.lineTo(s.x + arm, s.y);
      ctx.moveTo(s.x, s.y - arm);
      ctx.lineTo(s.x, s.y + arm);
      ctx.stroke();
    }

    ctx.restore();
  }

  function animate(now) {
    ctx.clearRect(0, 0, width, height);

    const radius = width < 768 ? 145 : 195;
    const idleTooLong = pointer.active && (now - pointer.lastMoveTime > 1600);

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.x += s.vx;
      s.y += s.vy;

      if (s.x < -12) s.x = width + 12;
      if (s.x > width + 12) s.x = -12;
      if (s.y < -12) s.y = height + 12;
      if (s.y > height + 12) s.y = -12;

      let targetBoost = 0;
      if (pointer.active && !idleTooLong) {
        const dx = pointer.x - s.x;
        const dy = pointer.y - s.y;
        const dist = Math.hypot(dx, dy);
        if (dist < radius) {
          targetBoost = Math.pow(1 - dist / radius, 1.35);
        }
      }

      // Smooth rise when near cursor/touch and smooth fade when moved away
      const lerpRate = targetBoost > s.boost ? 0.18 : 0.055;
      s.boost += (targetBoost - s.boost) * lerpRate;

      const faintBaseAlpha = 0.11 + 0.04 * Math.sin(now * 0.002 + s.twinklePhase);
      const finalAlpha = Math.min(1, faintBaseAlpha + s.boost * 0.86);

      drawStar(s, finalAlpha, s.boost);
    }

    requestAnimationFrame(animate);
  }

  resize();
  initStars();
  requestAnimationFrame(animate);
})();

/* ==========================================================================
   Interactive Hobby & Interest Cursor / Touch Background Engine
   Renders crisp vector stars & hobby symbols (football, music, cooking,
   swimming, math, gaming/auto telemetry) around mouse & touch points.
   ========================================================================== */

(function () {
  const canvas = document.getElementById('hobby-bg-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Pointer state (active immediately from first move or touch)
  const pointer = {
    x: -9999,
    y: -9999,
    active: false,
    lastSpawnTime: 0,
    pulse: 0
  };

  // Symbol types tied to Lala's interests:
  // 'star' (sparkles), 'football' (football), 'music' (music),
  // 'cooking' (culinary whisk/star), 'swim' (swimming waves),
  // 'math' (pi/sigma), 'auto' (gaming/car telemetry spark)
  const SYMBOL_TYPES = ['star', 'football', 'music', 'cooking', 'swim', 'math', 'auto'];
  const PALETTE = [
    'rgba(29, 78, 216, 0.55)',   // Cobalt blue
    'rgba(217, 119, 6, 0.58)',   // Warm gold
    'rgba(2, 132, 199, 0.52)',   // Sky cyan
    'rgba(165, 0, 68, 0.45)',    // Blaugrana garnet
    'rgba(5, 150, 105, 0.48)'    // Emerald
  ];

  const ambientParticles = [];
  const trailParticles = [];
  const MAX_TRAIL = 55;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createAmbientParticle(index) {
    const type = SYMBOL_TYPES[index % SYMBOL_TYPES.length];
    return {
      x: Math.random() * (width || window.innerWidth),
      y: Math.random() * (height || window.innerHeight),
      vx: (Math.random() - 0.5) * 0.55,
      vy: (Math.random() - 0.5) * 0.55,
      baseSize: 11 + Math.random() * 7,
      scale: 1,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.018,
      type,
      color: PALETTE[index % PALETTE.length],
      phase: Math.random() * Math.PI * 2
    };
  }

  function initAmbient() {
    ambientParticles.length = 0;
    const isMobile = width < 768;
    const count = isMobile ? 28 : 46;
    for (let i = 0; i < count; i++) {
      ambientParticles.push(createAmbientParticle(i));
    }
  }

  function spawnTrailBurst(x, y, count) {
    for (let i = 0; i < count; i++) {
      if (trailParticles.length >= MAX_TRAIL) {
        trailParticles.shift();
      }
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.8 + Math.random() * 2.4;
      const type = SYMBOL_TYPES[Math.floor(Math.random() * SYMBOL_TYPES.length)];
      trailParticles.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 26,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.35,
        size: 11 + Math.random() * 8,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.07,
        life: 1.0,
        decay: 0.016 + Math.random() * 0.012,
        type,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)]
      });
    }
  }

  // Crisp vector glyph renderer
  function drawSymbol(type, x, y, size, angle, color, alphaMultiplier) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = Math.max(0, Math.min(1, alphaMultiplier));
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.65;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const r = size * 0.55;

    switch (type) {
      case 'star': {
        // 4-point sparkle star
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 === 0 ? r * 1.15 : r * 0.36;
          const a = (i * Math.PI) / 4;
          const px = Math.cos(a) * rad;
          const py = Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'football': {
        // Geometric soccer ball circle + center pentagon
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.95, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
          const px = Math.cos(a) * (r * 0.42);
          const py = Math.sin(a) * (r * 0.42);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'music': {
        // Eighth note
        ctx.beginPath();
        ctx.ellipse(-r * 0.25, r * 0.45, r * 0.34, r * 0.24, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(r * 0.05, r * 0.42);
        ctx.lineTo(r * 0.05, -r * 0.72);
        ctx.quadraticCurveTo(r * 0.65, -r * 0.55, r * 0.52, -r * 0.15);
        ctx.stroke();
        break;
      }
      case 'cooking': {
        // Stylized whisk / culinary star
        ctx.beginPath();
        ctx.moveTo(0, r * 0.85);
        ctx.lineTo(0, r * 0.2);
        ctx.ellipse(0, -r * 0.32, r * 0.36, r * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.32, r * 0.16, r * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'swim': {
        // Twin smooth water waves
        for (let row = -1; row <= 1; row += 2) {
          const oy = row * r * 0.32;
          ctx.beginPath();
          ctx.moveTo(-r * 0.85, oy);
          ctx.quadraticCurveTo(-r * 0.42, oy - r * 0.35, 0, oy);
          ctx.quadraticCurveTo(r * 0.42, oy + r * 0.35, r * 0.85, oy);
          ctx.stroke();
        }
        break;
      }
      case 'math': {
        // Pi symbol
        ctx.beginPath();
        ctx.moveTo(-r * 0.7, -r * 0.45);
        ctx.lineTo(r * 0.7, -r * 0.45);
        ctx.moveTo(-r * 0.3, -r * 0.45);
        ctx.lineTo(-r * 0.35, r * 0.65);
        ctx.moveTo(r * 0.3, -r * 0.45);
        ctx.quadraticCurveTo(r * 0.28, r * 0.55, r * 0.55, r * 0.62);
        ctx.stroke();
        break;
      }
      case 'auto': {
        // Speedometer / gaming diamond spark
        ctx.beginPath();
        ctx.arc(0, r * 0.15, r * 0.82, Math.PI, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, r * 0.15);
        ctx.lineTo(r * 0.48, -r * 0.38);
        ctx.stroke();
        break;
      }
    }

    ctx.restore();
  }

  function handlePointerMove(x, y, spawnCount) {
    pointer.x = x;
    pointer.y = y;
    pointer.active = true;
    pointer.pulse = 1;

    const now = performance.now();
    if (now - pointer.lastSpawnTime > 26) {
      spawnTrailBurst(x, y, spawnCount);
      pointer.lastSpawnTime = now;
    }
  }

  // Immediate zero-delay listeners for Desktop Mouse & Mobile Touch
  window.addEventListener('mousemove', function (e) {
    handlePointerMove(e.clientX, e.clientY, 2);
  }, { passive: true });

  window.addEventListener('mousedown', function (e) {
    handlePointerMove(e.clientX, e.clientY, 5);
  }, { passive: true });

  window.addEventListener('touchstart', function (e) {
    if (e.touches && e.touches.length > 0) {
      const t = e.touches[0];
      handlePointerMove(t.clientX, t.clientY, 6);
    }
  }, { passive: true });

  window.addEventListener('touchmove', function (e) {
    if (e.touches && e.touches.length > 0) {
      const t = e.touches[0];
      handlePointerMove(t.clientX, t.clientY, 3);
    }
  }, { passive: true });

  window.addEventListener('resize', function () {
    resize();
    if (ambientParticles.length === 0) initAmbient();
  }, { passive: true });

  function animate(time) {
    ctx.clearRect(0, 0, width, height);

    const interactRadius = width < 768 ? 190 : 250;

    // Soft glowing aura around active mouse cursor or touch point
    if (pointer.active && pointer.x > -500) {
      const aura = ctx.createRadialGradient(
        pointer.x, pointer.y, 4,
        pointer.x, pointer.y, interactRadius * 0.85
      );
      aura.addColorStop(0, 'rgba(29, 78, 216, 0.11)');
      aura.addColorStop(0.55, 'rgba(217, 119, 6, 0.05)');
      aura.addColorStop(1, 'rgba(29, 78, 216, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(pointer.x, pointer.y, interactRadius * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }

    // Update & render ambient hobby constellation
    for (let i = 0; i < ambientParticles.length; i++) {
      const p = ambientParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.angle += p.spin;

      // Wrap smoothly at viewport edges
      if (p.x < -30) p.x = width + 30;
      if (p.x > width + 30) p.x = -30;
      if (p.y < -30) p.y = height + 30;
      if (p.y > height + 30) p.y = -30;

      let targetScale = 1.0;
      let alpha = 0.42 + Math.sin(time * 0.002 + p.phase) * 0.12;

      if (pointer.active) {
        const dx = pointer.x - p.x;
        const dy = pointer.y - p.y;
        const dist = Math.hypot(dx, dy);

        if (dist < interactRadius && dist > 1) {
          const force = (1 - dist / interactRadius);
          // Gentle orbital swirl + magnetic attraction around cursor/touch
          const angleToPointer = Math.atan2(dy, dx);
          p.x += Math.cos(angleToPointer + 0.65) * force * 2.1;
          p.y += Math.sin(angleToPointer + 0.65) * force * 2.1;
          targetScale = 1.0 + force * 0.85;
          alpha = Math.min(1, alpha + force * 0.55);

          // Draw subtle constellation connector line near cursor/finger
          ctx.save();
          ctx.strokeStyle = 'rgba(29, 78, 216, ' + (force * 0.22).toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
          ctx.restore();
        }
      }

      p.scale += (targetScale - p.scale) * 0.16;
      drawSymbol(p.type, p.x, p.y, p.baseSize * p.scale, p.angle, p.color, alpha);
    }

    // Update & render active cursor/touch orbit & trail symbols
    for (let i = trailParticles.length - 1; i >= 0; i--) {
      const tp = trailParticles[i];
      tp.x += tp.vx;
      tp.y += tp.vy;
      tp.vx *= 0.97;
      tp.vy *= 0.97;
      tp.angle += tp.spin;
      tp.life -= tp.decay;

      if (tp.life <= 0) {
        trailParticles.splice(i, 1);
        continue;
      }

      drawSymbol(
        tp.type,
        tp.x,
        tp.y,
        tp.size * (0.65 + tp.life * 0.55),
        tp.angle,
        tp.color,
        tp.life * 0.95
      );
    }

    requestAnimationFrame(animate);
  }

  resize();
  initAmbient();
  requestAnimationFrame(animate);
})();

/* ==========================================================================
   Play My CV — FC Barcelona Penalty Shootout Engine (HTML5 Canvas 60fps)
   - Lionel Messi (#10) in FC Barcelona Blaugrana jersey at Camp Nou
   - Direct Mouse Click & Touchscreen Tap/Drag Aiming + Instant Shoot
   - Realistic Dynamic Goalkeeper Reaction & Dive Physics
   - 250 pts per Goal -> Sequential CV Unlocks at 500, 1000, 1500, 2000, 2500
   ========================================================================== */

(function () {
  const canvas = document.getElementById('penalty-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const STORAGE_KEY = 'lala_guluzade_penalty_cv_score_v1';

  // Milestones: 250 pts per goal; 1 CV section unlocked per 500-pt level
  const MILESTONES = [
    { id: 'unlock-level-1', points: 500, title: 'About Me' },
    { id: 'unlock-level-2', points: 1000, title: 'Education & Achievements' },
    { id: 'unlock-level-3', points: 1500, title: 'Skills, Languages & Sports' },
    { id: 'unlock-level-4', points: 2000, title: 'Projects Portfolio' },
    { id: 'unlock-level-5', points: 2500, title: 'Complete CV Dossier' }
  ];

  // DOM HUD elements
  const scoreEl = document.getElementById('hud-score');
  const goalsEl = document.getElementById('hud-goals');
  const levelEl = document.getElementById('hud-level');
  const unlockedCountEl = document.getElementById('hud-unlocked');
  const milestoneTextEl = document.getElementById('milestone-text');
  const milestoneRatioEl = document.getElementById('milestone-ratio');
  const milestoneFillEl = document.getElementById('milestone-fill');
  const shootBtn = document.getElementById('shoot-action-btn');
  const soundToggleBtn = document.getElementById('sound-toggle-btn');
  const resetBtn = document.getElementById('reset-game-btn');

  // Game persistent state
  let score = 0;
  let goals = 0;
  let shots = 0;
  let soundEnabled = true;

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && typeof saved.score === 'number') {
      score = saved.score;
      goals = saved.goals || Math.floor(score / 250);
      shots = saved.shots || goals;
    }
  } catch (e) {
    // Ignore storage restriction errors
  }

  // Lightweight procedural Web Audio synthesizer (zero external audio lag)
  let audioCtx = null;
  function playTone(type) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) audioCtx = new AudioContext();
      }
      if (!audioCtx) return;
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === 'kick') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(155, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === 'goal') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.09);
        osc.frequency.setValueAtTime(783.99, now + 0.18);
        osc.frequency.setValueAtTime(1046.5, now + 0.27);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.start(now);
        osc.stop(now + 0.55);
      } else if (type === 'save') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.linearRampToValueAtTime(95, now + 0.22);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.24);
      }
    } catch (err) {
      // Ignore audio block
    }
  }

  // Normalized coordinate system (0..1) so gameplay is identical at every resolution
  const state = {
    phase: 'aiming', // 'aiming' | 'runup' | 'flight' | 'result'
    phaseTime: 0,
    aimX: 0.5,       // Normalized inside goal [0..1]
    aimY: 0.35,      // Normalized inside goal [0..1] (0 = top bar, 1 = ground)
    shotTargetX: 0.5,
    shotTargetY: 0.35,
    ballX: 0.5,
    ballY: 0.84,
    ballScale: 1.0,
    ballSpin: 0,
    ballDeflectVx: 0,
    ballDeflectVy: 0,
    keeperX: 0.5,    // Normalized across goal [0.12..0.88]
    keeperDir: 1,
    keeperSpeed: 0.52,
    keeperDiveX: 0,
    keeperDiveY: 0,
    keeperDiveAngle: 0,
    keeperStartX: 0.5,
    keeperTargetX: 0.5,
    keeperTargetY: 0.65,
    netRippleX: 0.5,
    netRippleY: 0.5,
    netRipplePower: 0,
    bannerText: '',
    bannerSub: '',
    bannerColor: '#fbbf24',
    confetti: [],
    crowdPhase: 0,
    ledScroll: 0
  };

  let cw = 800;
  let ch = 450;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = Math.max(300, rect.width);
    ch = Math.max(220, rect.height);
    canvas.width = Math.floor(cw * dpr);
    canvas.height = Math.floor(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Geometry helpers in pixel space
  function getPitchMetrics() {
    const horizonY = ch * 0.37;
    const goalWidth = Math.min(cw * 0.56, ch * 0.88);
    const goalHeight = goalWidth * 0.44;
    const goalLeft = (cw - goalWidth) * 0.5;
    const goalRight = goalLeft + goalWidth;
    const goalBottom = horizonY + goalHeight * 0.72;
    const goalTop = goalBottom - goalHeight;
    const spotX = cw * 0.5;
    const spotY = ch * 0.83;

    return {
      horizonY,
      goalWidth,
      goalHeight,
      goalLeft,
      goalRight,
      goalTop,
      goalBottom,
      spotX,
      spotY
    };
  }

  // Map screen client coordinates to normalized goal aim [0..1, 0..1]
  function updateAimFromClient(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const m = getPitchMetrics();

    const normX = Math.max(0.05, Math.min(0.95, (px - m.goalLeft) / m.goalWidth));
    const normY = Math.max(0.08, Math.min(0.92, (py - m.goalTop) / m.goalHeight));
    state.aimX = normX;
    state.aimY = normY;
  }

  // Trigger Messi's shot immediately toward current aim
  function triggerShot() {
    if (state.phase !== 'aiming') return;

    state.phase = 'runup';
    state.phaseTime = 0;
    state.shotTargetX = state.aimX;
    state.shotTargetY = state.aimY;
    state.keeperStartX = state.keeperX;

    // Goalkeeper reads the shot dynamically with realistic human anticipation
    const isCorner = state.shotTargetX < 0.24 || state.shotTargetX > 0.76;
    const isTopShelf = state.shotTargetY < 0.28;
    const readError = (Math.random() - 0.5) * (isCorner ? 0.38 : 0.24);
    state.keeperTargetX = Math.max(0.1, Math.min(0.9, state.shotTargetX + readError));
    state.keeperTargetY = Math.max(0.18, Math.min(0.85, state.shotTargetY + (isTopShelf ? 0.14 : 0)));
  }

  // Direct Mouse & Touchscreen Controls on Canvas
  let pointerDownPos = null;
  let activePointerType = 'mouse';

  canvas.addEventListener('pointermove', function (e) {
    if (state.phase !== 'aiming') return;
    if (e.pointerType === 'mouse' || pointerDownPos !== null) {
      updateAimFromClient(e.clientX, e.clientY);
    }
  });

  canvas.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    activePointerType = e.pointerType || 'mouse';
    updateAimFromClient(e.clientX, e.clientY);

    if (activePointerType === 'mouse') {
      // Desktop: 1 click anywhere on the stadium/goal aims & shoots immediately!
      triggerShot();
    } else {
      // Touch: record start point so both instant 1-tap AND drag-to-aim work smoothly
      pointerDownPos = { x: e.clientX, y: e.clientY };
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      }
    }
  });

  canvas.addEventListener('pointerup', function (e) {
    if (activePointerType !== 'mouse' && pointerDownPos !== null) {
      updateAimFromClient(e.clientX, e.clientY);
      pointerDownPos = null;
      triggerShot();
    }
  });

  canvas.addEventListener('pointercancel', function () {
    pointerDownPos = null;
  });

  if (shootBtn) {
    shootBtn.addEventListener('click', function () {
      triggerShot();
    });
  }

  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', function () {
      soundEnabled = !soundEnabled;
      soundToggleBtn.textContent = soundEnabled ? 'SFX: ON' : 'SFX: OFF';
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      score = 0;
      goals = 0;
      shots = 0;
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      syncVaultUI(false);
    });
  }

  function spawnCelebrationConfetti(cx, cy) {
    const colors = ['#a50044', '#004d98', '#fbbf24', '#ffffff', '#10b981'];
    for (let i = 0; i < 42; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2 + Math.random() * 5.5;
      state.confetti.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 2.5,
        size: 4 + Math.random() * 5,
        color: colors[i % colors.length],
        life: 1.0
      });
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ score, goals, shots }));
    } catch (e) {}
  }

  function syncVaultUI(animateNew) {
    if (scoreEl) scoreEl.textContent = score.toLocaleString() + ' PTS';
    if (goalsEl) goalsEl.textContent = goals + ' / ' + shots;

    let unlockedCount = 0;
    let nextMilestone = null;

    MILESTONES.forEach(function (m) {
      const card = document.getElementById(m.id);
      const isUnlocked = score >= m.points;
      if (isUnlocked) {
        unlockedCount++;
        if (card && card.classList.contains('locked')) {
          card.classList.remove('locked');
          card.classList.add('unlocked');
          const statusEl = card.querySelector('.unlock-status-text');
          if (statusEl) statusEl.textContent = 'UNLOCKED • ' + m.points + ' PTS';
          if (animateNew) {
            card.classList.add('just-unlocked');
            setTimeout(function () {
              card.classList.remove('just-unlocked');
            }, 900);
          }
        }
      } else {
        if (!nextMilestone) nextMilestone = m;
        if (card && card.classList.contains('unlocked')) {
          card.classList.remove('unlocked');
          card.classList.add('locked');
          const statusEl = card.querySelector('.unlock-status-text');
          if (statusEl) statusEl.textContent = 'LOCKED • ' + m.points + ' PTS';
        }
      }
    });

    if (levelEl) levelEl.textContent = 'LVL ' + unlockedCount + ' / ' + MILESTONES.length;
    if (unlockedCountEl) unlockedCountEl.textContent = unlockedCount + ' / ' + MILESTONES.length + ' Sections';

    if (nextMilestone) {
      const prevPoints = unlockedCount === 0 ? 0 : MILESTONES[unlockedCount - 1].points;
      const pct = Math.max(0, Math.min(100, ((score - prevPoints) / (nextMilestone.points - prevPoints)) * 100));
      if (milestoneTextEl) {
        milestoneTextEl.textContent = 'Next Unlock: ' + nextMilestone.title + ' (' + nextMilestone.points + ' PTS)';
      }
      if (milestoneRatioEl) {
        milestoneRatioEl.textContent = score + ' / ' + nextMilestone.points + ' PTS';
      }
      if (milestoneFillEl) {
        milestoneFillEl.style.width = pct + '%';
      }
    } else {
      if (milestoneTextEl) milestoneTextEl.textContent = 'ALL 5 CV LEVELS UNLOCKED! Full CV Ready Below';
      if (milestoneRatioEl) milestoneRatioEl.textContent = score + ' PTS';
      if (milestoneFillEl) milestoneFillEl.style.width = '100%';
    }
  }

  function resetRound() {
    state.phase = 'aiming';
    state.phaseTime = 0;
    state.ballX = 0.5;
    state.ballY = 0.84;
    state.ballScale = 1.0;
    state.ballDeflectVx = 0;
    state.ballDeflectVy = 0;
    state.keeperDiveX = 0;
    state.keeperDiveY = 0;
    state.keeperDiveAngle = 0;
    state.bannerText = '';
  }

  // Update simulation step
  function update(dt) {
    state.crowdPhase += dt * 3.2;
    state.ledScroll = (state.ledScroll + dt * 55) % 420;
    state.netRipplePower *= Math.pow(0.08, dt);

    // Update confetti
    for (let i = state.confetti.length - 1; i >= 0; i--) {
      const c = state.confetti[i];
      c.x += c.vx;
      c.y += c.vy;
      c.vy += 0.16;
      c.life -= dt * 0.95;
      if (c.life <= 0) state.confetti.splice(i, 1);
    }

    if (state.phase === 'aiming') {
      // Dynamic athletic goalkeeper patrol with realistic pace variation
      const speedMod = 0.85 + 0.35 * Math.sin(state.crowdPhase * 1.4);
      state.keeperX += state.keeperDir * state.keeperSpeed * speedMod * dt;
      if (state.keeperX > 0.84) {
        state.keeperX = 0.84;
        state.keeperDir = -1;
      } else if (state.keeperX < 0.16) {
        state.keeperX = 0.16;
        state.keeperDir = 1;
      }
    } else if (state.phase === 'runup') {
      // Fast, snappy 0.18s Messi approach & left-foot strike
      state.phaseTime += dt;
      if (state.phaseTime >= 0.18) {
        state.phase = 'flight';
        state.phaseTime = 0;
        shots++;
        playTone('kick');
      }
    } else if (state.phase === 'flight') {
      state.phaseTime += dt;
      const flightDuration = 0.38;
      const t = Math.min(1, state.phaseTime / flightDuration);
      const ease = 1 - Math.pow(1 - t, 2.1);

      const m = getPitchMetrics();
      const targetPxX = m.goalLeft + state.shotTargetX * m.goalWidth;
      const targetPxY = m.goalTop + state.shotTargetY * m.goalHeight;

      // Subtle Messi left-footed curl arc
      const curlOffset = Math.sin(t * Math.PI) * (state.shotTargetX - 0.5) * 44;
      const currX = m.spotX + (targetPxX - m.spotX) * ease + curlOffset;
      const currY = m.spotY + (targetPxY - m.spotY) * ease - Math.sin(t * Math.PI) * 26;

      state.ballX = currX / cw;
      state.ballY = currY / ch;
      state.ballScale = 1.0 - ease * 0.48;
      state.ballSpin += dt * 22;

      // Goalkeeper dives dynamically toward shot
      const diveT = Math.min(1, t * 1.15);
      const diveEase = 1 - Math.pow(1 - diveT, 2.4);
      state.keeperX = state.keeperStartX + (state.keeperTargetX - state.keeperStartX) * diveEase;
      const diveDelta = state.keeperTargetX - state.keeperStartX;
      state.keeperDiveAngle = Math.max(-1.15, Math.min(1.15, diveDelta * 2.4)) * diveEase;
      state.keeperDiveY = (state.keeperTargetY - 0.72) * diveEase;

      if (t >= 1) {
        // Check save vs goal
        const horizDiff = Math.abs(state.shotTargetX - state.keeperX);
        const vertReach = Math.abs(state.shotTargetY - (0.62 + state.keeperDiveY * 0.65));
        const isSaved = horizDiff < 0.135 && vertReach < 0.28;

        state.phase = 'result';
        state.phaseTime = 0;

        if (isSaved) {
          playTone('save');
          state.bannerText = 'SAVED BY THE KEEPER!';
          state.bannerSub = 'Aim closer to the top corners!';
          state.bannerColor = '#f87171';
          state.ballDeflectVx = (state.shotTargetX >= state.keeperX ? 1 : -1) * 190;
          state.ballDeflectVy = -110;
          saveProgress();
          syncVaultUI(false);
        } else {
          playTone('goal');
          goals++;
          score += 250;
          state.bannerText = 'GOOOAL! +250 PTS';
          state.bannerSub = 'MESSI #10 FINDS THE NET!';
          state.bannerColor = '#fbbf24';
          state.netRippleX = state.shotTargetX;
          state.netRippleY = state.shotTargetY;
          state.netRipplePower = 1.0;
          spawnCelebrationConfetti(targetPxX, targetPxY);
          saveProgress();
          syncVaultUI(true);
        }
      }
    } else if (state.phase === 'result') {
      state.phaseTime += dt;
      if (state.ballDeflectVx !== 0) {
        state.ballX += (state.ballDeflectVx * dt) / cw;
        state.ballY += (state.ballDeflectVy * dt) / ch;
        state.ballDeflectVy += 420 * dt;
      }
      if (state.phaseTime >= 0.78) {
        resetRound();
      }
    }
  }

  // Render FC Barcelona Camp Nou Stadium, Goal, Goalkeeper, Messi & Ball
  function render() {
    const m = getPitchMetrics();
    ctx.clearRect(0, 0, cw, ch);

    // 1. Twilight Camp Nou Sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, m.horizonY);
    skyGrad.addColorStop(0, '#040814');
    skyGrad.addColorStop(0.55, '#0b1936');
    skyGrad.addColorStop(1, '#172554');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, cw, m.horizonY);

    // 2. Stadium Floodlights & Volumetric Beams
    const lightPositions = [cw * 0.14, cw * 0.86];
    lightPositions.forEach(function (lx) {
      const beam = ctx.createRadialGradient(lx, ch * 0.08, 4, lx, ch * 0.18, cw * 0.34);
      beam.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
      beam.addColorStop(0.35, 'rgba(186, 230, 253, 0.11)');
      beam.addColorStop(1, 'rgba(186, 230, 253, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.arc(lx, ch * 0.14, cw * 0.34, 0, Math.PI * 2);
      ctx.fill();

      // Floodlight bank housing
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(lx - 22, ch * 0.05, 44, 12);
    });

    // 3. Blaugrana Tiered Stadium Stands & Cheering Crowd
    const standTop = ch * 0.15;
    const standHeight = m.horizonY - standTop;
    const stripeCount = 14;
    const stripeW = cw / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#6b032d' : '#003266';
      ctx.fillRect(i * stripeW, standTop, stripeW + 1, standHeight);
    }

    // Crowd shimmer dots
    for (let row = 0; row < 4; row++) {
      const cy = standTop + 10 + row * (standHeight * 0.2);
      for (let col = 0; col < 36; col++) {
        const cx = (col + 0.5) * (cw / 36);
        const bob = Math.sin(state.crowdPhase + col * 0.7 + row) * 2.2;
        ctx.fillStyle = (col + row) % 3 === 0 ? 'rgba(251, 191, 36, 0.55)' : 'rgba(255, 255, 255, 0.25)';
        ctx.beginPath();
        ctx.arc(cx, cy + bob, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Perimeter LED Advertising Board ("MES QUE UN CLUB • LALA GULUZADE")
    const ledH = 16;
    ctx.fillStyle = '#070d1a';
    ctx.fillRect(0, m.horizonY - ledH, cw, ledH);
    ctx.fillStyle = '#a50044';
    ctx.fillRect(0, m.horizonY - ledH, cw, 2);
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillStyle = '#fbbf24';
    const ledText = 'FC BARCELONA • CAMP NOU • LALA GULUZADE #10 • SCORE GOALS TO UNLOCK CV   ★   ';
    const textX = -state.ledScroll;
    ctx.fillText(ledText + ledText, textX, m.horizonY - 4);

    // 5. Lush Striped Camp Nou Pitch Grass
    const turfGrad = ctx.createLinearGradient(0, m.horizonY, 0, ch);
    turfGrad.addColorStop(0, '#15803d');
    turfGrad.addColorStop(0.5, '#166534');
    turfGrad.addColorStop(1, '#14532d');
    ctx.fillStyle = turfGrad;
    ctx.fillRect(0, m.horizonY, cw, ch - m.horizonY);

    // Perspective grass mowing bands
    const bandCount = 7;
    for (let b = 0; b < bandCount; b++) {
      if (b % 2 === 0) {
        const y0 = m.horizonY + (b / bandCount) * (ch - m.horizonY);
        const y1 = m.horizonY + ((b + 1) / bandCount) * (ch - m.horizonY);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
        ctx.fillRect(0, y0, cw, y1 - y0);
      }
    }

    // White Penalty Box & Penalty Spot Markings
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cw * 0.14, m.goalBottom);
    ctx.lineTo(cw * 0.05, ch * 0.94);
    ctx.lineTo(cw * 0.95, ch * 0.94);
    ctx.lineTo(cw * 0.86, m.goalBottom);
    ctx.stroke();

    // Penalty Spot
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(m.spotX, m.spotY + 6, 8, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 6. Goal Frame & Dynamic Net Mesh
    ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
    ctx.fillRect(m.goalLeft, m.goalTop, m.goalWidth, m.goalHeight);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1;
    const cols = 16;
    const rows = 8;
    for (let i = 1; i < cols; i++) {
      const nx = m.goalLeft + (i / cols) * m.goalWidth;
      const dist = Math.abs(i / cols - state.netRippleX);
      const bulge = Math.max(0, 1 - dist * 4) * state.netRipplePower * 12;
      ctx.beginPath();
      ctx.moveTo(nx, m.goalTop);
      ctx.quadraticCurveTo(nx + bulge, m.goalTop + m.goalHeight * 0.5, nx, m.goalBottom);
      ctx.stroke();
    }
    for (let j = 1; j < rows; j++) {
      const ny = m.goalTop + (j / rows) * m.goalHeight;
      ctx.beginPath();
      ctx.moveTo(m.goalLeft, ny);
      ctx.lineTo(m.goalRight, ny);
      ctx.stroke();
    }

    // White Aluminum Goalposts & Crossbar
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.goalLeft, m.goalBottom);
    ctx.lineTo(m.goalLeft, m.goalTop);
    ctx.lineTo(m.goalRight, m.goalTop);
    ctx.lineTo(m.goalRight, m.goalBottom);
    ctx.stroke();

    // 7. Dynamic Athletic Goalkeeper
    const gkPxX = m.goalLeft + state.keeperX * m.goalWidth;
    const gkBaseY = m.goalBottom - 4 + state.keeperDiveY * (m.goalHeight * 0.55);
    const gkScale = m.goalHeight / 155;

    ctx.save();
    ctx.translate(gkPxX, gkBaseY - 26 * gkScale);
    ctx.rotate(state.keeperDiveAngle);
    ctx.scale(gkScale, gkScale);

    // Goalkeeper shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 28, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-7, 6);
    ctx.lineTo(-10, 26);
    ctx.moveTo(7, 6);
    ctx.lineTo(10, 26);
    ctx.stroke();

    // Keeper Neon-Volt / Emerald Kit Torso
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.roundRect(-13, -18, 26, 26, 6);
    ctx.fill();

    // Outstretched Arms & Gloves
    const armLift = state.phase === 'flight' ? -18 : -6 + Math.sin(state.crowdPhase * 2) * 3;
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-12, -13);
    ctx.lineTo(-27, armLift);
    ctx.moveTo(12, -13);
    ctx.lineTo(27, armLift);
    ctx.stroke();

    // Goalkeeper Gloves
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(-28, armLift, 5, 0, Math.PI * 2);
    ctx.arc(28, armLift, 5, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = '#f1c27d';
    ctx.beginPath();
    ctx.arc(0, -26, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0, -28, 8, Math.PI, 0);
    ctx.fill();

    ctx.restore();

    // 8. Interactive Aiming Reticle & Trajectory Preview (During Aiming)
    if (state.phase === 'aiming') {
      const targetX = m.goalLeft + state.aimX * m.goalWidth;
      const targetY = m.goalTop + state.aimY * m.goalHeight;

      // Dotted trajectory preview line from ball to target
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(m.spotX, m.spotY);
      ctx.quadraticCurveTo((m.spotX + targetX) * 0.5, targetY + 35, targetX, targetY);
      ctx.stroke();
      ctx.restore();

      // Pulsing target crosshair
      const pulse = 1 + Math.sin(state.crowdPhase * 2.5) * 0.14;
      ctx.save();
      ctx.translate(targetX, targetY);
      ctx.scale(pulse, pulse);

      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(251, 191, 36, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-21, 0);
      ctx.lineTo(-9, 0);
      ctx.moveTo(9, 0);
      ctx.lineTo(21, 0);
      ctx.moveTo(0, -21);
      ctx.lineTo(0, -9);
      ctx.moveTo(0, 9);
      ctx.lineTo(0, 21);
      ctx.stroke();
      ctx.restore();
    }

    // 9. Football (with spin & turf shadow)
    const bx = state.ballX * cw;
    const by = state.ballY * ch;
    const br = 13 * state.ballScale;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(bx, by + br * 0.85, br * 0.95, br * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(state.ballSpin);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Pentagon center patch
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    for (let p = 0; p < 5; p++) {
      const a = (p * Math.PI * 2) / 5;
      const px = Math.cos(a) * (br * 0.45);
      const py = Math.sin(a) * (br * 0.45);
      if (p === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 10. Lionel Messi (#10) in FC Barcelona Blaugrana Jersey
    const messiScale = Math.min(cw, ch) / 390;
    const runOffset = state.phase === 'runup' ? (state.phaseTime / 0.18) * 14 : (state.phase === 'flight' ? 14 : 0);
    const messiX = m.spotX - 38 * messiScale + runOffset * 0.65;
    const messiY = m.spotY + 12 * messiScale - runOffset * 0.45;
    const kickSwing = (state.phase === 'flight' && state.phaseTime < 0.22) ? -0.85 : (state.phase === 'runup' ? 0.45 : 0);

    ctx.save();
    ctx.translate(messiX, messiY);
    ctx.scale(messiScale, messiScale);

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Right planted leg
    ctx.strokeStyle = '#002b5c';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -24);
    ctx.lineTo(-9, 0);
    ctx.stroke();
    // Gold/White Boot
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-13, -3, 10, 5);

    // Left kicking leg (Messi's iconic left foot!)
    ctx.save();
    ctx.translate(6, -24);
    ctx.rotate(kickSwing);
    ctx.strokeStyle = '#002b5c';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(6, 24);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(2, 21, 11, 5);
    ctx.restore();

    // FC Barcelona Shorts
    ctx.fillStyle = '#002b5c';
    ctx.beginPath();
    ctx.roundRect(-13, -32, 26, 13, 4);
    ctx.fill();

    // Blaugrana Striped Jersey (#10 MESSI)
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-15, -62, 30, 32, 7);
    ctx.clip();
    ctx.fillStyle = '#004d98';
    ctx.fillRect(-15, -62, 30, 32);
    ctx.fillStyle = '#a50044';
    ctx.fillRect(-10, -62, 7, 32);
    ctx.fillRect(3, -62, 7, 32);
    ctx.restore();

    // Jersey Number 10
    ctx.fillStyle = '#fbbf24';
    ctx.font = '800 12px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('10', 0, -42);

    // Arms for balance
    ctx.strokeStyle = '#a50044';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-14, -56);
    ctx.lineTo(-24, -38);
    ctx.moveTo(14, -56);
    ctx.lineTo(25, -42);
    ctx.stroke();

    // Head & Messi Hair/Beard silhouette
    ctx.fillStyle = '#eab676';
    ctx.beginPath();
    ctx.arc(0, -72, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#291d18';
    ctx.beginPath();
    ctx.arc(0, -75, 10.5, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();

    ctx.restore();

    // 11. Celebration Confetti
    state.confetti.forEach(function (c) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, c.life);
      ctx.fillStyle = c.color;
      ctx.fillRect(c.x, c.y, c.size, c.size * 0.65);
      ctx.restore();
    });

    // 12. Goal / Save Result Banner Overlay
    if (state.phase === 'result' && state.bannerText) {
      ctx.save();
      const boxW = Math.min(cw * 0.82, 390);
      const boxH = 66;
      const bx0 = (cw - boxW) * 0.5;
      const by0 = ch * 0.43;

      ctx.fillStyle = 'rgba(7, 13, 25, 0.88)';
      ctx.strokeStyle = state.bannerColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx0, by0, boxW, boxH, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = state.bannerColor;
      ctx.font = '800 20px "Syne", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(state.bannerText, cw * 0.5, by0 + 29);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText(state.bannerSub, cw * 0.5, by0 + 50);
      ctx.restore();
    }
  }

  // Main 60fps requestAnimationFrame Loop
  let lastFrame = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resizeCanvas, { passive: true });
  resizeCanvas();
  syncVaultUI(false);
  requestAnimationFrame(loop);
})();

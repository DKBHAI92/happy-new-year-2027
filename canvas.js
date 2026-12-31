/* ==========================================================================
   CINEMA CANVAS ENGINE
   Bokeh · Twinkling Stars · Glowing Floating Hearts · Bursts · Fireworks · Lanterns
   ========================================================================== */

(function (global) {
  'use strict';

  const REDUCED_MOTION = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const COLORS = {
    gold: ['rgba(242, 203, 126,', 'rgba(255, 235, 185,', 'rgba(218, 165, 85,'],
    rose: ['rgba(230, 168, 156,', 'rgba(245, 200, 190,', 'rgba(205, 98, 118,'],
    crimson: ['rgba(176, 42, 82,', 'rgba(138, 22, 58,']
  };

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function drawHeartPath(ctx, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    const s = size;
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(-s * 0.55, -s * 0.25, -s * 1.05, s * 0.35, 0, s * 1.05);
    ctx.bezierCurveTo(s * 1.05, s * 0.35, s * 0.55, -s * 0.25, 0, s * 0.35);
    ctx.closePath();
    ctx.restore();
  }

  class CinemaCanvasEngine {
    constructor(canvasId) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.width = global.innerWidth;
      this.height = global.innerHeight;
      this.dpr = Math.min(global.devicePixelRatio || 1, 2);

      this.bokehOrbs = [];
      this.stars = [];
      this.hearts = [];
      this.sparks = [];
      this.rockets = [];
      this.lanterns = [];

      this.lastTime = 0;
      this.lastCursorTrail = 0;
      this.fireworkShowRemaining = 0;
      this.fireworkTimer = 0;

      this.resize();
      this.seedAmbient();
      this.bindEvents();

      if (!REDUCED_MOTION) {
        this.rafId = global.requestAnimationFrame((t) => this.loop(t));
      } else {
        this.renderStaticFrame();
      }
    }

    resize() {
      this.width = global.innerWidth;
      this.height = global.innerHeight;
      this.dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    seedAmbient() {
      const areaFactor = Math.min(1.4, Math.max(0.55, (this.width * this.height) / (1440 * 900)));

      // 1. Dreamy out-of-focus cinematic bokeh
      const bokehCount = Math.round(16 * areaFactor);
      this.bokehOrbs = Array.from({ length: bokehCount }, () => ({
        x: rand(0, this.width),
        y: rand(0, this.height),
        r: rand(28, 92),
        vy: rand(-0.18, -0.06),
        vx: rand(-0.08, 0.08),
        alpha: rand(0.05, 0.16),
        phase: rand(0, Math.PI * 2),
        colorBase: Math.random() > 0.42 ? pick(COLORS.gold) : pick(COLORS.rose)
      }));

      // 2. Subtle twinkling stars & floating gold dust motes
      const starCount = Math.round(68 * areaFactor);
      this.stars = Array.from({ length: starCount }, () => ({
        x: rand(0, this.width),
        y: rand(0, this.height),
        r: rand(0.8, 2.4),
        vy: rand(-0.22, -0.04),
        vx: rand(-0.05, 0.05),
        alpha: rand(0.25, 0.88),
        twinkleSpeed: rand(0.8, 2.4),
        phase: rand(0, Math.PI * 2),
        isDiamond: Math.random() > 0.78,
        colorBase: Math.random() > 0.3 ? pick(COLORS.gold) : pick(COLORS.rose)
      }));

      // 3. Soft glowing floating hearts
      const heartCount = Math.round(15 * areaFactor);
      this.hearts = Array.from({ length: heartCount }, () => this.createFloatingHeart(true));
    }

    createFloatingHeart(randomY = false) {
      return {
        x: rand(0, this.width),
        y: randomY ? rand(0, this.height) : this.height + rand(20, 90),
        size: rand(5.5, 13.5),
        vy: rand(-0.55, -0.22),
        swayAmp: rand(12, 34),
        swaySpeed: rand(0.4, 1.1),
        phase: rand(0, Math.PI * 2),
        alpha: rand(0.14, 0.38),
        colorBase: Math.random() > 0.45 ? pick(COLORS.rose) : pick(COLORS.gold)
      };
    }

    bindEvents() {
      let resizeDebounce;
      global.addEventListener('resize', () => {
        clearTimeout(resizeDebounce);
        resizeDebounce = setTimeout(() => {
          this.resize();
          if (REDUCED_MOTION) this.renderStaticFrame();
        }, 120);
      });

      if (!REDUCED_MOTION && global.matchMedia && global.matchMedia('(pointer: fine)').matches) {
        global.addEventListener('mousemove', (e) => {
          const now = performance.now();
          if (now - this.lastCursorTrail < 42) return;
          this.lastCursorTrail = now;
          this.sparks.push({
            x: e.clientX + rand(-4, 4),
            y: e.clientY + rand(-4, 4),
            vx: rand(-0.25, 0.25),
            vy: rand(-0.55, -0.15),
            r: rand(1.1, 2.3),
            life: 1,
            decay: rand(0.018, 0.032),
            gravity: 0.004,
            isHeart: false,
            colorBase: Math.random() > 0.4 ? pick(COLORS.gold) : pick(COLORS.rose)
          });
        });
      }
    }

    burstAt(x, y, options = {}) {
      if (REDUCED_MOTION) return;
      const count = options.count || 28;
      const includeHearts = options.includeHearts !== false;

      for (let i = 0; i < count; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(0.9, options.spread || 4.8);
        const isHeart = includeHearts && i % 5 === 0;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          r: isHeart ? rand(5, 8.5) : rand(1.4, 3.2),
          life: 1,
          decay: rand(0.012, 0.024),
          gravity: 0.038,
          isHeart,
          colorBase: Math.random() > 0.35 ? pick(COLORS.gold) : pick(COLORS.rose)
        });
      }
    }

    launchLantern(wishText = '') {
      const startX = rand(this.width * 0.22, this.width * 0.78);
      this.lanterns.push({
        x: startX,
        y: this.height + 40,
        vy: rand(-1.25, -0.85),
        swayPhase: rand(0, Math.PI * 2),
        swaySpeed: rand(0.6, 1.0),
        scale: rand(0.88, 1.15),
        flickerPhase: rand(0, Math.PI * 2),
        wish: wishText ? wishText.slice(0, 48) : '',
        alpha: 0
      });
    }

    launchFireworkRocket(targetX = null, targetY = null) {
      if (REDUCED_MOTION) return;
      const x = targetX !== null ? targetX : rand(this.width * 0.14, this.width * 0.86);
      const peakY = targetY !== null ? targetY : rand(this.height * 0.14, this.height * 0.44);
      this.rockets.push({
        x,
        y: this.height + 10,
        vx: rand(-0.8, 0.8),
        vy: -Math.sqrt(Math.max(40, (this.height - peakY) * 0.21)),
        peakY,
        colorBase: Math.random() > 0.42 ? pick(COLORS.gold) : pick(COLORS.rose)
      });
    }

    startFireworkShow(totalRockets = 14) {
      if (REDUCED_MOTION) return;
      this.fireworkShowRemaining += totalRockets;
      this.launchFireworkRocket();
    }

    explodeRocket(rocket) {
      const sparkCount = 62;
      const isHeartBurst = Math.random() > 0.65;

      for (let i = 0; i < sparkCount; i++) {
        let vx;
        let vy;

        if (isHeartBurst) {
          const t = (i / sparkCount) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const scale = rand(0.22, 0.28);
          vx = hx * scale;
          vy = hy * scale;
        } else {
          const angle = rand(0, Math.PI * 2);
          const speed = rand(1.4, 5.6);
          vx = Math.cos(angle) * speed;
          vy = Math.sin(angle) * speed;
        }

        this.sparks.push({
          x: rocket.x,
          y: rocket.y,
          vx,
          vy,
          r: rand(1.6, 3.1),
          life: 1,
          decay: rand(0.01, 0.018),
          gravity: 0.045,
          isHeart: false,
          colorBase: Math.random() > 0.25 ? rocket.colorBase : pick(COLORS.gold)
        });
      }
    }

    renderStaticFrame() {
      this.ctx.clearRect(0, 0, this.width, this.height);
      this.drawBokeh(0);
      this.drawStars(0);
    }

    loop(timestamp) {
      const dt = Math.min(0.05, (timestamp - (this.lastTime || timestamp)) / 1000);
      this.lastTime = timestamp;
      const t = timestamp * 0.001;

      this.ctx.clearRect(0, 0, this.width, this.height);

      this.updateAndDrawBokeh(t);
      this.updateAndDrawStars(t);
      this.updateAndDrawHearts(t);
      this.updateAndDrawLanterns(t);
      this.updateAndDrawRockets(dt);
      this.updateAndDrawSparks();

      this.rafId = global.requestAnimationFrame((next) => this.loop(next));
    }

    drawBokeh(t) {
      const ctx = this.ctx;
      for (const orb of this.bokehOrbs) {
        const pulse = 0.72 + 0.28 * Math.sin(t * 0.65 + orb.phase);
        const a = orb.alpha * pulse;
        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        grad.addColorStop(0, `${orb.colorBase}${a.toFixed(3)})`);
        grad.addColorStop(0.55, `${orb.colorBase}${(a * 0.45).toFixed(3)})`);
        grad.addColorStop(1, `${orb.colorBase}0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    updateAndDrawBokeh(t) {
      for (const orb of this.bokehOrbs) {
        orb.x += orb.vx;
        orb.y += orb.vy;
        if (orb.y < -orb.r) orb.y = this.height + orb.r;
        if (orb.x < -orb.r) orb.x = this.width + orb.r;
        if (orb.x > this.width + orb.r) orb.x = -orb.r;
      }
      this.drawBokeh(t);
    }

    drawStars(t) {
      const ctx = this.ctx;
      for (const s of this.stars) {
        const twinkle = 0.45 + 0.55 * Math.sin(t * s.twinkleSpeed + s.phase);
        const a = s.alpha * twinkle;
        ctx.fillStyle = `${s.colorBase}${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.isDiamond && twinkle > 0.75) {
          ctx.strokeStyle = `${s.colorBase}${(a * 0.55).toFixed(3)})`;
          ctx.lineWidth = 0.75;
          const arm = s.r * 3.1;
          ctx.beginPath();
          ctx.moveTo(s.x - arm, s.y);
          ctx.lineTo(s.x + arm, s.y);
          ctx.moveTo(s.x, s.y - arm);
          ctx.lineTo(s.x, s.y + arm);
          ctx.stroke();
        }
      }
    }

    updateAndDrawStars(t) {
      for (const s of this.stars) {
        s.x += s.vx;
        s.y += s.vy;
        if (s.y < -8) {
          s.y = this.height + 8;
          s.x = rand(0, this.width);
        }
      }
      this.drawStars(t);
    }

    updateAndDrawHearts(t) {
      const ctx = this.ctx;
      for (let i = 0; i < this.hearts.length; i++) {
        const h = this.hearts[i];
        h.y += h.vy;
        const x = h.x + Math.sin(t * h.swaySpeed + h.phase) * h.swayAmp;

        if (h.y < -30) {
          this.hearts[i] = this.createFloatingHeart(false);
          continue;
        }

        const fadeEdge = Math.min(1, h.y / 140) * Math.min(1, (this.height - h.y + 40) / 140);
        const a = h.alpha * Math.max(0.1, fadeEdge);

        ctx.save();
        ctx.shadowColor = `${h.colorBase}0.55)`;
        ctx.shadowBlur = 12;
        ctx.fillStyle = `${h.colorBase}${a.toFixed(3)})`;
        drawHeartPath(ctx, x, h.y, h.size);
        ctx.fill();
        ctx.restore();
      }
    }

    updateAndDrawLanterns(t) {
      const ctx = this.ctx;
      for (let i = this.lanterns.length - 1; i >= 0; i--) {
        const l = this.lanterns[i];
        l.y += l.vy;
        l.alpha = Math.min(1, l.alpha + 0.02);
        const x = l.x + Math.sin(t * l.swaySpeed + l.swayPhase) * 24;
        const flicker = 0.88 + 0.12 * Math.sin(t * 7.5 + l.flickerPhase);

        if (l.y < -120) {
          this.lanterns.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(x, l.y);
        ctx.scale(l.scale, l.scale);
        ctx.globalAlpha = l.alpha * (l.y < 140 ? Math.max(0, l.y / 140) : 1);

        // Outer ambient lantern aura
        const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 56 * flicker);
        aura.addColorStop(0, 'rgba(255, 224, 150, 0.55)');
        aura.addColorStop(0.5, 'rgba(235, 138, 86, 0.22)');
        aura.addColorStop(1, 'rgba(235, 138, 86, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, 56 * flicker, 0, Math.PI * 2);
        ctx.fill();

        // Paper lantern silhouette
        const bodyGrad = ctx.createLinearGradient(0, -24, 0, 20);
        bodyGrad.addColorStop(0, '#ffdca0');
        bodyGrad.addColorStop(0.55, '#f29f61');
        bodyGrad.addColorStop(1, '#a93b3b');

        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.moveTo(-12, -22);
        ctx.quadraticCurveTo(-20, -2, -11, 18);
        ctx.lineTo(11, 18);
        ctx.quadraticCurveTo(20, -2, 12, -22);
        ctx.closePath();
        ctx.fill();

        // Glowing flame core
        ctx.fillStyle = 'rgba(255, 248, 220, 0.95)';
        ctx.beginPath();
        ctx.arc(0, 12, 4.2 * flicker, 0, Math.PI * 2);
        ctx.fill();

        // Wish text gently glowing beneath lantern
        if (l.wish) {
          ctx.font = 'italic 500 13px "Cormorant Garamond", Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(255, 238, 205, 0.9)';
          ctx.fillText(l.wish, 0, 38);
        }

        ctx.restore();
      }
    }

    updateAndDrawRockets(dt) {
      if (this.fireworkShowRemaining > 0) {
        this.fireworkTimer -= dt;
        if (this.fireworkTimer <= 0) {
          this.launchFireworkRocket();
          this.fireworkShowRemaining--;
          this.fireworkTimer = rand(0.24, 0.52);
        }
      }

      const ctx = this.ctx;
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.105;

        // Tail glitter
        this.sparks.push({
          x: r.x + rand(-1.5, 1.5),
          y: r.y + 4,
          vx: rand(-0.3, 0.3),
          vy: rand(0.4, 1.2),
          r: rand(1.1, 2.0),
          life: 0.75,
          decay: 0.045,
          gravity: 0.02,
          isHeart: false,
          colorBase: pick(COLORS.gold)
        });

        ctx.fillStyle = '#fff3d2';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
        ctx.fill();

        if (r.vy >= -0.8 || r.y <= r.peakY) {
          this.explodeRocket(r);
          this.rockets.splice(i, 1);
        }
      }
    }

    updateAndDrawSparks() {
      const ctx = this.ctx;
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.985;
        p.life -= p.decay;

        if (p.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }

        const alpha = Math.max(0, p.life);
        ctx.fillStyle = `${p.colorBase}${alpha.toFixed(3)})`;

        if (p.isHeart) {
          ctx.save();
          drawHeartPath(ctx, p.x, p.y, p.r * (0.7 + 0.3 * alpha));
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  global.CinemaCanvas = new CinemaCanvasEngine('cinema-canvas');
})(window);

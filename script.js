/**
 * ============================================================================
 * ONAM BLOOM — The Living Flower Mandala
 * 
 * An original procedural generative animated digital Pookalam created for a
 * national-level creative coding competition.
 * 
 * Technologies: HTML5 Canvas, Vanilla ES6+ JavaScript, Web Audio API
 * Author: Pair Programming Creative Technologist
 * ============================================================================
 */

(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // COLOR PALETTE CONSTANTS (Traditional Kerala & Festival Inspired)
  // --------------------------------------------------------------------------
  const PALETTE = {
    // Primary Kerala Flower Colors
    marigoldYellow: '#FFB300',
    turmericGold: '#FFC107',
    amberGold: '#FFA000',
    vermilionOrange: '#FF5722',
    deepOrange: '#E64A19',
    crimsonRed: '#D32F2F',
    deepRed: '#B71C1C',
    rubyRose: '#C2185B',
    jasmineWhite: '#FFFFF0',
    creamWhite: '#FFFDE7',
    freshGreen: '#4CAF50',
    forestGreen: '#2E7D32',
    deepGreen: '#1B5E20',
    lotusPink: '#F48FB1',
    vibrantPink: '#EC407A',
    magenta: '#AD1457',
    
    // Ambient & Highlights
    goldGlow: '#FFE082',
    pureGold: '#FFD700',
    sparkleWhite: '#FFFFFF',
    shadowColor: 'rgba(10, 4, 2, 0.45)'
  };

  // --------------------------------------------------------------------------
  // EASING & MATH UTILITIES
  // --------------------------------------------------------------------------
  const MathUtils = {
    clamp(val, min, max) {
      return Math.max(min, Math.min(max, val));
    },
    
    lerp(a, b, t) {
      return a + (b - a) * t;
    },

    // Smooth cubic ease out
    easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    },

    // Elastic back overshoot for organic blooming unfurling
    easeOutBack(t) {
      const c1 = 1.4;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },

    // Smoothstep interpolation
    smoothstep(min, max, value) {
      const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
      return x * x * (3 - 2 * x);
    },

    // Deterministic pseudo-random based on seed index
    hash(i) {
      let x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      return x - Math.floor(x);
    }
  };

  // --------------------------------------------------------------------------
  // WEB AUDIO ENGINE (Procedural Meditative Drone & Temple Bell)
  // --------------------------------------------------------------------------
  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.isPlaying = false;
      this.masterGain = null;
      this.droneOscillators = [];
    }

    init() {
      if (this.ctx) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      } catch (e) {
        console.warn('Web Audio API not supported in this browser.', e);
      }
    }

    toggle() {
      this.init();
      if (!this.ctx) return false;

      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }

      if (this.isPlaying) {
        this.stopDrone();
        this.isPlaying = false;
      } else {
        this.startDrone();
        this.isPlaying = true;
      }
      return this.isPlaying;
    }

    startDrone() {
      if (!this.ctx) return;
      const baseFreq = 138.59; // C#3 root (traditional meditative pitch)
      const harmonics = [1, 1.5, 2, 2.66, 3]; // Root, 5th, Octave, 4th, 12th

      this.droneOscillators = harmonics.map((h, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = i === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(baseFreq * h, this.ctx.currentTime);

        // Lowpass warm festival resonance
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(450 + i * 120, this.ctx.currentTime);

        const targetVol = 0.08 / (i + 1);
        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(targetVol, this.ctx.currentTime + 3.0);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        osc.start();

        return { osc, gain };
      });
    }

    stopDrone() {
      if (!this.ctx || !this.droneOscillators.length) return;
      const now = this.ctx.currentTime;
      this.droneOscillators.forEach(({ osc, gain }) => {
        gain.gain.linearRampToValueAtTime(0.001, now + 1.5);
        setTimeout(() => {
          try { osc.stop(); osc.disconnect(); } catch (e) {}
        }, 1600);
      });
      this.droneOscillators = [];
    }

    playChime(freq = 880) {
      if (!this.ctx || !this.isPlaying) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.98, now + 1.2);

        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 2.1);
      } catch (e) {}
    }
  }

  // --------------------------------------------------------------------------
  // PARTICLE & AMBIENT CLASSES
  // --------------------------------------------------------------------------

  // 1. Golden Pollen Particles (Orbiting Center)
  class PollenParticle {
    constructor(maxRadius) {
      this.maxR = maxRadius;
      this.reset(true);
    }

    reset(initial = false) {
      this.angle = Math.random() * Math.PI * 2;
      this.distance = initial ? Math.random() * this.maxR * 0.45 : Math.random() * this.maxR * 0.15;
      this.orbitSpeed = (Math.random() * 0.008 + 0.002) * (Math.random() > 0.5 ? 1 : -1);
      this.radialSpeed = Math.random() * 0.18 + 0.05;
      this.size = Math.random() * 2.2 + 1.0;
      this.alpha = Math.random() * 0.7 + 0.3;
      this.fadeSpeed = Math.random() * 0.015 + 0.005;
      this.fadeIn = true;
      this.color = Math.random() > 0.3 ? PALETTE.pureGold : PALETTE.goldGlow;
      this.sparklePhase = Math.random() * Math.PI * 2;
    }

    update(dt, mouseDist, mouseAngle) {
      this.angle += this.orbitSpeed;
      this.distance += this.radialSpeed;
      this.sparklePhase += 0.08;

      // Alpha pulsing & lifetime
      if (this.fadeIn) {
        this.alpha += this.fadeSpeed;
        if (this.alpha >= 0.95) this.fadeIn = false;
      } else {
        this.alpha -= this.fadeSpeed * 0.75;
        if (this.alpha <= 0.05 || this.distance > this.maxR * 0.48) {
          this.reset(false);
        }
      }

      // Mouse repulsion physics
      if (mouseDist < 160) {
        const push = (1 - mouseDist / 160) * 1.5;
        this.distance += push;
      }
    }

    draw(ctx, centerX, centerY) {
      const x = centerX + Math.cos(this.angle) * this.distance;
      const y = centerY + Math.sin(this.angle) * this.distance;
      const currentSize = this.size * (1 + Math.sin(this.sparklePhase) * 0.25);

      ctx.save();
      ctx.globalAlpha = MathUtils.clamp(this.alpha, 0, 1);
      ctx.fillStyle = this.color;
      ctx.shadowColor = PALETTE.goldGlow;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0.5, currentSize), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 2. Floating Wind-Drifting Petals (Outside the Pookalam)
  class FloatingPetal {
    constructor(canvasWidth, canvasHeight) {
      this.w = canvasWidth;
      this.h = canvasHeight;
      this.reset(true);
    }

    reset(initial = false) {
      this.x = initial ? Math.random() * this.w : (Math.random() > 0.5 ? -40 : this.w + 40);
      this.y = Math.random() * this.h;
      this.vx = (Math.random() * 0.8 + 0.3) * (Math.random() > 0.3 ? 1 : -1);
      this.vy = Math.random() * 0.6 + 0.2;
      this.rotation = Math.random() * Math.PI * 2;
      this.vRot = (Math.random() * 0.02 - 0.01);
      this.scale = Math.random() * 0.5 + 0.6;
      this.wobble = Math.random() * Math.PI * 2;
      this.wobbleSpeed = Math.random() * 0.04 + 0.02;
      this.alpha = Math.random() * 0.4 + 0.45;
      
      const colors = [
        { c1: PALETTE.marigoldYellow, c2: PALETTE.turmericGold },
        { c1: PALETTE.vermilionOrange, c2: PALETTE.marigoldYellow },
        { c1: PALETTE.jasmineWhite, c2: PALETTE.creamWhite },
        { c1: PALETTE.lotusPink, c2: PALETTE.rubyRose }
      ];
      this.colorPair = colors[Math.floor(Math.random() * colors.length)];
    }

    update(width, height) {
      this.w = width;
      this.h = height;
      this.x += this.vx + Math.sin(this.wobble) * 0.4;
      this.y += this.vy;
      this.rotation += this.vRot;
      this.wobble += this.wobbleSpeed;

      // Wrap around screen boundaries smoothly
      if (this.y > this.h + 50) this.y = -50;
      if (this.x > this.w + 60) this.x = -60;
      if (this.x < -60) this.x = this.w + 60;
    }

    draw(ctx) {
      const tumbleScaleY = Math.sin(this.wobble); // 3D-like rocking
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.scale(this.scale, this.scale * Math.abs(tumbleScaleY) * 0.8 + 0.2);
      ctx.globalAlpha = this.alpha;

      const grad = ctx.createLinearGradient(0, -16, 0, 16);
      grad.addColorStop(0, this.colorPair.c1);
      grad.addColorStop(1, this.colorPair.c2);

      ctx.fillStyle = grad;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
      ctx.shadowBlur = 6;
      
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.bezierCurveTo(12, -10, 14, 10, 0, 18);
      ctx.bezierCurveTo(-14, 10, -12, -10, 0, -18);
      ctx.fill();

      // Delicate central vein
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(0, 14);
      ctx.stroke();

      ctx.restore();
    }
  }

  // 3. Dynamic Click Burst Particles (Golden Fireworks on Click)
  class BurstParticle {
    constructor() {
      this.active = false;
      this.x = 0;
      this.y = 0;
      this.vx = 0;
      this.vy = 0;
      this.size = 0;
      this.alpha = 0;
      this.color = PALETTE.pureGold;
      this.decay = 0.02;
    }

    spawn(x, y, color) {
      this.active = true;
      this.x = x;
      this.y = y;
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 7.5 + 2.0;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.size = Math.random() * 3.5 + 1.5;
      this.alpha = 1.0;
      this.color = color || (Math.random() > 0.4 ? PALETTE.pureGold : PALETTE.vermilionOrange);
      this.decay = Math.random() * 0.025 + 0.015;
    }

    update() {
      if (!this.active) return;
      this.x += this.vx;
      this.y += this.vy;
      this.vx *= 0.94; // Air resistance
      this.vy *= 0.94;
      this.vy += 0.08; // Subtle gravity
      this.alpha -= this.decay;
      if (this.alpha <= 0) {
        this.active = false;
      }
    }

    draw(ctx) {
      if (!this.active) return;
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.alpha);
      ctx.fillStyle = this.color;
      ctx.shadowColor = PALETTE.goldGlow;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(this.x, this.y, Math.max(0.2, this.size * this.alpha), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 4. Interactive Shockwave Ripple
  class ShockwaveRipple {
    constructor() {
      this.active = false;
      this.centerX = 0;
      this.centerY = 0;
      this.radius = 0;
      this.maxRadius = 0;
      this.speed = 0;
      this.strength = 0;
    }

    spawn(cx, cy, maxR) {
      this.active = true;
      this.centerX = cx;
      this.centerY = cy;
      this.radius = 0;
      this.maxRadius = maxR;
      this.speed = maxR * 0.035;
      this.strength = 1.0;
    }

    update() {
      if (!this.active) return;
      this.radius += this.speed;
      this.strength = 1 - (this.radius / this.maxRadius);
      if (this.radius >= this.maxRadius || this.strength <= 0) {
        this.active = false;
      }
    }

    getDisplacementAt(dist) {
      if (!this.active) return 0;
      const delta = Math.abs(dist - this.radius);
      const waveWidth = 45;
      if (delta < waveWidth) {
        const factor = Math.cos((delta / waveWidth) * (Math.PI / 2));
        return factor * this.strength * 0.12;
      }
      return 0;
    }
  }

  // --------------------------------------------------------------------------
  // PROCEDURAL FLOWER & PETAL DRAWING ENGINE
  // --------------------------------------------------------------------------
  class FlowerRenderer {
    /**
     * Radial Symmetry Transformation Runner
     */
    static drawRadial(ctx, count, rotationOffset, drawFn) {
      const step = (Math.PI * 2) / count;
      for (let i = 0; i < count; i++) {
        ctx.save();
        ctx.rotate(rotationOffset + i * step);
        drawFn(i, step);
        ctx.restore();
      }
    }

    /**
     * Layer 1: Sacred Center (Sanctum Nucleus & Diya Flame Aura)
     */
    static drawSacredCenter(ctx, radius, bloomProgress, time) {
      if (bloomProgress <= 0) return;
      ctx.save();
      const currentR = radius * MathUtils.easeOutBack(bloomProgress);

      // Deep golden background glow
      const bgGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, currentR * 1.8);
      bgGlow.addColorStop(0, 'rgba(255, 215, 0, 0.45)');
      bgGlow.addColorStop(0.4, 'rgba(255, 152, 0, 0.25)');
      bgGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bgGlow;
      ctx.beginPath();
      ctx.arc(0, 0, currentR * 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Outer delicate 16-micro-petal Thumba ring (Rotating slowly clockwise)
      ctx.save();
      ctx.rotate(time * 0.3);
      this.drawRadial(ctx, 16, 0, (i) => {
        const pGrad = ctx.createLinearGradient(0, 0, 0, -currentR * 0.95);
        pGrad.addColorStop(0, PALETTE.jasmineWhite);
        pGrad.addColorStop(0.6, PALETTE.creamWhite);
        pGrad.addColorStop(1, PALETTE.goldGlow);

        ctx.fillStyle = pGrad;
        ctx.shadowColor = PALETTE.shadowColor;
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(currentR * 0.18, -currentR * 0.4, currentR * 0.18, -currentR * 0.8, 0, -currentR * 0.95);
        ctx.bezierCurveTo(-currentR * 0.18, -currentR * 0.8, -currentR * 0.18, -currentR * 0.4, 0, 0);
        ctx.fill();
      });
      ctx.restore();

      // Inner 8-petal golden core (Rotating counter-clockwise)
      ctx.save();
      ctx.rotate(-time * 0.45);
      this.drawRadial(ctx, 8, 0, (i) => {
        const coreGrad = ctx.createLinearGradient(0, 0, 0, -currentR * 0.65);
        coreGrad.addColorStop(0, PALETTE.crimsonRed);
        coreGrad.addColorStop(0.5, PALETTE.vermilionOrange);
        coreGrad.addColorStop(1, PALETTE.marigoldYellow);

        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(currentR * 0.22, -currentR * 0.25, currentR * 0.22, -currentR * 0.55, 0, -currentR * 0.65);
        ctx.bezierCurveTo(-currentR * 0.22, -currentR * 0.55, -currentR * 0.22, -currentR * 0.25, 0, 0);
        ctx.fill();
      });
      ctx.restore();

      // Central Golden Stamen Nucleus / Diya Spark
      const stamenGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, currentR * 0.32);
      stamenGrad.addColorStop(0, '#FFFFFF');
      stamenGrad.addColorStop(0.3, PALETTE.pureGold);
      stamenGrad.addColorStop(0.8, PALETTE.amberGold);
      stamenGrad.addColorStop(1, PALETTE.vermilionOrange);

      ctx.fillStyle = stamenGrad;
      ctx.shadowColor = PALETTE.pureGold;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 0, currentR * 0.32, 0, Math.PI * 2);
      ctx.fill();

      // Micro Stamen Beaded Ring
      const beadCount = 12;
      const beadStep = (Math.PI * 2) / beadCount;
      ctx.fillStyle = PALETTE.jasmineWhite;
      for (let b = 0; b < beadCount; b++) {
        const bx = Math.cos(b * beadStep + time * 0.2) * (currentR * 0.24);
        const by = Math.sin(b * beadStep + time * 0.2) * (currentR * 0.24);
        ctx.beginPath();
        ctx.arc(bx, by, Math.max(0.8, currentR * 0.04), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    /**
     * Layer 2: Lotus Bloom (12 Grand Lotus Petals with Rich Depth Shading)
     */
    static drawLotusBloom(ctx, radius, length, bloomProgress, breathScale, time, rippleOffset) {
      if (bloomProgress <= 0) return;
      ctx.save();
      const scale = MathUtils.easeOutBack(bloomProgress) * (breathScale + rippleOffset);
      ctx.scale(scale, scale);

      const petalCount = 12;
      const rot = Math.sin(time * 0.15) * 0.025; // Gentle oscillation

      this.drawRadial(ctx, petalCount, rot, (i) => {
        const petalLen = length;
        const petalW = length * 0.42;

        // Realistic layered drop shadow
        ctx.shadowColor = 'rgba(12, 4, 2, 0.55)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 6;

        // Outer Petal Gradient: Crimson -> Vermilion -> Marigold Gold
        const lotusGrad = ctx.createLinearGradient(0, 0, 0, -petalLen);
        lotusGrad.addColorStop(0, PALETTE.deepRed);
        lotusGrad.addColorStop(0.35, PALETTE.crimsonRed);
        lotusGrad.addColorStop(0.7, PALETTE.vermilionOrange);
        lotusGrad.addColorStop(0.92, PALETTE.marigoldYellow);
        lotusGrad.addColorStop(1, PALETTE.goldGlow);

        ctx.fillStyle = lotusGrad;

        // Procedural Bézier Lotus Contour with graceful tip point
        ctx.beginPath();
        ctx.moveTo(0, -radius * 0.2);
        ctx.bezierCurveTo(petalW * 0.65, -petalLen * 0.25, petalW * 1.1, -petalLen * 0.72, 0, -petalLen);
        ctx.bezierCurveTo(-petalW * 1.1, -petalLen * 0.72, -petalW * 0.65, -petalLen * 0.25, 0, -radius * 0.2);
        ctx.closePath();
        ctx.fill();

        // Inner Petal Highlights & Shading (Adds 3D relief)
        ctx.shadowColor = 'transparent';
        const innerGrad = ctx.createLinearGradient(0, -radius * 0.3, 0, -petalLen * 0.85);
        innerGrad.addColorStop(0, 'rgba(255, 235, 59, 0.15)');
        innerGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0.4)');
        innerGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.fillStyle = innerGrad;
        ctx.beginPath();
        ctx.moveTo(0, -radius * 0.3);
        ctx.bezierCurveTo(petalW * 0.35, -petalLen * 0.3, petalW * 0.5, -petalLen * 0.7, 0, -petalLen * 0.85);
        ctx.bezierCurveTo(-petalW * 0.5, -petalLen * 0.7, -petalW * 0.35, -petalLen * 0.3, 0, -radius * 0.3);
        ctx.fill();

        // Central Petal Midrib Vein
        ctx.strokeStyle = 'rgba(255, 249, 196, 0.75)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -radius * 0.25);
        ctx.lineTo(0, -petalLen * 0.94);
        ctx.stroke();

        // Lateral delicate secondary veins
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 0.8;
        const vSteps = 4;
        for (let v = 1; v <= vSteps; v++) {
          const vy = -petalLen * (0.25 + v * 0.14);
          const vw = petalW * (0.35 + v * 0.08);
          ctx.beginPath();
          ctx.moveTo(0, vy);
          ctx.quadraticCurveTo(vw * 0.45, vy - 10, vw * 0.8, vy - 4);
          ctx.moveTo(0, vy);
          ctx.quadraticCurveTo(-vw * 0.45, vy - 10, -vw * 0.8, vy - 4);
          ctx.stroke();
        }
      });

      ctx.restore();
    }

    /**
     * Layer 3: Flower Ring (24 Multi-Petaled Flower Rosettes with Controlled Variation)
     */
    static drawFlowerRing(ctx, ringRadius, flowerRadius, bloomProgress, breathScale, time, rippleOffset) {
      if (bloomProgress <= 0) return;
      ctx.save();
      const scale = MathUtils.easeOutBack(bloomProgress) * (breathScale + rippleOffset);
      ctx.scale(scale, scale);

      const count = 24;
      const rot = -time * 0.05; // Slow counter-clockwise rotation

      // 4 Traditional Colorways
      const colorways = [
        { outer: PALETTE.creamWhite, mid: PALETTE.jasmineWhite, center: PALETTE.marigoldYellow, rim: '#E0E0E0' },
        { outer: PALETTE.turmericGold, mid: PALETTE.marigoldYellow, center: PALETTE.deepOrange, rim: '#FFA000' },
        { outer: PALETTE.vermilionOrange, mid: PALETTE.deepOrange, center: PALETTE.deepRed, rim: '#BF360C' },
        { outer: PALETTE.lotusPink, mid: PALETTE.vibrantPink, center: PALETTE.magenta, rim: '#880E4F' }
      ];

      this.drawRadial(ctx, count, rot, (i) => {
        const theme = colorways[i % colorways.length];
        // Controlled deterministic natural variations
        const jitterScale = 1.0 + (MathUtils.hash(i) - 0.5) * 0.14;
        const jitterRot = (MathUtils.hash(i * 3) - 0.5) * 0.25;
        const fR = flowerRadius * jitterScale;

        ctx.save();
        ctx.translate(0, -ringRadius);
        ctx.rotate(jitterRot);

        // Flower drop shadow
        ctx.shadowColor = PALETTE.shadowColor;
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 3;

        // 6-Petal Rosette Formation
        const petals = 6;
        for (let p = 0; p < petals; p++) {
          const pAngle = (p * Math.PI * 2) / petals;
          ctx.save();
          ctx.rotate(pAngle);

          // Outer Petal Segment
          const pGrad = ctx.createRadialGradient(0, -fR * 0.5, 0, 0, -fR * 0.5, fR * 0.6);
          pGrad.addColorStop(0, theme.mid);
          pGrad.addColorStop(0.75, theme.outer);
          pGrad.addColorStop(1, theme.rim);

          ctx.fillStyle = pGrad;
          ctx.beginPath();
          ctx.ellipse(0, -fR * 0.55, fR * 0.38, fR * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();

          // Petal edge definition
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
          ctx.lineWidth = 0.6;
          ctx.stroke();

          ctx.restore();
        }

        // Inner Rosette Layer (Offset by 30 degrees for fullness)
        for (let p = 0; p < petals; p++) {
          const pAngle = (p * Math.PI * 2) / petals + (Math.PI / petals);
          ctx.save();
          ctx.rotate(pAngle);

          ctx.fillStyle = theme.mid;
          ctx.beginPath();
          ctx.ellipse(0, -fR * 0.32, fR * 0.24, fR * 0.34, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Center Stamen Bead
        ctx.shadowBlur = 0;
        const cGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, fR * 0.28);
        cGrad.addColorStop(0, PALETTE.sparkleWhite);
        cGrad.addColorStop(0.5, theme.center);
        cGrad.addColorStop(1, PALETTE.deepRed);

        ctx.fillStyle = cGrad;
        ctx.beginPath();
        ctx.arc(0, 0, fR * 0.28, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      });

      ctx.restore();
    }

    /**
     * Layer 4: Kerala-Inspired Leaf & Vine Motif Ring
     */
    static drawKeralaLeafRing(ctx, ringRadius, leafLength, bloomProgress, breathScale, time, rippleOffset) {
      if (bloomProgress <= 0) return;
      ctx.save();
      const scale = MathUtils.easeOutBack(bloomProgress) * (breathScale + rippleOffset);
      ctx.scale(scale, scale);

      const count = 24;
      const rot = time * 0.03; // Gentle clockwise motion

      this.drawRadial(ctx, count, rot, (i) => {
        const lL = leafLength;
        const lW = leafLength * 0.36;

        ctx.save();
        ctx.translate(0, -ringRadius);

        // Draw Left & Right Symmetrical Mango/Neem Leaf Arcs
        [-1, 1].forEach((side) => {
          ctx.save();
          ctx.scale(side, 1);
          ctx.rotate(0.32);

          // Cast shadow for lush layered realism
          ctx.shadowColor = 'rgba(5, 20, 5, 0.4)';
          ctx.shadowBlur = 7;
          ctx.shadowOffsetY = 3;

          // Fresh green gradient
          const leafGrad = ctx.createLinearGradient(0, 0, lW, -lL);
          leafGrad.addColorStop(0, PALETTE.deepGreen);
          leafGrad.addColorStop(0.45, PALETTE.forestGreen);
          leafGrad.addColorStop(0.85, PALETTE.freshGreen);
          leafGrad.addColorStop(1, '#C8E6C9');

          ctx.fillStyle = leafGrad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(lW * 0.9, -lL * 0.25, lW * 0.8, -lL * 0.75, 0, -lL);
          ctx.bezierCurveTo(-lW * 0.2, -lL * 0.7, -lW * 0.1, -lL * 0.25, 0, 0);
          ctx.closePath();
          ctx.fill();

          // Leaf Midrib Vein
          ctx.shadowColor = 'transparent';
          ctx.strokeStyle = '#A5D6A7';
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(lW * 0.15, -lL * 0.5, 0, -lL);
          ctx.stroke();

          // Side lateral veinlets
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
          ctx.lineWidth = 0.6;
          for (let v = 1; v <= 3; v++) {
            const vy = -lL * (0.2 + v * 0.2);
            ctx.beginPath();
            ctx.moveTo(0, vy);
            ctx.lineTo(lW * 0.45, vy - 6);
            ctx.stroke();
          }

          ctx.restore();
        });

        // Golden Teardrop Bud Nestled at the base of the leaf pair
        const budGrad = ctx.createRadialGradient(0, -lL * 0.35, 0, 0, -lL * 0.35, lL * 0.2);
        budGrad.addColorStop(0, PALETTE.sparkleWhite);
        budGrad.addColorStop(0.4, PALETTE.pureGold);
        budGrad.addColorStop(1, PALETTE.vermilionOrange);

        ctx.fillStyle = budGrad;
        ctx.beginPath();
        ctx.moveTo(0, -lL * 0.55);
        ctx.bezierCurveTo(lL * 0.15, -lL * 0.45, lL * 0.12, -lL * 0.25, 0, -lL * 0.2);
        ctx.bezierCurveTo(-lL * 0.12, -lL * 0.25, -lL * 0.15, -lL * 0.45, 0, -lL * 0.55);
        ctx.fill();

        ctx.restore();
      });

      ctx.restore();
    }

    /**
     * Layer 5: Grand Outer Floral Petals (32 Ornate Palmettes with Scalloped Contours)
     */
    static drawOuterPalmettes(ctx, ringRadius, petalLength, bloomProgress, breathScale, time, rippleOffset) {
      if (bloomProgress <= 0) return;
      ctx.save();
      const scale = MathUtils.easeOutBack(bloomProgress) * (breathScale + rippleOffset);
      ctx.scale(scale, scale);

      const count = 32;
      const rot = Math.cos(time * 0.1) * 0.015;

      this.drawRadial(ctx, count, rot, (i) => {
        const pL = petalLength;
        const pW = petalLength * 0.38;

        ctx.save();
        ctx.translate(0, -ringRadius);

        // Deep rich drop shadow
        ctx.shadowColor = PALETTE.shadowColor;
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 5;

        // Multi-tier gradient fill: Crimson -> Vermilion -> Marigold -> Amber
        const palmetteGrad = ctx.createLinearGradient(0, 0, 0, -pL);
        palmetteGrad.addColorStop(0, PALETTE.deepRed);
        palmetteGrad.addColorStop(0.3, PALETTE.crimsonRed);
        palmetteGrad.addColorStop(0.65, PALETTE.vermilionOrange);
        palmetteGrad.addColorStop(0.9, PALETTE.marigoldYellow);
        palmetteGrad.addColorStop(1, PALETTE.goldGlow);

        ctx.fillStyle = palmetteGrad;

        // Composite sculpted Palmette shape with outer notches & flared crown
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(pW * 0.6, -pL * 0.2, pW * 0.85, -pL * 0.45, pW * 0.55, -pL * 0.65);
        ctx.bezierCurveTo(pW * 0.9, -pL * 0.75, pW * 0.75, -pL * 0.92, 0, -pL);
        ctx.bezierCurveTo(-pW * 0.75, -pL * 0.92, -pW * 0.9, -pL * 0.75, -pW * 0.55, -pL * 0.65);
        ctx.bezierCurveTo(-pW * 0.85, -pL * 0.45, -pW * 0.6, -pL * 0.2, 0, 0);
        ctx.closePath();
        ctx.fill();

        // Perimeter micro-pollen bead chain
        ctx.shadowColor = 'transparent';
        const beadCount = 9;
        ctx.fillStyle = PALETTE.jasmineWhite;
        for (let b = 1; b <= beadCount; b++) {
          const t = b / (beadCount + 1);
          const by = -pL * t;
          const bx = Math.sin(t * Math.PI) * (pW * 0.52);
          
          ctx.beginPath();
          ctx.arc(bx, by, Math.max(0.6, pL * 0.016), 0, Math.PI * 2);
          ctx.arc(-bx, by, Math.max(0.6, pL * 0.016), 0, Math.PI * 2);
          ctx.fill();
        }

        // Embedded Golden Floret Medallion in petal core
        const mGrad = ctx.createRadialGradient(0, -pL * 0.45, 0, 0, -pL * 0.45, pL * 0.16);
        mGrad.addColorStop(0, PALETTE.sparkleWhite);
        mGrad.addColorStop(0.5, PALETTE.pureGold);
        mGrad.addColorStop(1, PALETTE.deepOrange);

        ctx.fillStyle = mGrad;
        ctx.beginPath();
        ctx.arc(0, -pL * 0.45, pL * 0.16, 0, Math.PI * 2);
        ctx.fill();

        // Central Spine Highlight
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -pL * 0.15);
        ctx.lineTo(0, -pL * 0.95);
        ctx.stroke();

        ctx.restore();
      });

      ctx.restore();
    }

    /**
     * Layer 6: Grand Floral Garland Border (Continuous Woven Floral Perimeter)
     */
    static drawGarlandBorder(ctx, borderRadius, thickness, bloomProgress, breathScale, time, rippleOffset) {
      if (bloomProgress <= 0) return;
      ctx.save();
      const scale = MathUtils.easeOutBack(bloomProgress) * (breathScale + rippleOffset);
      ctx.scale(scale, scale);

      const segmentCount = 96; // Dense procedural flower and petal elements
      const colorSequence = [
        PALETTE.jasmineWhite,
        PALETTE.turmericGold,
        PALETTE.marigoldYellow,
        PALETTE.vermilionOrange,
        PALETTE.deepRed,
        PALETTE.forestGreen
      ];

      // Outer boundary dark framing ring
      ctx.strokeStyle = 'rgba(18, 7, 4, 0.4)';
      ctx.lineWidth = thickness * 1.15;
      ctx.beginPath();
      ctx.arc(0, 0, borderRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Garland Petal Chain (Woven overlapping elements)
      this.drawRadial(ctx, segmentCount, 0, (i) => {
        const color = colorSequence[i % colorSequence.length];
        const nextColor = colorSequence[(i + 1) % colorSequence.length];
        const wave = Math.sin(i * 0.5 + time * 0.4) * (thickness * 0.15);
        const y = -borderRadius + wave;
        const petalW = thickness * 0.6;
        const petalH = thickness * 0.85;

        ctx.save();
        ctx.translate(0, y);
        ctx.rotate(0.25); // Angular woven lay

        // Petal Gradient
        const pGrad = ctx.createLinearGradient(0, -petalH * 0.5, 0, petalH * 0.5);
        pGrad.addColorStop(0, PALETTE.sparkleWhite);
        pGrad.addColorStop(0.3, color);
        pGrad.addColorStop(1, nextColor);

        ctx.fillStyle = pGrad;
        ctx.shadowColor = PALETTE.shadowColor;
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.ellipse(0, 0, petalW * 0.48, petalH * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Edge highlight
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 0.6;
        ctx.stroke();

        ctx.restore();
      });

      // Outer Scalloped Lace Edge
      const scallopCount = 48;
      ctx.fillStyle = PALETTE.jasmineWhite;
      ctx.shadowColor = PALETTE.goldGlow;
      ctx.shadowBlur = 6;
      this.drawRadial(ctx, scallopCount, 0, (i) => {
        ctx.beginPath();
        ctx.arc(0, -borderRadius - thickness * 0.42, thickness * 0.14, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();
    }

    /**
     * Atmospheric Festival Light Sweep (Golden Sheen Wave)
     */
    static drawLightSweep(ctx, maxRadius, sweepProgress) {
      if (sweepProgress <= 0 || sweepProgress >= 1) return;
      ctx.save();
      const sweepPos = MathUtils.lerp(-maxRadius * 1.5, maxRadius * 1.5, sweepProgress);
      const sweepWidth = maxRadius * 0.65;

      const grad = ctx.createLinearGradient(
        sweepPos - sweepWidth, sweepPos - sweepWidth,
        sweepPos + sweepWidth, sweepPos + sweepWidth
      );
      grad.addColorStop(0, 'rgba(255, 215, 0, 0)');
      grad.addColorStop(0.5, 'rgba(255, 235, 59, 0.12)');
      grad.addColorStop(1, 'rgba(255, 215, 0, 0)');

      ctx.fillStyle = grad;
      ctx.globalCompositeOperation = 'screen';
      ctx.beginPath();
      ctx.arc(0, 0, maxRadius * 1.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // MAIN APPLICATION ORCHESTRATOR
  // --------------------------------------------------------------------------
  class PookalamApp {
    constructor() {
      this.canvas = document.getElementById('pookalamCanvas');
      this.ctx = this.canvas.getContext('2d', { alpha: false });
      
      // Systems & State
      this.audio = new AudioEngine();
      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.centerX = 0;
      this.centerY = 0;
      this.maxRadius = 0;

      // Animation Timeline
      this.startTime = performance.now();
      this.lastTime = performance.now();
      this.elapsed = 0;
      this.bloomTime = 0;
      this.isBlooming = true;
      this.bloomDuration = 8.5; // Seconds for full grand unfurl
      this.titleShown = false;

      // Mouse & Interactive Physics
      this.mouse = { x: -1000, y: -1000, active: false, targetDist: 9999, angle: 0 };
      this.lightSweepTimer = 0;
      this.lightSweepDuration = 2.4;
      this.lightSweepInterval = 7.5; // Frequency of festival light sweeps

      // Pre-allocated Particle & Entity Pools
      this.pollenParticles = [];
      this.floatingPetals = [];
      this.burstParticles = [];
      this.ripples = [];

      // UI Elements
      this.btnSound = document.getElementById('btnSound');
      this.btnReplay = document.getElementById('btnReplay');
      this.btnSnapshot = document.getElementById('btnSnapshot');
      this.btnFullscreen = document.getElementById('btnFullscreen');
      this.interactionHint = document.getElementById('interactionHint');
      this.completionTitle = document.getElementById('completionTitle');

      this.init();
    }

    init() {
      this.setupCanvas();
      this.initEntities();
      this.bindEvents();
      
      // Start Render Loop
      requestAnimationFrame(this.render.bind(this));
    }

    setupCanvas() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2.5); // Cap for optimal 4K 60FPS
      this.width = window.innerWidth;
      this.height = window.innerHeight;

      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;

      this.ctx.scale(this.dpr, this.dpr);

      this.centerX = this.width / 2;
      this.centerY = this.height / 2;
      // Fit comfortably with breathing room on all screen ratios
      this.maxRadius = Math.min(this.width, this.height) * 0.43;
    }

    initEntities() {
      // 1. Pollen Particles Pool (80 particles)
      this.pollenParticles = [];
      for (let i = 0; i < 80; i++) {
        this.pollenParticles.push(new PollenParticle(this.maxRadius));
      }

      // 2. Floating Wind-Drifting Petals (32 petals)
      this.floatingPetals = [];
      for (let i = 0; i < 32; i++) {
        this.floatingPetals.push(new FloatingPetal(this.width, this.height));
      }

      // 3. Dynamic Click Burst Particles (Pre-allocated pool of 60)
      this.burstParticles = [];
      for (let i = 0; i < 60; i++) {
        this.burstParticles.push(new BurstParticle());
      }

      // 4. Shockwave Ripples (Pool of 4)
      this.ripples = [];
      for (let i = 0; i < 4; i++) {
        this.ripples.push(new ShockwaveRipple());
      }
    }

    bindEvents() {
      window.addEventListener('resize', () => {
        this.setupCanvas();
      });

      // Mouse & Touch Tracking
      const handlePointerMove = (e) => {
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        
        this.mouse.x = clientX;
        this.mouse.y = clientY;
        this.mouse.active = true;

        const dx = this.mouse.x - this.centerX;
        const dy = this.mouse.y - this.centerY;
        this.mouse.targetDist = Math.sqrt(dx * dx + dy * dy);
        this.mouse.angle = Math.atan2(dy, dx);

        // Dismiss interaction hint on first genuine interaction
        if (this.interactionHint && !this.interactionHint.classList.contains('fade-out')) {
          this.interactionHint.classList.add('fade-out');
        }
      };

      window.addEventListener('mousemove', handlePointerMove);
      window.addEventListener('touchmove', handlePointerMove, { passive: true });

      // Click / Tap Interactions
      const handlePointerDown = (e) => {
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        this.triggerInteraction(clientX, clientY);
      };

      this.canvas.addEventListener('click', handlePointerDown);
      this.canvas.addEventListener('touchstart', handlePointerDown, { passive: true });

      // Action Button: Sound Toggle
      if (this.btnSound) {
        this.btnSound.addEventListener('click', () => {
          const active = this.audio.toggle();
          this.btnSound.classList.toggle('active', active);
        });
      }

      // Action Button: Replay Bloom
      if (this.btnReplay) {
        this.btnReplay.addEventListener('click', () => {
          this.replayBloom();
        });
      }

      // Action Button: Snapshot High-Res PNG
      if (this.btnSnapshot) {
        this.btnSnapshot.addEventListener('click', () => {
          this.saveSnapshot();
        });
      }

      // Action Button: Fullscreen Toggle
      if (this.btnFullscreen) {
        this.btnFullscreen.addEventListener('click', () => {
          this.toggleFullscreen();
        });
      }
    }

    triggerInteraction(x, y) {
      // 1. Spawn Golden Burst Sparks
      const burstCount = 35;
      let spawned = 0;
      for (let p of this.burstParticles) {
        if (!p.active) {
          p.spawn(x, y);
          spawned++;
          if (spawned >= burstCount) break;
        }
      }

      // 2. Trigger Outward Shockwave Ripple
      for (let r of this.ripples) {
        if (!r.active) {
          r.spawn(this.centerX, this.centerY, this.maxRadius * 1.15);
          break;
        }
      }

      // 3. Audio Chime
      this.audio.playChime(1100 + Math.random() * 400);

      // Dismiss hint
      if (this.interactionHint && !this.interactionHint.classList.contains('fade-out')) {
        this.interactionHint.classList.add('fade-out');
      }
    }

    replayBloom() {
      this.startTime = performance.now();
      this.bloomTime = 0;
      this.isBlooming = true;
      this.titleShown = false;
      if (this.completionTitle) {
        this.completionTitle.classList.remove('visible');
      }
      this.audio.playChime(784); // G5 chime
    }

    saveSnapshot() {
      try {
        const link = document.createElement('a');
        link.download = `ONAM_BLOOM_Pookalam_${Date.now()}.png`;
        link.href = this.canvas.toDataURL('image/png', 1.0);
        link.click();
      } catch (e) {
        console.error('Snapshot capture error', e);
      }
    }

    toggleFullscreen() {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
        this.btnFullscreen.querySelector('.fs-enter')?.classList.add('hide');
        this.btnFullscreen.querySelector('.fs-exit')?.classList.remove('hide');
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
          this.btnFullscreen.querySelector('.fs-enter')?.classList.remove('hide');
          this.btnFullscreen.querySelector('.fs-exit')?.classList.add('hide');
        }
      }
    }

    /**
     * Main Animation & Render Loop (Target: 60 FPS)
     */
    render(now) {
      const dt = Math.min((now - this.lastTime) / 1000, 0.1);
      this.lastTime = now;
      this.elapsed = (now - this.startTime) / 1000;
      this.bloomTime += dt;

      // ----------------------------------------------------------------------
      // 1. UPDATE TIMELINE & SEQUENTIAL BLOOM PROGRESS
      // ----------------------------------------------------------------------
      // Sequential Layer Timings (0.0 to 8.5s)
      const p1 = MathUtils.clamp((this.bloomTime - 0.0) / 1.6, 0, 1);  // Sacred Center
      const p2 = MathUtils.clamp((this.bloomTime - 1.1) / 1.7, 0, 1);  // Lotus Bloom
      const p3 = MathUtils.clamp((this.bloomTime - 2.3) / 1.8, 0, 1);  // Flower Ring
      const p4 = MathUtils.clamp((this.bloomTime - 3.6) / 1.9, 0, 1);  // Leaf Motif Ring
      const p5 = MathUtils.clamp((this.bloomTime - 5.0) / 2.0, 0, 1);  // Outer Palmettes
      const p6 = MathUtils.clamp((this.bloomTime - 6.3) / 2.0, 0, 1);  // Garland Border

      // Trigger completion title when mandala completes blooming
      if (p6 >= 0.95 && !this.titleShown) {
        this.titleShown = true;
        if (this.completionTitle) {
          this.completionTitle.classList.add('visible');
        }
        this.audio.playChime(1046.5); // High C6 celebratory chime
      }

      // Harmonic Organic Petal Breathing (Phase delayed per layer)
      const breathBase = Math.sin(this.elapsed * 1.8);
      const b2 = 1.0 + breathBase * 0.018;
      const b3 = 1.0 + Math.sin(this.elapsed * 1.8 + 0.8) * 0.015;
      const b4 = 1.0 + Math.sin(this.elapsed * 1.8 + 1.6) * 0.012;
      const b5 = 1.0 + Math.sin(this.elapsed * 1.8 + 2.4) * 0.010;
      const b6 = 1.0 + Math.sin(this.elapsed * 1.8 + 3.2) * 0.008;

      // Update Shockwave Ripples
      this.ripples.forEach(r => r.update());
      const rOffset2 = this.ripples.reduce((acc, r) => acc + r.getDisplacementAt(this.maxRadius * 0.28), 0);
      const rOffset3 = this.ripples.reduce((acc, r) => acc + r.getDisplacementAt(this.maxRadius * 0.48), 0);
      const rOffset4 = this.ripples.reduce((acc, r) => acc + r.getDisplacementAt(this.maxRadius * 0.65), 0);
      const rOffset5 = this.ripples.reduce((acc, r) => acc + r.getDisplacementAt(this.maxRadius * 0.82), 0);
      const rOffset6 = this.ripples.reduce((acc, r) => acc + r.getDisplacementAt(this.maxRadius * 0.96), 0);

      // Light Sweep Cycle
      this.lightSweepTimer += dt;
      let sweepProgress = 0;
      const sweepCycle = this.lightSweepTimer % this.lightSweepInterval;
      if (sweepCycle < this.lightSweepDuration) {
        sweepProgress = sweepCycle / this.lightSweepDuration;
      }

      // Update Particles
      this.pollenParticles.forEach(p => p.update(dt, this.mouse.targetDist, this.mouse.angle));
      this.floatingPetals.forEach(fp => fp.update(this.width, this.height));
      this.burstParticles.forEach(bp => bp.update());

      // ----------------------------------------------------------------------
      // 2. CLEAR & DRAW SCENE
      // ----------------------------------------------------------------------
      this.ctx.fillStyle = '#090403';
      this.ctx.fillRect(0, 0, this.width, this.height);

      // Deep Warm Temple Backdrop Glow
      const bgGlow = this.ctx.createRadialGradient(
        this.centerX, this.centerY, 0,
        this.centerX, this.centerY, this.maxRadius * 1.6
      );
      bgGlow.addColorStop(0, 'rgba(40, 16, 8, 0.95)');
      bgGlow.addColorStop(0.4, 'rgba(24, 9, 4, 0.7)');
      bgGlow.addColorStop(1, 'rgba(9, 4, 3, 0)');
      this.ctx.fillStyle = bgGlow;
      this.ctx.fillRect(0, 0, this.width, this.height);

      // Layer 7A: Floating Petals (Ambient drift behind / outside Pookalam)
      this.floatingPetals.forEach(fp => fp.draw(this.ctx));

      // ----------------------------------------------------------------------
      // 3. PROCEDURAL POOKALAM MANDALA (Render Center-Outward)
      // ----------------------------------------------------------------------
      this.ctx.save();
      this.ctx.translate(this.centerX, this.centerY);

      // Subtle mouse spotlight reaction
      if (this.mouse.active && this.mouse.targetDist < this.maxRadius * 1.2) {
        const spotFactor = 1 - (this.mouse.targetDist / (this.maxRadius * 1.2));
        const spotX = Math.cos(this.mouse.angle) * Math.min(this.mouse.targetDist * 0.3, 40);
        const spotY = Math.sin(this.mouse.angle) * Math.min(this.mouse.targetDist * 0.3, 40);
        
        const spotGrad = this.ctx.createRadialGradient(spotX, spotY, 0, spotX, spotY, this.maxRadius * 0.9);
        spotGrad.addColorStop(0, `rgba(255, 235, 59, ${0.12 * spotFactor})`);
        spotGrad.addColorStop(1, 'rgba(255, 235, 59, 0)');
        this.ctx.fillStyle = spotGrad;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, this.maxRadius * 1.05, 0, Math.PI * 2);
        this.ctx.fill();
      }

      // LAYER 6: Grand Floral Garland Border (Radius 0.88 - 0.98)
      FlowerRenderer.drawGarlandBorder(
        this.ctx,
        this.maxRadius * 0.93,
        this.maxRadius * 0.11,
        p6,
        b6,
        this.elapsed,
        rOffset6
      );

      // LAYER 5: Large Outer Floral Palmettes (32 Petals, Radius 0.72)
      FlowerRenderer.drawOuterPalmettes(
        this.ctx,
        this.maxRadius * 0.68,
        this.maxRadius * 0.26,
        p5,
        b5,
        this.elapsed,
        rOffset5
      );

      // LAYER 4: Kerala-Inspired Leaf Motif Ring (Radius 0.52)
      FlowerRenderer.drawKeralaLeafRing(
        this.ctx,
        this.maxRadius * 0.52,
        this.maxRadius * 0.17,
        p4,
        b4,
        this.elapsed,
        rOffset4
      );

      // LAYER 3: Flower Ring (24 Multi-Petal Rosettes, Radius 0.38)
      FlowerRenderer.drawFlowerRing(
        this.ctx,
        this.maxRadius * 0.38,
        this.maxRadius * 0.08,
        p3,
        b3,
        this.elapsed,
        rOffset3
      );

      // LAYER 2: Lotus Bloom (12 Grand Lotus Petals, Radius 0.18 to 0.36)
      FlowerRenderer.drawLotusBloom(
        this.ctx,
        this.maxRadius * 0.14,
        this.maxRadius * 0.27,
        p2,
        b2,
        this.elapsed,
        rOffset2
      );

      // LAYER 1: Sacred Center (Sanctum Nucleus & Diya Spark)
      FlowerRenderer.drawSacredCenter(
        this.ctx,
        this.maxRadius * 0.14,
        p1,
        this.elapsed
      );

      // Atmospheric Festival Light Sweep across flowers
      FlowerRenderer.drawLightSweep(this.ctx, this.maxRadius, sweepProgress);

      this.ctx.restore();

      // ----------------------------------------------------------------------
      // 4. PARTICLES & FOREGROUND FX
      // ----------------------------------------------------------------------
      // Golden Pollen Particles (Orbiting Center)
      this.pollenParticles.forEach(p => p.draw(this.ctx, this.centerX, this.centerY));

      // Dynamic Click Burst Particles
      this.burstParticles.forEach(bp => bp.draw(this.ctx));

      // Continue 60 FPS Loop
      requestAnimationFrame(this.render.bind(this));
    }
  }

  // --------------------------------------------------------------------------
  // LAUNCH ON DOM READY
  // --------------------------------------------------------------------------
  window.addEventListener('DOMContentLoaded', () => {
    new PookalamApp();
  });

})();

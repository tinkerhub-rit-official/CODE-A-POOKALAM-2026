/**
 * CODE-A-POOKALAM 2026
 * High Performance Digital Pookalam Engine (HTML5 Canvas 2D)
 * Pure procedural mathematics, polar geometry, particle physics & Web Audio synthesis.
 */

// Themes configuration
const THEMES = {
  traditional: {
    name: "Traditional Onam",
    outerRing: ["#5c0d11", "#8b0000", "#d32f2f"],
    petals1: ["#ff8c00", "#ffa500", "#ffd700"],
    petals2: ["#b71c1c", "#e53935", "#ffcdd2"],
    petals3: ["#f57f17", "#fbc02d", "#fff9c4"],
    petals4: ["#1b5e20", "#388e3c", "#81c784"],
    lotus: ["#ad1457", "#d81b60", "#f48fb1", "#ffffff"],
    goldTrim: "#ffd700",
    lampFlame: "#ffea00",
    lampGlow: "rgba(255, 140, 0, 0.4)",
    lampBody: ["#ffe082", "#ffd54f", "#ffb300", "#ff8f00"]
  },
  royal: {
    name: "Royal Padmanabha",
    outerRing: ["#0d1b2a", "#1b263b", "#415a77"],
    petals1: ["#ffd700", "#ffb703", "#fb8500"],
    petals2: ["#1a237e", "#283593", "#5c6bc0"],
    petals3: ["#880e4f", "#ad1457", "#ec407a"],
    petals4: ["#004d40", "#00796b", "#4db6ac"],
    lotus: ["#e65100", "#f57c00", "#ffb74d", "#ffffff"],
    goldTrim: "#ffe082",
    lampFlame: "#fff",
    lampGlow: "rgba(255, 215, 0, 0.5)",
    lampBody: ["#fff9c4", "#fff59d", "#ffd54f", "#ffa000"]
  },
  sunset: {
    name: "Sunset Saffron",
    outerRing: ["#3e1f04", "#7f2e00", "#bf360c"],
    petals1: ["#ff3d00", "#ff6e40", "#ff9e80"],
    petals2: ["#ffab00", "#ffd740", "#ffe57f"],
    petals3: ["#dd2c00", "#ff6d00", "#ffab40"],
    petals4: ["#4e342e", "#6d4c41", "#8d6e63"],
    lotus: ["#c2185b", "#e91e63", "#f06292", "#fff"],
    goldTrim: "#fff3a0",
    lampFlame: "#ffff8d",
    lampGlow: "rgba(255, 87, 34, 0.5)",
    lampBody: ["#ffe082", "#ffca28", "#ffa000", "#e65100"]
  },
  kasavu: {
    name: "Kasavu & Emerald",
    outerRing: ["#14281d", "#1e3f20", "#2d5a27"],
    petals1: ["#fefae0", "#faedcd", "#d4a373"],
    petals2: ["#2d6a4f", "#40916c", "#74c69d"],
    petals3: ["#d4af37", "#f3c053", "#fae588"],
    petals4: ["#588157", "#a3b18a", "#dad7cd"],
    lotus: ["#c59b27", "#e5be3e", "#fdf0d5", "#ffffff"],
    goldTrim: "#ffd700",
    lampFlame: "#fff",
    lampGlow: "rgba(243, 192, 83, 0.5)",
    lampBody: ["#fff8e1", "#ffecb3", "#ffe082", "#ffb300"]
  },
  enchanted: {
    name: "Enchanted Twilight",
    outerRing: ["#240046", "#3c096c", "#5a189a"],
    petals1: ["#7b2cbf", "#9d4edd", "#c77dff"],
    petals2: ["#ff007f", "#ff4d94", "#ff80bf"],
    petals3: ["#00f5d4", "#00bbf9", "#9b5de5"],
    petals4: ["#f15bb5", "#fee440", "#00f5d4"],
    lotus: ["#9c27b0", "#ba68c8", "#e1bee7", "#ffffff"],
    goldTrim: "#00f5d4",
    lampFlame: "#e0aaff",
    lampGlow: "rgba(199, 125, 255, 0.6)",
    lampBody: ["#f3e5f5", "#e1bee7", "#ce93d8", "#ab47bc"]
  }
};

// Application State
const state = {
  theme: 'traditional',
  motif: 'nilavilakku',
  symmetry: 16,
  speed: 1,
  rotating: false,
  rotationAngle: 0,
  petalsRain: true,
  bloomProgress: 1,
  isBlooming: false,
  sparkles: [],
  audioEnabled: false,
  audioCtx: null
};

// Canvas elements
const canvas = document.getElementById('pookalamCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;
const bgCanvas = document.getElementById('bgCanvas');
const bgCtx = bgCanvas ? bgCanvas.getContext('2d') : null;

// Setup background canvas resize
function resizeBgCanvas() {
  if (!bgCanvas) return;
  bgCanvas.width = window.innerWidth || document.documentElement.clientWidth || 1000;
  bgCanvas.height = window.innerHeight || document.documentElement.clientHeight || 1000;
}
window.addEventListener('resize', resizeBgCanvas);
resizeBgCanvas();

// Petals Particle System for background
const bgPetals = [];
const PETAL_COLORS = ['#ff4500', '#ffd700', '#ffffff', '#e91e63', '#ff8c00', '#76ff03'];

for (let i = 0; i < 45; i++) {
  bgPetals.push({
    x: Math.random() * (window.innerWidth || 1000),
    y: Math.random() * (window.innerHeight || 1000),
    size: 5 + Math.random() * 9,
    speedY: 0.8 + Math.random() * 1.6,
    speedX: (Math.random() - 0.5) * 1.2,
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.04,
    color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
    opacity: 0.3 + Math.random() * 0.6
  });
}

// Sparkles on user click/touch (Max limit enforced to maintain high performance)
const MAX_SPARKLES = 120;
function addSparkles(clientX, clientY) {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const canvasX = (clientX - rect.left) * scaleX;
  const canvasY = (clientY - rect.top) * scaleY;

  // Limit particle array size
  if (state.sparkles.length > MAX_SPARKLES) {
    state.sparkles.splice(0, 15);
  }

  for (let i = 0; i < 15; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 6;
    state.sparkles.push({
      x: canvasX,
      y: canvasY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 3 + Math.random() * 6,
      life: 1,
      decay: 0.018 + Math.random() * 0.02,
      color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)]
    });
  }
}

// Touch & Pointer Listeners
if (canvas) {
  canvas.addEventListener('pointerdown', (e) => {
    addSparkles(e.clientX, e.clientY);
    playChime(440 + Math.random() * 440);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (e.buttons === 1 || e.pressure > 0 || e.pointerType === 'touch') {
      addSparkles(e.clientX, e.clientY);
    }
  });
}

// Drawing Helpers
function drawPetal(targetCtx, length, width, color1, color2, strokeColor = null) {
  targetCtx.beginPath();
  targetCtx.moveTo(0, 0);
  targetCtx.bezierCurveTo(-width / 2, length * 0.35, -width / 2, length * 0.75, 0, length);
  targetCtx.bezierCurveTo(width / 2, length * 0.75, width / 2, length * 0.35, 0, 0);
  targetCtx.closePath();

  const grad = targetCtx.createLinearGradient(0, 0, 0, length);
  grad.addColorStop(0, color1);
  grad.addColorStop(1, color2);
  targetCtx.fillStyle = grad;
  targetCtx.fill();

  if (strokeColor) {
    targetCtx.strokeStyle = strokeColor;
    targetCtx.lineWidth = 1.2;
    targetCtx.stroke();
  }

  // Center vein
  targetCtx.beginPath();
  targetCtx.moveTo(0, length * 0.1);
  targetCtx.lineTo(0, length * 0.85);
  targetCtx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  targetCtx.lineWidth = 1;
  targetCtx.stroke();
}

function drawLotusPetal(targetCtx, length, width, colors) {
  targetCtx.beginPath();
  targetCtx.moveTo(0, 0);
  targetCtx.bezierCurveTo(-width * 0.6, length * 0.3, -width * 0.5, length * 0.85, 0, length);
  targetCtx.bezierCurveTo(width * 0.5, length * 0.85, width * 0.6, length * 0.3, 0, 0);
  targetCtx.closePath();

  const grad = targetCtx.createLinearGradient(0, 0, 0, length);
  grad.addColorStop(0, colors[0]);
  grad.addColorStop(0.5, colors[1]);
  grad.addColorStop(0.9, colors[2]);
  grad.addColorStop(1, colors[3] || colors[2]);
  targetCtx.fillStyle = grad;
  targetCtx.fill();

  targetCtx.strokeStyle = 'rgba(255, 215, 0, 0.4)';
  targetCtx.lineWidth = 1;
  targetCtx.stroke();
}

function drawDiyaLamp(targetCtx, x, y, size, angle, theme, time) {
  targetCtx.save();
  targetCtx.translate(x, y);
  targetCtx.rotate(angle + Math.PI / 2);

  // Lamp brass bowl
  const bGrad = targetCtx.createRadialGradient(0, 0, size * 0.2, 0, 0, size);
  bGrad.addColorStop(0, theme.lampBody[0]);
  bGrad.addColorStop(0.4, theme.lampBody[1]);
  bGrad.addColorStop(0.8, theme.lampBody[2]);
  bGrad.addColorStop(1, theme.lampBody[3]);

  targetCtx.fillStyle = bGrad;
  targetCtx.beginPath();
  targetCtx.ellipse(0, 0, size * 0.6, size * 0.4, 0, 0, Math.PI * 2);
  targetCtx.fill();
  targetCtx.strokeStyle = '#fff3a0';
  targetCtx.lineWidth = 1.5;
  targetCtx.stroke();

  // Oil rim
  targetCtx.fillStyle = '#6d4c41';
  targetCtx.beginPath();
  targetCtx.ellipse(0, -size * 0.05, size * 0.45, size * 0.25, 0, 0, Math.PI * 2);
  targetCtx.fill();

  // Flame flicker physics
  const flicker = Math.sin(time * 0.01 + x + y) * 0.15 + Math.cos(time * 0.02 + y) * 0.1;
  const flameHeight = size * (0.85 + flicker);
  const flameWidth = size * (0.45 + flicker * 0.5);

  // Flame outer glow
  const glowGrad = targetCtx.createRadialGradient(0, -size * 0.3, size * 0.1, 0, -size * 0.3, size * 1.6);
  glowGrad.addColorStop(0, theme.lampGlow);
  glowGrad.addColorStop(1, 'transparent');
  targetCtx.fillStyle = glowGrad;
  targetCtx.beginPath();
  targetCtx.arc(0, -size * 0.3, size * 1.6, 0, Math.PI * 2);
  targetCtx.fill();

  // Flame body
  targetCtx.beginPath();
  targetCtx.moveTo(-flameWidth * 0.5, -size * 0.2);
  targetCtx.quadraticCurveTo(-flameWidth * 0.6, -size * 0.6, 0, -size * 0.2 - flameHeight);
  targetCtx.quadraticCurveTo(flameWidth * 0.6, -size * 0.6, flameWidth * 0.5, -size * 0.2);
  targetCtx.closePath();

  const fGrad = targetCtx.createLinearGradient(0, -size * 0.2, 0, -size * 0.2 - flameHeight);
  fGrad.addColorStop(0, '#ff3d00');
  fGrad.addColorStop(0.4, '#ff9100');
  fGrad.addColorStop(0.8, '#ffea00');
  fGrad.addColorStop(1, '#ffffff');
  targetCtx.fillStyle = fGrad;
  targetCtx.fill();

  // Inner bright flame core
  targetCtx.beginPath();
  targetCtx.moveTo(-flameWidth * 0.25, -size * 0.2);
  targetCtx.quadraticCurveTo(-flameWidth * 0.3, -size * 0.5, 0, -size * 0.2 - flameHeight * 0.7);
  targetCtx.quadraticCurveTo(flameWidth * 0.3, -size * 0.5, flameWidth * 0.25, -size * 0.2);
  targetCtx.closePath();
  targetCtx.fillStyle = '#ffffff';
  targetCtx.fill();

  targetCtx.restore();
}

// Centerpiece Drawers
function drawNilavilakku(targetCtx, cx, cy, radius, theme, time) {
  targetCtx.save();
  targetCtx.translate(cx, cy);

  // Base concentric rings
  const bGrad = targetCtx.createRadialGradient(0, 0, 5, 0, 0, radius);
  bGrad.addColorStop(0, '#fff9c4');
  bGrad.addColorStop(0.3, '#ffd54f');
  bGrad.addColorStop(0.7, '#ff8f00');
  bGrad.addColorStop(1, '#ff6f00');

  targetCtx.fillStyle = bGrad;
  targetCtx.beginPath();
  targetCtx.arc(0, 0, radius, 0, Math.PI * 2);
  targetCtx.fill();
  targetCtx.strokeStyle = '#ffffff';
  targetCtx.lineWidth = 3;
  targetCtx.stroke();

  // Ornate petal plate
  const petCount = 12;
  for (let i = 0; i < petCount; i++) {
    targetCtx.save();
    targetCtx.rotate((i * Math.PI * 2) / petCount);
    targetCtx.fillStyle = '#ffb300';
    targetCtx.beginPath();
    targetCtx.ellipse(0, radius * 0.8, radius * 0.15, radius * 0.1, 0, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.restore();
  }

  // Multi-wick Diya Flames around central lamp (5 traditional wicks)
  const wicks = 5;
  for (let i = 0; i < wicks; i++) {
    const ang = (i * Math.PI * 2) / wicks - Math.PI / 2;
    const wx = Math.cos(ang) * (radius * 0.65);
    const wy = Math.sin(ang) * (radius * 0.65);
    drawDiyaLamp(targetCtx, wx, wy, radius * 0.28, ang, theme, time);
  }

  // Center Spire / Stupa of Nilavilakku
  const cGrad = targetCtx.createRadialGradient(0, 0, 0, 0, 0, radius * 0.4);
  cGrad.addColorStop(0, '#ffffff');
  cGrad.addColorStop(0.3, '#fff59d');
  cGrad.addColorStop(0.8, '#ff8f00');
  cGrad.addColorStop(1, '#e65100');

  targetCtx.fillStyle = cGrad;
  targetCtx.beginPath();
  targetCtx.arc(0, 0, radius * 0.4, 0, Math.PI * 2);
  targetCtx.fill();
  targetCtx.strokeStyle = '#ffd700';
  targetCtx.lineWidth = 2;
  targetCtx.stroke();

  // Crown Diya Flame in the dead center
  drawDiyaLamp(targetCtx, 0, 0, radius * 0.35, -Math.PI / 2, theme, time);

  targetCtx.restore();
}

function drawCenterLotus(targetCtx, cx, cy, radius, theme) {
  targetCtx.save();
  targetCtx.translate(cx, cy);

  const layers = [
    { count: 16, r: radius * 0.95, w: radius * 0.35, colors: theme.lotus },
    { count: 12, r: radius * 0.75, w: radius * 0.32, colors: theme.lotus },
    { count: 8, r: radius * 0.55, w: radius * 0.28, colors: theme.lotus }
  ];

  layers.forEach((l, idx) => {
    for (let i = 0; i < l.count; i++) {
      targetCtx.save();
      targetCtx.rotate((i * Math.PI * 2) / l.count + (idx * Math.PI / l.count));
      drawLotusPetal(targetCtx, l.r, l.w, l.colors);
      targetCtx.restore();
    }
  });

  // Lotus Golden Pericarp / Stamen Core
  const stamenGrad = targetCtx.createRadialGradient(0, 0, 2, 0, 0, radius * 0.3);
  stamenGrad.addColorStop(0, '#ffffff');
  stamenGrad.addColorStop(0.5, '#ffd700');
  stamenGrad.addColorStop(1, '#ff6f00');

  targetCtx.fillStyle = stamenGrad;
  targetCtx.beginPath();
  targetCtx.arc(0, 0, radius * 0.3, 0, Math.PI * 2);
  targetCtx.fill();
  targetCtx.strokeStyle = '#fff';
  targetCtx.lineWidth = 2;
  targetCtx.stroke();

  // Pollen dots
  for (let i = 0; i < 12; i++) {
    const ang = (i * Math.PI * 2) / 12;
    const px = Math.cos(ang) * (radius * 0.18);
    const py = Math.sin(ang) * (radius * 0.18);
    targetCtx.fillStyle = '#fff8e1';
    targetCtx.beginPath();
    targetCtx.arc(px, py, 3, 0, Math.PI * 2);
    targetCtx.fill();
  }

  targetCtx.restore();
}

function drawKathakaliMotif(targetCtx, cx, cy, radius, theme) {
  targetCtx.save();
  targetCtx.translate(cx, cy);

  // Kathakali Kireedam (Crown) Circular Halo (Thirumudi)
  const haloGrad = targetCtx.createRadialGradient(0, 0, 10, 0, 0, radius);
  haloGrad.addColorStop(0, '#ffd700');
  haloGrad.addColorStop(0.6, '#ff8f00');
  haloGrad.addColorStop(0.9, '#d84315');
  haloGrad.addColorStop(1, '#bf360c');

  targetCtx.fillStyle = haloGrad;
  targetCtx.beginPath();
  targetCtx.arc(0, 0, radius, 0, Math.PI * 2);
  targetCtx.fill();

  // Crown rays
  const rays = 24;
  for (let i = 0; i < rays; i++) {
    targetCtx.save();
    targetCtx.rotate((i * Math.PI * 2) / rays);
    targetCtx.fillStyle = '#fff';
    targetCtx.beginPath();
    targetCtx.arc(0, radius * 0.9, 4, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.restore();
  }

  // Green Paccha Face Base
  const faceGrad = targetCtx.createRadialGradient(0, 0, 5, 0, 0, radius * 0.58);
  faceGrad.addColorStop(0, '#00e676');
  faceGrad.addColorStop(0.7, '#00c853');
  faceGrad.addColorStop(1, '#1b5e20');

  targetCtx.fillStyle = faceGrad;
  targetCtx.beginPath();
  targetCtx.arc(0, 0, radius * 0.58, 0, Math.PI * 2);
  targetCtx.fill();
  targetCtx.strokeStyle = '#ffffff';
  targetCtx.lineWidth = 3;
  targetCtx.stroke();

  // Chutti (White Sacred Facial Ridge)
  targetCtx.beginPath();
  targetCtx.arc(0, 0, radius * 0.5, 0.15 * Math.PI, 0.85 * Math.PI);
  targetCtx.lineWidth = 5;
  targetCtx.strokeStyle = '#ffffff';
  targetCtx.stroke();

  // Forehead Red Tilak Mark
  targetCtx.fillStyle = '#d50000';
  targetCtx.beginPath();
  targetCtx.arc(0, -radius * 0.22, radius * 0.07, 0, Math.PI * 2);
  targetCtx.fill();
  targetCtx.strokeStyle = '#ffd700';
  targetCtx.lineWidth = 1.5;
  targetCtx.stroke();

  // Kathakali Stylized Eyes
  const eyeOffsetX = radius * 0.22;
  const eyeOffsetY = -radius * 0.04;
  const eyeW = radius * 0.16;
  const eyeH = radius * 0.08;

  [-1, 1].forEach((dir) => {
    targetCtx.save();
    targetCtx.translate(dir * eyeOffsetX, eyeOffsetY);

    // Eye white base
    targetCtx.fillStyle = '#ffffff';
    targetCtx.beginPath();
    targetCtx.ellipse(0, 0, eyeW, eyeH, 0, 0, Math.PI * 2);
    targetCtx.fill();

    // Iris (Black with red rim)
    targetCtx.fillStyle = '#111111';
    targetCtx.beginPath();
    targetCtx.arc(0, 0, eyeH * 0.85, 0, Math.PI * 2);
    targetCtx.fill();

    // Arched black eyebrow
    targetCtx.strokeStyle = '#000000';
    targetCtx.lineWidth = 3;
    targetCtx.beginPath();
    targetCtx.arc(0, -eyeH * 0.5, eyeW * 1.1, Math.PI * 1.1, Math.PI * 1.9);
    targetCtx.stroke();

    targetCtx.restore();
  });

  // Red Lips
  targetCtx.fillStyle = '#d50000';
  targetCtx.beginPath();
  targetCtx.arc(0, radius * 0.22, radius * 0.12, 0, Math.PI);
  targetCtx.closePath();
  targetCtx.fill();
  targetCtx.strokeStyle = '#ffffff';
  targetCtx.lineWidth = 1;
  targetCtx.stroke();

  targetCtx.restore();
}

function drawSunMandala(targetCtx, cx, cy, radius, theme) {
  targetCtx.save();
  targetCtx.translate(cx, cy);

  const grad = targetCtx.createRadialGradient(0, 0, 5, 0, 0, radius);
  grad.addColorStop(0, '#fff');
  grad.addColorStop(0.4, '#ffd600');
  grad.addColorStop(0.8, '#ff6d00');
  grad.addColorStop(1, '#d50000');

  targetCtx.fillStyle = grad;
  targetCtx.beginPath();
  targetCtx.arc(0, 0, radius, 0, Math.PI * 2);
  targetCtx.fill();

  // Interlocking geometric triangles (Sri Yantra motif)
  targetCtx.strokeStyle = '#ffffff';
  targetCtx.lineWidth = 2.5;
  for (let i = 0; i < 4; i++) {
    const offset = (i * Math.PI) / 4;
    targetCtx.beginPath();
    for (let j = 0; j < 3; j++) {
      const a = offset + (j * Math.PI * 2) / 3;
      const x = Math.cos(a) * (radius * 0.75);
      const y = Math.sin(a) * (radius * 0.75);
      if (j === 0) targetCtx.moveTo(x, y);
      else targetCtx.lineTo(x, y);
    }
    targetCtx.closePath();
    targetCtx.stroke();
  }

  targetCtx.restore();
}

// MAIN POOKALAM RENDERER (Supports off-screen and on-screen contexts cleanly)
function drawPookalam(targetCtx = ctx, targetWidth = (canvas ? canvas.width : 1000), targetHeight = (canvas ? canvas.height : 1000), time = performance.now()) {
  if (!targetCtx) return;
  const cx = targetWidth / 2;
  const cy = targetHeight / 2;
  const maxR = targetWidth * 0.46;
  const theme = THEMES[state.theme] || THEMES.traditional;
  const sym = state.symmetry;
  const bloom = state.bloomProgress;

  targetCtx.save();
  targetCtx.translate(cx, cy);
  targetCtx.rotate(state.rotationAngle);

  // ==========================================
  // LAYER 1: OUTER FESTIVE BASE & SCALLOPS
  // ==========================================
  if (bloom > 0.05) {
    const l1Prog = Math.min(1, bloom / 0.3);
    const r1 = maxR * l1Prog;

    // Outer Dark Trim Base
    const outerGrad = targetCtx.createRadialGradient(0, 0, r1 * 0.85, 0, 0, r1);
    outerGrad.addColorStop(0, theme.outerRing[0]);
    outerGrad.addColorStop(0.6, theme.outerRing[1]);
    outerGrad.addColorStop(1, theme.outerRing[2]);

    targetCtx.fillStyle = outerGrad;
    targetCtx.beginPath();
    targetCtx.arc(0, 0, r1, 0, Math.PI * 2);
    targetCtx.fill();

    // Scalloped floral outer ring
    const scallops = sym * 2;
    targetCtx.fillStyle = theme.goldTrim;
    for (let i = 0; i < scallops; i++) {
      const a = (i * Math.PI * 2) / scallops;
      const sx = Math.cos(a) * (r1 * 0.96);
      const sy = Math.sin(a) * (r1 * 0.96);
      targetCtx.beginPath();
      targetCtx.arc(sx, sy, r1 * 0.038, 0, Math.PI * 2);
      targetCtx.fill();
    }

    // Golden beaded border line
    targetCtx.strokeStyle = theme.goldTrim;
    targetCtx.lineWidth = 3;
    targetCtx.beginPath();
    targetCtx.arc(0, 0, r1 * 0.92, 0, Math.PI * 2);
    targetCtx.stroke();
  }

  // ==========================================
  // LAYER 2: LARGE CHEVRON / MARIGOLD PETAL RING
  // ==========================================
  if (bloom > 0.2) {
    const l2Prog = Math.min(1, (bloom - 0.2) / 0.25);
    const count2 = sym * 2;
    const petLen = maxR * 0.88 * l2Prog;
    const petWidth = (Math.PI * 2 * maxR * 0.8) / count2 * 1.35;

    for (let i = 0; i < count2; i++) {
      targetCtx.save();
      targetCtx.rotate((i * Math.PI * 2) / count2);
      drawPetal(targetCtx, petLen, petWidth, theme.petals1[0], theme.petals1[1], theme.petals1[2]);
      targetCtx.restore();
    }
  }

  // ==========================================
  // LAYER 3: CONTRASTING GEOMETRIC STAR RING
  // ==========================================
  if (bloom > 0.35) {
    const l3Prog = Math.min(1, (bloom - 0.35) / 0.25);
    const count3 = sym;
    const r3 = maxR * 0.68 * l3Prog;
    const w3 = (Math.PI * 2 * r3) / count3 * 1.1;

    // Concentric ring band
    targetCtx.fillStyle = theme.petals2[0];
    targetCtx.beginPath();
    targetCtx.arc(0, 0, r3, 0, Math.PI * 2);
    targetCtx.fill();

    for (let i = 0; i < count3; i++) {
      targetCtx.save();
      targetCtx.rotate((i * Math.PI * 2) / count3 + (Math.PI / count3));
      drawLotusPetal(targetCtx, r3, w3, theme.petals2);
      targetCtx.restore();
    }
  }

  // ==========================================
  // LAYER 4: INLAID DIAMOND & FLOWER RING
  // ==========================================
  if (bloom > 0.5) {
    const l4Prog = Math.min(1, (bloom - 0.5) / 0.25);
    const count4 = sym * 2;
    const r4 = maxR * 0.52 * l4Prog;
    const w4 = (Math.PI * 2 * r4) / count4 * 1.25;

    for (let i = 0; i < count4; i++) {
      targetCtx.save();
      targetCtx.rotate((i * Math.PI * 2) / count4);
      drawPetal(targetCtx, r4, w4, theme.petals3[0], theme.petals3[1], theme.goldTrim);
      targetCtx.restore();
    }
  }

  // ==========================================
  // LAYER 5: TULSI / SHANKHUPUSHPAM INNER PETALS
  // ==========================================
  if (bloom > 0.65) {
    const l5Prog = Math.min(1, (bloom - 0.65) / 0.2);
    const count5 = sym;
    const r5 = maxR * 0.38 * l5Prog;
    const w5 = (Math.PI * 2 * r5) / count5 * 1.15;

    for (let i = 0; i < count5; i++) {
      targetCtx.save();
      targetCtx.rotate((i * Math.PI * 2) / count5 + (Math.PI / count5));
      drawPetal(targetCtx, r5, w5, theme.petals4[0], theme.petals4[1], theme.petals4[2]);
      targetCtx.restore();
    }
  }

  // ==========================================
  // LAYER 6: CENTERPIECE MOTIF
  // ==========================================
  if (bloom > 0.8) {
    const l6Prog = Math.min(1, (bloom - 0.8) / 0.2);
    const centerR = maxR * 0.26 * l6Prog;

    if (state.motif === 'nilavilakku') {
      drawNilavilakku(targetCtx, 0, 0, centerR, theme, time);
    } else if (state.motif === 'lotus') {
      drawCenterLotus(targetCtx, 0, 0, centerR, theme);
    } else if (state.motif === 'kathakali') {
      drawKathakaliMotif(targetCtx, 0, 0, centerR, theme);
    } else {
      drawSunMandala(targetCtx, 0, 0, centerR, theme);
    }
  }

  // ==========================================
  // LAYER 7: OUTER DIYA LAMPS (12 Lamps Ring)
  // ==========================================
  if (bloom >= 0.95) {
    const diyaCount = 12;
    const diyaDist = maxR * 0.94;
    for (let i = 0; i < diyaCount; i++) {
      const angle = (i * Math.PI * 2) / diyaCount;
      const dx = Math.cos(angle) * diyaDist;
      const dy = Math.sin(angle) * diyaDist;
      drawDiyaLamp(targetCtx, dx, dy, maxR * 0.075, angle, theme, time);
    }
  }

  targetCtx.restore();

  // Render sparkles on the main screen context
  if (targetCtx === ctx) {
    for (let i = state.sparkles.length - 1; i >= 0; i--) {
      const p = state.sparkles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;

      if (p.life <= 0) {
        state.sparkles.splice(i, 1);
        continue;
      }

      targetCtx.save();
      targetCtx.globalAlpha = Math.max(0, Math.min(1, p.life));
      targetCtx.fillStyle = p.color;
      targetCtx.shadowColor = p.color;
      targetCtx.shadowBlur = 8;
      targetCtx.beginPath();
      targetCtx.arc(p.x, p.y, Math.max(0.5, p.size * p.life), 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.restore();
    }
  }
}

// Background Canvas Particle Loop
function renderBgPetals() {
  if (!bgCtx || !bgCanvas) return;
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);

  if (!state.petalsRain) return;

  for (let p of bgPetals) {
    p.y += p.speedY * state.speed;
    p.x += p.speedX * state.speed;
    p.rotation += p.rotSpeed * state.speed;

    if (p.y > bgCanvas.height + 20) {
      p.y = -20;
      p.x = Math.random() * bgCanvas.width;
    }
    if (p.x > bgCanvas.width + 20) p.x = -20;
    if (p.x < -20) p.x = bgCanvas.width + 20;

    bgCtx.save();
    bgCtx.translate(p.x, p.y);
    bgCtx.rotate(p.rotation);
    bgCtx.globalAlpha = p.opacity;
    bgCtx.fillStyle = p.color;

    // Draw soft flower petal
    bgCtx.beginPath();
    bgCtx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
    bgCtx.fill();
    bgCtx.restore();
  }
}

// 3D Parallax Perspective Physics
let targetTiltX = 0, targetTiltY = 0;
let currentTiltX = 0, currentTiltY = 0;

window.addEventListener('mousemove', (e) => {
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  const normX = (e.clientX - cx) / (cx || 1);
  const normY = (e.clientY - cy) / (cy || 1);
  targetTiltX = -Math.max(-1, Math.min(1, normY)) * 12;
  targetTiltY = Math.max(-1, Math.min(1, normX)) * 12;
});

window.addEventListener('mouseleave', () => {
  targetTiltX = 0;
  targetTiltY = 0;
});

window.addEventListener('deviceorientation', (e) => {
  if (typeof e.gamma === 'number' && typeof e.beta === 'number' && !isNaN(e.gamma) && !isNaN(e.beta)) {
    targetTiltY = Math.max(-1, Math.min(1, e.gamma / 30)) * 12;
    targetTiltX = Math.max(-1, Math.min(1, (e.beta - 45) / 30)) * 12;
  }
}, { passive: true });

// Main Animation Frame with clamped delta to prevent tab-switching frame jumps
let lastTime = performance.now();
function animate(now) {
  const delta = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  // 3D Tilt interpolation
  currentTiltX += (targetTiltX - currentTiltX) * 0.08;
  currentTiltY += (targetTiltY - currentTiltY) * 0.08;
  const stageEl = document.querySelector('.pookalam-stage');
  if (stageEl) {
    stageEl.style.transform = `perspective(1000px) rotateX(${currentTiltX.toFixed(2)}deg) rotateY(${currentTiltY.toFixed(2)}deg)`;
  }

  // Rotation logic
  if (state.rotating) {
    state.rotationAngle += 0.15 * delta * state.speed;
  }

  // Blooming animation logic
  if (state.isBlooming) {
    state.bloomProgress += delta * 0.7 * state.speed;
    if (state.bloomProgress >= 1) {
      state.bloomProgress = 1;
      state.isBlooming = false;
    }
  }

  if (ctx && canvas) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawPookalam(ctx, canvas.width, canvas.height, now);
  }
  renderBgPetals();

  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

// Background Festive Music Audio Management
const bgMusic = document.getElementById('bgMusic') || new Audio('Onam%20Audio.mp4');
const AUDIO_SOURCES = [
  'Onam%20Audio.mp4',
  'Onam Audio.mp4'
];
let audioSourceIdx = 0;
let awaitingUserGestureForAudio = false;
let autoStartTimer = null;

// Global toast notification helper
let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

if (bgMusic) {
  bgMusic.loop = true;
  bgMusic.volume = 0.75;
  bgMusic.addEventListener('error', () => {
    // Intelligent sequential fallback across possible path hierarchies
    audioSourceIdx++;
    if (audioSourceIdx < AUDIO_SOURCES.length) {
      bgMusic.src = AUDIO_SOURCES[audioSourceIdx];
      bgMusic.load();
      if (state.audioEnabled && state.rotating) {
        bgMusic.play().catch(() => {});
      }
    }
  });
}

function updateAudioUI(isPlaying) {
  state.audioEnabled = isPlaying;
  const audioStatus = document.getElementById('audioStatus');
  const btnAudio = document.getElementById('btnAudio');
  if (audioStatus) audioStatus.textContent = isPlaying ? 'On' : 'Off';
  if (btnAudio) btnAudio.classList.toggle('active', isPlaying);
}

function updateRotateUI(isRotating) {
  state.rotating = isRotating;
  const rotateStatus = document.getElementById('rotateStatus');
  const btnRotate = document.getElementById('btnRotate');
  if (rotateStatus) rotateStatus.textContent = isRotating ? 'On' : 'Off';
  if (btnRotate) btnRotate.classList.toggle('active', isRotating);
}

function playBgMusic() {
  if (!bgMusic) return;
  initAudio();

  const playPromise = bgMusic.play();
  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        awaitingUserGestureForAudio = false;
        updateAudioUI(true);
      })
      .catch((err) => {
        // Browser autoplay policy prevented playback until first user gesture:
        console.warn("Autoplay policy: awaiting user gesture for sound playback", err);
        if (state.rotating && state.audioEnabled) {
          awaitingUserGestureForAudio = true;
          updateAudioUI(true);
          showToast("🎵 Tap anywhere to enable festive music");
        }
      });
  }
}

function pauseBgMusic() {
  if (!bgMusic) return;
  bgMusic.pause();
  awaitingUserGestureForAudio = false;
  updateAudioUI(false);
}

/**
 * Synchronize Rotation and Sound:
 * When rotation starts, sound also turns on and plays Onam Audio.mp4.
 * When rotation or sound is turned off, both turn off in unison.
 */
function setRotationAndSound(enable) {
  updateRotateUI(enable);
  updateAudioUI(enable);

  if (enable) {
    playBgMusic();
  } else {
    pauseBgMusic();
  }
}

// Backward compatibility alias
function setRotating(enable) {
  setRotationAndSound(enable);
}

// Audio Web Synth (Festival Tambura & Bell chimes)
function initAudio() {
  try {
    if (!state.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        state.audioCtx = new AudioContext();
      }
    }
    if (state.audioCtx && state.audioCtx.state === 'suspended') {
      state.audioCtx.resume();
    }
  } catch (e) {
    console.warn("Audio Context init warning:", e);
  }
}

// Global user gesture listener to unlock Web Audio & start music if rotation & sound are enabled
const unlockAudioOnGesture = () => {
  initAudio();
  if (state.rotating && state.audioEnabled && bgMusic && (bgMusic.paused || awaitingUserGestureForAudio)) {
    bgMusic.play()
      .then(() => {
        awaitingUserGestureForAudio = false;
        updateAudioUI(true);
      })
      .catch(() => {});
  }
};
window.addEventListener('click', unlockAudioOnGesture, { passive: true });
window.addEventListener('touchstart', unlockAudioOnGesture, { passive: true });
window.addEventListener('pointerdown', unlockAudioOnGesture, { passive: true });
window.addEventListener('keydown', unlockAudioOnGesture, { passive: true });

function playChime(freq = 528) {
  initAudio();
  if (!state.audioCtx) return;

  try {
    const now = state.audioCtx.currentTime;
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

    osc.connect(gain);
    gain.connect(state.audioCtx.destination);

    osc.start(now);
    osc.stop(now + 1.2);
  } catch (e) {
    console.warn("Audio chime playback note:", e);
  }
}

// UI Elements & Handlers
document.addEventListener('DOMContentLoaded', () => {
  const btnBloom = document.getElementById('btnBloom');
  const btnRotate = document.getElementById('btnRotate');
  const rotateStatus = document.getElementById('rotateStatus');
  const btnPetals = document.getElementById('btnPetals');
  const petalsStatus = document.getElementById('petalsStatus');
  const btnAudio = document.getElementById('btnAudio');
  const audioStatus = document.getElementById('audioStatus');
  const btnExport = document.getElementById('btnExport');
  const btnAbout = document.getElementById('btnAbout');
  const modal = document.getElementById('aboutModal');
  const modalClose = document.getElementById('modalClose');
  const toast = document.getElementById('toast');

  const themeSelect = document.getElementById('themeSelect');
  const motifSelect = document.getElementById('motifSelect');
  const symmetryRange = document.getElementById('symmetryRange');
  const symmetryVal = document.getElementById('symmetryVal');
  const speedRange = document.getElementById('speedRange');
  const speedVal = document.getElementById('speedVal');



  // Bloom trigger
  if (btnBloom) {
    btnBloom.addEventListener('click', () => {
      state.bloomProgress = 0;
      state.isBlooming = true;
      playChime(330);
      showToast("🌸 Blooming Pookalam...");
    });
  }

  // Rotate trigger (Starts/stops rotation and plays/stops Onam Audio.mp4 in sync)
  if (btnRotate) {
    btnRotate.addEventListener('click', () => {
      if (autoStartTimer) {
        clearTimeout(autoStartTimer);
        autoStartTimer = null;
      }
      const nextState = !state.rotating;
      setRotationAndSound(nextState);
      playChime(nextState ? 440 : 330);
      showToast(nextState ? "🔄 Rotation & Festive Music On" : "⏸️ Rotation & Festive Music Off");
    });
  }

  // Petals rain
  if (btnPetals) {
    btnPetals.addEventListener('click', () => {
      state.petalsRain = !state.petalsRain;
      if (petalsStatus) petalsStatus.textContent = state.petalsRain ? 'On' : 'Off';
      btnPetals.classList.toggle('active', state.petalsRain);
    });
  }

  // Sound toggle (Starts/stops sound and rotation in sync)
  if (btnAudio) {
    btnAudio.addEventListener('click', () => {
      if (autoStartTimer) {
        clearTimeout(autoStartTimer);
        autoStartTimer = null;
      }
      const isCurrentlyActive = state.rotating || state.audioEnabled || (bgMusic && !bgMusic.paused);
      const nextState = !isCurrentlyActive;
      setRotationAndSound(nextState);
      playChime(nextState ? 528 : 330);
      showToast(nextState ? "🎵 Festive Music & Rotation On" : "⏸️ Festive Music & Rotation Off");
    });
  }

  // Export High-Res PNG (Clean off-screen rendering without mutating DOM canvas)
  if (btnExport) {
    btnExport.addEventListener('click', () => {
      try {
        const exportCanvas = document.createElement('canvas');
        exportCanvas.width = 2000;
        exportCanvas.height = 2000;
        const expCtx = exportCanvas.getContext('2d');

        // Draw dark festive backdrop
        const bgGrad = expCtx.createRadialGradient(1000, 1000, 100, 1000, 1000, 1400);
        bgGrad.addColorStop(0, '#2e0817');
        bgGrad.addColorStop(0.7, '#15020a');
        bgGrad.addColorStop(1, '#080004');
        expCtx.fillStyle = bgGrad;
        expCtx.fillRect(0, 0, 2000, 2000);

        // Draw Pookalam at 2000x2000 directly onto export canvas with complete bloom
        const prevBloom = state.bloomProgress;
        state.bloomProgress = 1;
        drawPookalam(expCtx, 2000, 2000, performance.now());
        state.bloomProgress = prevBloom;

        // Add banner title
        expCtx.fillStyle = 'rgba(249, 212, 35, 0.9)';
        expCtx.font = 'bold 36px "Cinzel Decorative", serif';
        expCtx.textAlign = 'center';
        expCtx.fillText('🌸 Vismaya Pookalam 2026 • TinkerHub RIT 🌸', 1000, 1920);

        // Trigger file download
        const link = document.createElement('a');
        link.download = `vismaya-pookalam-2026-${state.theme}.png`;
        link.href = exportCanvas.toDataURL('image/png');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showToast("📸 High-Resolution PNG Saved!");
      } catch (err) {
        console.error("Export error:", err);
        showToast("Export failed: " + err.message);
      }
    });
  }

  // About Modal
  if (btnAbout && modal) {
    btnAbout.addEventListener('click', () => modal.classList.add('open'));
  }
  if (modalClose && modal) {
    modalClose.addEventListener('click', () => modal.classList.remove('open'));
  }
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
  }

  // Configuration Inputs
  if (themeSelect) {
    themeSelect.addEventListener('change', (e) => {
      state.theme = e.target.value;
      playChime(392);
    });
  }

  if (motifSelect) {
    motifSelect.addEventListener('change', (e) => {
      state.motif = e.target.value;
      playChime(493);
    });
  }

  if (symmetryRange && symmetryVal) {
    symmetryRange.addEventListener('input', (e) => {
      state.symmetry = parseInt(e.target.value, 10);
      symmetryVal.textContent = `${state.symmetry}-Fold`;
    });
  }

  if (speedRange && speedVal) {
    speedRange.addEventListener('input', (e) => {
      state.speed = parseFloat(e.target.value);
      speedVal.textContent = `${state.speed}x`;
    });
  }

  // Auto bloom on initial load
  setTimeout(() => {
    state.bloomProgress = 0;
    state.isBlooming = true;
  }, 300);

  // Auto-enable celestial rotation and start playing Onam Audio.mp4 after the first 10 seconds
  autoStartTimer = setTimeout(() => {
    if (!state.rotating && !state.audioEnabled) {
      setRotationAndSound(true);
      showToast("✨ Auto-Started: Rotation & Festive Music");
    }
  }, 10000);
});

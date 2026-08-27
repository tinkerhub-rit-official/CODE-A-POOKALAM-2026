# 🌸 Vismaya Pookalam 2026 🌸
### *Procedural Floral Carpet & Sacred Geometry Simulation for Onam*

[![Code-a-Pookalam 2026](https://img.shields.io/badge/Event-Code--a--Pookalam_2026-orange.svg)](https://github.com/Jobin-P-Binu/CODE-A-POOKALAM-2026)
[![Platform](https://img.shields.io/badge/Platform-Web_Canvas_2D-blue.svg)](#technologies-used)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Zero External Assets](https://img.shields.io/badge/Assets-100%25_Code_Generated-success.svg)](#originality--procedural-art)

---

## 👨‍💻 Submission Details

- **Participant:** Jobin P Binu
- **Repository:** [CODE-A-POOKALAM-2026](https://github.com/Jobin-P-Binu/CODE-A-POOKALAM-2026)
- **Programming Language / Tech Stack:** HTML5 Canvas, CSS3, Vanilla JavaScript (ES6+)
- **Event Organized By:** TinkerHub RIT

---

## 🌺 Competition Concept: The Spirit of Onam

**Athapookalam** (അത്തപ്പൂക്കളം) is a cherished Onam tradition in Kerala where concentric rings of fresh petals are laid on the ground over ten days to welcome the mythical King Mahabali. Each layer carries cultural significance, traditionally composed of blossoms like *Thumba* (purity), *Mukkutti* (gold), *Chethi* (vibrant energy), *Tulsi* (sacred green), and *Shankhupushpam* (deep blue).

**Code-a-Pookalam 2026** bridges this centuries-old heritage with creative computation, translating natural floral beauty, sacred mandala geometry, and the warm glow of *Nilavilakku* oil lamps into pure mathematical algorithms.

---

## 🎨 Originality & Procedural Art

This project is **100% procedurally generated through code**:
- **Zero External Image Assets**: No PNG, JPG, GIF, WebP, SVG files, base64 strings, or pre-rendered tile textures are used.
- **Mathematical Curves**: Every petal, leaf vein, star vertex, and oil lamp is calculated in real time using cubic and quadratic Bézier curves (`bezierCurveTo`, `quadraticCurveTo`), polar coordinate transformations, and concentric radial gradients.
- **Parametric Shading**: Organic light diffusion, velvet petal surfaces, and oil lamp glows are rendered via mathematical multi-stop radial and linear color interpolations.

---

## 🛠️ Technologies Used

| Technology | Purpose |
| :--- | :--- |
| **HTML5 Canvas 2D API** | High-performance 60 FPS vector and geometric rendering engine |
| **Vanilla JavaScript (ES6+)** | Trigonometric geometry calculations, particle physics, and state management |
| **Modern CSS3** | Festive glassmorphism UI, responsive layout, and ambient gradient backdrops |
| **Web Audio API** | Real-time procedural synthesizer generating peaceful temple chimes and harmonic drone |
| **Google Web Fonts** | Festive typography (*Cinzel Decorative*, *Yatra One*, *Outfit*) |

*Zero external runtime libraries or build steps required. Runs natively in any browser.*

---

## ✨ Features

1. **Concentric Sacred Geometry (7 Layers):**
   - **Outer Scalloped Base:** Beaded golden border with 32 scalloped petals.
   - **Marigold Chevron Ring:** Multi-layered petals with procedural vein lines and radial gradients.
   - **Contrasting Star Mandala:** Interlocking 16-pointed sacred geometric star patterns.
   - **Inlaid Diamond Floral Ring:** Sacred floral geometry with golden trims.
   - **Inner Tulsi / Shankhupushpam Band:** Emerald and royal violet accents.
   - **Centerpiece Core:** High-detail traditional cultural motifs.
   - **Perimeter Diya Lamps:** 12 brass lamps (*Chirath*) with dynamic flickering oil flames.

2. **4 Interchangeable Centerpiece Motifs:**
   - 🪔 **Golden Nilavilakku:** Traditional Kerala five-wick brass lamp with tiered stupa spire.
   - 🪷 **Sahasrara Lotus:** 3-tier concentric sacred lotus with golden stamen and pollen array.
   - 🎭 **Kathakali Paccha Motif:** Traditional Paccha green makeup face, white *Chutti* ridge, and radiant *Kireedam* crown halo.
   - ☀️ **Radiant Sun Mandala:** Interlocking sacred triangles inspired by traditional Kolam and Yantra patterns.

3. **5 Festive Color Palettes:**
   - 🏵️ **Traditional Onam:** Rich marigold orange, auspicious crimson, and gold.
   - 👑 **Royal Padmanabha:** Padmanabhaswamy temple-inspired navy blue, sapphire, and radiant gold.
   - 🌅 **Sunset Saffron:** Warm amber, coral, and glowing saffron.
   - 🌿 **Kasavu & Emerald:** Traditional Kerala cream (*Kasavu*), forest green, and gold.
   - 🌌 **Enchanted Twilight:** Bioluminescent violet, magenta, and cyan hues.

4. **High-Resolution PNG Snapshot Exporter:**
   - Renders a standalone **2000×2000 px** ultra-high-resolution image directly from the mathematical canvas engine with one click for submission and showcase.

---

## 🌀 Animation & Physics Engine

- **🌸 Progressive Bloom Layout Animation:** Recreates the real-life process of creating a Pookalam layer-by-layer from center to outer perimeter.
- **🔄 Celestial Rotation & Festive Music (10s Auto-Start):** Smooth angular rotation simulating meditative revolving mandala art, auto-engaging 10 seconds post-bloom in sync with festive background audio (*Onam Audio.mp4*).
- **🌐 Interactive 3D Parallax Tilt:** Real-time mouse position and mobile gyroscope integration rendering 3D perspective pitch and yaw angles ($[-12^\circ, +12^\circ]$).
- **🍃 Falling Petals Particle System:** 45 kinetic particles with individual drift velocities, sinusoidal sway, and spin physics:
  $$\Delta y = v_y \cdot \text{speed}, \quad \Delta x = v_x \cdot \text{speed}, \quad \Delta \theta = \omega \cdot \text{speed}$$
- **🔥 Diya Flame Flicker Physics:** Real-time dual-frequency wave modulation simulating realistic draft over burning oil wicks:
  $$\text{Flicker}(t) = 0.15 \sin(0.01t + x + y) + 0.10 \cos(0.02t + y)$$

---

## 👆 Interactive Controls

- **Interactive Flower Sprinkle:** Click or drag across the canvas on desktop or touch screens to cast sparkling floral bursts with physics-based particle decay.
- **Symmetry Controller:** Dynamically adjust the rotational symmetry from 8-fold to 32-fold in real time.
- **Speed Slider:** Control the global animation rate from 0.5× to 2.5×.
- **Sound & Rotation Synchronized Toggles:** One-click synchronized play/pause for celestial rotation and festive background music (*Onam Audio.mp4*).
- **Touch-Optimized:** Seamless mobile touch support with zero gesture interference.

---

## 🚀 How to Run

### Option 1: Using the Python Launcher (Recommended)
Run the Python launcher from the root folder:
```bash
python pookalam.py
```
*Automatically starts a local HTTP server and opens Vismaya Pookalam in your default browser.*

### Option 2: Direct Browser Launch
Simply double-click `index.html` or open it in any modern web browser (Chrome, Firefox, Safari, Edge). No internet server or installation required.

### Option 3: Using a Local HTTP Server

**Using Python:**
```bash
# From workspace root
python -m http.server 8000
```
Then open `http://localhost:8000/index.html` in your browser.

**Using Node.js:**
```bash
npx serve .
```

**Using VS Code:**
- Install the **Live Server** extension.
- Right-click `index.html` and select **Open with Live Server**.

---

## 📁 File Structure

```
CODE-A-POOKALAM-2026/
├── Onam Audio.mp4              # Festive background music
├── index.html                  # Main HTML5 Canvas interface
├── LICENSE                     # MIT License
├── pookalam.py                 # Python app runner
├── README.md                   # Project documentation
├── requirements.txt            # Environment specifications
├── script.js                   # Procedural geometry, physics & audio engine
├── style.css                   # Festive styles & animations
├── Process and Learnings.txt   # Process report & learnings
└── Final Output/               # High-resolution (2000x2000) PNG exports
    ├── Final Pookalam/         # Final rendered traditional Pookalam
    └── Other Outputs/          # Palette & motif variations
```

## 🎊 Happy Onam! 🎊
*Submitted for **Code-a-Pookalam 2026** organized by **TinkerHub RIT**.*  
*Created with ❤️, Mathematics, and Code.*

<p align="center">
  <img src="docs/banner.png" alt="SUIKA POP! Banner" width="100%" />
</p>

<h1 align="center">SUIKA POP!</h1>

<p align="center">
  <strong>Drop &amp; merge 11 adorable living fruits, shake the orchard glass jar, unleash Rainbow Wild Orbs, and craft the crowned King Watermelon — 100% offline in Chrome.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Manifest-V3-ff5e7e?style=for-the-badge" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/Offline-100%25-22c55e?style=for-the-badge" alt="100% Offline" />
  <img src="https://img.shields.io/badge/Privacy-Zero%20Tracking-f59e0b?style=for-the-badge" alt="Zero Tracking" />
  <img src="https://img.shields.io/badge/License-MIT-64748b?style=for-the-badge" alt="MIT License" />
  <a href="https://buymeacoffee.com/oval"><img src="https://img.shields.io/badge/Buy%20Me%20a%20Coffee-Support-ffdd00?style=for-the-badge&logo=buymeacoffee&logoColor=3d1e12" alt="Buy Me a Coffee" /></a>
</p>

---

## Gameplay Highlights

- **11 Hand-Illustrated Living Fruits** — Evolve from *Blueberry → Cherry → Strawberry → Tangerine → Lemon → Crisp Apple → Velvet Peach → Coconut → Pineapple → Honeydew → Crowned King Watermelon* (and merge two King Watermelons for a **+5,000 Royal Supernova!**).
- **Expressive Kawaii Physics** — Multi-substep rolling & squishy circle physics where every fruit's eyes track your dropper, grin excitedly near a matching twin, squint on hard impacts, and sweat nervously near the overflow line.
- **3 Interactive Physics Toys** (charged by chain-merge combos):
  - **Shake Jar (`S`)** — Physically rattles the entire glass jar with real physics impulses to trigger surprise chain merges.
  - **Wild Rainbow Orb (`W`)** — Merges with *any* fruit it touches and immediately upgrades it to the next tier.
  - **Fruit Pop (`B`)** — Click any single trapped fruit to zap it out of the way.
- **2 Instant Modes** — Play relaxing **Classic Endless** or high-speed **90s Fever Rush** (faster drops & 2× Fever combo scoring).
- **Precision Raycast Landing Guide & Warm Marimba Audio** — Exact predicted landing circle plus procedural harmonic Web Audio combo notes.

<p align="center">
  <img src="docs/gameplay.png" alt="SUIKA POP! Live Gameplay" width="88%" />
</p>

---

## Controls

| Action | Control |
|--------|---------|
| **Aim Dropper** | Move Mouse or `A`/`D` / `←`/`→` |
| **Drop Fruit** | Left Click or `Space` |
| **Shake Jar (30% Energy)** | `S` or click `SHAKE JAR` |
| **Arm Wild Orb (50% Energy)** | `W` or click `WILD ORB` |
| **Arm Fruit Pop (40% Energy)** | `B` or click `FRUIT POP` |
| **Quick Restart / Menu** | `R` / `Esc` |

---

## Install Locally (Chrome Developer Mode)

1. Clone this repository:
   ```bash
   git clone https://github.com/OvalStudio/suika-pop.git
   ```
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** (top-right corner).
4. Click **Load unpacked** and select the cloned `suika-pop` folder.
5. Click the **SUIKA POP!** toolbar icon to launch full-screen in your browser!

> **Tip:** You can also open `index.html` directly in any modern browser for instant standalone play.

---

## Architecture

```text
suika-pop/
├── manifest.json       # Chrome Extension Manifest V3 configuration
├── background.js       # Opens full-screen browser tab on toolbar click
├── index.html          # Animated orchard onboarding screen + glass jar play stage
├── styles.css          # Sunlit orchard tactile arcade UI styles
├── game.js             # Multi-pass 2D physics engine, illustrated fruit renderer & marimba synth
├── logo.svg            # Bespoke studio vector wordmark
└── icons/              # 16px, 32px, 48px, and 128px extension icons
```

---

## Privacy & Permissions

**SUIKA POP!** runs **100% locally and offline** with zero analytics, zero ads, and zero network requests.

- `storage` — Used solely to persist your local Classic and 90s Fever Rush high scores via `chrome.storage.local`.

Read the official OvalStudio Privacy Policy: **[ovalstudio.github.io/privacy-policy](https://ovalstudio.github.io/privacy-policy)**

---

<p align="center">
  Enjoying <strong>SUIKA POP!</strong>? <a href="https://buymeacoffee.com/oval"><strong>☕ Buy OvalStudio a Coffee</strong></a>
</p>

<p align="center">
  Built with craft by <a href="https://github.com/OvalStudio"><strong>OvalStudio</strong></a> · Licensed under the <a href="LICENSE">MIT License</a>
</p>

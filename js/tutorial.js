(function (global) {
  'use strict';

  const IntroStudio = (global.IntroStudio = global.IntroStudio || {});

  /**
   * Interactive Step-by-Step Spotlight Tutorial for STANDBY STUDIO (English).
   * Covers all 10 tabs, Visual Canvas Editor, 53 Themes, Broadcast Layouts,
   * Solo 3D + Seamless Loops, 2D/3D Typography, Audio Reactivity, and OBS/Video Export.
   */
  class IntroTutorial {
    constructor(hooks) {
      this.hooks = hooks || {}; // { switchTab, loadPreset, toast }
      this.active = false;
      this.stepIdx = 0;
      this._buildSteps();
      this._buildDOM();
      this._bindEvents();
    }

    _buildSteps() {
      this.steps = [
        {
          chapter: '01 · Welcome',
          title: 'Welcome to STANDBY STUDIO',
          tab: 'temas',
          target: '#canvasFrame',
          body: `
            <p>Design, animate, and export <strong>stream intros, FGC Standby/VS screens, and 3D motion graphics</strong> in real time at 60 FPS (2D Canvas + WebGL 3D + live TSH renders).</p>
            <ul class="tut-list">
              <li><strong>Left Stage (✋ Visual Editor):</strong> Click directly on <em>any object</em> (2D Title, 3D Scene, <strong>FGC Fighters</strong>, Corner Badge, Countdown, or Background) to <strong>drag it</strong>, <strong>pull its edges/corners to resize</strong>, and auto-jump to its controls on the right.</li>
              <li><strong>Right Inspector:</strong> <strong>11 dedicated tabs</strong> to fine-tune every detail.</li>
              <li><strong>Shortcuts:</strong> <code>T</code> Theme Browser · <code>Space</code> Play/Pause · <code>Arrows</code> Nudge · <code>Alt+Drag</code> 3D Camera · <code>F</code> Clean Fullscreen · <code>R</code> Chaos · <code>Ctrl+Z</code> Undo.</li>
            </ul>
            <p class="tut-tip">💡 You can tweak any slider or button while this guide is open, or click <strong>Exit Tutorial</strong> above at any time.</p>
          `
        },
        {
          chapter: '02 · Canvas & Controls',
          title: 'Resolution, Safe Guides & Undo',
          tab: 'temas',
          target: '.topbar-center',
          body: `
            <p>Control playback, export aspect ratio, and editing mode from the top toolbar:</p>
            <ul class="tut-list">
              <li><strong>Resolution:</strong> Switch between <code>16:9 1080p</code> for main broadcasts, <code>9:16</code> for Shorts/TikTok, <code>1:1</code> Square, or <code>21:9</code> Ultrawide.</li>
              <li><strong>Safe Guide (⊞):</strong> Toggles the 90% broadcast safe area so text never gets clipped on external screens.</li>
              <li><strong>✋ Editor / 🎥 3D Cam:</strong> Toggle between moving/resizing objects on canvas or orbiting the 3D camera freely.</li>
              <li><strong>↶ / ↷ &amp; 🎲 Chaos:</strong> Undo up to 40 steps or instantly randomize everything for fresh ideas.</li>
            </ul>
          `
        },
        {
          chapter: '03 · Theme Browser',
          title: 'Clean Theme Browser (61 Themes & Tag Filters)',
          tab: 'temas',
          target: '#activeThemeCard',
          body: `
            <p>Keep the sidebar clutter-free while exploring <strong>61 complete universes</strong>:</p>
            <ul class="tut-list">
              <li><strong>🗂 Browse All Themes (Key <code>T</code>):</strong> Opens the wide Theme Browser modal with live search, category counts, <strong>multi-tag filtering</strong> (<code>FGC</code>, <code>TSH Renders</code>, <code>Tekken 8</code>, <code>SF6</code>, <code>CotW</code>, <code>2XKO</code>, <code>3D Chrome</code>, <code>Broadcast Frame</code>...), sorting, and <strong>★ Favorites</strong>.</li>
              <li><strong>Quick Collections:</strong> Jump directly into FGC Hub, TSH Renders, 3D Chrome, Broadcast Frames, Editorial, or your Favorites in one click.</li>
              <li><strong>Live Preview Toggle:</strong> Keep the Theme Browser open while clicking presets to audition them behind the modal in real time.</li>
            </ul>
          `,
          demoLabel: '✨ Try: Warm Riso Studio',
          demoPreset: 'la-persiana'
        },
        {
          chapter: '04 · FGC & TSH (244 Games) 🥋',
          title: 'Live TSH Character Renders (Tekken 8, SF6, CotW, 2XKO + 240 More)',
          tab: 'fgc',
          target: '#fgcSlotCard',
          scrollCard: true,
          body: `
            <p>Stream official PNG character renders directly from <strong>Tournament Stream Helper (TSH)</strong> across <strong>244 fighting games</strong> — zero manual downloads required:</p>
            <ul class="tut-list">
              <li><strong>Solo Main or VS / Tag Duo:</strong> Place 1 main fighter or 2 fighters head-to-head with diagonal VS slices, lightning/slash dividers, VS emblems, and pro nameplates.</li>
              <li><strong>🎯 Smart TSH Eyesights:</strong> Uses official TSH eyesight coordinates to frame any character cleanly, plus full control over scale, rotation, flip, comic sticker outlines, rim-light aura, duotone, bottom fade, and fighting-stance animations.</li>
              <li><strong>Direct Drag &amp; Scale:</strong> Click any fighter right on the canvas to reposition or resize them with the Gizmo, or upload your own custom PNG!</li>
            </ul>
          `,
          demoLabel: '✨ Try: 2XKO Duo Tag (TSH)',
          demoPreset: 'fgc-2xko-tag'
        },
        {
          chapter: '05 · Mutator & Saving',
          title: 'Creative Mutator & Custom Presets',
          tab: 'temas',
          target: '#mutAll',
          scrollCard: true,
          body: `
            <p>Generate unique variations without starting from scratch:</p>
            <ul class="tut-list">
              <li><strong>Partial Mutators:</strong> Randomize <em>only Colors</em>, <em>only Shapes</em>, <em>only Type</em>, or <em>only FX</em> while keeping everything else untouched.</li>
              <li><strong>🌱 New Seed:</strong> Rearranges the composition of shapes while keeping the exact same aesthetic.</li>
              <li><strong>Save &amp; JSON:</strong> Save your custom intros in your browser or export/import <code>.json</code> files to share or back up.</li>
            </ul>
          `
        },
        {
          chapter: '05 · Cartridge Mode 🔒',
          title: 'Anchor + Cartridge: Fixed Broadcast Frame',
          tab: 'layout',
          target: '.cartridge-lock-card',
          body: `
            <p>Keep a consistent channel identity while swapping the theme for every game or stream:</p>
            <ol class="tut-list">
              <li>Pick your favorite <strong>Layout</strong> below (e.g. <em>Editorial Magazine</em>, <em>Sony PVM Rack</em>, or <em>Retro OS 2099</em>) and enter your channel name &amp; stream title.</li>
              <li>Turn on the green <strong>🔒 Cartridge Mode (Fixed Frame)</strong> switch.</li>
              <li>Jump back to <strong>Themes</strong> and click any style (<em>Tekken</em>, <em>Frutiger Aero</em>, <em>A24 Cinema</em>, <em>3D Chrome</em>...): <strong>your layout frame stays locked</strong> while only the visual cartridge inside swaps!</li>
            </ol>
          `,
          demoLabel: '✨ Try: Editorial Magazine Frame',
          demoPreset: 'layout-revista-persiana'
        },
        {
          chapter: '06 · Layouts & Alpha',
          title: '7 Broadcast Layouts & OBS Alpha Transparency',
          tab: 'layout',
          target: '[data-path="layout.transparentBg"]',
          scrollCard: true,
          body: `
            <p>Frame your stream intro like a TV network or magazine cover:</p>
            <ul class="tut-list">
              <li><strong>🏁 Global Transparent Background (OBS Alpha):</strong> Strips the solid backdrop and shows a dark checkerboard. Export directly over gameplay or Blender scenes in OBS with <strong>real alpha transparency</strong> (no chroma key needed).</li>
              <li><strong>7 Architectures:</strong> <em>Editorial Magazine</em>, <em>Sony PVM Rack</em>, <em>Retro OS 2099</em>, <em>Museum Glass</em>, <em>Shibuya Arcade Kiosk</em>, <em>Floating Side Dock</em>, or <em>Full Canvas</em>.</li>
              <li><strong>Clean Open Side Panel:</strong> Leaves a sleek framed side zone where you can place schedules, alerts, or anything else in OBS.</li>
            </ul>
          `
        },
        {
          chapter: '07 · Solo 3D & Loops 🧊',
          title: 'Solo 3D Mode & Mathematically Seamless Loops',
          tab: 'escena3d',
          target: '.solo3d-card',
          scrollCard: true,
          body: `
            <p>Need a pure transparent 3D spinning title you can loop forever in OBS or Premiere?</p>
            <ul class="tut-list">
              <li><strong>🧊 Solo 3D Text Mode:</strong> Instantly hides the background, 2D layers, HUDs, and layout frames so you work <strong>exclusively on your 3D text &amp; orbits</strong> over 100% alpha transparency.</li>
              <li><strong>🔁 Seamless Perfect Loop:</strong> Locks all 3D motions, orbiting phrases, waves, props, and HDRI chrome reflections into exact integer cycles (<code>4s–15s</code>) with <strong>zero jump at the loop seam</strong>.</li>
              <li><strong>1-Click Export:</strong> Click <strong>🧊 OBS HTML 3D</strong> for an infinite 60 FPS transparent Browser Source, or <strong>🎬 Record 3D Loop</strong> to save a transparent <code>WebM VP9</code> video clip.</li>
            </ul>
          `,
          demoLabel: '✨ Try: 3D Chrome Orbit',
          demoPreset: 'nordi-3d-orbit'
        },
        {
          chapter: '08 · 3D Orbits & Props',
          title: 'Extruded 3D Text, 3 Orbits & 3D Sculptures',
          tab: 'escena3d',
          target: '#orbitTabs',
          scrollCard: true,
          body: `
            <p>Activate up to <strong>3 independent 3D orbital phrases</strong> sweeping <em>in front of and behind</em> your extruded 3D title in a real WebGL Z-Buffer:</p>
            <ul class="tut-list">
              <li>Select <strong>Orbit 1, 2, or 3</strong> (the green dot shows active orbits) and type any phrase.</li>
              <li><strong>5 3D Geometries:</strong> <em>Orbital Ring</em>, <em>Crossed Double Ring</em>, <em>DNA Helix</em>, <em>Saturn Halo</em>, and <em>Wave Ribbon</em>.</li>
              <li><strong>8 HDRI Materials &amp; 10 Choreographies:</strong> Mix <em>Studio Chrome</em>, <em>Amethyst</em>, <em>Oil-Slick</em>, <em>Bubble Magenta</em>, or <em>Liquid Gold</em> with <em>Fluid C4D Drift</em>, <em>360° Spin</em>, <em>Helical Twist</em>, or <em>Slam Bounce</em>.</li>
              <li><strong>3D Sculptures:</strong> Add a <em>3D Glass Star</em>, <em>Torus Knot</em>, <em>Mercury Spheres</em>, <em>Gyro Rings</em>, or <em>Voxel Cubes</em> in the same depth buffer.</li>
            </ul>
          `,
          demoLabel: '✨ Try: Multi-Orbit 3D Chaos',
          demoPreset: 'chrome-vortex-3d'
        },
        {
          chapter: '09 · Background & FPS',
          title: 'Mixable Palettes, 15 Backgrounds & Aesthetic FPS',
          tab: 'fondo',
          target: '.swatch-grid',
          scrollCard: true,
          body: `
            <p>Transform the entire color mood without losing your layout or typography:</p>
            <ul class="tut-list">
              <li><strong>7 Swatches + ↻ Rotate:</strong> Edit any color live or pick from <strong>32 curated palettes</strong> below.</li>
              <li><strong>15 Background Engines:</strong> <em>Organic Aurora Mesh</em>, <em>Mercury Waves</em>, <em>Analog CRT Phosphor</em>, <em>80s Horizon</em>, <em>Hypnotic Spiral</em>, <em>Topographic</em>, and more.</li>
              <li><strong>Aesthetic FPS:</strong> Drop to <code>12 FPS</code> or <code>15 FPS</code> for tactile stop-motion / risograph charm, <code>24 FPS</code> for cinema, or keep <code>60 FPS</code> silky smooth.</li>
            </ul>
          `
        },
        {
          chapter: '10 · Dual Shape Layers',
          title: 'Mix 2 Generative Systems (Shapes + Layer 2)',
          tab: 'capa1',
          target: '[data-path="layer1.type"]',
          scrollCard: true,
          body: `
            <p>Stack <strong>2 live generative layers</strong> (<em>Shapes</em> in front + <em>Layer 2</em> behind) from <strong>22 visual systems</strong>:</p>
            <ul class="tut-list">
              <li><strong>Warm Riso Combo:</strong> <em>Risograph Stipple Orbs</em> on Layer 1 + <em>Organic Liquid Blobs</em> on Layer 2.</li>
              <li><strong>Wild Combos:</strong> <em>Liquid Glass Stars</em> + <em>Mercury</em>, <em>Cyber-Sigils</em> + <em>Particles</em>, <em>CRT Tunnel</em> + <em>Pixel Sorting</em>, or <em>Electric Arcs</em> + <em>Kinetic Slashes</em>.</li>
              <li><strong>Blend Modes:</strong> Try <code>Screen</code> or <code>Additive</code> for neon glow, <code>Multiply</code> for riso ink on paper, and <code>Difference</code> for underground acid visuals.</li>
            </ul>
          `
        },
        {
          chapter: '11 · 2D Typography',
          title: '46+ Fonts, Liquid Chrome & Custom .TTF/.OTF',
          tab: 'texto',
          target: '#btnUploadFont',
          scrollCard: true,
          body: `
            <p>Complete typographic control for your main title, eyebrow, and subtitle:</p>
            <ul class="tut-list">
              <li><strong>⬆ Upload .TTF/.OTF:</strong> Load any custom font from your PC — it works in both 2D and 3D and gets <strong>embedded directly inside exported OBS HTML</strong>.</li>
              <li><strong>Stretch X / Y:</strong> Push <code>Stretch Y</code> above <code>1.15</code> for bold editorial poster proportions.</li>
              <li><strong>Liquid Chrome Fills + Glints ✦:</strong> Try <em>Amethyst Chrome</em>, <em>Oil-Slick Holo</em>, or <em>Bubble Magenta</em> and dial up <code>Chrome Glints ✦</code>.</li>
              <li><strong>11 Kinetic Animations:</strong> Breathe, per-letter wave, glitch, typewriter decoder, split slice, stop-motion jitter, or bass pulse.</li>
            </ul>
          `
        },
        {
          chapter: '12 · Standby & HUDs',
          title: 'Corner Logo, Countdown, Ticker & 12 HUDs',
          tab: 'standby',
          target: '#btnUploadLogo',
          scrollCard: true,
          body: `
            <p>Everything needed for a polished broadcast standby screen:</p>
            <ul class="tut-list">
              <li><strong>Corner Badge / Custom Logo:</strong> Use your initials in hollow bubble, pill, hex, or stamp styles — or click <strong>⬆ Upload PNG/SVG Logo</strong>.</li>
              <li><strong>Live Countdown:</strong> Set duration in seconds (e.g. <code>300</code> = 5 min), pick a display style, and press <code>R</code> inside OBS Interact mode anytime to reset it.</li>
              <li><strong>Ticker &amp; 12 Themed HUDs:</strong> Add a scrolling news/schedule bar plus full-frame HUDs (<em>Liquid Glass Blueprint</em>, <em>CRT Oscilloscope</em>, <em>1986 VHS</em>, <em>2.39:1 Cinema</em>, <em>Tactical Compass</em>, etc.).</li>
            </ul>
          `
        },
        {
          chapter: '13 · Optical Post-FX',
          title: 'Riso Grain, Fast Bloom, Glitch & CRT Optics',
          tab: 'fx',
          target: '[data-path="fx.bloomAmount"]',
          scrollCard: true,
          body: `
            <p>Add final studio-grade polish at full 60 FPS:</p>
            <ul class="tut-list">
              <li><strong>Risograph Grain:</strong> Dial in <em>Grain Amount</em> and <em>Grain FPS</em> (12–15 FPS gives an authentic analog print feel).</li>
              <li><strong>Optical Bloom:</strong> Quarter-res GPU-friendly soft glow that makes chrome 3D text and neon accents pop without tanking FPS.</li>
              <li><strong>CRT Signal Warp &amp; RGB Aberration:</strong> Analog voltage modulation, VHS wobble, scanlines, glitch slices, and full color grading.</li>
            </ul>
          `
        },
        {
          chapter: '14 · Audio & Export',
          title: 'Audio Reactivity + Using Your Intro in OBS',
          tab: 'audio',
          target: '.topbar-actions',
          body: `
            <p>In the <strong>🎵 Audio</strong> tab, upload an <code>MP3/WAV</code> or connect your mic so shapes, 3D text, and the spectrum visualizer pulse to the bass.</p>
            <p style="margin-top:6px;"><strong>Exporting your creation takes 1 click:</strong></p>
            <ul class="tut-list">
              <li><strong>📡 OBS HTML (Best for live streams):</strong> Downloads 1 self-contained <code>.html</code> file. In OBS add <em>Browser Source → Local File → 1920×1080 → 60 FPS</em>. Ultra-lightweight, live countdown, and preserves <strong>transparent backgrounds</strong>.</li>
              <li><strong>● Record Video:</strong> Captures a <code>WebM VP9</code> (with alpha transparency!) or <code>MP4</code> clip — with optional Seamless 3D Loop &amp; music — ready for OBS Media Source or video editors.</li>
              <li><strong>📷 PNG &amp; ⛶ (Key F):</strong> Save a crisp frame (transparent if alpha is on) or run clean fullscreen standby mode.</li>
            </ul>
            <p class="tut-tip">🎉 You're all set! Click <strong>Finish</strong> to start creating.</p>
          `
        }
      ];
    }

    _buildDOM() {
      const root = document.createElement('div');
      root.id = 'tutorialRoot';
      root.className = 'tut-root';
      root.innerHTML = `
        <div class="tut-backdrop" id="tutBackdrop"></div>
        <div class="tut-spotlight" id="tutSpotlight"></div>
        <div class="tut-card" id="tutCard" role="dialog" aria-label="Interactive tutorial">
          <div class="tut-card-head">
            <div class="tut-meta">
              <span class="tut-badge" id="tutStepBadge">Step 1 / 14</span>
              <select class="tut-jump" id="tutJumpSelect" title="Jump to any chapter"></select>
            </div>
            <button class="btn btn-sm tut-exit-btn" id="tutBtnExit" title="Exit tutorial (ESC)">✕ Exit Tutorial</button>
          </div>
          <div class="tut-progress"><div class="tut-progress-bar" id="tutProgressBar"></div></div>
          <div class="tut-card-body">
            <h3 id="tutTitle"></h3>
            <div class="tut-content" id="tutContent"></div>
            <div class="tut-demo-wrap" id="tutDemoWrap" style="display:none;">
              <button class="btn btn-obs btn-sm" id="tutBtnDemo"></button>
            </div>
          </div>
          <div class="tut-card-foot">
            <button class="btn btn-sm" id="tutBtnPrev">← Prev</button>
            <span class="tut-kbd-hint">← / → navigate · ESC exit</span>
            <button class="btn btn-accent btn-sm" id="tutBtnNext">Next →</button>
          </div>
        </div>
      `;
      document.body.appendChild(root);

      this.root = root;
      this.spotlight = root.querySelector('#tutSpotlight');
      this.card = root.querySelector('#tutCard');
      this.badge = root.querySelector('#tutStepBadge');
      this.jumpSel = root.querySelector('#tutJumpSelect');
      this.progressBar = root.querySelector('#tutProgressBar');
      this.titleEl = root.querySelector('#tutTitle');
      this.contentEl = root.querySelector('#tutContent');
      this.demoWrap = root.querySelector('#tutDemoWrap');
      this.btnDemo = root.querySelector('#tutBtnDemo');
      this.btnPrev = root.querySelector('#tutBtnPrev');
      this.btnNext = root.querySelector('#tutBtnNext');
      this.btnExit = root.querySelector('#tutBtnExit');

      this.steps.forEach((s, idx) => {
        const opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = `${idx + 1}. ${s.chapter.replace(/^\d+\s*·\s*/, '')}`;
        this.jumpSel.appendChild(opt);
      });
    }

    _bindEvents() {
      this.btnExit.addEventListener('click', () => this.stop());
      this.btnPrev.addEventListener('click', () => this.prev());
      this.btnNext.addEventListener('click', () => {
        if (this.stepIdx >= this.steps.length - 1) this.stop();
        else this.next();
      });
      this.jumpSel.addEventListener('change', (e) => {
        this.goTo(parseInt(e.target.value, 10) || 0);
      });
      this.btnDemo.addEventListener('click', () => {
        const step = this.steps[this.stepIdx];
        if (step && step.demoPreset && this.hooks.loadPreset) {
          this.hooks.loadPreset(step.demoPreset);
          if (step.tab && this.hooks.switchTab) this.hooks.switchTab(step.tab);
          setTimeout(() => this._positionSpotlightAndCard(), 80);
        }
      });

      this._onResize = () => {
        if (this.active) this._positionSpotlightAndCard();
      };
      this._onKeyDown = (e) => {
        if (!this.active) return;
        const tag = document.activeElement && document.activeElement.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (e.key === 'Escape') {
          e.preventDefault();
          this.stop();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          if (this.stepIdx < this.steps.length - 1) this.next();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          if (this.stepIdx > 0) this.prev();
        }
      };

      window.addEventListener('resize', this._onResize);
      window.addEventListener('keydown', this._onKeyDown);
      const inspBody = document.querySelector('.inspector-body');
      if (inspBody) {
        inspBody.addEventListener('scroll', () => {
          if (this.active) this._positionSpotlightAndCard();
        });
      }
    }

    start(startIdx) {
      this.active = true;
      this.root.classList.add('open');
      this.goTo(typeof startIdx === 'number' ? startIdx : 0);
      if (this.hooks.toast) this.hooks.toast('🎓 Interactive tutorial started');
    }

    stop() {
      if (!this.active) return;
      this.active = false;
      this.root.classList.remove('open');
      if (this.hooks.toast) this.hooks.toast('Tutorial closed — time to create!');
    }

    next() {
      if (this.stepIdx < this.steps.length - 1) this.goTo(this.stepIdx + 1);
    }

    prev() {
      if (this.stepIdx > 0) this.goTo(this.stepIdx - 1);
    }

    goTo(idx) {
      this.stepIdx = Math.max(0, Math.min(this.steps.length - 1, idx));
      const step = this.steps[this.stepIdx];

      if (step.tab && this.hooks.switchTab) {
        this.hooks.switchTab(step.tab);
      }

      this.badge.textContent = `Step ${this.stepIdx + 1} / ${this.steps.length}`;
      this.jumpSel.value = String(this.stepIdx);
      this.progressBar.style.width = `${((this.stepIdx + 1) / this.steps.length) * 100}%`;
      this.titleEl.textContent = step.title;
      this.contentEl.innerHTML = step.body;

      if (step.demoPreset && step.demoLabel) {
        this.demoWrap.style.display = 'flex';
        this.btnDemo.textContent = step.demoLabel;
      } else {
        this.demoWrap.style.display = 'none';
      }

      this.btnPrev.disabled = this.stepIdx === 0;
      this.btnPrev.style.opacity = this.stepIdx === 0 ? '0.45' : '1';
      this.btnNext.textContent = this.stepIdx === this.steps.length - 1 ? '✓ Finish' : 'Next →';

      const targetEl = this._resolveTarget(step);
      if (targetEl && targetEl.scrollIntoView) {
        targetEl.scrollIntoView({ behavior: 'instant', block: 'center' });
      }
      requestAnimationFrame(() => this._positionSpotlightAndCard());
    }

    _resolveTarget(step) {
      if (!step || !step.target) return null;
      const el = document.querySelector(step.target);
      if (!el) return null;
      if (step.scrollCard) {
        const card = el.closest('.panel-card');
        if (card) return card;
      }
      return el;
    }

    _positionSpotlightAndCard() {
      const step = this.steps[this.stepIdx];
      const targetEl = this._resolveTarget(step);
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      if (targetEl) {
        const r = targetEl.getBoundingClientRect();
        const pad = 7;
        const left = Math.max(6, r.left - pad);
        const top = Math.max(6, r.top - pad);
        const width = Math.min(vw - left - 6, r.width + pad * 2);
        const height = Math.min(vh - top - 6, r.height + pad * 2);

        this.spotlight.style.display = 'block';
        this.spotlight.style.left = `${left}px`;
        this.spotlight.style.top = `${top}px`;
        this.spotlight.style.width = `${Math.max(24, width)}px`;
        this.spotlight.style.height = `${Math.max(24, height)}px`;

        const cardW = Math.min(430, vw - 28);
        const cardH = this.card.offsetHeight || 340;
        let cx, cy;

        if (r.left > vw * 0.48) {
          cx = Math.max(16, r.left - cardW - 22);
          cy = Math.max(64, Math.min(vh - cardH - 16, r.top + (r.height - cardH) * 0.35));
        } else if (r.bottom + cardH + 24 < vh) {
          cx = Math.max(16, Math.min(vw - cardW - 16, r.left + (r.width - cardW) * 0.5));
          cy = r.bottom + 18;
        } else {
          cx = Math.max(16, Math.min(vw - cardW - 16, r.right + 18));
          if (cx + cardW > vw - 16) cx = Math.max(16, (vw - cardW) * 0.5);
          cy = Math.max(64, Math.min(vh - cardH - 16, (vh - cardH) * 0.5));
        }

        this.card.style.left = `${Math.round(cx)}px`;
        this.card.style.top = `${Math.round(cy)}px`;
      } else {
        this.spotlight.style.display = 'none';
        const cardW = Math.min(430, vw - 28);
        const cardH = this.card.offsetHeight || 320;
        this.card.style.left = `${Math.round((vw - cardW) * 0.5)}px`;
        this.card.style.top = `${Math.round((vh - cardH) * 0.5)}px`;
      }
    }
  }

  IntroStudio.IntroTutorial = IntroTutorial;
})(window);

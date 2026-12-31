(function (global) {
  'use strict';

  const IntroStudio = (global.IntroStudio = global.IntroStudio || {});

  /**
   * Self-contained factory so `createIntroEngineRuntime.toString()` can be embedded
   * verbatim into exported standalone single-file OBS HTML files without fetch/CORS.
   */
  function createIntroEngineRuntime() {
    function mulberry32(seed) {
      let a = (seed >>> 0) || 1;
      return function () {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function hexToRgb(hex) {
      if (!hex || typeof hex !== 'string') return { r: 255, g: 255, b: 255 };
      let h = hex.trim().replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      const n = parseInt(h, 16);
      if (isNaN(n)) return { r: 255, g: 255, b: 255 };
      return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
    }

    function rgba(hex, alpha) {
      const c = hexToRgb(hex);
      return `rgba(${c.r},${c.g},${c.b},${Math.max(0, Math.min(1, alpha))})`;
    }

    function shadeHex(hex, factor) {
      const c = hexToRgb(hex);
      const r = Math.max(0, Math.min(255, Math.round(c.r * factor)));
      const g = Math.max(0, Math.min(255, Math.round(c.g * factor)));
      const b = Math.max(0, Math.min(255, Math.round(c.b * factor)));
      return `rgb(${r},${g},${b})`;
    }

    function mixRgb(c1, c2, t) {
      return {
        r: Math.round(c1.r + (c2.r - c1.r) * t),
        g: Math.round(c1.g + (c2.g - c1.g) * t),
        b: Math.round(c1.b + (c2.b - c1.b) * t)
      };
    }

    function clamp(v, lo, hi) {
      return v < lo ? lo : v > hi ? hi : v;
    }

    class IntroEngine {
      constructor(canvas, config) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d', { alpha: true, willReadFrequently: false });
        this.config = config;

        this.running = true;
        this.time = 0;
        this._lastTs = 0;
        this._frameAccum = 0;
        this._rafId = null;

        this.fps = 60;
        this._fpsFrames = 0;
        this._fpsTimer = 0;

        // Interactive pointer state (normalized -1..1 and canvas px)
        this.pointer = { x: 0.5, y: 0.5, active: false, down: false, ripple: 0, rx: 0.5, ry: 0.5 };

        // Audio state (updated externally by UI or zeroed)
        this.audio = { bass: 0, mid: 0, treble: 0, level: 0, bins: null };

        // Live countdown tracking
        this.countdownRemaining = (config.standby && config.standby.countdownSeconds) || 300;

        // Caches
        this._orbCache = new Map();
        this._grainCanvas = null;
        this._grainKey = '';
        this._grainTick = 0;
        this._grainOffset = { x: 0, y: 0 };
        this._halftoneCanvas = null;
        this._halftoneSize = 0;
        this._scanlineCanvas = null;
        this._scanlineDensity = 0;
        this._fxCanvas = document.createElement('canvas');
        this._fxCtx = this._fxCanvas.getContext('2d');
        this._bloomCanvas = document.createElement('canvas');
        this._bloomCtx = this._bloomCanvas.getContext('2d');
        this._stageCanvas = document.createElement('canvas');
        this._stageCtx = this._stageCanvas.getContext('2d');
        this._gl3d = null;
        this._drag3d = { active: false, lastX: 0, lastY: 0 };
        this.editMode = true; // Interactive Figma/OBS Gizmo select/move/resize mode
        this._lastBounds = {};
        this.isExportMode = false;
        this._logoImg = null;
        this._logoSrc = null;

        this._entities1 = [];
        this._entities2 = [];
        this._lastEntitySig = '';
        this._fgcCache = new Map();
        this._fgcOffscreen = document.createElement('canvas');
        this._fgcOffCtx = this._fgcOffscreen.getContext('2d');
        this._stageProj = { scale: 1, offX: 0, offY: 0 };

        this.resize(config.meta.width || 1920, config.meta.height || 1080);
        this._syncFgcImages();
        this.rebuildEntities();
        this._bindPointer();
      }

      _bindPointer() {
        const el = this.canvas;
        if (!el) return;
        el.addEventListener('pointermove', (e) => {
          const rect = el.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          this.pointer.x = clamp((e.clientX - rect.left) / rect.width, 0, 1);
          this.pointer.y = clamp((e.clientY - rect.top) / rect.height, 0, 1);
          this.pointer.active = true;
          if (this._drag3d.active && (!this.editMode || e.altKey) && this._gl3d && this.config.scene3d && this.config.scene3d.enabled && this.config.scene3d.cameraDragOrbit !== false) {
            const dx = (e.clientX - this._drag3d.lastX) / rect.width;
            const dy = (e.clientY - this._drag3d.lastY) / rect.height;
            this._gl3d.dragRotY += dx * 3.4;
            this._gl3d.dragRotX = clamp(this._gl3d.dragRotX + dy * 2.4, -1.25, 1.25);
            this._drag3d.lastX = e.clientX;
            this._drag3d.lastY = e.clientY;
          }
        });
        el.addEventListener('pointerleave', () => {
          this.pointer.active = false;
        });
        el.addEventListener('pointerdown', (e) => {
          const rect = el.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          this.pointer.rx = clamp((e.clientX - rect.left) / rect.width, 0, 1);
          this.pointer.ry = clamp((e.clientY - rect.top) / rect.height, 0, 1);
          this.pointer.ripple = 1.0;
          this.pointer.down = true;
          this._drag3d.active = true;
          this._drag3d.lastX = e.clientX;
          this._drag3d.lastY = e.clientY;
        });
        el.addEventListener('dblclick', () => {
          if (this._gl3d) {
            this._gl3d.dragRotX = 0;
            this._gl3d.dragRotY = 0;
          }
        });
        window.addEventListener('pointerup', () => {
          this.pointer.down = false;
          this._drag3d.active = false;
        });
      }

      resize(w, h) {
        w = Math.max(320, Math.round(w));
        h = Math.max(240, Math.round(h));
        if (this.canvas.width !== w || this.canvas.height !== h) {
          this.canvas.width = w;
          this.canvas.height = h;
        }
        if (this._fxCanvas.width !== w || this._fxCanvas.height !== h) {
          this._fxCanvas.width = w;
          this._fxCanvas.height = h;
        }
        if (this._stageCanvas.width !== w || this._stageCanvas.height !== h) {
          this._stageCanvas.width = w;
          this._stageCanvas.height = h;
        }
        if (this._gl3d) this._gl3d.resize(w, h);
      }

      reset3DCamera() {
        if (this._gl3d) {
          this._gl3d.dragRotX = 0;
          this._gl3d.dragRotY = 0;
        }
      }

      getSelectableBounds() {
        return this._lastBounds || {};
      }

      _ensure3D(w, h) {
        if (this._gl3d) {
          this._gl3d.resize(w, h);
          return this._gl3d;
        }
        const Ctor = (typeof WebGL3DRenderer !== 'undefined' && WebGL3DRenderer) ||
          (window.IntroStudio && window.IntroStudio.WebGL3DRenderer);
        if (!Ctor) return null;
        this._gl3d = new Ctor(w, h);
        return this._gl3d;
      }

      setConfig(cfg, forceRebuild) {
        const prevSec = this.config && this.config.standby ? this.config.standby.countdownSeconds : 300;
        this.config = cfg;
        if (cfg.meta.width !== this.canvas.width || cfg.meta.height !== this.canvas.height) {
          this.resize(cfg.meta.width, cfg.meta.height);
        }
        if (cfg.standby.countdownSeconds !== prevSec) {
          this.countdownRemaining = cfg.standby.countdownSeconds;
        }
        this._syncLogo();
        this._syncFgcImages();
        const sig = [
          cfg.meta.seed,
          cfg.layer1.type,
          cfg.layer1.count,
          cfg.layer2.type,
          cfg.layer2.count
        ].join('|');
        if (forceRebuild || sig !== this._lastEntitySig) {
          this.rebuildEntities();
          this._lastEntitySig = sig;
        }
      }

      _syncLogo() {
        const src = this.config.standby && this.config.standby.badgeImageData;
        if (src === this._logoSrc) return;
        this._logoSrc = src;
        if (!src) {
          this._logoImg = null;
          return;
        }
        const img = new Image();
        img.onload = () => {
          this._logoImg = img;
        };
        img.src = src;
      }

      resetCountdown() {
        this.countdownRemaining = this.config.standby.countdownSeconds || 300;
      }

      rebuildEntities() {
        const seed = (this.config.meta && this.config.meta.seed) || 42;
        this._entities1 = this._createEntities(this.config.layer1, seed * 13 + 7);
        this._entities2 = this._createEntities(this.config.layer2, seed * 29 + 101);
        this._lastEntitySig = [
          seed,
          this.config.layer1.type,
          this.config.layer1.count,
          this.config.layer2.type,
          this.config.layer2.count
        ].join('|');
      }

      _createEntities(layerCfg, seed) {
        const rng = mulberry32(seed);
        const count = Math.max(1, Math.min(140, Math.round(layerCfg.count || 8)));
        const list = [];
        // Place initial entities with stratified golden-angle spacing so edges & corners look composed like La Persiana!
        for (let i = 0; i < count; i++) {
          const angle = i * 2.3999632 + rng() * 0.45;
          const ring = Math.sqrt((i + 0.5) / count);
          const bx = 0.5 + Math.cos(angle) * ring * 0.54;
          const by = 0.5 + Math.sin(angle) * ring * 0.54;
          const splatDrops = [];
          for (let d = 0; d < 10; d++) {
            splatDrops.push({
              ang: rng() * Math.PI * 2,
              dist: 0.65 + rng() * 1.15,
              rad: 0.08 + rng() * 0.24
            });
          }
          const blobHarmonics = [];
          for (let h = 0; h < 4; h++) {
            blobHarmonics.push({
              freq: 2 + h,
              amp: 0.08 + rng() * 0.14,
              phase: rng() * Math.PI * 2,
              spd: (rng() - 0.5) * 1.6
            });
          }
          list.push({
            id: i,
            bx,
            by,
            x: bx,
            y: by,
            vx: (rng() - 0.5) * 0.16,
            vy: (rng() - 0.5) * 0.16,
            sizeRand: rng(),
            colorIdx: i % 5,
            shadeIdx: (i + 2) % 5,
            phase: rng() * Math.PI * 2,
            phase2: rng() * Math.PI * 2,
            rot: rng() * Math.PI * 2,
            rotSpeed: (rng() - 0.5) * 1.4,
            orbitR: 0.12 + rng() * 0.36,
            orbitSpeed: (0.25 + rng() * 0.75) * (rng() > 0.5 ? 1 : -1),
            variant: Math.floor(rng() * 6),
            depth: 0.35 + rng() * 0.65,
            splatDrops,
            blobHarmonics
          });
        }
        return list;
      }

      start() {
        this.running = true;
        this._lastTs = performance.now();
        const loop = (ts) => {
          this._rafId = requestAnimationFrame(loop);
          const rawDt = Math.min(0.1, Math.max(0.001, (ts - this._lastTs) / 1000));
          this._lastTs = ts;

          // FPS counter
          this._fpsFrames++;
          this._fpsTimer += rawDt;
          if (this._fpsTimer >= 0.5) {
            this.fps = Math.round(this._fpsFrames / this._fpsTimer);
            this._fpsFrames = 0;
            this._fpsTimer = 0;
          }

          if (!this.running) return;

          const limit = this.config.meta.fpsLimit || 60;
          this._frameAccum += rawDt;
          const minStep = limit >= 58 ? 0 : 1 / limit;
          if (this._frameAccum < minStep) return;

          const dt = this._frameAccum;
          this._frameAccum = 0;

          this.step(dt);
          this.render();
        };
        if (this._rafId) cancelAnimationFrame(this._rafId);
        this._rafId = requestAnimationFrame(loop);
      }

      stop() {
        this.running = false;
      }

      destroy() {
        this.running = false;
        if (this._rafId) cancelAnimationFrame(this._rafId);
      }

      step(dt) {
        const gSpeed = this.config.meta.speedGlobal != null ? this.config.meta.speedGlobal : 1.0;
        this.time += dt * gSpeed;

        if (this.pointer.ripple > 0) {
          this.pointer.ripple = Math.max(0, this.pointer.ripple - dt * 1.8);
        }

        if (this.config.standby.countdownEnabled && this.config.standby.countdownRunning) {
          this.countdownRemaining = Math.max(0, this.countdownRemaining - dt);
        }

        // Grain frame stepping (authentic 12fps/15fps print texture jitter)
        const grainFps = (this.config.fx && this.config.fx.grainFps) || 15;
        this._grainTick += dt * grainFps;
        if (this._grainTick >= 1) {
          this._grainTick %= 1;
          this._grainOffset.x = Math.floor(Math.random() * 256);
          this._grainOffset.y = Math.floor(Math.random() * 256);
        }
      }

      // ---- Procedural Riso Stipple Sphere Sprite Generator ----
      _getRisoOrbSprite(colorHex, shadeHex, softness, stipple) {
        const sKey = Math.round(softness * 10);
        const stKey = Math.round(stipple * 10);
        const key = `${colorHex}|${shadeHex}|${sKey}|${stKey}`;
        const existing = this._orbCache.get(key);
        if (existing) return existing;

        if (this._orbCache.size > 48) {
          const first = this._orbCache.keys().next().value;
          this._orbCache.delete(first);
        }

        const size = 240;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const octx = c.getContext('2d');
        const img = octx.createImageData(size, size);
        const data = img.data;

        const base = hexToRgb(colorHex);
        const shade = hexToRgb(shadeHex);
        const hi = mixRgb(base, { r: 255, g: 252, b: 240 }, 0.35);
        const cx = size * 0.5;
        const cy = size * 0.5;
        const radius = size * 0.44;
        const softEdge = 0.08 + softness * 0.48;
        const stipAmt = stipple * 0.52;

        // Deterministic fast integer hash for rich blue-ish stipple grain
        for (let y = 0; y < size; y++) {
          const dy = (y - cy) / radius;
          for (let x = 0; x < size; x++) {
            const dx = (x - cx) / radius;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > 1.15) continue;

            // Pseudo-random per pixel
            let h = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
            h = Math.imul(h ^ (h >>> 13), 1274126177);
            const n = ((h ^ (h >>> 16)) >>> 0) / 4294967296;

            // Directional lighting (top-left warm light, bottom-right shaded stipple crescent)
            const lightDot = clamp((dx * 0.55 + dy * 0.65 + 0.45), 0, 1);
            const rimShade = clamp(Math.pow(dist, 1.8) * 0.65 + lightDot * 0.55, 0, 1);

            // Alpha falloff with stippled transition
            const edgeStart = 1.0 - softEdge;
            let alpha = 1.0;
            if (dist > edgeStart) {
              const t = clamp((dist - edgeStart) / (1.08 - edgeStart), 0, 1);
              // Smoothstep falloff + stipple jitter
              const smooth = 1 - t * t * (3 - 2 * t);
              const dithered = smooth + (n - 0.5) * stipAmt * (0.4 + t * 1.4);
              alpha = clamp(dithered, 0, 1);
              if (stipple > 0.35) {
                // Crisp riso ink micro-dot boost near rim
                alpha = clamp((alpha - 0.12) * 1.25, 0, 1);
              }
            }

            if (alpha <= 0.01) continue;

            // Color mix with stippled shadow grain (key visual signature of La Persiana!)
            const shadeMix = clamp(rimShade + (n - 0.5) * stipAmt * 0.95, 0, 1);
            let col;
            if (shadeMix < 0.38) {
              col = mixRgb(hi, base, shadeMix / 0.38);
            } else {
              col = mixRgb(base, shade, (shadeMix - 0.38) / 0.62);
            }

            const idx = (y * size + x) * 4;
            data[idx] = col.r;
            data[idx + 1] = col.g;
            data[idx + 2] = col.b;
            data[idx + 3] = Math.round(alpha * 255);
          }
        }

        octx.putImageData(img, 0, 0);
        this._orbCache.set(key, c);
        return c;
      }

      _getGrainCanvas(sizePx, colored) {
        const key = `${sizePx}|${colored ? 1 : 0}`;
        if (this._grainCanvas && this._grainKey === key) return this._grainCanvas;
        const dim = 256;
        const c = document.createElement('canvas');
        c.width = dim;
        c.height = dim;
        const gctx = c.getContext('2d');
        const img = gctx.createImageData(dim, dim);
        const d = img.data;
        const step = Math.max(1, Math.round(sizePx));
        for (let y = 0; y < dim; y += step) {
          for (let x = 0; x < dim; x += step) {
            const v = Math.floor(Math.random() * 255);
            const r = colored ? Math.floor(Math.random() * 255) : v;
            const g = colored ? Math.floor(Math.random() * 255) : v;
            const b = colored ? Math.floor(Math.random() * 255) : v;
            for (let sy = 0; sy < step && y + sy < dim; sy++) {
              for (let sx = 0; sx < step && x + sx < dim; sx++) {
                const i = ((y + sy) * dim + (x + sx)) * 4;
                d[i] = r;
                d[i + 1] = g;
                d[i + 2] = b;
                d[i + 3] = 255;
              }
            }
          }
        }
        gctx.putImageData(img, 0, 0);
        this._grainCanvas = c;
        this._grainKey = key;
        return c;
      }

      _getHalftoneCanvas(dotSize) {
        const s = Math.max(4, Math.round(dotSize));
        if (this._halftoneCanvas && this._halftoneSize === s) return this._halftoneCanvas;
        const c = document.createElement('canvas');
        c.width = s * 2;
        c.height = s * 2;
        const hctx = c.getContext('2d');
        hctx.clearRect(0, 0, c.width, c.height);
        hctx.fillStyle = 'rgba(0,0,0,0.85)';
        const r = s * 0.34;
        hctx.beginPath();
        hctx.arc(s * 0.5, s * 0.5, r, 0, Math.PI * 2);
        hctx.arc(s * 1.5, s * 1.5, r, 0, Math.PI * 2);
        hctx.fill();
        this._halftoneCanvas = c;
        this._halftoneSize = s;
        return c;
      }

      _getScanlineCanvas(density) {
        const d = Math.max(2, Math.round(density));
        if (this._scanlineCanvas && this._scanlineDensity === d) return this._scanlineCanvas;
        const c = document.createElement('canvas');
        c.width = 4;
        c.height = d * 2;
        const sctx = c.getContext('2d');
        sctx.fillStyle = 'rgba(0,0,0,0.85)';
        sctx.fillRect(0, 0, 4, d * 0.85);
        this._scanlineCanvas = c;
        this._scanlineDensity = d;
        return c;
      }

      // ---- Main Render Pipeline ----
      render() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        const cfg = this.config;
        const t = this.time;

        const audioSens = (cfg.interactive && cfg.interactive.audioReactive) ? (cfg.interactive.audioSensitivity || 1) : 0;
        const bassKick = this.audio.bass * audioSens;
        const midKick = this.audio.mid * audioSens;

        const layoutRT = (typeof LayoutRuntime !== 'undefined' && LayoutRuntime) ||
          (window.IntroStudio && window.IntroStudio.LayoutRuntime);
        const metrics = layoutRT ? layoutRT.computeLayoutMetrics(w, h, cfg) : null;
        const isSolo3D = !!(cfg.scene3d && cfg.scene3d.solo3DMode);
        const isTransparent = !!(isSolo3D || (cfg.layout && cfg.layout.transparentBg));
        const shiftStage = !!(metrics && metrics.active && !isSolo3D && metrics.fullBleedStage && cfg.layout.centerVisualInStage !== false);
        const stageCx = shiftStage ? metrics.stageRect.cx : w * 0.5;
        const stageMaxW = shiftStage ? metrics.stageRect.w * 0.92 : w * 0.9;
        const stageShiftNdcX = shiftStage ? (metrics.stageRect.cx / w) * 2 - 1 : 0;
        const stageScaleMul = shiftStage ? metrics.stageRect.w / w : 1.0;

        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, w, h);
        this._lastBounds = {};

        if (isSolo3D) {
          // SOLO 3D TEXT & ORBITS MODE (100% Alpha Transparent, hides bg, 2D layers, HUDs & layouts!)
          const gl3d = this._ensure3D(w, h);
          if (gl3d && gl3d.supported) {
            const prevEnabled = cfg.scene3d.enabled;
            cfg.scene3d.enabled = true;
            gl3d.render(cfg, t, bassKick, 0, 1.0);
            cfg.scene3d.enabled = prevEnabled;
            ctx.drawImage(gl3d.canvas, 0, 0, w, h);
            const h3w = w * 0.56 * (cfg.scene3d.heroScale || 1.15);
            const h3h = h * 0.48 * (cfg.scene3d.heroScale || 1.15);
            const h3cx = w * 0.5 + (cfg.scene3d.offsetX || 0);
            const h3cy = h * 0.5 + (cfg.scene3d.offsetY || 0);
            this._lastBounds.hero3d = {
              id: 'hero3d', label: '🧊 Solo 3D Text', tab: 'escena3d',
              x: Math.round(h3cx - h3w * 0.5), y: Math.round(h3cy - h3h * 0.5),
              w: Math.round(h3w), h: Math.round(h3h)
            };
            if ((cfg.typography.chromeGlints || 0) > 0.02) {
              ctx.save();
              ctx.translate(h3cx, h3cy);
              this._drawChromeGlints(ctx, w * 0.58, h * 0.34, t, cfg.typography.chromeGlints, cfg.palette.accent, w / 1920);
              ctx.restore();
            }
          }
          this._renderPostFX(ctx, w, h, t, bassKick, true);
          ctx.restore();
          return;
        }

        // 0. Background Layer (skipped cleanly when Global Transparent Background is active!)
        if (!isTransparent) {
          this._renderBackground(ctx, w, h, t, bassKick);
        }

        const fgcEnabled = !!(cfg.fgc && cfg.fgc.enabled);
        const fgcZ = (cfg.fgc && cfg.fgc.zOrder) || 'behind-text';

        if (fgcEnabled && fgcZ === 'behind-shapes') {
          this._renderFgcLayer(ctx, w, h, t, bassKick, stageCx, stageScaleMul);
        }

        // 1. Secondary Visual Layer (behind primary for rich depth)
        if (cfg.layer2 && cfg.layer2.enabled) {
          this._renderShapeLayer(ctx, w, h, t, cfg.layer2, this._entities2, bassKick, midKick);
        }

        // 2. Primary Visual Layer
        if (cfg.layer1 && cfg.layer1.enabled) {
          this._renderShapeLayer(ctx, w, h, t, cfg.layer1, this._entities1, bassKick, midKick);
        }

        // 3. Optional Audio Spectrum Visualizer
        if (cfg.interactive && cfg.interactive.visualizerMode && cfg.interactive.visualizerMode !== 'none') {
          this._renderVisualizer(ctx, w, h, t);
        }

        if (fgcEnabled && fgcZ === 'behind-text') {
          this._renderFgcLayer(ctx, w, h, t, bassKick, stageCx, stageScaleMul);
        }

        // 3.5 Real-Time WebGL 3D Chrome Extrusion, Multi-Orbit Phrases & 3D Props
        const use3D = cfg.scene3d && cfg.scene3d.enabled;
        if (use3D) {
          const gl3d = this._ensure3D(w, h);
          if (gl3d && gl3d.supported) {
            gl3d.render(cfg, t, bassKick, stageShiftNdcX, stageScaleMul);
            ctx.drawImage(gl3d.canvas, 0, 0, w, h);
            const h3w = w * 0.52 * (cfg.scene3d.heroScale || 1.1) * stageScaleMul;
            const h3h = h * 0.44 * (cfg.scene3d.heroScale || 1.1) * stageScaleMul;
            const h3cx = stageCx + (cfg.scene3d.offsetX || 0);
            const h3cy = h * 0.5 + (cfg.scene3d.offsetY || 0);
            this._lastBounds.hero3d = {
              id: 'hero3d', label: '🧊 3D Scene', tab: 'escena3d',
              x: Math.round(h3cx - h3w * 0.5), y: Math.round(h3cy - h3h * 0.5),
              w: Math.round(h3w), h: Math.round(h3h)
            };
            if ((cfg.typography.chromeGlints || 0) > 0.02) {
              ctx.save();
              ctx.translate(stageCx, h * 0.5);
              this._drawChromeGlints(ctx, stageMaxW * 0.65, h * 0.34, t, cfg.typography.chromeGlints, cfg.palette.accent, w / 1920);
              ctx.restore();
            }
          }
        }

        if (fgcEnabled && fgcZ === 'between-text-3d') {
          this._renderFgcLayer(ctx, w, h, t, bassKick, stageCx, stageScaleMul);
        }

        // 4. Kinetic 2D Typography Layer (can be hidden when 3D Hero Text takes center stage!)
        if (!(use3D && cfg.scene3d.hide2DText !== false)) {
          this._renderTypography(ctx, w, h, t, bassKick, stageCx, stageMaxW);
        }

        if (fgcEnabled && fgcZ === 'front') {
          this._renderFgcLayer(ctx, w, h, t, bassKick, stageCx, stageScaleMul);
        }

        // 5. Standby Broadcast HUD, Badge, Countdown, Ticker
        this._renderStandby(ctx, w, h, t);

        // 5.5 Broadcast Layout Compositor ("Anchor + Cartridge" frames)
        this._stageProj = { scale: 1, offX: 0, offY: 0 };
        if (metrics && metrics.active && layoutRT) {
          let snap = null;
          if (!metrics.fullBleedStage) {
            this._stageCtx.clearRect(0, 0, w, h);
            this._stageCtx.drawImage(this.canvas, 0, 0);
            snap = this._stageCanvas;
            const sr = metrics.stageRect;
            const projScale = Math.max(sr.w / w, sr.h / h);
            const projOffX = sr.cx - (w * projScale) * 0.5;
            const projOffY = sr.cy - (h * projScale) * 0.5;
            this._stageProj = { scale: projScale, offX: projOffX, offY: projOffY, sr };
            // Remap all interactive Gizmo bounds from stage-space into final composited screen-space!
            const keys = Object.keys(this._lastBounds);
            for (let ki = 0; ki < keys.length; ki++) {
              const b = this._lastBounds[keys[ki]];
              if (!b) continue;
              const nx1 = projOffX + b.x * projScale;
              const ny1 = projOffY + b.y * projScale;
              const nx2 = nx1 + b.w * projScale;
              const ny2 = ny1 + b.h * projScale;
              const cx1 = clamp(nx1, sr.x, sr.x + sr.w);
              const cy1 = clamp(ny1, sr.y, sr.y + sr.h);
              const cx2 = clamp(nx2, sr.x, sr.x + sr.w);
              const cy2 = clamp(ny2, sr.y, sr.y + sr.h);
              if (cx2 - cx1 > 12 && cy2 - cy1 > 12) {
                b.x = Math.round(cx1);
                b.y = Math.round(cy1);
                b.w = Math.round(cx2 - cx1);
                b.h = Math.round(cy2 - cy1);
              } else {
                b.x = Math.round(nx1);
                b.y = Math.round(ny1);
                b.w = Math.round(b.w * projScale);
                b.h = Math.round(b.h * projScale);
              }
            }
          }
          layoutRT.renderLayoutChrome(ctx, w, h, t, cfg, metrics, snap, this.audio, this.countdownRemaining);
        }

        // 5.8 Universal Customizable Overlay Border / Frame (available on EVERY theme & overlay!)
        if (cfg.fx && cfg.fx.frameEnabled) {
          this._renderGlobalBorder(ctx, w, h, t, bassKick);
        }

        // 6. Post-Processing Optical FX & Grain (alpha-preserving when transparent!)
        this._renderPostFX(ctx, w, h, t, bassKick, isTransparent);

        ctx.restore();
      }

      // ---- LAYER 0: BACKGROUNDS (12 Modes) ----
      _renderBackground(ctx, w, h, t, bassKick) {
        const bg = this.config.background;
        const pal = this.config.palette;
        const animT = bg.animate ? t * (bg.speed || 0.6) : 0;
        const rad = ((bg.angle || 0) + (bg.animate ? Math.sin(animT * 0.4) * 18 : 0)) * (Math.PI / 180);

        // Base fill
        ctx.fillStyle = pal.bg;
        ctx.fillRect(0, 0, w, h);

        if (bg.mode === 'solid') return;

        if (bg.mode === 'linear' || bg.mode === 'mesh' || bg.mode === 'topo' || bg.mode === 'grid' || bg.mode === 'halftone' || bg.mode === 'stripes' || bg.mode === 'horizon') {
          const dx = Math.cos(rad) * w * 0.7;
          const dy = Math.sin(rad) * h * 0.7;
          const grad = ctx.createLinearGradient(w * 0.5 - dx, h * 0.5 - dy, w * 0.5 + dx, h * 0.5 + dy);
          grad.addColorStop(0, pal.bg);
          grad.addColorStop(1, pal.bg2 || pal.bg);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
        }

        if (bg.mode === 'radial') {
          const cx = w * (0.5 + Math.sin(animT * 0.5) * 0.08);
          const cy = h * (0.5 + Math.cos(animT * 0.4) * 0.08);
          const r = Math.max(w, h) * (0.75 + bassKick * 0.15);
          const grad = ctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r);
          grad.addColorStop(0, pal.bg2 || pal.colors[0]);
          grad.addColorStop(0.55, pal.bg);
          grad.addColorStop(1, shadeHex(pal.bg, 0.55));
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
          return;
        }

        if (bg.mode === 'mesh') {
          // Flowing organic aurora gradient blobs (huge part of La Persiana & GTA VI warmth)
          const blobs = 5;
          ctx.save();
          for (let i = 0; i < blobs; i++) {
            const cHex = pal.colors[i % pal.colors.length];
            const px = w * (0.15 + 0.7 * (0.5 + 0.5 * Math.sin(animT * (0.35 + i * 0.11) + i * 1.7)));
            const py = h * (0.15 + 0.7 * (0.5 + 0.5 * Math.cos(animT * (0.28 + i * 0.09) + i * 2.3)));
            const br = Math.max(w, h) * (0.36 + (i % 3) * 0.12 + bassKick * 0.08);
            const g = ctx.createRadialGradient(px, py, 0, px, py, br);
            g.addColorStop(0, rgba(cHex, 0.42 * (bg.intensity || 0.7)));
            g.addColorStop(0.55, rgba(cHex, 0.14 * (bg.intensity || 0.7)));
            g.addColorStop(1, rgba(cHex, 0));
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, w, h);
          }
          ctx.restore();
          return;
        }

        if (bg.mode === 'sunburst') {
          const rays = Math.max(8, Math.round((bg.gridScale || 24)));
          const cx = w * 0.5;
          const cy = h * 0.5;
          const maxR = Math.hypot(w, h);
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(animT * 0.25 + (bg.angle || 0) * Math.PI / 180);
          for (let i = 0; i < rays; i++) {
            const a0 = (i / rays) * Math.PI * 2;
            const a1 = ((i + 0.5) / rays) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, maxR, a0, a1);
            ctx.closePath();
            ctx.fillStyle = rgba(i % 2 === 0 ? pal.colors[0] : pal.bg2, 0.28 * (bg.intensity || 0.7));
            ctx.fill();
          }
          ctx.restore();
          return;
        }

        if (bg.mode === 'grid') {
          const step = Math.max(20, bg.gridScale || 48);
          const offX = (animT * 28) % step;
          const offY = (animT * 18) % step;
          ctx.save();
          ctx.strokeStyle = rgba(pal.colors[0], 0.22 * (bg.intensity || 0.7));
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          for (let x = -step + offX; x < w + step; x += step) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
          }
          for (let y = -step + offY; y < h + step; y += step) {
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
          }
          ctx.stroke();
          // Accent intersections
          ctx.fillStyle = rgba(pal.accent, 0.35 * (bg.intensity || 0.7));
          for (let x = -step + offX; x < w + step; x += step * 2) {
            for (let y = -step + offY; y < h + step; y += step * 2) {
              ctx.fillRect(x - 2, y - 2, 4, 4);
            }
          }
          ctx.restore();
          return;
        }

        if (bg.mode === 'horizon') {
          // Retro 80s / Vice City / Fatal Fury perspective moving grid
          const horizonY = h * 0.54;
          const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
          skyGrad.addColorStop(0, pal.bg);
          skyGrad.addColorStop(0.65, pal.bg2);
          skyGrad.addColorStop(1, rgba(pal.colors[0], 0.55));
          ctx.fillStyle = skyGrad;
          ctx.fillRect(0, 0, w, horizonY);

          const floorGrad = ctx.createLinearGradient(0, horizonY, 0, h);
          floorGrad.addColorStop(0, shadeHex(pal.bg2, 0.6));
          floorGrad.addColorStop(1, pal.bg);
          ctx.fillStyle = floorGrad;
          ctx.fillRect(0, horizonY, w, h - horizonY);

          ctx.save();
          ctx.strokeStyle = rgba(pal.colors[1] || pal.accent, 0.55 * (bg.intensity || 0.8));
          ctx.lineWidth = 2;
          // Perspective vertical lines
          const cols = 18;
          for (let i = -cols; i <= cols; i++) {
            const topX = w * 0.5 + i * (w * 0.045);
            const botX = w * 0.5 + i * (w * 0.24);
            ctx.beginPath();
            ctx.moveTo(topX, horizonY);
            ctx.lineTo(botX, h);
            ctx.stroke();
          }
          // Scrolling horizontal depth lines
          const rows = 14;
          const phase = (animT * 0.55) % 1;
          for (let r = 0; r < rows; r++) {
            const z = (r + phase) / rows;
            const y = horizonY + Math.pow(z, 2.2) * (h - horizonY);
            ctx.globalAlpha = clamp(z * 1.1, 0.1, 0.85);
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
          }
          // Glowing horizon line
          ctx.globalAlpha = 0.9;
          ctx.strokeStyle = pal.colors[0];
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(0, horizonY);
          ctx.lineTo(w, horizonY);
          ctx.stroke();
          ctx.restore();
          return;
        }

        if (bg.mode === 'topo') {
          ctx.save();
          ctx.strokeStyle = rgba(pal.colors[0], 0.22 * (bg.intensity || 0.7));
          ctx.lineWidth = 1.5;
          const lines = 14;
          for (let i = 0; i < lines; i++) {
            const baseY = (i / (lines - 1)) * h;
            ctx.beginPath();
            for (let x = 0; x <= w; x += 28) {
              const nx = x / w;
              const wy = baseY +
                Math.sin(nx * 5.2 + animT * 0.5 + i * 0.6) * 42 +
                Math.cos(nx * 11 - animT * 0.35 + i * 1.1) * 18;
              if (x === 0) ctx.moveTo(x, wy);
              else ctx.lineTo(x, wy);
            }
            ctx.stroke();
          }
          ctx.restore();
          return;
        }

        if (bg.mode === 'stripes') {
          const step = Math.max(24, bg.gridScale || 64);
          const diag = Math.hypot(w, h);
          const offset = (animT * 42) % (step * 2);
          ctx.save();
          ctx.translate(w * 0.5, h * 0.5);
          ctx.rotate((bg.angle || 45) * Math.PI / 180);
          ctx.fillStyle = rgba(pal.bg2 || pal.colors[0], 0.35 * (bg.intensity || 0.6));
          for (let x = -diag; x < diag; x += step * 2) {
            ctx.fillRect(x + offset, -diag, step * 0.75, diag * 2);
          }
          ctx.restore();
          return;
        }

        if (bg.mode === 'split') {
          ctx.save();
          const shift = Math.sin(animT * 0.6) * w * 0.05;
          ctx.beginPath();
          ctx.moveTo(w * 0.52 + shift, 0);
          ctx.lineTo(w, 0);
          ctx.lineTo(w, h);
          ctx.lineTo(w * 0.34 + shift, h);
          ctx.closePath();
          ctx.fillStyle = pal.bg2;
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(w * 0.52 + shift, 0);
          ctx.lineTo(w * 0.55 + shift, 0);
          ctx.lineTo(w * 0.37 + shift, h);
          ctx.lineTo(w * 0.34 + shift, h);
          ctx.closePath();
          ctx.fillStyle = rgba(pal.colors[0], 0.65 * (bg.intensity || 0.75));
          ctx.fill();
          ctx.restore();
          return;
        }

        if (bg.mode === 'plasma') {
          ctx.save();
          for (let i = 0; i < 6; i++) {
            const x = w * (0.5 + 0.42 * Math.sin(animT * (0.6 + i * 0.17) + i * 1.3));
            const y = h * (0.5 + 0.42 * Math.cos(animT * (0.5 + i * 0.13) + i * 2.1));
            const r = Math.max(w, h) * (0.28 + 0.14 * Math.sin(animT + i));
            const g = ctx.createRadialGradient(x, y, 0, x, y, r);
            const c = pal.colors[i % pal.colors.length];
            g.addColorStop(0, rgba(c, 0.38 * (bg.intensity || 0.7)));
            g.addColorStop(1, rgba(c, 0));
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, w, h);
          }
          ctx.restore();
          return;
        }

        if (bg.mode === 'halftone') {
          const step = Math.max(18, bg.gridScale || 28);
          ctx.save();
          ctx.fillStyle = rgba(pal.colors[0], 0.25 * (bg.intensity || 0.75));
          for (let y = step * 0.5; y < h; y += step) {
            for (let x = step * 0.5; x < w; x += step) {
              const wave = 0.5 + 0.5 * Math.sin(x * 0.008 + y * 0.006 - animT * 1.4);
              const r = step * (0.12 + wave * 0.3);
              ctx.beginPath();
              ctx.arc(x, y, r, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
          return;
        }

        if (bg.mode === 'mercury-waves') {
          // Dark glossy swirling liquid-mercury / glass caustic ripples (Glass Star Entity backdrop)
          const intens = bg.intensity || 0.85;
          ctx.save();
          const baseG = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
          baseG.addColorStop(0, pal.bg2 || '#0c101d');
          baseG.addColorStop(1, pal.bg || '#030408');
          ctx.fillStyle = baseG;
          ctx.fillRect(0, 0, w, h);

          const ribbons = 11;
          for (let i = 0; i < ribbons; i++) {
            const fy = (i + 0.5) / ribbons;
            ctx.beginPath();
            for (let x = -40; x <= w + 40; x += 36) {
              const nx = x / w;
              const swirl =
                Math.sin(nx * 4.4 + animT * (0.7 + i * 0.05) + i * 1.1) * h * 0.095 +
                Math.cos(nx * 8.2 - animT * 0.9 + i * 0.7) * h * 0.04;
              const py = fy * h + swirl;
              if (x === -40) ctx.moveTo(x, py);
              else ctx.lineTo(x, py);
            }
            // Thick dark glossy shadow trough
            ctx.strokeStyle = rgba('#000000', 0.65);
            ctx.lineWidth = 34;
            ctx.stroke();
            // Metallic chromatic sheen
            const col = pal.colors[i % pal.colors.length];
            ctx.strokeStyle = rgba(col, 0.24 * intens);
            ctx.lineWidth = 10;
            ctx.stroke();
            // Razor-thin liquid glass specular highlight ridge
            ctx.strokeStyle = rgba('#ffffff', 0.34 * intens);
            ctx.lineWidth = 2;
            ctx.stroke();
          }
          ctx.restore();
          return;
        }

        if (bg.mode === 'crt-phosphor') {
          // Polygon1993 analog video-synth frequency-modulated color-bleed voltage waves
          const intens = bg.intensity || 0.85;
          const bands = 24;
          const bh = h / bands;
          ctx.save();
          for (let i = 0; i < bands; i++) {
            const y = i * bh;
            const wave = Math.sin(i * 0.55 + animT * 2.2) * Math.cos(i * 0.27 - animT * 1.3);
            const col = pal.colors[Math.abs(Math.floor(i + animT * 2)) % pal.colors.length];
            const g = ctx.createLinearGradient(0, y, w, y);
            const mid = clamp(0.5 + wave * 0.38, 0.1, 0.9);
            g.addColorStop(0, rgba(pal.bg, 0.9));
            g.addColorStop(mid, rgba(col, (0.22 + Math.abs(wave) * 0.42) * intens));
            g.addColorStop(1, rgba(pal.bg2 || pal.bg, 0.9));
            ctx.fillStyle = g;
            ctx.fillRect(0, y, w, bh + 1);
          }
          ctx.restore();
          return;
        }

        if (bg.mode === 'hypno-warp') {
          // el_stitch hypnotic warped spiral vortex background
          const cx = w * 0.5;
          const cy = h * 0.5;
          const maxR = Math.hypot(w, h) * 0.65;
          const rings = Math.max(8, Math.round((bg.gridScale || 36) * 0.45));
          const wedges = 14;
          const intens = bg.intensity || 0.8;
          ctx.save();
          ctx.translate(cx, cy);
          for (let r = rings; r >= 1; r--) {
            const radOut = (r / rings) * maxR;
            const radIn = ((r - 1) / rings) * maxR;
            const twist = animT * 0.6 + r * 0.24 * Math.sin(animT * 0.5 + r * 0.15);
            for (let k = 0; k < wedges; k++) {
              if ((r + k) % 2 !== 0) continue;
              const a0 = twist + (k / wedges) * Math.PI * 2;
              const a1 = twist + ((k + 1) / wedges) * Math.PI * 2;
              ctx.beginPath();
              ctx.arc(0, 0, radOut, a0, a1);
              ctx.arc(0, 0, radIn, a1, a0, true);
              ctx.closePath();
              ctx.fillStyle = rgba(k % 4 === 0 ? pal.colors[0] : pal.colors[1] || pal.bg2, 0.26 * intens);
              ctx.fill();
            }
          }
          ctx.restore();
        }
      }

      // ---- ENTITY POSITION COMPUTATION (Motion Patterns + Mouse Interactivity) ----
      _computeEntityPos(e, w, h, t, layerCfg) {
        const spd = (layerCfg.speed || 0.8);
        const motion = layerCfg.motion || 'float';
        let nx = e.bx;
        let ny = e.by;

        if (motion === 'float' || motion === 'drift') {
          nx = e.bx + Math.sin(t * spd * (0.45 + e.depth * 0.35) + e.phase) * 0.11;
          ny = e.by + Math.cos(t * spd * (0.38 + e.depth * 0.3) + e.phase2) * 0.11;
        } else if (motion === 'orbit') {
          const a = e.phase + t * spd * e.orbitSpeed * 0.7;
          nx = 0.5 + Math.cos(a) * e.orbitR * 1.15;
          ny = 0.5 + Math.sin(a) * e.orbitR * 0.95;
        } else if (motion === 'bounce') {
          const px = (e.bx + t * spd * e.vx * 1.4) % 2;
          const py = (e.by + t * spd * e.vy * 1.4) % 2;
          const fx = px < 0 ? px + 2 : px;
          const fy = py < 0 ? py + 2 : py;
          nx = fx > 1 ? 2 - fx : fx;
          ny = fy > 1 ? 2 - fy : fy;
        } else if (motion === 'vortex') {
          const a = e.phase + t * spd * (0.4 + (1 - e.orbitR) * 1.2);
          const r = 0.08 + ((e.orbitR + t * spd * 0.08) % 0.52);
          nx = 0.5 + Math.cos(a) * r * 1.2;
          ny = 0.5 + Math.sin(a) * r;
        } else if (motion === 'wave') {
          nx = (e.bx + t * spd * 0.04 * (e.id % 2 === 0 ? 1 : -1) + 10) % 1.2 - 0.1;
          ny = e.by + Math.sin(nx * 5.0 + t * spd * 0.9 + e.phase) * 0.12;
        } else if (motion === 'rise') {
          nx = e.bx + Math.sin(t * spd * 0.9 + e.phase) * 0.04;
          ny = 1.15 - (((1 - e.by) + t * spd * (0.12 + e.depth * 0.15)) % 1.3);
        } else if (motion === 'flow-x') {
          nx = ((e.bx + t * spd * (0.14 + e.depth * 0.18)) % 1.35) - 0.17;
          ny = e.by + Math.sin(t * spd * 0.7 + e.phase) * 0.04;
        } else if (motion === 'pulse') {
          const beat = 1 + Math.sin(t * spd * 2.2 + e.phase) * 0.16;
          nx = 0.5 + (e.bx - 0.5) * beat;
          ny = 0.5 + (e.by - 0.5) * beat;
        } else if (motion === 'chaos') {
          nx = e.bx + Math.sin(t * spd * 1.7 + e.phase) * 0.14 + Math.cos(t * spd * 2.9 + e.phase2) * 0.05;
          ny = e.by + Math.cos(t * spd * 1.5 + e.phase2) * 0.14 + Math.sin(t * spd * 3.1 + e.phase) * 0.05;
        }

        // Interactive Mouse displacement
        const inter = this.config.interactive;
        if (inter && this.pointer.active && inter.mouseMode !== 'none') {
          const str = (inter.mouseStrength || 0.4) * e.depth;
          if (inter.mouseMode === 'parallax') {
            nx += (this.pointer.x - 0.5) * 0.16 * str;
            ny += (this.pointer.y - 0.5) * 0.16 * str;
          } else {
            const dx = nx - this.pointer.x;
            const dy = ny - this.pointer.y;
            const dist = Math.hypot(dx, dy) + 0.001;
            if (dist < 0.38) {
              const force = (1 - dist / 0.38) * 0.18 * str * (inter.mouseMode === 'repel' ? 1 : -1);
              nx += (dx / dist) * force;
              ny += (dy / dist) * force;
            }
          }
        }

        // Click ripple wave
        if (this.pointer.ripple > 0.01) {
          const dx = nx - this.pointer.rx;
          const dy = ny - this.pointer.ry;
          const dist = Math.hypot(dx, dy) + 0.001;
          const push = Math.sin(dist * 18 - (1 - this.pointer.ripple) * 10) * this.pointer.ripple * 0.04;
          nx += (dx / dist) * push;
          ny += (dy / dist) * push;
        }

        return { x: nx * w, y: ny * h };
      }

      // ---- LAYERS 1 & 2: 16 PROCEDURAL VISUAL SYSTEMS ----
      _renderShapeLayer(ctx, w, h, t, layerCfg, entities, bassKick, midKick) {
        const pal = this.config.palette;
        const colors = pal.colors;
        const type = layerCfg.type || 'riso-orbs';
        const minDim = Math.min(w, h);
        const baseScale = (layerCfg.scale || 1.0) * (1 + bassKick * 0.25);
        const scaleVar = layerCfg.scaleVar != null ? layerCfg.scaleVar : 0.45;

        ctx.save();
        ctx.globalAlpha = clamp(layerCfg.opacity != null ? layerCfg.opacity : 0.9, 0, 1);
        ctx.globalCompositeOperation = layerCfg.blendMode || 'source-over';

        // Special whole-screen procedural systems first
        if (type === 'hexgrid') {
          this._drawHexGrid(ctx, w, h, t, layerCfg, colors, bassKick);
          ctx.restore();
          return;
        }
        if (type === 'topo') {
          this._drawTopoRadar(ctx, w, h, t, layerCfg, colors, bassKick);
          ctx.restore();
          return;
        }
        if (type === 'synth-sun') {
          this._drawSynthSun(ctx, w, h, t, layerCfg, colors, bassKick);
          ctx.restore();
          return;
        }
        if (type === 'acid-ribbons') {
          this._drawAcidRibbons(ctx, w, h, t, layerCfg, colors, bassKick);
          ctx.restore();
          return;
        }
        if (type === 'cyber-sigils') {
          this._drawCyberSigils(ctx, w, h, t, layerCfg, colors, bassKick);
          ctx.restore();
          return;
        }
        if (type === 'crt-feedback') {
          this._drawCrtFeedback(ctx, w, h, t, layerCfg, colors, bassKick);
          ctx.restore();
          return;
        }

        for (let i = 0; i < entities.length; i++) {
          const e = entities[i];
          const pos = this._computeEntityPos(e, w, h, t, layerCfg);
          const col = colors[e.colorIdx % colors.length];
          const shadeCol = colors[(e.colorIdx + 1) % colors.length];
          const sizeFactor = (1 - scaleVar * 0.5) + e.sizeRand * scaleVar;
          const r = minDim * 0.18 * baseScale * sizeFactor;
          const rot = e.rot + t * e.rotSpeed * (layerCfg.speed || 0.8);

          if (type === 'riso-orbs') {
            const sprite = this._getRisoOrbSprite(col, shadeCol, layerCfg.softness || 0.25, layerCfg.stipple || 0.7);
            const drawSize = r * 2.55;
            ctx.drawImage(sprite, pos.x - drawSize * 0.5, pos.y - drawSize * 0.5, drawSize, drawSize);
            if (layerCfg.strokeWidth > 0) {
              ctx.strokeStyle = rgba(pal.text, 0.55);
              ctx.lineWidth = layerCfg.strokeWidth;
              ctx.beginPath();
              ctx.arc(pos.x, pos.y, r * 1.02, 0, Math.PI * 2);
              ctx.stroke();
            }
          } else if (type === 'metaballs') {
            this._drawMetaball(ctx, pos.x, pos.y, r * 1.75, t * (layerCfg.speed || 0.6), e, col, shadeCol, layerCfg);
          } else if (type === 'splatters') {
            this._drawSplatter(ctx, pos.x, pos.y, r * 0.95, rot, e, col, layerCfg);
          } else if (type === 'electric') {
            const next = entities[(i + 1) % entities.length];
            const pos2 = this._computeEntityPos(next, w, h, t, layerCfg);
            this._drawElectricArc(ctx, pos.x, pos.y, pos2.x, pos2.y, t, e.id, col, layerCfg, bassKick);
          } else if (type === 'bauhaus') {
            this._drawBauhausShape(ctx, pos.x, pos.y, r * 0.72, rot, e.variant, col, shadeCol, layerCfg);
          } else if (type === 'voxels') {
            this._drawVoxel(ctx, pos.x, pos.y, r * 0.58, rot, col, shadeCol, layerCfg);
          } else if (type === 'slashes') {
            this._drawSpeedSlash(ctx, pos.x, pos.y, r * 2.4, e, col, layerCfg);
          } else if (type === 'punk-cutouts') {
            this._drawPunkCutout(ctx, pos.x, pos.y, r * 0.72, rot, e.variant, col, pal.bg, layerCfg);
          } else if (type === 'vinyl-rings') {
            this._drawVinylDisc(ctx, pos.x, pos.y, r * 1.25, rot, col, shadeCol, layerCfg, midKick);
          } else if (type === 'light-blades') {
            this._drawLightBlade(ctx, pos.x, pos.y, r * 2.8, e, col, layerCfg);
          } else if (type === 'comic-panels') {
            this._drawComicPanel(ctx, pos.x, pos.y, r * 1.35, rot * 0.15, e, col, pal.bg, layerCfg);
          } else if (type === 'particles') {
            this._drawParticle(ctx, pos.x, pos.y, r * 0.12, rot, e.variant, col);
          } else if (type === 'glass-stars') {
            // Make index 0 hero star centered & prominent when count <= 7 (Glass Star Entity signature!)
            const gx = i === 0 && entities.length <= 7 ? w * 0.5 + Math.sin(t * 0.6) * 28 : pos.x;
            const gy = i === 0 && entities.length <= 7 ? h * 0.5 + Math.cos(t * 0.5) * 22 : pos.y;
            const gr = i === 0 && entities.length <= 7 ? minDim * 0.34 * baseScale : r * 0.92;
            const grot = i === 0 && entities.length <= 7 ? 0.22 + Math.sin(t * 0.55) * 0.12 : rot * 0.35;
            this._drawGlassStar(ctx, gx, gy, gr, grot, col, shadeCol, t, e.id);
          } else if (type === 'liquid-mercury') {
            this._drawLiquidMercury(ctx, pos.x, pos.y, r * 1.35, t * (layerCfg.speed || 0.7), e, col, shadeCol);
          } else if (type === 'pixel-sort') {
            this._drawPixelSortBlock(ctx, pos.x, pos.y, r * 1.4, e, col, shadeCol, t);
          } else if (type === 'op-diagrams') {
            this._drawOpDiagram(ctx, pos.x, pos.y, r * 0.95, rot * 0.25, e, col, shadeCol, pal.bg, layerCfg);
          }
        }

        ctx.restore();
      }

      _drawMetaball(ctx, cx, cy, rad, t, e, col, shadeCol, cfg) {
        const steps = 44;
        ctx.save();
        ctx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const ang = (s / steps) * Math.PI * 2;
          let rMod = 1;
          for (let h = 0; h < e.blobHarmonics.length; h++) {
            const hm = e.blobHarmonics[h];
            rMod += Math.sin(ang * hm.freq + t * hm.spd + hm.phase) * hm.amp;
          }
          const rr = rad * rMod;
          const px = cx + Math.cos(ang) * rr;
          const py = cy + Math.sin(ang) * rr;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        const g = ctx.createRadialGradient(cx - rad * 0.25, cy - rad * 0.25, rad * 0.08, cx, cy, rad * 1.25);
        g.addColorStop(0, col);
        g.addColorStop(0.7, shadeCol);
        g.addColorStop(1, rgba(shadeCol, cfg.softness > 0.35 ? 0 : 0.85));
        ctx.fillStyle = g;
        ctx.fill();
        if (cfg.strokeWidth > 0) {
          ctx.lineWidth = cfg.strokeWidth;
          ctx.strokeStyle = rgba('#ffffff', 0.5);
          ctx.stroke();
        }
        ctx.restore();
      }

      _drawSplatter(ctx, cx, cy, rad, rot, e, col, cfg) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot * 0.35);
        ctx.fillStyle = col;
        // Organic paint splat core
        ctx.beginPath();
        const lobes = 16;
        for (let i = 0; i <= lobes; i++) {
          const a = (i / lobes) * Math.PI * 2;
          const spike = 0.65 + 0.55 * Math.abs(Math.sin(a * 3 + e.phase)) + 0.25 * Math.cos(a * 5 + e.phase2);
          const rr = rad * spike;
          const px = Math.cos(a) * rr;
          const py = Math.sin(a) * rr;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        if (cfg.strokeWidth > 0) {
          ctx.lineWidth = cfg.strokeWidth;
          ctx.strokeStyle = '#000';
          ctx.stroke();
        }
        // Satellite paint drops
        for (let d = 0; d < e.splatDrops.length; d++) {
          const dr = e.splatDrops[d];
          const dx = Math.cos(dr.ang) * rad * dr.dist;
          const dy = Math.sin(dr.ang) * rad * dr.dist;
          ctx.beginPath();
          ctx.ellipse(dx, dy, rad * dr.rad, rad * dr.rad * 0.65, dr.ang, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      _drawElectricArc(ctx, x1, y1, x2, y2, t, id, col, cfg, bassKick) {
        const dist = Math.hypot(x2 - x1, y2 - y1);
        if (dist > Math.max(this.canvas.width, this.canvas.height) * 0.72) return;
        const segments = 12;
        const jitter = (28 + bassKick * 45) * (cfg.scale || 1);
        const tick = Math.floor(t * 24);
        const rng = mulberry32(tick * 97 + id * 313);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        for (let s = 1; s < segments; s++) {
          const f = s / segments;
          const bx = x1 + (x2 - x1) * f;
          const by = y1 + (y2 - y1) * f;
          const off = (rng() - 0.5) * jitter * Math.sin(f * Math.PI);
          const nx = -(y2 - y1) / (dist || 1);
          const ny = (x2 - x1) / (dist || 1);
          ctx.lineTo(bx + nx * off, by + ny * off);
        }
        ctx.lineTo(x2, y2);

        // Outer electric aura
        ctx.strokeStyle = rgba(col, 0.45);
        ctx.lineWidth = Math.max(8, (cfg.strokeWidth || 4) * 3.2);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Mid bolt
        ctx.strokeStyle = col;
        ctx.lineWidth = Math.max(3, (cfg.strokeWidth || 4) * 1.2);
        ctx.stroke();

        // Hot white core
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.5, (cfg.strokeWidth || 4) * 0.45);
        ctx.stroke();
        ctx.restore();
      }

      _drawBauhausShape(ctx, cx, cy, rad, rot, variant, col, shadeCol, cfg) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.fillStyle = col;
        ctx.strokeStyle = shadeCol;
        const sw = Math.max(3, cfg.strokeWidth || 4);
        ctx.lineWidth = sw;

        if (variant === 0) {
          // Half circle
          ctx.beginPath();
          ctx.arc(0, 0, rad, 0, Math.PI);
          ctx.closePath();
          ctx.fill();
        } else if (variant === 1) {
          // Hollow ring
          ctx.strokeStyle = col;
          ctx.lineWidth = Math.max(8, rad * 0.22);
          ctx.beginPath();
          ctx.arc(0, 0, rad * 0.8, 0, Math.PI * 2);
          ctx.stroke();
        } else if (variant === 2) {
          // Memphis squiggle worm
          ctx.strokeStyle = col;
          ctx.lineWidth = Math.max(7, rad * 0.18);
          ctx.lineCap = 'round';
          ctx.beginPath();
          for (let x = -rad; x <= rad; x += rad * 0.2) {
            const y = Math.sin((x / rad) * Math.PI * 2.5) * rad * 0.28;
            if (x === -rad) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        } else if (variant === 3) {
          // Pill capsule
          const pw = rad * 1.5;
          const ph = rad * 0.55;
          ctx.beginPath();
          ctx.roundRect(-pw * 0.5, -ph * 0.5, pw, ph, ph * 0.5);
          ctx.fill();
        } else if (variant === 4) {
          // Bold plus / cross
          const arm = rad * 0.3;
          ctx.fillRect(-rad * 0.8, -arm * 0.5, rad * 1.6, arm);
          ctx.fillRect(-arm * 0.5, -rad * 0.8, arm, rad * 1.6);
        } else {
          // Triangle
          ctx.beginPath();
          ctx.moveTo(0, -rad);
          ctx.lineTo(rad * 0.9, rad * 0.75);
          ctx.lineTo(-rad * 0.9, rad * 0.75);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      _drawVoxel(ctx, cx, cy, rad, rot, col, shadeCol, cfg) {
        // Pseudo-3D isometric cube
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.sin(rot) * 0.25);
        const dx = rad * 0.866;
        const dy = rad * 0.5;
        // Top face
        ctx.beginPath();
        ctx.moveTo(0, -rad);
        ctx.lineTo(dx, -dy);
        ctx.lineTo(0, 0);
        ctx.lineTo(-dx, -dy);
        ctx.closePath();
        ctx.fillStyle = shadeHex(col, 1.25);
        ctx.fill();
        // Left face
        ctx.beginPath();
        ctx.moveTo(-dx, -dy);
        ctx.lineTo(0, 0);
        ctx.lineTo(0, rad);
        ctx.lineTo(-dx, dy);
        ctx.closePath();
        ctx.fillStyle = col;
        ctx.fill();
        // Right face
        ctx.beginPath();
        ctx.moveTo(dx, -dy);
        ctx.lineTo(0, 0);
        ctx.lineTo(0, rad);
        ctx.lineTo(dx, dy);
        ctx.closePath();
        ctx.fillStyle = shadeHex(col, 0.62);
        ctx.fill();

        if (cfg.strokeWidth > 0) {
          ctx.strokeStyle = rgba('#000000', 0.45);
          ctx.lineWidth = cfg.strokeWidth;
          ctx.stroke();
        }
        ctx.restore();
      }

      _drawSpeedSlash(ctx, cx, cy, len, e, col, cfg) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.42 + (e.variant - 2) * 0.05);
        const thick = Math.max(4, len * 0.045 * (0.5 + e.sizeRand));
        const g = ctx.createLinearGradient(-len, 0, len, 0);
        g.addColorStop(0, rgba(col, 0));
        g.addColorStop(0.45, col);
        g.addColorStop(0.55, '#ffffff');
        g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-len, 0);
        ctx.quadraticCurveTo(0, -thick, len, 0);
        ctx.quadraticCurveTo(0, thick, -len, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      _drawPunkCutout(ctx, cx, cy, rad, rot, variant, col, bgCol, cfg) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.fillStyle = col;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(3, cfg.strokeWidth || 4);

        if (variant % 3 === 0) {
          // Sharp multi-point punk star
          const pts = 7 + (variant % 4);
          ctx.beginPath();
          for (let i = 0; i < pts * 2; i++) {
            const a = (i / (pts * 2)) * Math.PI * 2;
            const rr = i % 2 === 0 ? rad : rad * 0.42;
            const px = Math.cos(a) * rr;
            const py = Math.sin(a) * rr;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (variant % 3 === 1) {
          // Jagged torn zine strip
          ctx.beginPath();
          ctx.moveTo(-rad * 1.3, -rad * 0.35);
          ctx.lineTo(rad * 1.25, -rad * 0.42);
          ctx.lineTo(rad * 1.1, 0);
          ctx.lineTo(rad * 1.35, rad * 0.38);
          ctx.lineTo(-rad * 1.2, rad * 0.42);
          ctx.lineTo(-rad * 1.05, 0.05 * rad);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          // Punk lightning bolt
          ctx.beginPath();
          ctx.moveTo(-rad * 0.2, -rad);
          ctx.lineTo(rad * 0.45, -rad * 0.15);
          ctx.lineTo(0, -rad * 0.08);
          ctx.lineTo(rad * 0.35, rad);
          ctx.lineTo(-rad * 0.45, rad * 0.08);
          ctx.lineTo(0, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      _drawVinylDisc(ctx, cx, cy, rad, rot, col, shadeCol, cfg, midKick) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        const r = rad * (1 + midKick * 0.12);
        // Dark vinyl outer body
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = '#121010';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = rgba(col, 0.55);
        ctx.stroke();

        // Concentric grooves
        ctx.lineWidth = 1.5;
        for (let g = 0.42; g < 0.94; g += 0.09) {
          ctx.beginPath();
          ctx.arc(0, 0, r * g, 0, Math.PI * 2);
          ctx.strokeStyle = rgba('#ffffff', 0.12);
          ctx.stroke();
        }
        // Specular sheen wedges
        ctx.fillStyle = rgba('#ffffff', 0.09);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, r * 0.96, 0.2, 0.85);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, r * 0.96, Math.PI + 0.2, Math.PI + 0.85);
        ctx.closePath();
        ctx.fill();

        // Colored center label
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.07, 0, Math.PI * 2);
        ctx.fillStyle = '#121010';
        ctx.fill();
        ctx.restore();
      }

      _drawLightBlade(ctx, cx, cy, len, e, col, cfg) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.35 + (e.variant % 3 - 1) * 0.08);
        const w = len * 1.4;
        const h = len * (0.05 + cfg.softness * 0.14);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.5);
        g.addColorStop(0, rgba('#ffffff', 0.85));
        g.addColorStop(0.22, rgba(col, 0.72));
        g.addColorStop(0.65, rgba(col, 0.18));
        g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g;
        ctx.scale(1, h / (w * 0.5));
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      _drawComicPanel(ctx, cx, cy, rad, rot, e, col, bgCol, cfg) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        const pw = rad * (1.1 + e.sizeRand * 0.8);
        const ph = rad * (0.7 + (1 - e.sizeRand) * 0.7);
        const skew = pw * 0.18 * (e.id % 2 === 0 ? 1 : -1);
        ctx.beginPath();
        ctx.moveTo(-pw * 0.5 + skew, -ph * 0.5);
        ctx.lineTo(pw * 0.5 + skew, -ph * 0.5);
        ctx.lineTo(pw * 0.5 - skew, ph * 0.5);
        ctx.lineTo(-pw * 0.5 - skew, ph * 0.5);
        ctx.closePath();

        ctx.fillStyle = col;
        ctx.fill();

        // Bold inner highlight stripe
        ctx.fillStyle = rgba('#ffffff', 0.16);
        ctx.beginPath();
        ctx.moveTo(-pw * 0.45 + skew, -ph * 0.45);
        ctx.lineTo(pw * 0.1 + skew, -ph * 0.45);
        ctx.lineTo(-pw * 0.15 - skew, ph * 0.45);
        ctx.lineTo(-pw * 0.45 - skew, ph * 0.45);
        ctx.closePath();
        ctx.fill();

        ctx.lineWidth = Math.max(4, cfg.strokeWidth || 7);
        ctx.strokeStyle = '#08080A';
        ctx.stroke();
        ctx.restore();
      }

      _drawParticle(ctx, x, y, rad, rot, variant, col) {
        const r = Math.max(2, rad);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.fillStyle = col;
        if (variant % 3 === 0) {
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();
        } else if (variant % 3 === 1) {
          // Diamond spark
          ctx.beginPath();
          ctx.moveTo(0, -r * 1.6);
          ctx.lineTo(r * 0.8, 0);
          ctx.lineTo(0, r * 1.6);
          ctx.lineTo(-r * 0.8, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          // Pixel square
          ctx.fillRect(-r, -r, r * 2, r * 2);
        }
        ctx.restore();
      }

      // ---- NEW GENERATORS: LIQUID GLASS STAR, MERCURY, CYBER-SIGILS, CRT FEEDBACK, PIXEL SORT, OP DIAGRAMS ----
      _drawGlassStar(ctx, cx, cy, rad, rot, col, shadeCol, t, id) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);

        const rx = rad * 0.88;
        const ry = rad * 1.48;
        const waist = rad * 0.14;

        // 1. Prismatic refraction bloom aura
        const aura = ctx.createRadialGradient(0, 0, rad * 0.05, 0, 0, ry * 1.05);
        aura.addColorStop(0, rgba('#ffffff', 0.55));
        aura.addColorStop(0.28, rgba(col, 0.32));
        aura.addColorStop(0.65, rgba(shadeCol, 0.12));
        aura.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, ry * 1.05, 0, Math.PI * 2);
        ctx.fill();

        const traceStarPath = (sx, sy, wVal) => {
          ctx.beginPath();
          ctx.moveTo(0, -sy);
          ctx.quadraticCurveTo(wVal * 0.6, -wVal * 0.6, sx, 0);
          ctx.quadraticCurveTo(wVal * 0.6, wVal * 0.6, 0, sy);
          ctx.quadraticCurveTo(-wVal * 0.6, wVal * 0.6, -sx, 0);
          ctx.quadraticCurveTo(-wVal * 0.6, -wVal * 0.6, 0, -sy);
          ctx.closePath();
        };

        // 2. Subtle chromatic RGB edge dispersion offsets
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.translate(-3, 0);
        traceStarPath(rx, ry, waist);
        ctx.strokeStyle = rgba('#38bdf8', 0.42);
        ctx.lineWidth = Math.max(2, rad * 0.025);
        ctx.stroke();
        ctx.translate(6, 0);
        traceStarPath(rx, ry, waist);
        ctx.strokeStyle = rgba('#f0abfc', 0.42);
        ctx.stroke();
        ctx.restore();

        // 3. Liquid-glass refractive interior body
        traceStarPath(rx, ry, waist);
        const bodyGrad = ctx.createLinearGradient(-rx, -ry, rx, ry);
        const sheen = 0.42 + 0.14 * Math.sin(t * 1.4 + id);
        bodyGrad.addColorStop(0, rgba('#ffffff', 0.92));
        bodyGrad.addColorStop(sheen * 0.65, rgba(col, 0.48));
        bodyGrad.addColorStop(sheen, rgba('#0b0f1c', 0.88));
        bodyGrad.addColorStop(clamp(sheen + 0.14, 0.1, 0.92), rgba('#ffffff', 0.95));
        bodyGrad.addColorStop(1, rgba(shadeCol, 0.62));
        ctx.fillStyle = bodyGrad;
        ctx.fill();

        // 4. Inner faceted crystal highlight spine
        traceStarPath(rx * 0.66, ry * 0.68, waist * 0.55);
        const coreGrad = ctx.createRadialGradient(-rx * 0.08, -ry * 0.08, 0, 0, 0, ry * 0.72);
        coreGrad.addColorStop(0, '#ffffff');
        coreGrad.addColorStop(0.35, rgba(col, 0.6));
        coreGrad.addColorStop(1, rgba('#02040a', 0));
        ctx.fillStyle = coreGrad;
        ctx.fill();

        // 5. Razor-bright white polished chrome rim
        traceStarPath(rx, ry, waist);
        ctx.strokeStyle = rgba('#ffffff', 0.95);
        ctx.lineWidth = Math.max(1.8, rad * 0.018);
        ctx.stroke();

        // 6. Hot specular cross-streak at center
        ctx.strokeStyle = rgba('#ffffff', 0.85);
        ctx.lineWidth = Math.max(1.5, rad * 0.014);
        ctx.beginPath();
        ctx.moveTo(0, -ry * 0.96);
        ctx.lineTo(0, ry * 0.96);
        ctx.moveTo(-rx * 0.96, 0);
        ctx.lineTo(rx * 0.96, 0);
        ctx.stroke();

        // Diagonal lens ray flare
        const rayG = ctx.createLinearGradient(-rx * 1.2, ry * 0.9, rx * 1.2, -ry * 0.9);
        rayG.addColorStop(0, 'rgba(255,255,255,0)');
        rayG.addColorStop(0.5, 'rgba(255,255,255,0.65)');
        rayG.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = rayG;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-rx * 1.2, ry * 0.9);
        ctx.lineTo(rx * 1.2, -ry * 0.9);
        ctx.stroke();

        ctx.restore();
      }

      _drawLiquidMercury(ctx, cx, cy, rad, t, e, col, shadeCol) {
        const steps = 40;
        ctx.save();
        ctx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const ang = (s / steps) * Math.PI * 2;
          let rMod = 1;
          for (let h = 0; h < e.blobHarmonics.length; h++) {
            const hm = e.blobHarmonics[h];
            rMod += Math.sin(ang * hm.freq + t * hm.spd * 1.3 + hm.phase) * hm.amp * 1.2;
          }
          const rr = rad * rMod;
          const px = cx + Math.cos(ang) * rr;
          const py = cy + Math.sin(ang) * rr;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();

        // Dark liquid chrome gradient with razor bright horizon reflection
        const g = ctx.createLinearGradient(cx - rad, cy - rad, cx + rad, cy + rad);
        g.addColorStop(0, '#040509');
        g.addColorStop(0.28, rgba(col, 0.85));
        g.addColorStop(0.42, '#ffffff');
        g.addColorStop(0.52, '#070910');
        g.addColorStop(0.75, rgba(shadeCol, 0.72));
        g.addColorStop(1, '#ffffff');
        ctx.fillStyle = g;
        ctx.fill();

        // Crisp liquid specular rim
        ctx.strokeStyle = rgba('#ffffff', 0.75);
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }

      _drawCyberSigils(ctx, w, h, t, cfg, colors, bassKick) {
        const cx = w * 0.5;
        const cy = h * 0.5;
        const count = Math.max(2, Math.min(14, Math.round(cfg.count || 6)));
        const scale = (cfg.scale || 1.2) * (1 + bassKick * 0.16);
        const spd = cfg.speed || 0.7;
        const span = Math.min(w, h) * 0.42 * scale;

        ctx.save();
        ctx.translate(cx, cy);

        // Iridescent metallic gradient across entire sigil wingspan
        const sigGrad = ctx.createLinearGradient(-span, -span * 0.8, span, span * 0.8);
        const shift = (t * 0.25) % 1;
        sigGrad.addColorStop(0, '#ffffff');
        sigGrad.addColorStop(clamp(0.2 + Math.sin(t) * 0.08, 0.05, 0.4), colors[0]);
        sigGrad.addColorStop(0.5, '#ffffff');
        sigGrad.addColorStop(clamp(0.75 + Math.cos(t * 1.2) * 0.08, 0.55, 0.92), colors[1] || colors[0]);
        sigGrad.addColorStop(1, colors[2] || '#ffffff');

        // Symmetrical left/right thorny neo-tribal tendrils
        for (let side = -1; side <= 1; side += 2) {
          ctx.save();
          ctx.scale(side, 1);
          for (let i = 0; i < count; i++) {
            const f = (i + 0.5) / count;
            const wave = Math.sin(t * spd * 1.4 + i * 1.1) * 0.14;
            const x1 = span * (0.18 + f * 0.45);
            const y1 = (f - 0.5) * span * 1.45;
            const x2 = span * (0.55 + Math.sin(i * 1.9) * 0.48);
            const y2 = (f - 0.5) * span * 1.7 + Math.cos(t * spd + i) * 35;
            const tipX = span * (0.85 + (i % 3) * 0.22 + wave);
            const tipY = (f - 0.5) * span * 2.05;
            const thick = (12 - f * 6) * (cfg.strokeWidth ? cfg.strokeWidth * 0.32 : 1.0);

            // Tapered razor-sharp thorn polygon
            ctx.beginPath();
            ctx.moveTo(0, y1 * 0.35);
            ctx.quadraticCurveTo(x1, y1 - thick, tipX, tipY);
            ctx.quadraticCurveTo(x2, y2 + thick * 1.6, 0, y1 * 0.35 + thick * 1.4);
            ctx.closePath();

            ctx.fillStyle = sigGrad;
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }
          ctx.restore();
        }

        // Razor central vertical needle spine (signature of DEATH / cyber-sigilism!)
        ctx.beginPath();
        ctx.moveTo(0, -span * 1.18);
        ctx.quadraticCurveTo(10, 0, 0, span * 1.18);
        ctx.quadraticCurveTo(-10, 0, 0, -span * 1.18);
        ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.fill();

        ctx.restore();
      }

      _drawCrtFeedback(ctx, w, h, t, cfg, colors, bassKick) {
        // Polygon1993 recursive analog video-synth feedback tunnel
        const cx = w * 0.5;
        const cy = h * 0.5;
        const echoes = Math.max(4, Math.min(20, Math.round(cfg.count || 12)));
        const spd = cfg.speed || 1.0;
        const maxR = Math.min(w, h) * 0.52 * (cfg.scale || 1.2);

        ctx.save();
        ctx.translate(cx, cy);
        for (let i = echoes - 1; i >= 0; i--) {
          const z = ((i / echoes) + (t * spd * 0.28)) % 1;
          const rad = (0.1 + Math.pow(z, 1.55) * 1.15) * maxR * (1 + bassKick * 0.14);
          const rot = Math.sin(t * spd * 0.8 + z * 3.5) * 0.55 + z * 1.2;
          const col = colors[i % colors.length];
          const sides = i % 3 === 0 ? 4 : i % 3 === 1 ? 6 : 3;

          ctx.save();
          ctx.rotate(rot);
          ctx.beginPath();
          for (let s = 0; s <= sides; s++) {
            const a = (s / sides) * Math.PI * 2;
            const warp = 1 + Math.sin(a * 3 + t * 3.5 + i) * 0.08;
            const px = Math.cos(a) * rad * 1.25 * warp;
            const py = Math.sin(a) * rad * warp;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          // Phosphor bleed aura + hot core wire
          ctx.strokeStyle = rgba(col, (1 - z * 0.55) * 0.45);
          ctx.lineWidth = Math.max(8, (cfg.strokeWidth || 4) * 3.4);
          ctx.stroke();
          ctx.strokeStyle = rgba(col, 0.92);
          ctx.lineWidth = Math.max(2, cfg.strokeWidth || 3);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }

      _drawPixelSortBlock(ctx, x, y, rad, e, col, shadeCol, t) {
        // Trillobyte / Micah Alhadeff algorithmic pixel-sorted smear & corrupted memory block
        const vert = e.variant % 2 === 0;
        const bw = vert ? Math.max(4, rad * (0.06 + e.sizeRand * 0.12)) : rad * (1.2 + e.sizeRand * 1.4);
        const bh = vert ? rad * (1.3 + e.sizeRand * 1.6) : Math.max(4, rad * (0.06 + e.sizeRand * 0.12));

        ctx.save();
        const g = vert
          ? ctx.createLinearGradient(x, y - bh * 0.5, x, y + bh * 0.5)
          : ctx.createLinearGradient(x - bw * 0.5, y, x + bw * 0.5, y);
        g.addColorStop(0, rgba(col, 0));
        g.addColorStop(0.22, col);
        g.addColorStop(0.55, '#ffffff');
        g.addColorStop(0.78, shadeCol);
        g.addColorStop(1, rgba(shadeCol, 0));
        ctx.fillStyle = g;
        ctx.fillRect(x - bw * 0.5, y - bh * 0.5, bw, bh);

        // Occasional corrupted hex tag on larger blocks
        if (e.variant === 0) {
          ctx.fillStyle = rgba('#ffffff', 0.65);
          ctx.font = '700 13px "JetBrains Mono", monospace';
          const hex = ((Math.floor(t * 10) + e.id * 37) % 255).toString(16).toUpperCase().padStart(2, '0');
          ctx.fillText(`0x${hex}`, x + bw * 0.5 + 6, y);
        }
        ctx.restore();
      }

      _drawOpDiagram(ctx, cx, cy, rad, rot, e, col, shadeCol, bgCol, cfg) {
        // SakoAsko crisp architectural "Window" frames & diagrams + el_stitch hypnotic spirals
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        const ink = '#111111';
        const sw = Math.max(3, cfg.strokeWidth || 4);

        if (e.variant % 3 === 0) {
          // SakoAsko "Window" portal with bold drop frame & inner sky/accent pane
          const pw = rad * 1.35;
          const ph = rad * 1.05;
          ctx.fillStyle = col;
          ctx.fillRect(-pw * 0.5, -ph * 0.5, pw, ph);
          ctx.strokeStyle = ink;
          ctx.lineWidth = sw;
          ctx.strokeRect(-pw * 0.5, -ph * 0.5, pw, ph);
          // Window header bar + inner crosshair mullions
          ctx.fillStyle = bgCol;
          ctx.fillRect(-pw * 0.5, -ph * 0.5, pw, ph * 0.22);
          ctx.strokeRect(-pw * 0.5, -ph * 0.5, pw, ph * 0.22);
          ctx.beginPath();
          ctx.moveTo(0, -ph * 0.28);
          ctx.lineTo(0, ph * 0.5);
          ctx.moveTo(-pw * 0.5, ph * 0.12);
          ctx.lineTo(pw * 0.5, ph * 0.12);
          ctx.stroke();
          // Tiny index badge
          ctx.fillStyle = ink;
          ctx.font = '700 14px "JetBrains Mono", monospace';
          ctx.fillText(`0${(e.id % 9) + 1}`, -pw * 0.44, -ph * 0.35);
        } else if (e.variant % 3 === 1) {
          // Concentric hypnotic portal / eye bullseye (el_stitch / SakoAsko)
          for (let r = 4; r >= 1; r--) {
            ctx.beginPath();
            ctx.arc(0, 0, (rad * 0.78 * r) / 4, 0, Math.PI * 2);
            ctx.fillStyle = r % 2 === 0 ? col : shadeCol;
            ctx.fill();
            ctx.lineWidth = sw * 0.75;
            ctx.strokeStyle = ink;
            ctx.stroke();
          }
        } else {
          // Instruction-manual dashed diagram arrow + target node
          ctx.strokeStyle = col;
          ctx.lineWidth = sw;
          ctx.setLineDash([12, 8]);
          ctx.beginPath();
          ctx.moveTo(-rad, 0);
          ctx.lineTo(rad * 0.85, 0);
          ctx.stroke();
          ctx.setLineDash([]);
          // Arrowhead
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(rad, 0);
          ctx.lineTo(rad * 0.65, -rad * 0.24);
          ctx.lineTo(rad * 0.65, rad * 0.24);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = ink;
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
        ctx.restore();
      }

      // ---- Full-screen Procedural Shape Systems ----
      _drawHexGrid(ctx, w, h, t, cfg, colors, bassKick) {
        const size = clamp(68 / (cfg.scale || 1), 32, 130);
        const dx = size * 1.5;
        const dy = size * Math.sqrt(3);
        const spd = cfg.speed || 0.8;
        const cols = Math.ceil(w / dx) + 2;
        const rows = Math.ceil(h / dy) + 2;

        ctx.save();
        ctx.lineWidth = Math.max(1.5, cfg.strokeWidth || 2.5);
        for (let c = -1; c < cols; c++) {
          for (let r = -1; r < rows; r++) {
            const cx = c * dx;
            const cy = r * dy + (c % 2 === 0 ? 0 : dy * 0.5);
            const dist = Math.hypot(cx - w * 0.5, cy - h * 0.5) / Math.max(w, h);
            const wave = Math.sin(dist * 12 - t * spd * 3.2 + c * 0.35);
            const pulse = clamp((wave + 0.35) * 0.75 + bassKick * 0.4, 0, 1);
            if (pulse < 0.18) continue;

            const col = colors[Math.abs(c + r) % colors.length];
            const hr = size * (0.86 + pulse * 0.08);
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const a = (k * Math.PI) / 3;
              const px = cx + Math.cos(a) * hr;
              const py = cy + Math.sin(a) * hr;
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.strokeStyle = rgba(col, pulse * 0.65);
            ctx.stroke();
            if (pulse > 0.78) {
              ctx.fillStyle = rgba(col, (pulse - 0.75) * 0.55);
              ctx.fill();
            }
          }
        }
        ctx.restore();
      }

      _drawTopoRadar(ctx, w, h, t, cfg, colors, bassKick) {
        const cx = w * 0.5;
        const cy = h * 0.5;
        const maxR = Math.min(w, h) * 0.44 * (cfg.scale || 1);
        const spd = cfg.speed || 0.7;

        ctx.save();
        // Concentric tactical rings
        ctx.strokeStyle = rgba(colors[0], 0.35);
        ctx.lineWidth = Math.max(1.5, cfg.strokeWidth || 2);
        for (let i = 1; i <= 4; i++) {
          ctx.beginPath();
          ctx.arc(cx, cy, (maxR * i) / 4, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Crosshairs
        ctx.beginPath();
        ctx.moveTo(cx - maxR * 1.15, cy);
        ctx.lineTo(cx + maxR * 1.15, cy);
        ctx.moveTo(cx, cy - maxR * 1.15);
        ctx.lineTo(cx, cy + maxR * 1.15);
        ctx.stroke();

        // Radar sweep wedge
        const sweepAngle = t * spd * 1.35;
        for (let s = 0; s < 14; s++) {
          const a0 = sweepAngle - s * 0.055;
          const a1 = sweepAngle - (s + 1) * 0.055;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, maxR, a1, a0);
          ctx.closePath();
          ctx.fillStyle = rgba(colors[0], (1 - s / 14) * 0.24);
          ctx.fill();
        }

        // Sonar pulse ring
        const ping = (t * spd * 0.45) % 1;
        ctx.beginPath();
        ctx.arc(cx, cy, ping * maxR * (1 + bassKick * 0.15), 0, Math.PI * 2);
        ctx.strokeStyle = rgba(colors[1] || colors[0], (1 - ping) * 0.75);
        ctx.lineWidth = 3;
        ctx.stroke();

        // Tactical ping blips
        for (let b = 0; b < 6; b++) {
          const ba = b * 1.1 + 0.4;
          const br = maxR * (0.28 + ((b * 0.19) % 0.65));
          const bx = cx + Math.cos(ba) * br;
          const by = cy + Math.sin(ba) * br;
          const blink = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.5 + b));
          ctx.fillStyle = rgba(b % 2 === 0 ? colors[1] : colors[3] || colors[0], blink);
          ctx.beginPath();
          ctx.arc(bx, by, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = rgba(colors[0], blink * 0.6);
          ctx.strokeRect(bx - 12, by - 12, 24, 24);
        }
        ctx.restore();
      }

      _drawSynthSun(ctx, w, h, t, cfg, colors, bassKick) {
        const cx = w * 0.5;
        const cy = h * 0.42;
        const r = Math.min(w, h) * 0.26 * (cfg.scale || 1) * (1 + bassKick * 0.12);
        const spd = cfg.speed || 0.7;

        ctx.save();
        // Outer sun bloom
        const halo = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 2.1);
        halo.addColorStop(0, rgba(colors[0], 0.5));
        halo.addColorStop(0.5, rgba(colors[2] || colors[1], 0.2));
        halo.addColorStop(1, rgba(colors[0], 0));
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, w, h);

        // Clip circle with retro horizontal sunset slices
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();

        const sunGrad = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
        sunGrad.addColorStop(0, colors[4] || '#FFF3B0');
        sunGrad.addColorStop(0.45, colors[1] || '#FFBE0B');
        sunGrad.addColorStop(1, colors[0] || '#FF006E');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

        // Animated cutout scan-bars on lower half of sun
        const barPhase = (t * spd * 16) % 24;
        ctx.globalCompositeOperation = 'destination-out';
        for (let y = cy + r * 0.05 + barPhase; y < cy + r; y += 24) {
          const frac = (y - cy) / r;
          const bh = 2 + frac * 11;
          ctx.fillRect(cx - r, y, r * 2, bh);
        }
        ctx.restore();

        // Retro silhouetted mountain ridge along horizon
        const horizonY = h * 0.54;
        ctx.fillStyle = shadeHex(this.config.palette.bg, 0.55);
        ctx.beginPath();
        ctx.moveTo(0, horizonY);
        const peaks = 14;
        for (let i = 0; i <= peaks; i++) {
          const px = (i / peaks) * w;
          const centerDip = Math.abs(i / peaks - 0.5) * 2;
          const ph = (25 + Math.abs(Math.sin(i * 1.9)) * 120) * (0.25 + centerDip * 0.9);
          ctx.lineTo(px, horizonY - ph);
        }
        ctx.lineTo(w, horizonY);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      _drawAcidRibbons(ctx, w, h, t, cfg, colors, bassKick) {
        const count = Math.max(3, Math.min(20, Math.round(cfg.count || 8)));
        const spd = cfg.speed || 1.0;

        ctx.save();
        for (let i = 0; i < count; i++) {
          const col = colors[i % colors.length];
          const baseY = h * (0.12 + (i / count) * 0.76);
          const amp = h * 0.14 * (cfg.scale || 1) * (1 + bassKick * 0.35);
          ctx.beginPath();
          for (let x = -40; x <= w + 40; x += 28) {
            const nx = x / w;
            const y = baseY +
              Math.sin(nx * 5.5 + t * spd * (1.2 + i * 0.12) + i) * amp +
              Math.cos(nx * 11 - t * spd * 1.7 + i * 0.8) * (amp * 0.35);
            if (x === -40) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = rgba(col, 0.75);
          ctx.lineWidth = Math.max(3, (cfg.strokeWidth || 4) * (1.4 + (i % 3) * 0.6));
          ctx.lineCap = 'round';
          ctx.stroke();
        }
        ctx.restore();
      }

      // ---- LAYER 3: AUDIO SPECTRUM VISUALIZER ----
      _renderVisualizer(ctx, w, h, t) {
        const mode = this.config.interactive.visualizerMode;
        const pal = this.config.palette;
        const bins = this.audio.bins;
        const count = 48;

        ctx.save();
        if (mode === 'bars') {
          const barW = (w * 0.7) / count;
          const startX = w * 0.15;
          const baseY = h * 0.88;
          for (let i = 0; i < count; i++) {
            const val = bins ? bins[Math.floor((i / count) * bins.length)] / 255 : (0.18 + 0.22 * Math.abs(Math.sin(t * 4 + i * 0.35)));
            const bh = Math.max(6, val * h * 0.18);
            ctx.fillStyle = pal.colors[i % pal.colors.length];
            ctx.globalAlpha = 0.8;
            ctx.fillRect(startX + i * barW + 2, baseY - bh, Math.max(3, barW - 4), bh);
          }
        } else if (mode === 'wave') {
          ctx.beginPath();
          ctx.strokeStyle = pal.accent;
          ctx.lineWidth = 4;
          ctx.globalAlpha = 0.82;
          for (let i = 0; i <= count * 2; i++) {
            const f = i / (count * 2);
            const x = w * 0.1 + f * w * 0.8;
            const amp = bins ? (bins[Math.floor(f * bins.length)] / 255) * 90 : (20 + Math.sin(t * 5 + i * 0.3) * 28);
            const y = h * 0.84 + Math.sin(f * Math.PI * 6 + t * 5) * amp;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        } else if (mode === 'radial') {
          const cx = w * 0.5;
          const cy = h * 0.5;
          const baseR = Math.min(w, h) * 0.28;
          ctx.lineWidth = 4;
          for (let i = 0; i < count; i++) {
            const a = (i / count) * Math.PI * 2 + t * 0.25;
            const val = bins ? bins[Math.floor((i / count) * bins.length)] / 255 : (0.2 + 0.25 * Math.abs(Math.sin(t * 4 + i * 0.45)));
            const len = 14 + val * 120;
            ctx.strokeStyle = rgba(pal.colors[i % pal.colors.length], 0.72);
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a) * baseR, cy + Math.sin(a) * baseR);
            ctx.lineTo(cx + Math.cos(a) * (baseR + len), cy + Math.sin(a) * (baseR + len));
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // ---- LAYER 4: KINETIC TYPOGRAPHY ENGINE ----
      _renderTypography(ctx, w, h, t, bassKick, centerX, maxStageW) {
        const ty = this.config.typography;
        const pal = this.config.palette;
        if (!ty.title && !ty.eyebrow && !ty.subtitle) return;

        const rawTitle = (ty.title || '');
        const titleText = ty.uppercase ? rawTitle.toUpperCase() : rawTitle;
        const lines = titleText.split('\n');

        const anim = ty.animation || 'none';
        const aSpd = ty.animSpeed || 1;
        const aAmt = ty.animAmount != null ? ty.animAmount : 0.4;
        const resScale = w / 1920;

        // Compute kinetic transforms
        let globalScale = 1 + bassKick * 0.12;
        let globalRot = (ty.rotation || 0) * Math.PI / 180;
        let globalOx = (ty.offsetX || 0) * resScale;
        let globalOy = (ty.offsetY || 0) * resScale;
        let globalAlpha = 1;
        let glitchShiftX = 0;

        if (anim === 'breathe') {
          globalScale *= 1 + Math.sin(t * aSpd * 1.6) * 0.035 * aAmt;
          globalOy += Math.cos(t * aSpd * 1.1) * 10 * aAmt * resScale;
        } else if (anim === 'bounce') {
          globalOy -= Math.abs(Math.sin(t * aSpd * 2.8)) * 28 * aAmt * resScale;
          globalScale *= 1 + Math.sin(t * aSpd * 5.6) * 0.025 * aAmt;
        } else if (anim === 'tilt') {
          globalRot += Math.sin(t * aSpd * 1.2) * 0.06 * aAmt;
        } else if (anim === 'strobe') {
          const pulse = Math.pow(Math.abs(Math.sin(t * aSpd * 3.5)), 6);
          globalScale *= 1 + pulse * 0.08 * aAmt;
          if (pulse > 0.92 && aAmt > 0.3) globalAlpha = 0.82;
        } else if (anim === 'stutter') {
          const stepT = Math.floor(t * 9 * aSpd);
          const rng = mulberry32(stepT * 131 + 19);
          globalOx += (rng() - 0.5) * 18 * aAmt * resScale;
          globalOy += (rng() - 0.5) * 14 * aAmt * resScale;
          globalRot += (rng() - 0.5) * 0.045 * aAmt;
        } else if (anim === 'glitch') {
          const gate = Math.sin(t * aSpd * 7.3) * Math.cos(t * aSpd * 13.7);
          if (gate > 0.72) {
            glitchShiftX = (Math.sin(t * 99) * 32 * aAmt) * resScale;
          }
        } else if (anim === 'bass') {
          const beat = Math.pow(0.5 + 0.5 * Math.sin(t * aSpd * 5.2), 5);
          globalScale *= 1 + beat * 0.09 * aAmt;
        }

        const fontSize = Math.max(24, (ty.size || 240) * resScale);
        const fontFamily = `"${ty.fontFamily || 'Six Caps'}", "Anton", sans-serif`;
        const secFont = `"${ty.secondaryFont || 'Space Grotesk'}", sans-serif`;
        const lineHeight = fontSize * (ty.lineHeight || 0.92);
        const totalH = lines.length * lineHeight;

        ctx.save();
        ctx.translate((centerX != null ? centerX : w * 0.5) + globalOx + glitchShiftX, h * 0.5 + globalOy);
        ctx.rotate(globalRot);
        ctx.scale(globalScale, globalScale);
        ctx.globalAlpha = globalAlpha;

        // Measure max line width for backing plate & gradient bounds
        ctx.font = `700 ${fontSize}px ${fontFamily}`;
        const letterSp = (ty.letterSpacing || 0) * resScale;
        const measureLine = (str) => {
          if (!str) return 0;
          if (letterSp === 0) return ctx.measureText(str).width;
          let sum = 0;
          for (let i = 0; i < str.length; i++) {
            sum += ctx.measureText(str[i]).width + (i < str.length - 1 ? letterSp : 0);
          }
          return sum;
        };

        let maxLineW = 0;
        const displayLines = lines.map((ln, idx) => {
          if (anim === 'typewriter') {
            const fullLen = ln.length;
            const cycle = (t * aSpd * 0.32) % 1.45;
            const vis = Math.min(fullLen, Math.floor(cycle * (fullLen + 3)));
            const shown = ln.slice(0, vis);
            if (vis < fullLen) {
              const chars = '#%$@*&01_';
              return shown + chars[Math.floor(t * 25 + idx) % chars.length];
            }
            return shown;
          }
          return ln;
        });

        displayLines.forEach((ln) => {
          maxLineW = Math.max(maxLineW, measureLine(ln));
        });

        const scaledW = maxLineW * (ty.scaleX || 1);
        const scaledH = totalH * (ty.scaleY || 1);

        // Auto-fit safeguard so ultra-long titles never clip awkwardly off-screen or into Chat Dock
        const maxAllowedW = maxStageW != null ? maxStageW : w * 0.9;
        let appliedFit = 1;
        if (scaledW > maxAllowedW && scaledW > 0) {
          appliedFit = maxAllowedW / scaledW;
          ctx.scale(appliedFit, appliedFit);
        }

        // Record clickable bounding box for Figma/OBS interactive gizmo
        const txW = Math.max(160 * resScale, scaledW * appliedFit * globalScale + 48 * resScale);
        const txH = Math.max(90 * resScale, scaledH * appliedFit * globalScale + 36 * resScale);
        const txCx = (centerX != null ? centerX : w * 0.5) + globalOx;
        const txCy = h * 0.5 + globalOy;
        this._lastBounds.text = {
          id: 'text', label: '𝐓 2D Title', tab: 'texto',
          x: Math.round(txCx - txW * 0.5), y: Math.round(txCy - txH * 0.5),
          w: Math.round(txW), h: Math.round(txH)
        };

        // Optional Backing Plate behind Title
        if (ty.backing && ty.backing !== 'none' && titleText.trim()) {
          this._drawTextBacking(ctx, ty.backing, scaledW, scaledH, ty.backingColor || '#111', pal.accent, resScale);
        }

        // Apply horizontal/vertical stretch & skew
        ctx.save();
        const skewRad = Math.tan(((ty.skewX || 0) * Math.PI) / 180);
        ctx.transform(ty.scaleX || 1, 0, skewRad, ty.scaleY || 1, 0, 0);

        // Compute fill style (including Liquid Chrome, Amethyst GOAT, Oil-Slick Holo, and Deluxe Bubble shaders!)
        let fillStyle = ty.textColor || pal.text;
        const sheenShift = Math.sin(t * 1.15) * 0.08;
        if (ty.fillMode === 'gradient') {
          const g = ctx.createLinearGradient(0, -totalH * 0.5, 0, totalH * 0.5);
          g.addColorStop(0, ty.textColor || pal.text);
          g.addColorStop(1, ty.textColor2 || pal.accent);
          fillStyle = g;
        } else if (ty.fillMode === 'chrome') {
          const g = ctx.createLinearGradient(0, -totalH * 0.55, 0, totalH * 0.55);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(0.32, '#cfd8e3');
          g.addColorStop(0.49, '#394659');
          g.addColorStop(0.52, '#ffffff');
          g.addColorStop(0.82, ty.textColor2 || '#38bdf8');
          g.addColorStop(1, '#111827');
          fillStyle = g;
        } else if (ty.fillMode === 'chrome-liquid') {
          const g = ctx.createLinearGradient(-maxLineW * 0.25, -totalH * 0.58, maxLineW * 0.25, totalH * 0.58);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(clamp(0.18 + sheenShift, 0.05, 0.35), '#cbd5e1');
          g.addColorStop(clamp(0.42 + sheenShift, 0.2, 0.52), '#0f172a');
          g.addColorStop(clamp(0.5 + sheenShift, 0.3, 0.65), '#ffffff');
          g.addColorStop(clamp(0.68 + sheenShift, 0.5, 0.85), '#94a3b8');
          g.addColorStop(0.86, '#1e293b');
          g.addColorStop(1, '#f8fafc');
          fillStyle = g;
        } else if (ty.fillMode === 'chrome-violet') {
          // GOAT Amethyst faceted metallic liquid chrome
          const g = ctx.createLinearGradient(-maxLineW * 0.2, -totalH * 0.58, maxLineW * 0.2, totalH * 0.58);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(clamp(0.18 + sheenShift, 0.05, 0.32), '#f5d0fe');
          g.addColorStop(clamp(0.38 + sheenShift, 0.22, 0.48), '#581c87');
          g.addColorStop(clamp(0.48 + sheenShift, 0.32, 0.58), '#0e021f');
          g.addColorStop(clamp(0.54 + sheenShift, 0.4, 0.66), '#ffffff');
          g.addColorStop(0.72, '#c084fc');
          g.addColorStop(0.86, '#3b0764');
          g.addColorStop(1, '#f0abfc');
          fillStyle = g;
        } else if (ty.fillMode === 'chrome-oilslick') {
          // DEATH Cyber-Sigil iridescent holographic chrome
          const g = ctx.createLinearGradient(-maxLineW * 0.4, -totalH * 0.55, maxLineW * 0.4, totalH * 0.55);
          const s = sheenShift * 1.4;
          g.addColorStop(0, '#ffffff');
          g.addColorStop(clamp(0.15 + s, 0.04, 0.28), '#00f5ff');
          g.addColorStop(clamp(0.3 + s, 0.16, 0.42), '#120b24');
          g.addColorStop(clamp(0.44 + s, 0.3, 0.56), '#ff38d4');
          g.addColorStop(clamp(0.56 + s, 0.44, 0.68), '#ffffff');
          g.addColorStop(clamp(0.72 + s, 0.58, 0.84), '#8cff00');
          g.addColorStop(0.88, '#1a1426');
          g.addColorStop(1, '#c4b5fd');
          fillStyle = g;
        } else if (ty.fillMode === 'chrome-bubble') {
          // DELUXE plump magenta & icy-cyan glossy bubble chrome
          const g = ctx.createLinearGradient(0, -totalH * 0.56, 0, totalH * 0.56);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(clamp(0.24 + sheenShift, 0.12, 0.36), '#7ce8ff');
          g.addColorStop(clamp(0.46 + sheenShift, 0.34, 0.56), '#ffffff');
          g.addColorStop(clamp(0.55 + sheenShift, 0.44, 0.66), '#ff1e7a');
          g.addColorStop(0.82, '#831843');
          g.addColorStop(1, '#ff7ab8');
          fillStyle = g;
        } else if (ty.fillMode === 'duotone') {
          fillStyle = ty.textColor || pal.text;
        }

        ctx.font = `700 ${fontSize}px ${fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Draw each line
        for (let li = 0; li < displayLines.length; li++) {
          const str = displayLines[li];
          const ly = (li - (displayLines.length - 1) * 0.5) * lineHeight;

          // Split-slice animation offsets top & bottom halves
          if (anim === 'slice') {
            const sliceShift = Math.sin(t * aSpd * 2.4 + li) * 14 * aAmt * resScale;
            ctx.save();
            ctx.beginPath();
            ctx.rect(-w, ly - lineHeight * 0.65, w * 2, lineHeight * 0.65);
            ctx.clip();
            this._drawStyledLine(ctx, str, sliceShift, ly, fontSize, letterSp, fillStyle, ty, t, aSpd, aAmt, resScale, false);
            ctx.restore();

            ctx.save();
            ctx.beginPath();
            ctx.rect(-w, ly, w * 2, lineHeight * 0.65);
            ctx.clip();
            this._drawStyledLine(ctx, str, -sliceShift, ly, fontSize, letterSp, fillStyle, ty, t, aSpd, aAmt, resScale, false);
            ctx.restore();
          } else {
            this._drawStyledLine(ctx, str, 0, ly, fontSize, letterSp, fillStyle, ty, t, aSpd, aAmt, resScale, anim === 'wave');
          }
        }

        ctx.restore(); // undo stretch/skew

        // Specular Chrome Star Glints (4-point diamond flares sparkling across chrome text!)
        if ((ty.chromeGlints || 0) > 0.02 && titleText.trim()) {
          this._drawChromeGlints(ctx, scaledW, scaledH, t, ty.chromeGlints, pal.accent, resScale);
        }

        // Eyebrow (above main title)
        if (ty.eyebrow && ty.eyebrow.trim()) {
          const ebSize = Math.max(14, 30 * resScale);
          ctx.font = `700 ${ebSize}px ${secFont}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const ey = -scaledH * 0.56 - ebSize * 1.1;
          ctx.fillStyle = pal.accent || ty.textColor;
          ctx.shadowColor = 'rgba(0,0,0,0.45)';
          ctx.shadowBlur = 10;
          ctx.fillText(ty.eyebrow.toUpperCase(), 0, ey);
          ctx.shadowBlur = 0;
        }

        // Subtitle (below main title)
        if (ty.subtitle && ty.subtitle.trim()) {
          const subSize = Math.max(15, 34 * resScale);
          ctx.font = `600 ${subSize}px ${secFont}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const sy = scaledH * 0.56 + subSize * 1.15;
          ctx.fillStyle = rgba(ty.textColor || pal.text, 0.92);
          ctx.shadowColor = 'rgba(0,0,0,0.45)';
          ctx.shadowBlur = 10;
          ctx.fillText(ty.subtitle, 0, sy);
          ctx.shadowBlur = 0;
        }

        ctx.restore();
      }

      _drawTextBacking(ctx, style, tw, th, backCol, accentCol, resScale) {
        const padX = 48 * resScale;
        const padY = 24 * resScale;
        const bw = tw + padX * 2;
        const bh = th + padY * 2;
        ctx.save();
        ctx.fillStyle = backCol;
        if (style === 'pill') {
          ctx.beginPath();
          ctx.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, bh * 0.5);
          ctx.fill();
        } else if (style === 'tape') {
          ctx.rotate(-0.025);
          ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
          ctx.strokeStyle = accentCol;
          ctx.lineWidth = 4 * resScale;
          ctx.strokeRect(-bw * 0.5, -bh * 0.5, bw, bh);
        } else if (style === 'ribbon') {
          const skew = 34 * resScale;
          ctx.beginPath();
          ctx.moveTo(-bw * 0.5 + skew, -bh * 0.5);
          ctx.lineTo(bw * 0.5 + skew, -bh * 0.5);
          ctx.lineTo(bw * 0.5 - skew, bh * 0.5);
          ctx.lineTo(-bw * 0.5 - skew, bh * 0.5);
          ctx.closePath();
          ctx.fill();
        } else if (style === 'tactical') {
          const cut = 26 * resScale;
          ctx.beginPath();
          ctx.moveTo(-bw * 0.5 + cut, -bh * 0.5);
          ctx.lineTo(bw * 0.5, -bh * 0.5);
          ctx.lineTo(bw * 0.5, bh * 0.5 - cut);
          ctx.lineTo(bw * 0.5 - cut, bh * 0.5);
          ctx.lineTo(-bw * 0.5, bh * 0.5);
          ctx.lineTo(-bw * 0.5, -bh * 0.5 + cut);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = accentCol;
          ctx.lineWidth = 3 * resScale;
          ctx.stroke();
        } else if (style === 'brush') {
          ctx.beginPath();
          ctx.moveTo(-bw * 0.54, -bh * 0.42);
          ctx.lineTo(bw * 0.52, -bh * 0.52);
          ctx.lineTo(bw * 0.56, bh * 0.44);
          ctx.lineTo(-bw * 0.5, bh * 0.5);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      _drawStyledLine(ctx, str, ox, y, fontSize, letterSp, fillStyle, ty, t, aSpd, aAmt, resScale, wavePerChar) {
        const useCharLoop = letterSp !== 0 || wavePerChar;
        const depth = (ty.shadowDepth || 0) * resScale;
        const strokeW = (ty.strokeWidth || 0) * resScale;

        const renderPass = (drawFn) => {
          if (!useCharLoop) {
            drawFn(str, ox, y);
            return;
          }
          let totalW = 0;
          const widths = [];
          for (let i = 0; i < str.length; i++) {
            const cw = ctx.measureText(str[i]).width;
            widths.push(cw);
            totalW += cw + (i < str.length - 1 ? letterSp : 0);
          }
          let curX = ox - totalW * 0.5;
          for (let i = 0; i < str.length; i++) {
            const cw = widths[i];
            const charY = wavePerChar
              ? y + Math.sin(t * aSpd * 3.4 + i * 0.55) * 24 * aAmt * resScale
              : y;
            drawFn(str[i], curX + cw * 0.5, charY);
            curX += cw + letterSp;
          }
        };

        // 3D Extrude shadow
        if (ty.shadowType === 'extrude' && depth > 0) {
          const steps = Math.max(2, Math.min(24, Math.round(depth)));
          ctx.fillStyle = ty.shadowColor || '#000';
          for (let s = steps; s >= 1; s--) {
            renderPass((txt, x, yy) => ctx.fillText(txt, x + s * 0.85, yy + s * 0.85));
          }
        } else if (ty.shadowType === 'hard' && depth > 0) {
          ctx.fillStyle = ty.shadowColor || '#000';
          renderPass((txt, x, yy) => ctx.fillText(txt, x + depth * 0.7, yy + depth * 0.7));
        }

        // Soft / Neon Shadow setup
        ctx.save();
        if (ty.shadowType === 'soft' && depth > 0) {
          ctx.shadowColor = ty.shadowColor || 'rgba(0,0,0,0.35)';
          ctx.shadowBlur = depth * 1.6;
          ctx.shadowOffsetY = depth * 0.35;
        } else if (ty.shadowType === 'neon' && depth > 0) {
          ctx.shadowColor = ty.shadowColor || '#00f0ff';
          ctx.shadowBlur = depth * 1.8;
        }

        // Stroke outline
        if (strokeW > 0) {
          ctx.lineJoin = 'round';
          ctx.miterLimit = 2;
          ctx.lineWidth = strokeW * 2;
          ctx.strokeStyle = ty.strokeColor || '#000';
          renderPass((txt, x, yy) => ctx.strokeText(txt, x, yy));
        }

        // Main Fill (skip fill if outline-only mode)
        const isLiquidChrome =
          ty.fillMode === 'chrome-liquid' ||
          ty.fillMode === 'chrome-violet' ||
          ty.fillMode === 'chrome-oilslick' ||
          ty.fillMode === 'chrome-bubble';

        if (ty.fillMode === 'outline') {
          ctx.lineWidth = Math.max(3 * resScale, strokeW || 4 * resScale);
          ctx.strokeStyle = ty.textColor || '#fff';
          renderPass((txt, x, yy) => ctx.strokeText(txt, x, yy));
        } else {
          // Metallic 3D inner bevel under-pass for liquid chrome modes
          if (isLiquidChrome) {
            ctx.save();
            ctx.shadowBlur = 0;
            ctx.lineJoin = 'round';
            ctx.lineWidth = Math.max(3, fontSize * 0.032);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
            renderPass((txt, x, yy) => ctx.strokeText(txt, x - 2 * resScale, yy - 2 * resScale));
            ctx.restore();
          }

          ctx.fillStyle = fillStyle;
          renderPass((txt, x, yy) => ctx.fillText(txt, x, yy));

          // Crisp metallic specular rim highlight on top of liquid chrome fill
          if (isLiquidChrome) {
            ctx.save();
            ctx.shadowBlur = 0;
            ctx.lineJoin = 'round';
            ctx.lineWidth = Math.max(1.5, fontSize * 0.011);
            ctx.strokeStyle = ty.fillMode === 'chrome-bubble' ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.72)';
            renderPass((txt, x, yy) => ctx.strokeText(txt, x, yy));
            ctx.restore();
          }

          // Duotone accent offset ghost
          if (ty.fillMode === 'duotone') {
            ctx.globalAlpha *= 0.45;
            ctx.fillStyle = ty.textColor2 || '#ff006e';
            renderPass((txt, x, yy) => ctx.fillText(txt, x + 6 * resScale, yy - 4 * resScale));
          }
        }

        ctx.restore();
      }

      _drawChromeGlints(ctx, tw, th, t, intensity, accentCol, resScale) {
        const count = Math.max(3, Math.round(4 + intensity * 7));
        const rng = mulberry32(4217);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < count; i++) {
          const px = (rng() - 0.5) * tw * 0.96;
          const py = (rng() - 0.5) * th * 0.78;
          const phase = rng() * Math.PI * 2;
          const twinkle = Math.pow(0.5 + 0.5 * Math.sin(t * (2.4 + (i % 3) * 0.7) + phase), 3);
          if (twinkle < 0.08) continue;
          const sz = (22 + rng() * 44) * resScale * twinkle * (0.65 + intensity * 0.55);

          ctx.save();
          ctx.translate(px, py);
          // Soft color halo
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, sz * 1.1);
          g.addColorStop(0, 'rgba(255,255,255,0.95)');
          g.addColorStop(0.32, rgba(accentCol || '#ffffff', 0.55 * twinkle));
          g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, sz * 1.1, 0, Math.PI * 2);
          ctx.fill();

          // Sharp 4-point diamond star flare
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(0, -sz * 1.25);
          ctx.quadraticCurveTo(sz * 0.1, -sz * 0.1, sz * 1.25, 0);
          ctx.quadraticCurveTo(sz * 0.1, sz * 0.1, 0, sz * 1.25);
          ctx.quadraticCurveTo(-sz * 0.1, sz * 0.1, -sz * 1.25, 0);
          ctx.quadraticCurveTo(-sz * 0.1, -sz * 0.1, 0, -sz * 1.25);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }

      // ---- LAYER 5: STANDBY ELEMENTS (Badge, Countdown, Status, Ticker, HUDs) ----
      _renderStandby(ctx, w, h, t) {
        const sb = this.config.standby;
        const pal = this.config.palette;
        const res = w / 1920;

        // 1. Thematic HUD Overlays
        if (sb.hudOverlay && sb.hudOverlay !== 'none') {
          this._renderHudOverlay(ctx, w, h, t, sb.hudOverlay, sb.hudOpacity || 0.85, pal, res);
        }

        // 2. Corner Badge / Logo (including authentic "CF" hollow rounded bubble outline!)
        if (sb.badgeEnabled) {
          this._renderBadge(ctx, w, h, t, sb, pal, res);
        }

        // 3. Broadcast Live Status Pill
        if (sb.statusEnabled && sb.statusText) {
          this._renderStatusPill(ctx, w, h, t, sb, pal, res);
        }

        // 4. Live Countdown Timer
        if (sb.countdownEnabled) {
          this._renderCountdown(ctx, w, h, t, sb, pal, res);
        }

        // 5. Scrolling Marquee Ticker
        if (sb.tickerEnabled && sb.tickerText) {
          this._renderTicker(ctx, w, h, t, sb, pal, res);
        }
      }

      _getCornerCoords(pos, w, h, marginX, marginY) {
        if (pos === 'top-left') return { x: marginX, y: marginY, align: 'left' };
        if (pos === 'top-right') return { x: w - marginX, y: marginY, align: 'right' };
        if (pos === 'bottom-left') return { x: marginX, y: h - marginY, align: 'left' };
        if (pos === 'bottom-center') return { x: w * 0.5, y: h - marginY, align: 'center' };
        return { x: w - marginX, y: h - marginY, align: 'right' };
      }

      _renderBadge(ctx, w, h, t, sb, pal, res) {
        const scale = (sb.badgeScale || 1) * res;
        const marginX = 115 * res;
        const marginY = (sb.tickerEnabled && sb.tickerPosition === 'bottom' ? 130 : 95) * res;
        const pos = this._getCornerCoords(sb.badgePosition || 'bottom-right', w, h, marginX, marginY);
        const bx = pos.x + (sb.badgeOffsetX || 0) * res;
        const by = pos.y + (sb.badgeOffsetY || 0) * res;
        const bob = Math.sin(t * 1.8) * 4 * res;
        const bSize = 150 * scale;
        this._lastBounds.badge = {
          id: 'badge', label: '🏷️ Logo / Sello', tab: 'standby',
          x: Math.round(bx - bSize * 0.5), y: Math.round(by - bSize * 0.5),
          w: Math.round(bSize), h: Math.round(bSize)
        };

        ctx.save();
        ctx.globalAlpha = clamp(sb.badgeOpacity != null ? sb.badgeOpacity : 0.95, 0, 1);
        ctx.translate(bx, by + bob);
        ctx.scale(scale, scale);

        if (sb.badgeStyle === 'image' && this._logoImg) {
          const maxDim = 150;
          const ratio = Math.min(maxDim / this._logoImg.width, maxDim / this._logoImg.height);
          const iw = this._logoImg.width * ratio;
          const ih = this._logoImg.height * ratio;
          ctx.drawImage(this._logoImg, -iw * 0.5, -ih * 0.5, iw, ih);
          ctx.restore();
          return;
        }

        const label = (sb.badgeText || 'CF').trim();
        if (!label) {
          ctx.restore();
          return;
        }

        if (sb.badgeStyle === 'outline-bubble') {
          // Chiclana & Friends chunky rounded hollow outline monogram look!
          ctx.font = '900 84px "Rubik Mono One", "Archivo Black", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineJoin = 'round';
          ctx.lineCap = 'round';
          // Outer thick white rounded silhouette
          ctx.lineWidth = 14;
          ctx.strokeStyle = pal.accent || '#FFFCEB';
          ctx.strokeText(label, 0, 0);
          // Hollow translucent inner cutout illusion using subtle blend
          ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = rgba(pal.colors[3] || pal.bg, 0.35);
          ctx.fillText(label, 0, 0);
          // Crisp inner hairline
          ctx.lineWidth = 4;
          ctx.strokeStyle = pal.accent || '#FFFCEB';
          ctx.strokeText(label, 0, 0);
        } else if (sb.badgeStyle === 'solid-pill') {
          ctx.font = '800 40px "Space Grotesk", sans-serif';
          const tw = ctx.measureText(label).width;
          const bw = Math.max(96, tw + 44);
          const bh = 62;
          ctx.fillStyle = pal.accent || '#fff';
          ctx.beginPath();
          ctx.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, 31);
          ctx.fill();
          ctx.fillStyle = pal.bg;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, 0, 2);
        } else if (sb.badgeStyle === 'stamp') {
          ctx.rotate(-0.14);
          ctx.font = '800 38px "Archivo Black", sans-serif';
          const tw = ctx.measureText(label).width;
          const bw = Math.max(100, tw + 38);
          const bh = 62;
          ctx.strokeStyle = pal.accent || '#fff';
          ctx.lineWidth = 5;
          ctx.strokeRect(-bw * 0.5, -bh * 0.5, bw, bh);
          ctx.fillStyle = pal.accent || '#fff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, 0, 2);
        } else if (sb.badgeStyle === 'hex') {
          const r = 52;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3 - Math.PI / 6;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fillStyle = rgba(pal.bg, 0.72);
          ctx.fill();
          ctx.lineWidth = 4;
          ctx.strokeStyle = pal.accent;
          ctx.stroke();
          ctx.font = '800 30px "Orbitron", "Chakra Petch", sans-serif';
          ctx.fillStyle = pal.text;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, 0, 2);
        } else {
          ctx.font = '900 56px "Bebas Neue", sans-serif';
          ctx.fillStyle = pal.accent || '#fff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, 0, 0);
        }

        ctx.restore();
      }

      _renderStatusPill(ctx, w, h, t, sb, pal, res) {
        const marginX = 64 * res;
        const marginY = (sb.tickerEnabled && sb.tickerPosition === 'top' ? 105 : 64) * res;
        const pos = this._getCornerCoords(sb.statusPosition || 'top-left', w, h, marginX, marginY);
        const fontSize = Math.round(22 * res);

        ctx.save();
        ctx.font = `700 ${fontSize}px "JetBrains Mono", "Space Grotesk", monospace`;
        const txt = sb.statusText.toUpperCase();
        const tw = ctx.measureText(txt).width;
        const pw = tw + 56 * res;
        const ph = 46 * res;
        const x0 = pos.align === 'right' ? pos.x - pw : pos.align === 'center' ? pos.x - pw * 0.5 : pos.x;
        const y0 = pos.y - ph * 0.5;

        ctx.fillStyle = 'rgba(10, 12, 16, 0.72)';
        ctx.beginPath();
        ctx.roundRect(x0, y0, pw, ph, ph * 0.5);
        ctx.fill();
        ctx.strokeStyle = rgba(pal.accent, 0.65);
        ctx.lineWidth = 2 * res;
        ctx.stroke();

        // Blinking live red dot
        const blink = 0.4 + 0.6 * Math.abs(Math.sin(t * 3.5));
        ctx.fillStyle = `rgba(255, 50, 65, ${blink})`;
        ctx.beginPath();
        ctx.arc(x0 + 22 * res, pos.y, 7 * res, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, x0 + 38 * res, pos.y + 1 * res);
        ctx.restore();
      }

      _renderCountdown(ctx, w, h, t, sb, pal, res) {
        const secs = Math.ceil(this.countdownRemaining);
        const mm = String(Math.floor(secs / 60)).padStart(2, '0');
        const ss = String(secs % 60).padStart(2, '0');
        const timeStr = secs > 0 ? `${mm}:${ss}` : (sb.countdownDoneText || 'LIVE NOW!');
        const prefix = secs > 0 && sb.countdownPrefix ? `${sb.countdownPrefix.toUpperCase()} ` : '';
        const fullText = prefix ? `${prefix}${timeStr}` : timeStr;
        const style = sb.countdownStyle || 'minimal';

        const marginX = 64 * res;
        const marginY = (sb.tickerEnabled && sb.tickerPosition === 'bottom' ? 120 : 84) * res;
        const pos = this._getCornerCoords(sb.countdownPosition || 'bottom-left', w, h, marginX, marginY);
        pos.x += (sb.countdownOffsetX || 0) * res;
        pos.y += (sb.countdownOffsetY || 0) * res;
        const cdScale = sb.countdownScale || 1;

        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.scale(cdScale, cdScale);
        ctx.translate(-pos.x, -pos.y);
        const fontMain = style === 'arcade'
          ? `700 ${Math.round(34 * res)}px "Press Start 2P", monospace`
          : style === 'lcd' || style === 'tactical'
          ? `700 ${Math.round(46 * res)}px "JetBrains Mono", "Orbitron", monospace`
          : `800 ${Math.round(48 * res)}px "Space Grotesk", "Bebas Neue", sans-serif`;

        ctx.font = fontMain;
        const tw = ctx.measureText(fullText).width;
        const estW = (tw + 56 * res) * cdScale;
        const estH = 78 * res * cdScale;
        const boxX = pos.align === 'right' ? pos.x - estW : pos.align === 'center' ? pos.x - estW * 0.5 : pos.x;
        this._lastBounds.countdown = {
          id: 'countdown', label: '⏱ Countdown', tab: 'standby',
          x: Math.round(boxX), y: Math.round(pos.y - estH * 0.5),
          w: Math.round(estW), h: Math.round(estH)
        };

        if (style === 'pill' || style === 'tactical' || style === 'lcd') {
          const padX = 28 * res;
          const bw = tw + padX * 2;
          const bh = 74 * res;
          const bx = pos.align === 'right' ? pos.x - bw : pos.align === 'center' ? pos.x - bw * 0.5 : pos.x;
          const by = pos.y - bh * 0.5;
          ctx.fillStyle = 'rgba(8, 10, 14, 0.78)';
          ctx.beginPath();
          if (style === 'pill') ctx.roundRect(bx, by, bw, bh, bh * 0.5);
          else ctx.rect(bx, by, bw, bh);
          ctx.fill();
          ctx.strokeStyle = pal.accent;
          ctx.lineWidth = 3 * res;
          ctx.stroke();

          ctx.fillStyle = style === 'lcd' ? pal.accent : '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(fullText, bx + bw * 0.5, pos.y + 2 * res);
        } else {
          ctx.textAlign = pos.align;
          ctx.textBaseline = 'middle';
          ctx.shadowColor = 'rgba(0,0,0,0.55)';
          ctx.shadowBlur = 12 * res;
          ctx.fillStyle = style === 'arcade' ? pal.accent : pal.text;
          ctx.fillText(fullText, pos.x, pos.y);
        }
        ctx.restore();
      }

      _renderTicker(ctx, w, h, t, sb, pal, res) {
        const barH = 54 * res;
        const y = sb.tickerPosition === 'top' ? 0 : h - barH;
        const fontSize = Math.round(24 * res);

        ctx.save();
        ctx.fillStyle = 'rgba(8, 10, 14, 0.86)';
        ctx.fillRect(0, y, w, barH);
        ctx.fillStyle = pal.accent;
        ctx.fillRect(0, sb.tickerPosition === 'top' ? barH - 3 * res : y, w, 3 * res);

        ctx.font = `700 ${fontSize}px "Space Grotesk", "JetBrains Mono", sans-serif`;
        const segment = `${sb.tickerText.trim()}   •   `;
        const segW = Math.max(200, ctx.measureText(segment).width);
        const offset = (t * 110 * (sb.tickerSpeed || 1) * res) % segW;

        ctx.fillStyle = '#ffffff';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        for (let x = -offset; x < w + segW; x += segW) {
          ctx.fillText(segment, x, y + barH * 0.52);
        }
        ctx.restore();
      }

      _renderHudOverlay(ctx, w, h, t, type, opacity, pal, res) {
        ctx.save();
        ctx.globalAlpha = clamp(opacity, 0, 1);

        if (type === 'cinema') {
          const bar = h * 0.1;
          ctx.fillStyle = '#050507';
          ctx.fillRect(0, 0, w, bar);
          ctx.fillRect(0, h - bar, w, bar);
        } else if (type === 'viewfinder') {
          const m = 44 * res;
          const cLen = 54 * res;
          ctx.strokeStyle = rgba('#ffffff', 0.78);
          ctx.lineWidth = 3 * res;
          // 4 corners
          const corners = [
            [m, m, 1, 1],
            [w - m, m, -1, 1],
            [m, h - m, 1, -1],
            [w - m, h - m, -1, -1]
          ];
          corners.forEach(([cx, cy, sx, sy]) => {
            ctx.beginPath();
            ctx.moveTo(cx + sx * cLen, cy);
            ctx.lineTo(cx, cy);
            ctx.lineTo(cx, cy + sy * cLen);
            ctx.stroke();
          });
          // REC & Timecode
          const tc = new Date(Math.floor(t * 1000)).toISOString().slice(11, 22);
          ctx.font = `700 ${Math.round(22 * res)}px "JetBrains Mono", monospace`;
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'right';
          ctx.fillText(`TC ${tc}`, w - m - 14 * res, m + 32 * res);
          if (Math.floor(t * 2) % 2 === 0) {
            ctx.fillStyle = '#ff2a3c';
            ctx.beginPath();
            ctx.arc(m + 24 * res, m + 26 * res, 8 * res, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'left';
          ctx.fillText('REC • 60P', m + 42 * res, m + 32 * res);
        } else if (type === 'tactical') {
          const m = 36 * res;
          ctx.strokeStyle = rgba(pal.accent, 0.55);
          ctx.lineWidth = 2 * res;
          ctx.strokeRect(m, m, w - m * 2, h - m * 2);
          // Compass scale top center
          const cw = 420 * res;
          const cx = w * 0.5;
          ctx.beginPath();
          ctx.moveTo(cx - cw * 0.5, m + 34 * res);
          ctx.lineTo(cx + cw * 0.5, m + 34 * res);
          ctx.stroke();
          ctx.font = `700 ${Math.round(16 * res)}px "JetBrains Mono", monospace`;
          ctx.fillStyle = pal.accent;
          ctx.textAlign = 'center';
          const dirs = ['NW', '330', 'N', '030', 'NE', '060', 'E'];
          for (let i = 0; i < dirs.length; i++) {
            const dx = cx - cw * 0.45 + (i / (dirs.length - 1)) * cw * 0.9;
            ctx.fillText(dirs[i], dx, m + 24 * res);
          }
          // Telemetry bottom right
          ctx.textAlign = 'left';
          ctx.fillStyle = rgba(pal.text, 0.7);
          ctx.fillText(`LAT 36.42° N  //  SIG 99.4%  //  LOCK`, m + 20 * res, h - m - 16 * res);
        } else if (type === 'arcade') {
          ctx.font = `700 ${Math.round(28 * res)}px "Press Start 2P", monospace`;
          ctx.fillStyle = '#FFF3B0';
          ctx.textAlign = 'left';
          ctx.fillText('1P  009850', 54 * res, 72 * res);
          ctx.textAlign = 'center';
          ctx.fillStyle = pal.accent;
          ctx.fillText('HIGH SCORE  999990', w * 0.5, 72 * res);
          if (Math.floor(t * 2.2) % 2 === 0) {
            ctx.fillStyle = '#ffffff';
            ctx.fillText('INSERT COIN  •  CREDIT 09', w * 0.5, h - 56 * res);
          }
        } else if (type === 'gta-wanted') {
          // 5 Golden Wanted Stars top-right
          const startX = w - 85 * res;
          const y = 78 * res;
          const activeStars = 3 + Math.floor((t * 0.6) % 3);
          for (let s = 0; s < 5; s++) {
            const sx = startX - s * 64 * res;
            const lit = (4 - s) < activeStars;
            ctx.save();
            ctx.translate(sx, y);
            ctx.beginPath();
            for (let p = 0; p < 10; p++) {
              const a = (p * Math.PI) / 5 - Math.PI / 2;
              const rr = p % 2 === 0 ? 24 * res : 10 * res;
              const px = Math.cos(a) * rr;
              const py = Math.sin(a) * rr;
              if (p === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fillStyle = lit ? '#FACC15' : 'rgba(255,255,255,0.22)';
            ctx.fill();
            ctx.lineWidth = 3 * res;
            ctx.strokeStyle = '#000';
            ctx.stroke();
            ctx.restore();
          }
          // Cash HUD under stars
          ctx.font = `800 ${Math.round(42 * res)}px "Bebas Neue", sans-serif`;
          ctx.textAlign = 'right';
          ctx.fillStyle = '#22C55E';
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 5 * res;
          ctx.strokeText('$04,850,000', w - 60 * res, 146 * res);
          ctx.fillText('$04,850,000', w - 60 * res, 146 * res);
        } else if (type === 'vhs') {
          ctx.font = `700 ${Math.round(34 * res)}px "JetBrains Mono", monospace`;
          ctx.fillStyle = 'rgba(255,255,255,0.88)';
          ctx.shadowColor = 'rgba(0, 240, 255, 0.6)';
          ctx.shadowBlur = 8;
          ctx.textAlign = 'left';
          ctx.fillText('PLAY  ▶', 62 * res, 82 * res);
          ctx.fillText('SP   00:0' + Math.floor(t % 60).toString().padStart(2, '0'), 62 * res, h - 62 * res);
          ctx.textAlign = 'right';
          ctx.fillText('OCT 26 1986', w - 62 * res, h - 62 * res);
          ctx.shadowBlur = 0;
        } else if (type === 'zine') {
          const m = 28 * res;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 6 * res;
          ctx.strokeRect(m, m, w - m * 2, h - m * 2);
          ctx.strokeStyle = pal.accent;
          ctx.lineWidth = 3 * res;
          ctx.setLineDash([18 * res, 10 * res]);
          ctx.strokeRect(m + 14 * res, m + 14 * res, w - (m + 14 * res) * 2, h - (m + 14 * res) * 2);
          ctx.setLineDash([]);
        } else if (type === 'swiss') {
          const m = 54 * res;
          ctx.strokeStyle = rgba(pal.text, 0.35);
          ctx.lineWidth = 2 * res;
          ctx.beginPath();
          ctx.moveTo(m, m);
          ctx.lineTo(w - m, m);
          ctx.moveTo(m, h - m);
          ctx.lineTo(w - m, h - m);
          ctx.stroke();
          ctx.font = `700 ${Math.round(20 * res)}px "Space Grotesk", sans-serif`;
          ctx.fillStyle = pal.text;
          ctx.textAlign = 'left';
          ctx.fillText('EDITION 01 / LIVE BROADCAST', m, m - 14 * res);
          ctx.textAlign = 'right';
          ctx.fillText('CH — STANDBY', w - m, m - 14 * res);
        } else if (type === 'finals') {
          const m = 34 * res;
          // Bold broadcast yellow corner flags
          ctx.fillStyle = '#FFD60A';
          ctx.fillRect(m, m, 180 * res, 10 * res);
          ctx.fillRect(w - m - 180 * res, h - m - 10 * res, 180 * res, 10 * res);
          ctx.font = `900 ${Math.round(24 * res)}px "Archivo Black", sans-serif`;
          ctx.fillStyle = '#111111';
          ctx.fillRect(m, m + 18 * res, 210 * res, 38 * res);
          ctx.fillStyle = '#FFD60A';
          ctx.textAlign = 'left';
          ctx.fillText('LIVE ARENA', m + 16 * res, m + 45 * res);
        } else if (type === 'glass-spec') {
          // Exact GLASS STAR ENTITY technical blueprint spec sheet HUD!
          const m = 48 * res;
          ctx.font = `700 ${Math.round(22 * res)}px "Major Mono Display", "JetBrains Mono", monospace`;
          ctx.fillStyle = rgba('#ffffff', 0.85);
          ctx.textAlign = 'left';
          ctx.fillText('GLASS STAR ENTITY', m, m + 16 * res);

          ctx.font = `500 ${Math.round(13 * res)}px "JetBrains Mono", monospace`;
          ctx.fillStyle = rgba('#cbd5e1', 0.68);
          const specs = [
            'OBJECT: ELONGATED CHROME STAR',
            'MATERIAL: LIQUID GLASS / MERCURY',
            'SURFACE: ULTRA SMOOTH SPECULAR',
            'REFRACTION: CHROMATIC DISPERSION',
            'RENDER: REALTIME 60FPS STREAM'
          ];
          specs.forEach((line, idx) => {
            ctx.fillText(line, m, m + (44 + idx * 20) * res);
          });

          // Miniature schematic preview frames bottom-left & bottom-right
          const boxW = 190 * res;
          const boxH = 148 * res;
          const boxes = [
            { x: m, y: h - m - boxH, label: 'VIEW A // FRONT ORTHO' },
            { x: w - m - boxW, y: h - m - boxH, label: 'VIEW B // ISOMETRIC' }
          ];
          boxes.forEach((b, bi) => {
            ctx.strokeStyle = rgba('#ffffff', 0.35);
            ctx.lineWidth = 1.5 * res;
            ctx.strokeRect(b.x, b.y, boxW, boxH);
            ctx.fillStyle = 'rgba(4, 6, 12, 0.45)';
            ctx.fillRect(b.x, b.y, boxW, boxH);
            ctx.font = `600 ${Math.round(11 * res)}px "JetBrains Mono", monospace`;
            ctx.fillStyle = rgba('#cbd5e1', 0.72);
            ctx.fillText(b.label, b.x + 10 * res, b.y + boxH - 10 * res);

            // Mini rotating wireframe glass star inside schematic box
            const sx = b.x + boxW * 0.5;
            const sy = b.y + boxH * 0.45;
            const sr = 36 * res;
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(bi === 0 ? 0 : 0.45 + Math.sin(t) * 0.15);
            ctx.strokeStyle = rgba('#ffffff', 0.75);
            ctx.lineWidth = 1.5 * res;
            ctx.beginPath();
            ctx.moveTo(0, -sr);
            ctx.quadraticCurveTo(sr * 0.15, -sr * 0.15, sr * 0.85, 0);
            ctx.quadraticCurveTo(sr * 0.15, sr * 0.15, 0, sr);
            ctx.quadraticCurveTo(-sr * 0.15, sr * 0.15, -sr * 0.85, 0);
            ctx.quadraticCurveTo(-sr * 0.15, -sr * 0.15, 0, -sr);
            ctx.closePath();
            ctx.stroke();
            ctx.restore();
          });
        } else if (type === 'crt-synth') {
          // Polygon1993 analog video-synthesizer hardware telemetry & waveform oscilloscope
          const m = 42 * res;
          ctx.font = `700 ${Math.round(16 * res)}px "JetBrains Mono", monospace`;
          ctx.fillStyle = rgba(pal.accent || '#00f0ff', 0.88);
          ctx.textAlign = 'left';
          const volt = (3.8 + Math.sin(t * 4.2) * 0.6).toFixed(2);
          ctx.fillText(`V-SYNC 59.94HZ  //  BEND +${volt}V  //  CHROMA FEEDBACK`, m, m + 16 * res);

          // Live analog oscilloscope box bottom-right
          const ow = 260 * res;
          const oh = 74 * res;
          const ox = w - m - ow;
          const oy = h - m - oh;
          ctx.fillStyle = 'rgba(4, 3, 12, 0.72)';
          ctx.fillRect(ox, oy, ow, oh);
          ctx.strokeStyle = rgba(pal.accent || '#00f0ff', 0.6);
          ctx.lineWidth = 2 * res;
          ctx.strokeRect(ox, oy, ow, oh);
          ctx.beginPath();
          for (let i = 0; i <= 40; i++) {
            const px = ox + (i / 40) * ow;
            const py = oy + oh * 0.5 + Math.sin(i * 0.5 + t * 12) * Math.cos(i * 0.18 - t * 5) * oh * 0.36;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = '#ff007f';
          ctx.lineWidth = 2.5 * res;
          ctx.stroke();
        }

        ctx.restore();
      }

      // ---- LAYER 6: POST-PROCESSING OPTICAL FX ----
      _renderPostFX(ctx, w, h, t, bassKick, isTransparent) {
        const fx = this.config.fx;
        if (!fx) return;

        // 1. Color Grading (Brightness / Contrast / Saturation / Hue)
        const needGrade =
          Math.abs((fx.contrast || 1) - 1) > 0.01 ||
          Math.abs((fx.saturation || 1) - 1) > 0.01 ||
          Math.abs((fx.brightness || 1) - 1) > 0.01 ||
          Math.abs(fx.hueShift || 0) > 0.5;

        const needCopy =
          needGrade ||
          (fx.bloomAmount || 0) > 0.02 ||
          (fx.signalWarp || 0) > 0.02 ||
          (fx.chromaticAmount || 0) > 0.02 ||
          (fx.glitchAmount || 0) > 0.02 ||
          (fx.vhsWobble || 0) > 0.02;

        if (needCopy) {
          if (this._fxCanvas.width !== w || this._fxCanvas.height !== h) {
            this._fxCanvas.width = w;
            this._fxCanvas.height = h;
          }
          this._fxCtx.clearRect(0, 0, w, h);
          this._fxCtx.drawImage(this.canvas, 0, 0);
        }

        if (needGrade) {
          ctx.save();
          if (isTransparent) ctx.clearRect(0, 0, w, h);
          ctx.filter = `contrast(${fx.contrast || 1}) saturate(${fx.saturation || 1}) brightness(${fx.brightness || 1}) hue-rotate(${fx.hueShift || 0}deg)`;
          ctx.drawImage(this._fxCanvas, 0, 0);
          ctx.filter = 'none';
          ctx.restore();
          // Refresh source buffer for subsequent displacement / bloom FX
          if ((fx.bloomAmount || 0) > 0.02 || (fx.signalWarp || 0) > 0.02 || (fx.chromaticAmount || 0) > 0.02 || (fx.glitchAmount || 0) > 0.02 || (fx.vhsWobble || 0) > 0.02) {
            this._fxCtx.clearRect(0, 0, w, h);
            this._fxCtx.drawImage(this.canvas, 0, 0);
          }
        }

        // 1.5 Specular Chrome / Neon Optical Bloom (quarter-res offscreen blur = ~16x faster, identical soft glow!)
        if ((fx.bloomAmount || 0) > 0.02) {
          const bAmt = clamp(fx.bloomAmount, 0, 1.2);
          const bw = Math.max(160, Math.round(w * 0.25));
          const bh = Math.max(90, Math.round(h * 0.25));
          if (this._bloomCanvas.width !== bw || this._bloomCanvas.height !== bh) {
            this._bloomCanvas.width = bw;
            this._bloomCanvas.height = bh;
          }
          const bctx = this._bloomCtx;
          bctx.clearRect(0, 0, bw, bh);
          bctx.filter = `blur(${Math.max(2, Math.round(3.5 + bAmt * 4.5))}px) brightness(1.18)`;
          bctx.drawImage(this._fxCanvas, 0, 0, bw, bh);
          bctx.filter = 'none';

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = clamp(bAmt * 0.44, 0, 0.58);
          ctx.drawImage(this._bloomCanvas, 0, 0, w, h);
          ctx.restore();
          if ((fx.signalWarp || 0) > 0.02 || (fx.chromaticAmount || 0) > 0.02 || (fx.glitchAmount || 0) > 0.02 || (fx.vhsWobble || 0) > 0.02) {
            this._fxCtx.drawImage(this.canvas, 0, 0);
          }
        }

        // 1.8 Analog CRT Frequency Signal Warp (Polygon1993 hardware modulation)
        if ((fx.signalWarp || 0) > 0.02) {
          const strips = 36;
          const sh = Math.ceil(h / strips);
          const amp = fx.signalWarp * 28 * (w / 1920);
          for (let i = 0; i < strips; i++) {
            const sy = i * sh;
            const wave = Math.sin(i * 0.42 + t * 5.2) * Math.cos(i * 0.16 - t * 2.4);
            const dx = wave * amp;
            ctx.drawImage(this._fxCanvas, 0, sy, w, sh, dx, sy, w, sh);
          }
        }

        // 2. VHS Tracking Wobble
        if ((fx.vhsWobble || 0) > 0.02) {
          const bands = 18;
          const bh = Math.ceil(h / bands);
          const amp = fx.vhsWobble * 22 * (w / 1920);
          for (let b = 0; b < bands; b++) {
            const sy = b * bh;
            const shift = Math.sin(t * 7 + b * 0.9) * amp * (b === Math.floor((t * 4) % bands) ? 2.6 : 0.45);
            ctx.drawImage(this._fxCanvas, 0, sy, w, bh, shift, sy, w, bh);
          }
        }

        // 3. Spectral Chromatic Aberration (RGB Dispersion Split — half-res fast path = ~4x faster!)
        const chrom = (fx.chromaticAmount || 0) + bassKick * 0.35 * (fx.chromaticAmount > 0 ? 1 : 0);
        if (chrom > 0.02) {
          const shift = chrom * 18 * (w / 1920);
          const cw = Math.max(240, Math.round(w * 0.5));
          const ch = Math.max(135, Math.round(h * 0.5));
          if (this._bloomCanvas.width !== cw || this._bloomCanvas.height !== ch) {
            this._bloomCanvas.width = cw;
            this._bloomCanvas.height = ch;
          }
          const cctx = this._bloomCtx;
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha = clamp(chrom * 0.38, 0, 0.52);

          cctx.clearRect(0, 0, cw, ch);
          cctx.filter = 'hue-rotate(-45deg) saturate(1.5)';
          cctx.drawImage(this._fxCanvas, 0, 0, cw, ch);
          cctx.filter = 'none';
          ctx.drawImage(this._bloomCanvas, -shift, 0, w, h);

          cctx.clearRect(0, 0, cw, ch);
          cctx.filter = 'hue-rotate(55deg) saturate(1.5)';
          cctx.drawImage(this._fxCanvas, 0, 0, cw, ch);
          cctx.filter = 'none';
          ctx.drawImage(this._bloomCanvas, shift, 0, w, h);
          ctx.restore();
        }

        // 4. Digital Glitch Slices
        if ((fx.glitchAmount || 0) > 0.02) {
          const freq = fx.glitchFreq != null ? fx.glitchFreq : 0.35;
          const gate = Math.sin(t * 17.3) * Math.cos(t * 9.1);
          if (gate > 1 - freq * 1.45) {
            const slices = 3 + Math.floor(fx.glitchAmount * 12);
            const rng = mulberry32(Math.floor(t * 30) * 79 + 11);
            for (let s = 0; s < slices; s++) {
              const sy = rng() * h;
              const sh = (8 + rng() * 68) * (h / 1080);
              const dx = (rng() - 0.5) * fx.glitchAmount * 140 * (w / 1920);
              ctx.drawImage(this._fxCanvas, 0, sy, w, sh, dx, sy, w, sh);
              if (rng() > 0.65) {
                ctx.fillStyle = rgba(this.config.palette.accent, 0.22);
                ctx.fillRect(0, sy, w, Math.max(2, sh * 0.25));
              }
            }
          }
        }

        // 5. Halftone Print Screen Overlay (source-atop preserves outer transparency in OBS!)
        if ((fx.halftoneAmount || 0) > 0.01) {
          const ht = this._getHalftoneCanvas(fx.halftoneSize || 8);
          const pat = ctx.createPattern(ht, 'repeat');
          if (pat) {
            ctx.save();
            ctx.globalAlpha = clamp(fx.halftoneAmount * 0.55, 0, 0.7);
            ctx.globalCompositeOperation = isTransparent ? 'source-atop' : 'multiply';
            ctx.fillStyle = pat;
            ctx.fillRect(0, 0, w, h);
            ctx.restore();
          }
        }

        // 6. CRT Scanlines (source-atop preserves outer transparency in OBS!)
        if ((fx.scanlinesAmount || 0) > 0.01) {
          const sl = this._getScanlineCanvas(fx.scanlinesDensity || 3);
          const pat = ctx.createPattern(sl, 'repeat');
          if (pat) {
            ctx.save();
            ctx.globalAlpha = clamp(fx.scanlinesAmount * 0.65, 0, 0.78);
            if (isTransparent) ctx.globalCompositeOperation = 'source-atop';
            ctx.fillStyle = pat;
            ctx.fillRect(0, 0, w, h);
            ctx.restore();
          }
        }

        // 7. Dust & Analog Film Scratches (skipped on transparent overlay exports)
        if (!isTransparent && (fx.dustAmount || 0) > 0.01) {
          const rng = mulberry32(Math.floor(t * 14) * 53 + 7);
          const specks = Math.floor(fx.dustAmount * 55);
          ctx.save();
          ctx.fillStyle = 'rgba(255, 250, 235, 0.42)';
          for (let i = 0; i < specks; i++) {
            const x = rng() * w;
            const y = rng() * h;
            const r = 1 + rng() * 2.4;
            ctx.fillRect(x, y, r, r);
          }
          if (rng() < fx.dustAmount * 0.75) {
            const sx = rng() * w;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(sx, 0);
            ctx.lineTo(sx + (rng() - 0.5) * 14, h);
            ctx.stroke();
          }
          ctx.restore();
        }

        // 8. Vignette (skipped on transparent overlay exports so outer alpha stays pure 0!)
        if (!isTransparent && (fx.vignetteAmount || 0) > 0.01) {
          const g = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.76);
          g.addColorStop(0, 'rgba(0,0,0,0)');
          g.addColorStop(1, rgba(fx.vignetteColor || '#000000', clamp(fx.vignetteAmount * 0.95, 0, 0.95)));
          ctx.save();
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }

        // 9. Risograph / Film Grain Texture (source-atop when transparent so outer alpha stays 0!)
        if ((fx.grainAmount || 0) > 0.01) {
          const gCanvas = this._getGrainCanvas(fx.grainSize || 2, !!fx.grainColored);
          const pat = ctx.createPattern(gCanvas, 'repeat');
          if (pat) {
            ctx.save();
            ctx.globalAlpha = clamp(fx.grainAmount * (isTransparent ? 0.18 : 0.36), 0, 0.5);
            ctx.globalCompositeOperation = isTransparent ? 'source-atop' : 'overlay';
            ctx.translate(-this._grainOffset.x, -this._grainOffset.y);
            ctx.fillStyle = pat;
            ctx.fillRect(this._grainOffset.x, this._grainOffset.y, w + 256, h + 256);
            ctx.restore();
          }
        }
      }

      // ---- FGC / TSH CHARACTER RENDER LAYER (STRICT ON-DEMAND LOADING) ----
      _syncFgcImages() {
        const fgc = this.config && this.config.fgc;
        // Strict on-demand: download ZERO renders when FGC layer is off!
        if (!fgc || !fgc.enabled || !Array.isArray(fgc.slots)) return;
        const limit = fgc.presetMode === 'versus' ? fgc.slots.length : 1;
        for (let i = 0; i < limit; i++) {
          const slot = fgc.slots[i];
          if (!slot || !slot.enabled) continue;
          const src = slot.customDataUrl || slot.imageUrl;
          if (!src) continue;
          this._ensureFgcImage(src, slot.fallbackUrl || '');
        }
      }

      _ensureFgcImage(src, fallbackUrl) {
        if (!src) return null;
        const cached = this._fgcCache.get(src);
        if (cached) return cached;
        if (this._fgcCache.size > 36) {
          const oldest = this._fgcCache.keys().next().value;
          this._fgcCache.delete(oldest);
        }
        const entry = { img: null, loaded: false, failed: false, loading: true, url: src };
        this._fgcCache.set(src, entry);

        const loadViaImage = (urlList) => {
          let idx = 0;
          const img = new Image();
          const tryNext = () => {
            if (idx >= urlList.length) {
              entry.loading = false;
              entry.failed = true;
              return;
            }
            const nextUrl = urlList[idx++];
            if (!nextUrl.startsWith('data:') && !nextUrl.startsWith('blob:')) {
              img.crossOrigin = 'anonymous';
            }
            img.src = nextUrl;
          };
          img.onload = () => {
            entry.img = img;
            entry.loaded = true;
            entry.loading = false;
            entry.failed = false;
          };
          img.onerror = () => tryNext();
          tryNext();
        };

        const loader = window.IntroStudio && window.IntroStudio.tshLoader;
        if (loader && typeof fetch === 'function' && typeof loader.fetchRenderOnDemand === 'function' && !src.startsWith('data:') && !src.startsWith('blob:')) {
          loader.fetchRenderOnDemand(src, fallbackUrl).then((res) => {
            if (res && res.objectUrl) {
              loadViaImage([res.objectUrl]);
            } else {
              loadViaImage(fallbackUrl && fallbackUrl !== src ? [src, fallbackUrl] : [src]);
            }
          }).catch(() => {
            loadViaImage(fallbackUrl && fallbackUrl !== src ? [src, fallbackUrl] : [src]);
          });
        } else {
          // Standalone OBS HTML export path: prefer fast jsDelivr CDN with raw GitHub fallback
          const RAW = 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main';
          const CDN = 'https://cdn.jsdelivr.net/gh/joaorb64/StreamHelperAssets@main';
          const urls = [];
          if (src.startsWith(RAW)) urls.push(CDN + src.slice(RAW.length));
          urls.push(src);
          if (fallbackUrl && fallbackUrl !== src) {
            if (fallbackUrl.startsWith(RAW)) urls.push(CDN + fallbackUrl.slice(RAW.length));
            urls.push(fallbackUrl);
          }
          loadViaImage(urls);
        }
        return entry;
      }

      _renderFgcLayer(ctx, w, h, t, bassKick, stageCx, stageScaleMul) {
        const fgc = this.config.fgc;
        if (!fgc || !fgc.enabled || !Array.isArray(fgc.slots)) return;

        // Optional subtle backdrop darkening behind fighters for maximum readability
        if ((fgc.stageBackdrop || 0) > 0.01) {
          ctx.save();
          const bgGrad = ctx.createRadialGradient(stageCx, h * 0.5, h * 0.1, stageCx, h * 0.5, w * 0.72);
          bgGrad.addColorStop(0, `rgba(0,0,0,${clamp(fgc.stageBackdrop * 0.72, 0, 0.85)})`);
          bgGrad.addColorStop(1, `rgba(0,0,0,${clamp(fgc.stageBackdrop * 0.35, 0, 0.6)})`);
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }

        const isVersus = fgc.presetMode === 'versus';
        const react = (fgc.audioReact != null ? fgc.audioReact : 0.35) * bassKick;

        // Draw character slots (Slot 1 first if versus, then Slot 0 so P1 stays crisp on top)
        const order = isVersus ? [1, 0] : [0];
        for (let oi = 0; oi < order.length; oi++) {
          const idx = order[oi];
          const slot = fgc.slots[idx];
          if (!slot || !slot.enabled) continue;
          this._renderFgcSlot(ctx, w, h, t, react, slot, idx, stageCx, stageScaleMul);
        }

        // Optional VS Divider & VS Badge
        if (fgc.vsDivider && fgc.vsDivider !== 'none') {
          this._drawFgcVsDivider(ctx, w, h, t, react, fgc, stageCx);
        }
        if (fgc.vsBadgeShow && isVersus) {
          this._drawFgcVsBadge(ctx, w, h, t, react, fgc, stageCx);
        }
      }

      _drawFgcCropPath(ctx, shape, bx, by, bw, bh) {
        ctx.beginPath();
        if (shape === 'diagonal-slice') {
          const slant = bw * 0.14;
          ctx.moveTo(bx + slant, by);
          ctx.lineTo(bx + bw, by);
          ctx.lineTo(bx + bw - slant, by + bh);
          ctx.lineTo(bx, by + bh);
          ctx.closePath();
        } else if (shape === 'card-frame') {
          const cut = Math.min(bw, bh) * 0.08;
          ctx.moveTo(bx + cut, by);
          ctx.lineTo(bx + bw, by);
          ctx.lineTo(bx + bw, by + bh - cut);
          ctx.lineTo(bx + bw - cut, by + bh);
          ctx.lineTo(bx, by + bh);
          ctx.lineTo(bx, by + cut);
          ctx.closePath();
        } else if (shape === 'circle') {
          const r = Math.min(bw, bh) * 0.48;
          ctx.arc(bx + bw * 0.5, by + bh * 0.5, r, 0, Math.PI * 2);
          ctx.closePath();
        } else if (shape === 'hex') {
          const cx = bx + bw * 0.5;
          const cy = by + bh * 0.5;
          const rx = bw * 0.49;
          const ry = bh * 0.49;
          for (let i = 0; i < 6; i++) {
            const a = (Math.PI / 3) * i - Math.PI / 2;
            const px = cx + Math.cos(a) * rx;
            const py = cy + Math.sin(a) * ry;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
        } else {
          ctx.rect(bx, by, bw, bh);
        }
      }

      _renderFgcSlot(ctx, w, h, t, react, slot, idx, stageCx, stageScaleMul) {
        const src = slot.customDataUrl || slot.imageUrl;
        if (!src) return;
        const entry = this._ensureFgcImage(src, slot.fallbackUrl || '');
        if (!entry || !entry.loaded || !entry.img) return;

        const img = entry.img;
        const nw = img.naturalWidth || img.width || 600;
        const nh = img.naturalHeight || img.height || 800;
        const aspect = nw / Math.max(1, nh);

        const sMul = stageScaleMul || 1.0;
        const shiftX = stageCx - w * 0.5;
        const anchorX = (w * ((slot.x != null ? slot.x : 50) / 100)) + shiftX * 0.85;
        const anchorY = h * ((slot.y != null ? slot.y : 54) / 100);

        const userScale = clamp(slot.scale != null ? slot.scale : 0.92, 0.12, 3.5);
        const speed = slot.motionSpeed != null ? slot.motionSpeed : 1.0;
        const amp = slot.motionAmp != null ? slot.motionAmp : 1.0;
        const phase = idx * 2.15;

        let mx = 0, my = 0, mRot = 0, mScale = 1.0;
        const mType = slot.motion || 'breathe';
        if (mType === 'breathe') {
          my = Math.sin(t * 1.9 * speed + phase) * 9 * amp;
          mScale = 1 + Math.sin(t * 1.9 * speed + phase) * 0.018 * amp;
        } else if (mType === 'float') {
          mx = Math.cos(t * 1.1 * speed + phase) * 14 * amp;
          my = Math.sin(t * 1.7 * speed + phase) * 18 * amp;
          mRot = Math.sin(t * 0.9 * speed + phase) * 1.8 * amp;
        } else if (mType === 'slide-drift') {
          mx = Math.sin(t * 0.85 * speed + phase) * 32 * amp;
          my = Math.cos(t * 1.2 * speed + phase) * 6 * amp;
        } else if (mType === 'fighting-stance') {
          const bounce = Math.abs(Math.sin(t * 3.8 * speed + phase));
          my = -bounce * 14 * amp;
          mx = Math.sin(t * 1.9 * speed + phase) * 10 * amp;
          mScale = 1 + (1 - bounce) * 0.025 * amp;
        } else if (mType === 'glitch-step') {
          const step = Math.floor(t * 9 * speed);
          const hash = Math.sin(step * 127.1 + idx * 31.7) * 43758.5453;
          const frac = hash - Math.floor(hash);
          if (frac > 0.84) {
            mx = (frac - 0.92) * 260 * amp;
            my = ((frac * 17) % 1 - 0.5) * 26 * amp;
          }
        } else if (mType === 'zoom-pulse') {
          mScale = 1 + Math.sin(t * 2.4 * speed + phase) * 0.045 * amp;
        }

        // Audio hit impact
        mScale *= (1 + react * 0.065);
        my -= react * 8;

        // Compute normalized draw dimensions
        const targetH = h * 0.92 * userScale * sMul * mScale;
        const targetW = targetH * aspect;

        // TSH Eyesight smart centering (keeps eyes near upper-center of anchor point!)
        let eyeOffX = 0;
        let eyeOffY = 0;
        if (slot.useEyesight !== false && slot.eyesightX > 0 && slot.eyesightY > 0) {
          const exNorm = clamp(slot.eyesightX / nw, 0.1, 0.9);
          const eyNorm = clamp(slot.eyesightY / nh, 0.05, 0.85);
          eyeOffX = (0.5 - exNorm) * targetW;
          eyeOffY = (0.28 - eyNorm) * targetH;
        }

        const flipSign = slot.flipX ? -1 : 1;
        const drawCx = anchorX + mx;
        const drawCy = anchorY + my;
        const rotRad = ((slot.rotation || 0) + mRot) * (Math.PI / 180);

        // Determine if offscreen processing is needed (outline, duotone, bottomFade)
        const outlineW = Math.round(slot.outlineWidth || 0);
        const duotoneAmt = clamp(slot.duotone || 0, 0, 1);
        const bottomFade = clamp(slot.bottomFade || 0, 0, 0.9);
        const needsOffscreen = outlineW > 0 || duotoneAmt > 0.01 || bottomFade > 0.01;

        // Build CSS filter string for brightness/contrast/saturate/hue
        const br = slot.brightness != null ? slot.brightness : 1.0;
        const co = slot.contrast != null ? slot.contrast : 1.0;
        const sa = slot.saturate != null ? slot.saturate : 1.0;
        const hu = slot.hueRotate || 0;
        const hasFilter = Math.abs(br - 1) > 0.01 || Math.abs(co - 1) > 0.01 || Math.abs(sa - 1) > 0.01 || Math.abs(hu) > 0.5;
        const filterStr = hasFilter
          ? `brightness(${br.toFixed(2)}) contrast(${co.toFixed(2)}) saturate(${sa.toFixed(2)}) hue-rotate(${Math.round(hu)}deg)`
          : 'none';

        // Compute cropped/framed box dimensions (used for crop shapes AND exact Gizmo selection box)
        const cropShape = slot.cropShape || 'none';
        const hasCrop = cropShape !== 'none' && cropShape !== 'bottom-fade';
        const visCx = hasCrop ? drawCx : (drawCx + eyeOffX * flipSign);
        const visCy = hasCrop ? drawCy : (drawCy + eyeOffY);
        const boxW = hasCrop ? clamp(h * 0.56 * userScale * sMul, 160, w * 0.65) : clamp(targetW * 0.66, 150, w * 0.78);
        const boxH = hasCrop ? clamp(h * 0.78 * userScale * sMul, 200, h * 0.96) : clamp(targetH * 0.86, 180, h * 0.96);
        const boxX = visCx - boxW * 0.5;
        const boxY = visCy - boxH * 0.5;

        // Register clickable & draggable Gizmo bounds
        const slotId = `fgc${idx}`;
        const charLabel = slot.character || `Fighter ${idx + 1}`;
        this._lastBounds[slotId] = {
          id: slotId,
          label: `🥋 ${charLabel}`,
          tab: 'fgc',
          x: Math.round(boxX),
          y: Math.round(boxY),
          w: Math.round(boxW),
          h: Math.round(boxH)
        };

        ctx.save();
        ctx.globalAlpha = clamp(slot.opacity != null ? slot.opacity : 1.0, 0, 1);

        if (hasCrop) {
          // Subtle translucent panel fill inside shaped crop for pro broadcast feel
          ctx.save();
          this._drawFgcCropPath(ctx, cropShape, boxX, boxY, boxW, boxH);
          ctx.fillStyle = rgba(slot.frameColor || '#0A0D16', 0.16);
          ctx.fill();
          ctx.clip();
        }

        // Prepare image source (either direct or composited offscreen with sticker outline / duotone / bottom fade)
        let drawSrc = img;
        let padX = 0;
        let padY = 0;
        let drawW = targetW;
        let drawH = targetH;

        if (needsOffscreen) {
          const maxDim = 960;
          const sc = Math.min(1, maxDim / Math.max(1, targetW, targetH));
          const ow = Math.max(32, Math.round(targetW * sc));
          const oh = Math.max(32, Math.round(targetH * sc));
          const pad = outlineW > 0 ? Math.ceil(outlineW * sc) + 4 : 0;
          const cwOff = ow + pad * 2;
          const chOff = oh + pad * 2;

          if (this._fgcOffscreen.width !== cwOff || this._fgcOffscreen.height !== chOff) {
            this._fgcOffscreen.width = cwOff;
            this._fgcOffscreen.height = chOff;
          }
          const octx = this._fgcOffCtx;
          octx.save();
          octx.clearRect(0, 0, cwOff, chOff);

          // 1. Optional comic/sticker cutout outline around PNG alpha silhouette
          if (outlineW > 0) {
            const r = Math.max(1, outlineW * sc);
            const dirs = [
              [-1, 0], [1, 0], [0, -1], [0, 1],
              [-0.72, -0.72], [0.72, -0.72], [-0.72, 0.72], [0.72, 0.72]
            ];
            for (let di = 0; di < dirs.length; di++) {
              octx.drawImage(img, pad + dirs[di][0] * r, pad + dirs[di][1] * r, ow, oh);
            }
            octx.globalCompositeOperation = 'source-in';
            octx.fillStyle = slot.outlineColor || '#FFFFFF';
            octx.fillRect(0, 0, cwOff, chOff);
            octx.globalCompositeOperation = 'source-over';
          }

          // 2. Main character render
          octx.filter = filterStr;
          octx.drawImage(img, pad, pad, ow, oh);
          octx.filter = 'none';

          // 3. Optional Duotone / Color Tint blend
          if (duotoneAmt > 0.01) {
            octx.globalCompositeOperation = 'source-atop';
            octx.globalAlpha = duotoneAmt * 0.65;
            octx.fillStyle = slot.duotoneColor || '#FF2A55';
            octx.fillRect(0, 0, cwOff, chOff);
            octx.globalAlpha = 1;
            octx.globalCompositeOperation = 'source-over';
          }

          // 4. Optional smooth bottom fade (prevents hard leg/waist cutoff!)
          if (bottomFade > 0.01) {
            const fadeStart = chOff * (1 - bottomFade);
            const grad = octx.createLinearGradient(0, fadeStart, 0, chOff);
            grad.addColorStop(0, 'rgba(0,0,0,1)');
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            octx.globalCompositeOperation = 'destination-in';
            octx.fillStyle = grad;
            octx.fillRect(0, 0, cwOff, chOff);
            octx.globalCompositeOperation = 'source-over';
          }

          octx.restore();
          drawSrc = this._fgcOffscreen;
          padX = pad / sc;
          padY = pad / sc;
          drawW = targetW + padX * 2;
          drawH = targetH + padY * 2;
        }

        ctx.save();
        ctx.translate(drawCx, drawCy);
        if (rotRad !== 0) ctx.rotate(rotRad);
        ctx.scale(flipSign, 1);

        const dx = -targetW * 0.5 + eyeOffX - padX;
        const dy = -targetH * 0.5 + eyeOffY - padY;

        // Rim Light Glow pass (underneath character)
        if ((slot.rimLight || 0) > 0.02) {
          ctx.save();
          ctx.shadowColor = slot.rimColor || '#FF2A55';
          ctx.shadowBlur = (slot.rimSize != null ? slot.rimSize : 24) * (0.85 + react * 0.5);
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 0;
          ctx.globalAlpha = clamp(slot.rimLight * 0.9, 0, 1);
          ctx.drawImage(drawSrc, dx, dy, drawW, drawH);
          ctx.restore();
        }

        // Drop Shadow + Final Character Pass
        if ((slot.shadowOpacity || 0) > 0.02) {
          ctx.shadowColor = `rgba(0,0,0,${clamp(slot.shadowOpacity, 0, 0.95)})`;
          ctx.shadowBlur = 24;
          ctx.shadowOffsetX = (slot.shadowOffsetX != null ? slot.shadowOffsetX : 14) * flipSign;
          ctx.shadowOffsetY = slot.shadowOffsetY != null ? slot.shadowOffsetY : 18;
        }
        if (!needsOffscreen && hasFilter) {
          ctx.filter = filterStr;
        }
        ctx.drawImage(drawSrc, dx, dy, drawW, drawH);
        ctx.filter = 'none';
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.restore();

        if (hasCrop) {
          ctx.restore(); // exit clip
          if ((slot.frameBorder || 0) > 0.5) {
            ctx.save();
            this._drawFgcCropPath(ctx, cropShape, boxX, boxY, boxW, boxH);
            ctx.strokeStyle = slot.frameColor || '#FF2A55';
            ctx.lineWidth = slot.frameBorder;
            ctx.stroke();
            ctx.restore();
          }
        }

        // Optional Character Nameplate
        if (slot.showNameplate) {
          this._drawFgcNameplate(ctx, boxX, boxY, boxW, boxH, slot, idx, w / 1920);
        }

        ctx.restore();
      }

      _drawFgcNameplate(ctx, boxX, boxY, boxW, boxH, slot, idx, sc) {
        const label = (slot.nameplateLabel || slot.character || '').toUpperCase();
        if (!label) return;
        const sub = (slot.nameplateSub || '').toUpperCase();
        const accent = slot.rimColor || slot.frameColor || '#FF2A55';
        const px = boxX + boxW * 0.5;
        const py = Math.min(this.canvas.height - 76 * sc, boxY + boxH - 36 * sc);
        const plateW = Math.max(210 * sc, Math.min(boxW * 0.95, (label.length * 19 + 76) * sc));
        const plateH = (sub ? 58 : 42) * sc;
        const skew = 14 * sc;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(px - plateW * 0.5 + skew, py - plateH * 0.5);
        ctx.lineTo(px + plateW * 0.5, py - plateH * 0.5);
        ctx.lineTo(px + plateW * 0.5 - skew, py + plateH * 0.5);
        ctx.lineTo(px - plateW * 0.5, py + plateH * 0.5);
        ctx.closePath();
        ctx.fillStyle = 'rgba(8, 10, 18, 0.88)';
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2.5 * sc;
        ctx.stroke();

        // Accent left bar
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.moveTo(px - plateW * 0.5 + skew, py - plateH * 0.5);
        ctx.lineTo(px - plateW * 0.5 + skew + 10 * sc, py - plateH * 0.5);
        ctx.lineTo(px - plateW * 0.5 + 10 * sc, py + plateH * 0.5);
        ctx.lineTo(px - plateW * 0.5, py + plateH * 0.5);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `900 ${Math.round(24 * sc)}px "Chakra Petch", "Russo One", sans-serif`;
        ctx.fillText(label, px + 4 * sc, sub ? py - 9 * sc : py);
        if (sub) {
          ctx.fillStyle = accent;
          ctx.font = `700 ${Math.round(11 * sc)}px "JetBrains Mono", monospace`;
          ctx.fillText(sub, px + 4 * sc, py + 14 * sc);
        }
        ctx.restore();
      }

      _drawFgcVsDivider(ctx, w, h, t, react, fgc, stageCx) {
        const col = fgc.vsDividerColor || '#FF2A55';
        const style = fgc.vsDivider;
        ctx.save();
        if (style === 'slash') {
          const slant = w * 0.08;
          ctx.strokeStyle = col;
          ctx.lineWidth = 8 + react * 10;
          ctx.shadowColor = col;
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.moveTo(stageCx + slant, -20);
          ctx.lineTo(stageCx - slant, h + 20);
          ctx.stroke();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        } else if (style === 'lightning') {
          ctx.strokeStyle = col;
          ctx.lineWidth = 6 + react * 8;
          ctx.shadowColor = col;
          ctx.shadowBlur = 28;
          ctx.beginPath();
          const segs = 14;
          for (let i = 0; i <= segs; i++) {
            const p = i / segs;
            const y = p * h;
            const jitter = i === 0 || i === segs ? 0 : Math.sin(t * 28 + i * 3.7) * 34 + Math.cos(t * 17 + i * 5.1) * 18;
            const x = stageCx + (0.5 - p) * (w * 0.12) + jitter;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (style === 'split-bar') {
          const slant = w * 0.05;
          ctx.fillStyle = 'rgba(8, 10, 16, 0.82)';
          ctx.beginPath();
          ctx.moveTo(stageCx + slant - 24, 0);
          ctx.lineTo(stageCx + slant + 24, 0);
          ctx.lineTo(stageCx - slant + 24, h);
          ctx.lineTo(stageCx - slant - 24, h);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = col;
          ctx.lineWidth = 4;
          ctx.stroke();
        } else if (style === 'ribbon') {
          ctx.translate(stageCx, h * 0.5);
          ctx.rotate(-0.18);
          ctx.fillStyle = col;
          ctx.fillRect(-w * 0.7, -18, w * 1.4, 36);
          ctx.fillStyle = '#090B10';
          ctx.font = '900 18px "Chakra Petch", sans-serif';
          ctx.textBaseline = 'middle';
          const phrase = '  //  NEXT MATCHUP  //  LIVE TOURNAMENT  //  FIGHTER STANDBY  ';
          const offset = (t * 120) % 520;
          ctx.fillText(phrase.repeat(6), -w * 0.7 - offset, 1);
        }
        ctx.restore();
      }

      _drawFgcVsBadge(ctx, w, h, t, react, fgc, stageCx) {
        const sc = w / 1920;
        const text = (fgc.vsBadgeText || 'VS').toUpperCase();
        const col = fgc.vsDividerColor || '#FF2A55';
        const pulse = 1 + Math.sin(t * 4.5) * 0.04 + react * 0.14;
        ctx.save();
        ctx.translate(stageCx, h * 0.52);
        ctx.scale(pulse, pulse);

        // Diamond emblem
        const r = 68 * sc;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 1.15, 0);
        ctx.lineTo(0, r);
        ctx.lineTo(-r * 1.15, 0);
        ctx.closePath();
        ctx.fillStyle = '#090B12';
        ctx.shadowColor = col;
        ctx.shadowBlur = 32 * sc;
        ctx.fill();
        ctx.lineWidth = 5 * sc;
        ctx.strokeStyle = col;
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 italic ${Math.round(52 * sc)}px "Anton", "Russo One", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, -2 * sc, 3 * sc);
        ctx.restore();
      }

      // ---- UNIVERSAL CUSTOMIZABLE OVERLAY BORDER / FRAME ----
      _renderGlobalBorder(ctx, w, h, t, bassKick) {
        const fx = this.config.fx || {};
        const pal = this.config.palette || {};
        const sc = Math.min(w, h) / 1080;
        const style = fx.frameStyle || 'solid';
        const lw = Math.max(1, (fx.frameWidth != null ? fx.frameWidth : 4) * sc);
        const inset = Math.max(0, (fx.frameInset != null ? fx.frameInset : 18) * sc);
        const rad = Math.max(0, (fx.frameRadius != null ? fx.frameRadius : 16) * sc);
        const col1 = fx.frameUseAccent !== false ? (pal.accent || fx.frameColor || '#FF2A55') : (fx.frameColor || '#FF2A55');
        const col2 = fx.frameColor2 || (pal.colors && pal.colors[1]) || '#00F0FF';
        const glow = clamp(fx.frameGlow != null ? fx.frameGlow : 0.45, 0, 1);
        const alpha = clamp(fx.frameOpacity != null ? fx.frameOpacity : 0.92, 0.05, 1);

        const x = inset + lw * 0.5;
        const y = inset + lw * 0.5;
        const bw = Math.max(40, w - (inset * 2 + lw));
        const bh = Math.max(40, h - (inset * 2 + lw));

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.lineWidth = lw;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        if (glow > 0.02 || style === 'neon-glow') {
          ctx.shadowColor = col1;
          ctx.shadowBlur = (style === 'neon-glow' ? 28 : 18) * sc * Math.max(0.25, glow) * (1 + bassKick * 0.35);
        }

        if (style === 'gradient') {
          const ang = (t * 0.35) % (Math.PI * 2);
          const gx = Math.cos(ang) * w * 0.5;
          const gy = Math.sin(ang) * h * 0.5;
          const grad = ctx.createLinearGradient(w * 0.5 - gx, h * 0.5 - gy, w * 0.5 + gx, h * 0.5 + gy);
          grad.addColorStop(0, col1);
          grad.addColorStop(0.5, col2);
          grad.addColorStop(1, col1);
          ctx.strokeStyle = grad;
        } else {
          ctx.strokeStyle = col1;
        }

        if (style === 'corners') {
          const len = Math.min(bw, bh) * 0.11;
          ctx.beginPath();
          // TL
          ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y);
          // TR
          ctx.moveTo(x + bw - len, y); ctx.lineTo(x + bw, y); ctx.lineTo(x + bw, y + len);
          // BR
          ctx.moveTo(x + bw, y + bh - len); ctx.lineTo(x + bw, y + bh); ctx.lineTo(x + bw - len, y + bh);
          // BL
          ctx.moveTo(x + len, y + bh); ctx.lineTo(x, y + bh); ctx.lineTo(x, y + bh - len);
          ctx.stroke();
        } else if (style === 'chamfer') {
          const cut = Math.max(14 * sc, rad * 1.4);
          ctx.beginPath();
          ctx.moveTo(x + cut, y);
          ctx.lineTo(x + bw - cut, y);
          ctx.lineTo(x + bw, y + cut);
          ctx.lineTo(x + bw, y + bh - cut);
          ctx.lineTo(x + bw - cut, y + bh);
          ctx.lineTo(x + cut, y + bh);
          ctx.lineTo(x, y + bh - cut);
          ctx.lineTo(x, y + cut);
          ctx.closePath();
          ctx.stroke();
        } else if (style === 'double') {
          ctx.beginPath();
          ctx.roundRect(x, y, bw, bh, rad);
          ctx.stroke();
          const gap = Math.max(6 * sc, lw * 2.2);
          ctx.strokeStyle = col2;
          ctx.lineWidth = Math.max(1, lw * 0.55);
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.roundRect(x + gap, y + gap, Math.max(20, bw - gap * 2), Math.max(20, bh - gap * 2), Math.max(0, rad - gap * 0.5));
          ctx.stroke();
        } else {
          if (style === 'dashed') {
            ctx.setLineDash([18 * sc, 12 * sc]);
          }
          ctx.beginPath();
          ctx.roundRect(x, y, bw, bh, rad);
          ctx.stroke();
          if (style === 'neon-glow') {
            ctx.shadowBlur = 0;
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = Math.max(1, lw * 0.35);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    }

    return IntroEngine;
  }

  IntroStudio.createIntroEngineRuntime = createIntroEngineRuntime;
  IntroStudio.IntroEngine = createIntroEngineRuntime();
})(window);

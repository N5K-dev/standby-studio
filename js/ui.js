(function (global) {
  'use strict';

  const IntroStudio = global.IntroStudio;
  const STORAGE_KEY = 'standby_studio_saved_presets_v1';

  // ---- Deep Path Utilities ----
  function getByPath(obj, path) {
    const parts = path.split('.');
    let cur = obj;
    for (let i = 0; i < parts.length; i++) {
      if (cur == null) return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  }

  function setByPath(obj, path, value) {
    const parts = path.split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      if (cur[parts[i]] == null) cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = value;
  }

  // ---- Toast Helper ----
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // ---- Main App Initialization ----
  function initApp() {
    const canvas = document.getElementById('stageCanvas');
    const canvasFrame = document.getElementById('canvasFrame');

    let state = IntroStudio.buildConfig(IntroStudio.PRESETS[0].patch);
    const engine = new IntroStudio.IntroEngine(canvas, state);
    const exporter = new IntroStudio.IntroExporter(engine);
    let gizmo = null;

    // Undo / Redo Stack
    const history = [IntroStudio.deepClone(state)];
    let historyIdx = 0;
    let historyDebounce = null;

    function pushHistory() {
      clearTimeout(historyDebounce);
      historyDebounce = setTimeout(() => {
        const snap = IntroStudio.deepClone(state);
        history.splice(historyIdx + 1);
        history.push(snap);
        if (history.length > 40) history.shift();
        historyIdx = history.length - 1;
      }, 280);
    }

    function applyState(nextState, recordHistory, forceRebuild) {
      state = nextState;
      engine.setConfig(state, forceRebuild);
      updateCanvasAspect();
      syncAllControlsFromState();
      highlightActivePreset();
      if (recordHistory) pushHistory();
    }

    function updateCanvasAspect() {
      const w = state.meta.width || 1920;
      const h = state.meta.height || 1080;
      canvasFrame.style.aspectRatio = `${w} / ${h}`;
      const isAlpha = !!(
        (state.layout && state.layout.transparentBg) ||
        (state.scene3d && state.scene3d.solo3DMode)
      );
      canvasFrame.classList.toggle('transparent-mode', isAlpha);
      const selRes = document.getElementById('selResolution');
      const resVal = `${w}x${h}`;
      if (selRes && Array.from(selRes.options).some((o) => o.value === resVal)) {
        selRes.value = resVal;
      }
      const modalRes = document.getElementById('modalResLabel');
      if (modalRes) modalRes.textContent = `${w}×${h}`;
    }

    // ---- Populate Font Dropdowns ----
    function populateFontSelects() {
      const selects = [
        document.getElementById('selPrimaryFont'),
        document.getElementById('selSecondaryFont'),
        document.getElementById('selHero3DFont'),
        document.getElementById('selOrbit3DFont')
      ].filter(Boolean);
      const grouped = {};
      IntroStudio.FONTS.forEach((f) => {
        if (!grouped[f.category]) grouped[f.category] = [];
        grouped[f.category].push(f);
      });

      selects.forEach((sel) => {
        sel.innerHTML = '';
        Object.keys(grouped).forEach((cat) => {
          const og = document.createElement('optgroup');
          og.label = cat;
          grouped[cat].forEach((f) => {
            const opt = document.createElement('option');
            opt.value = f.name;
            opt.textContent = f.label;
            og.appendChild(opt);
          });
          sel.appendChild(og);
        });
      });
    }

    // ---- Populate Quick Preset Strip & Theme Gallery ----
    let activeCategory = 'All';
    let searchQuery = '';

    function renderQuickStrip() {
      const strip = document.getElementById('quickStrip');
      strip.innerHTML = '<span class="strip-label">Quick Themes</span>';
      IntroStudio.PRESETS.forEach((p) => {
        const pal = p.patch.palette || IntroStudio.DEFAULT_CONFIG.palette;
        const btn = document.createElement('button');
        btn.className = 'quick-pill';
        btn.dataset.presetId = p.id;
        btn.innerHTML = `<span class="pill-dots"><i style="background:${pal.bg}"></i><i style="background:${pal.colors[0]}"></i><i style="background:${pal.colors[1]}"></i></span>${p.name}`;
        btn.addEventListener('click', () => loadPresetById(p.id));
        strip.appendChild(btn);
      });
    }

    function renderCategoryChips() {
      const cats = ['All', ...Array.from(new Set(IntroStudio.PRESETS.map((p) => p.category)))];
      const wrap = document.getElementById('categoryChips');
      wrap.innerHTML = '';
      cats.forEach((c) => {
        const chip = document.createElement('button');
        chip.className = 'chip' + (c === activeCategory ? ' active' : '');
        chip.textContent = c;
        chip.addEventListener('click', () => {
          activeCategory = c;
          renderCategoryChips();
          renderPresetGallery();
        });
        wrap.appendChild(chip);
      });
    }

    function renderPresetGallery() {
      const grid = document.getElementById('presetGrid');
      grid.innerHTML = '';
      const q = searchQuery.trim().toLowerCase();
      IntroStudio.PRESETS.forEach((p) => {
        if (activeCategory !== 'All' && p.category !== activeCategory) return;
        if (q && !(p.name.toLowerCase().includes(q) || p.tag.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))) {
          return;
        }
        const pal = p.patch.palette || IntroStudio.DEFAULT_CONFIG.palette;
        const card = document.createElement('button');
        card.className = 'preset-card' + (state.meta.presetId === p.id ? ' active' : '');
        card.dataset.presetId = p.id;
        card.innerHTML = `
          <div class="preset-preview-bar">
            <div class="preset-preview-swatches">
              <span style="background:${pal.bg}"></span>
              <span style="background:${pal.colors[0]}"></span>
              <span style="background:${pal.colors[1]}"></span>
              <span style="background:${pal.colors[2]}"></span>
            </div>
            <span class="preset-tag">${p.tag}</span>
          </div>
          <div class="preset-name">${p.name}</div>
          <div class="preset-desc">${p.description}</div>
        `;
        card.addEventListener('click', () => loadPresetById(p.id));
        grid.appendChild(card);
      });
    }

    function highlightActivePreset() {
      document.querySelectorAll('[data-preset-id]').forEach((el) => {
        el.classList.toggle('active', el.dataset.presetId === state.meta.presetId);
      });
    }

    function loadPresetById(id) {
      const found = IntroStudio.PRESETS.find((p) => p.id === id);
      if (!found) return;
      const keepW = state.meta.width;
      const keepH = state.meta.height;
      const keepLogo = state.standby.badgeImageData;
      const lockEl = document.getElementById('chkLockLayout');
      const lockLayout = !!(lockEl && lockEl.checked && state.layout && state.layout.mode !== 'none');
      const savedLayout = lockLayout ? IntroStudio.deepClone(state.layout) : null;

      const next = IntroStudio.buildConfig(found.patch);
      next.meta.width = keepW;
      next.meta.height = keepH;
      if (keepLogo && next.standby.badgeStyle === 'image') {
        next.standby.badgeImageData = keepLogo;
      }
      if (savedLayout) {
        next.layout = savedLayout;
      }
      engine.reset3DCamera();
      applyState(next, true, true);
      showToast(savedLayout ? `Cartridge loaded in your frame: ${found.name}` : `Theme applied: ${found.name}`);
    }

    // ---- Populate Palette Library ----
    function renderPaletteLibrary() {
      const wrap = document.getElementById('paletteList');
      wrap.innerHTML = '';
      IntroStudio.PALETTES.forEach((pl) => {
        const btn = document.createElement('button');
        btn.className = 'palette-btn';
        btn.innerHTML = `
          <div class="palette-strip">
            <span style="background:${pl.bg}"></span>
            <span style="background:${pl.colors[0]}"></span>
            <span style="background:${pl.colors[1]}"></span>
            <span style="background:${pl.colors[2]}"></span>
            <span style="background:${pl.colors[3]}"></span>
            <span style="background:${pl.colors[4]}"></span>
          </div>
          <small>${pl.name}</small>
        `;
        btn.addEventListener('click', () => {
          state.palette = {
            bg: pl.bg,
            bg2: pl.bg2,
            colors: pl.colors.slice(),
            text: pl.text,
            accent: pl.accent
          };
          state.typography.textColor = pl.text;
          state.typography.textColor2 = pl.colors[0];
          applyState(state, true, false);
          showToast(`Palette: ${pl.name}`);
        });
        wrap.appendChild(btn);
      });
    }

    // ---- Two-Way Binding for All [data-path] Controls ----
    function formatReadout(val, suffix) {
      if (typeof val === 'number') {
        const rounded = Math.abs(val) >= 10 ? Math.round(val) : Math.round(val * 100) / 100;
        return suffix ? `${rounded}${suffix}` : `${rounded}`;
      }
      return suffix ? `${val}${suffix}` : `${val}`;
    }

    function normalizeColorForInput(col) {
      if (!col || typeof col !== 'string') return '#000000';
      if (col.startsWith('#') && col.length === 7) return col;
      if (col.startsWith('#') && col.length === 4) {
        return `#${col[1]}${col[1]}${col[2]}${col[2]}${col[3]}${col[3]}`;
      }
      const m = col.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
      if (m) {
        const h = (n) => Math.max(0, Math.min(255, parseInt(n, 10))).toString(16).padStart(2, '0');
        return `#${h(m[1])}${h(m[2])}${h(m[3])}`;
      }
      return '#000000';
    }

    // ---- Active 3D Orbit Sub-Tab Sync & Binding ----
    let activeOrbitIdx = 0;

    function syncOrbitControlsFromState() {
      const orbits = (state.scene3d && state.scene3d.orbits) || [];
      for (let i = 0; i < 3; i++) {
        const dot = document.getElementById(`orbitDot${i}`);
        if (dot) dot.classList.toggle('on', !!(orbits[i] && orbits[i].enabled));
      }
      const lbl = document.getElementById('orbitActiveLabel');
      if (lbl) lbl.textContent = `Enable Orbit ${activeOrbitIdx + 1}`;
      const orb = orbits[activeOrbitIdx];
      if (!orb) return;

      document.querySelectorAll('[data-orbit-field]').forEach((el) => {
        const field = el.dataset.orbitField;
        const val = orb[field];
        if (el.type === 'checkbox') el.checked = !!val;
        else if (el.type === 'color') el.value = normalizeColorForInput(val);
        else if (val !== undefined && val !== null) el.value = val;

        const badge = document.querySelector(`[data-orbit-val="${field}"]`);
        if (badge) badge.textContent = formatReadout(val, el.dataset.suffix || '');
      });
    }

    function bindOrbitControls() {
      const tabWrap = document.getElementById('orbitTabs');
      if (tabWrap) {
        tabWrap.addEventListener('click', (e) => {
          const btn = e.target.closest('.orbit-tab-btn');
          if (!btn) return;
          activeOrbitIdx = parseInt(btn.dataset.orbitIdx, 10) || 0;
          tabWrap.querySelectorAll('.orbit-tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
          syncOrbitControlsFromState();
        });
      }

      document.querySelectorAll('[data-orbit-field]').forEach((el) => {
        const field = el.dataset.orbitField;
        const evt = el.type === 'range' || el.type === 'text' || el.type === 'color' ? 'input' : 'change';
        el.addEventListener(evt, () => {
          if (!state.scene3d || !state.scene3d.orbits) return;
          const orb = state.scene3d.orbits[activeOrbitIdx];
          if (!orb) return;
          let val;
          if (el.type === 'checkbox') val = el.checked;
          else if (el.type === 'range' || el.type === 'number') val = parseFloat(el.value);
          else val = el.value;
          orb[field] = val;
          const badge = document.querySelector(`[data-orbit-val="${field}"]`);
          if (badge) badge.textContent = formatReadout(val, el.dataset.suffix || '');
          if (field === 'enabled') {
            const dot = document.getElementById(`orbitDot${activeOrbitIdx}`);
            if (dot) dot.classList.toggle('on', !!val);
          }
          engine.setConfig(state, false);
          pushHistory();
        });
      });

      const btnResetCam = document.getElementById('btnReset3DCam');
      if (btnResetCam) {
        btnResetCam.addEventListener('click', () => {
          engine.reset3DCamera();
          state.scene3d.cameraRotX = 0;
          state.scene3d.cameraRotY = 0;
          applyState(state, true, false);
          showToast('3D camera centered');
        });
      }

      const btnMut3D = document.getElementById('btnMutate3D');
      if (btnMut3D) {
        btnMut3D.addEventListener('click', () => {
          const mats = ['studio-chrome', 'amethyst-violet', 'oil-slick', 'bubble-magenta', 'liquid-gold', 'ice-glass', 'cyber-neon'];
          const modes = ['ring', 'double-ring', 'helix', 'halo', 'wave-ribbon'];
          const motions = ['orbit-drift', 'spin-360', 'wave-3d', 'corkscrew', 'barrel-roll', 'slam-bounce', 'float3d', 'dramatic'];
          const props = ['none', 'none', 'glass-star-3d', 'torus-knot', 'chrome-spheres', 'cyber-rings', 'crystal-shards', 'voxels-3d'];
          const s = state.scene3d;
          s.enabled = true;
          s.heroMaterial = pick(mats);
          s.heroMotion = pick(motions);
          s.heroDepth = +(0.3 + Math.random() * 0.55).toFixed(2);
          s.heroBend = +((Math.random() - 0.5) * 0.35).toFixed(2);
          s.heroWave = Math.random() > 0.5 ? +(Math.random() * 0.25).toFixed(2) : 0;
          s.propType = pick(props);
          s.propMaterial = pick(mats);
          s.propCount = s.propType === 'glass-star-3d' || s.propType === 'torus-knot' ? 1 : Math.floor(3 + Math.random() * 6);
          s.orbits.forEach((orb, idx) => {
            orb.enabled = idx === 0 || Math.random() > 0.45;
            orb.mode = pick(modes);
            orb.material = pick(mats);
            orb.tiltX = Math.floor((Math.random() - 0.5) * 90);
            orb.tiltY = Math.floor((Math.random() - 0.5) * 60);
            orb.tiltZ = Math.floor((Math.random() - 0.5) * 120);
            orb.speed = +((Math.random() > 0.5 ? 1 : -1) * (0.45 + Math.random() * 0.9)).toFixed(2);
          });
          applyState(state, true, false);
          showToast('🧊 3D scene mutated!');
        });
      }
    }

    function syncAllControlsFromState() {
      document.querySelectorAll('[data-path]').forEach((el) => {
        const path = el.dataset.path;
        const val = getByPath(state, path);
        if (el.type === 'checkbox') {
          el.checked = !!val;
        } else if (el.type === 'color') {
          el.value = normalizeColorForInput(val);
        } else if (val !== undefined && val !== null) {
          el.value = val;
        }
        const badge = document.querySelector(`[data-val="${path}"]`);
        if (badge) {
          badge.textContent = formatReadout(val, el.dataset.suffix || '');
        }
      });
      syncOrbitControlsFromState();
    }

    function bindAllControls() {
      document.querySelectorAll('[data-path]').forEach((el) => {
        const path = el.dataset.path;
        const evt = el.type === 'range' || el.tagName === 'TEXTAREA' || el.type === 'text' || el.type === 'color' ? 'input' : 'change';
        el.addEventListener(evt, () => {
          let val;
          if (el.type === 'checkbox') val = el.checked;
          else if (el.type === 'range' || el.dataset.type === 'number' || el.type === 'number') val = parseFloat(el.value);
          else val = el.value;

          setByPath(state, path, val);
          if (path === 'palette.text') {
            state.typography.textColor = val;
          }
          if (path === 'scene3d.solo3DMode' && val) {
            state.scene3d.enabled = true;
            showToast('🧊 Solo 3D Text Mode enabled (100% transparent background)');
          } else if (path === 'scene3d.perfectLoop') {
            engine.time = 0;
            if (val) showToast(`🔁 Seamless loop enabled (${state.scene3d.loopDuration || 8}s exact)`);
          }
          const badge = document.querySelector(`[data-val="${path}"]`);
          if (badge) badge.textContent = formatReadout(val, el.dataset.suffix || '');

          const needRebuild = path.endsWith('.count') || path.endsWith('.type') || path === 'meta.seed';
          engine.setConfig(state, needRebuild);
          if (path === 'palette.text' || path === 'scene3d.solo3DMode') {
            syncAllControlsFromState();
          }
          if (path.startsWith('layout.') || path === 'scene3d.solo3DMode') {
            updateCanvasAspect();
          }
          pushHistory();
        });
      });
    }

    // ---- Inspector Tabs ----
    function switchTab(tab) {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
      document.querySelectorAll('.tab-pane').forEach((p) => p.classList.toggle('active', p.id === `pane-${tab}`));
    }

    document.getElementById('tabsNav').addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      switchTab(btn.dataset.tab);
    });

    // ---- Preset Search ----
    document.getElementById('presetSearch').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderPresetGallery();
    });

    // ---- Topbar Controls ----
    const btnPlayPause = document.getElementById('btnPlayPause');
    function togglePlay() {
      if (engine.running) {
        engine.stop();
        btnPlayPause.textContent = '▶';
      } else {
        engine.start();
        btnPlayPause.textContent = '⏸';
      }
    }
    btnPlayPause.addEventListener('click', togglePlay);

    document.getElementById('selResolution').addEventListener('change', (e) => {
      const [w, h] = e.target.value.split('x').map(Number);
      state.meta.width = w;
      state.meta.height = h;
      applyState(state, true, false);
      showToast(`Canvas resized to ${w}×${h}`);
    });

    const btnSafeGuide = document.getElementById('btnSafeGuide');
    btnSafeGuide.addEventListener('click', () => {
      const g = document.getElementById('safeGuide');
      const on = g.classList.toggle('visible');
      btnSafeGuide.classList.toggle('active', on);
    });

    const btnEditMode = document.getElementById('btnEditMode');
    if (btnEditMode) {
      btnEditMode.addEventListener('click', () => {
        engine.editMode = !engine.editMode;
        btnEditMode.classList.toggle('active', engine.editMode);
        btnEditMode.textContent = engine.editMode ? '✋ Editor' : '🎥 3D Cam';
        if (gizmo) {
          if (!engine.editMode) gizmo.deselect();
          else gizmo.syncOverlay();
        }
        showToast(engine.editMode ? '✋ Visual Editor: click to move/resize objects (Alt = 3D camera)' : '🎥 3D Camera Mode: drag canvas to orbit');
      });
    }

    document.getElementById('btnUndo').addEventListener('click', () => {
      if (historyIdx > 0) {
        historyIdx--;
        applyState(IntroStudio.deepClone(history[historyIdx]), false, true);
        showToast('Undone');
      }
    });

    document.getElementById('btnRedo').addEventListener('click', () => {
      if (historyIdx < history.length - 1) {
        historyIdx++;
        applyState(IntroStudio.deepClone(history[historyIdx]), false, true);
        showToast('Redone');
      }
    });

    // ---- Clean Fullscreen Mode ----
    function toggleCleanMode(force) {
      const on = typeof force === 'boolean' ? force : !document.body.classList.contains('clean-mode');
      document.body.classList.toggle('clean-mode', on);
      if (on && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else if (!on && document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    }
    document.getElementById('btnCleanMode').addEventListener('click', () => toggleCleanMode(true));
    document.getElementById('btnExitClean').addEventListener('click', () => toggleCleanMode(false));

    // ---- Creative Mutators / Chaos Engine ----
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

    function mutateColors() {
      const pl = pick(IntroStudio.PALETTES);
      state.palette = {
        bg: pl.bg,
        bg2: pl.bg2,
        colors: pl.colors.slice().sort(() => Math.random() - 0.5),
        text: pl.text,
        accent: pl.accent
      };
      state.typography.textColor = pl.text;
      state.typography.textColor2 = state.palette.colors[0];
      applyState(state, true, false);
      showToast(`Mutated palette: ${pl.name}`);
    }

    function mutateShapes() {
      const types = ['riso-orbs', 'glass-stars', 'liquid-mercury', 'cyber-sigils', 'crt-feedback', 'pixel-sort', 'op-diagrams', 'metaballs', 'splatters', 'electric', 'bauhaus', 'voxels', 'slashes', 'hexgrid', 'topo', 'synth-sun', 'punk-cutouts', 'vinyl-rings', 'light-blades', 'acid-ribbons', 'comic-panels', 'particles'];
      const motions = ['float', 'orbit', 'bounce', 'vortex', 'wave', 'rise', 'flow-x', 'pulse', 'chaos'];
      const bgs = ['mesh', 'mercury-waves', 'crt-phosphor', 'hypno-warp', 'linear', 'radial', 'horizon', 'sunburst', 'grid', 'topo', 'stripes', 'split', 'plasma', 'halftone'];
      state.background.mode = pick(bgs);
      state.layer1.type = pick(types);
      state.layer1.motion = pick(motions);
      state.layer1.count = state.layer1.type === 'particles' ? 60 : Math.floor(5 + Math.random() * 16);
      state.layer2.enabled = Math.random() > 0.2;
      state.layer2.type = pick(types);
      state.layer2.motion = pick(motions);
      state.meta.seed = Math.floor(Math.random() * 99999);
      applyState(state, true, true);
      showToast('Shapes & background mutated');
    }

    function mutateTypo() {
      const f = pick(IntroStudio.FONTS);
      const fills = ['solid', 'gradient', 'chrome', 'chrome-liquid', 'chrome-violet', 'chrome-oilslick', 'chrome-bubble', 'outline', 'duotone'];
      const shadows = ['none', 'soft', 'hard', 'neon', 'extrude'];
      const anims = ['breathe', 'wave', 'bounce', 'glitch', 'typewriter', 'strobe', 'slice', 'stutter', 'tilt', 'bass'];
      const backs = ['none', 'none', 'none', 'pill', 'tape', 'ribbon', 'tactical', 'brush'];
      state.typography.fontFamily = f.name;
      state.typography.fillMode = pick(fills);
      state.typography.shadowType = pick(shadows);
      state.typography.animation = pick(anims);
      state.typography.backing = pick(backs);
      state.typography.chromeGlints = state.typography.fillMode.startsWith('chrome') ? +(0.5 + Math.random() * 0.5).toFixed(2) : 0;
      state.typography.skewX = Math.random() > 0.6 ? Math.floor((Math.random() - 0.5) * 20) : 0;
      applyState(state, true, false);
      showToast(`Mutated font: ${f.name}`);
    }

    function mutateFx() {
      state.fx.grainAmount = +(Math.random() * 0.55).toFixed(2);
      state.fx.halftoneAmount = Math.random() > 0.65 ? +(Math.random() * 0.45).toFixed(2) : 0;
      state.fx.chromaticAmount = Math.random() > 0.4 ? +(Math.random() * 0.55).toFixed(2) : 0;
      state.fx.glitchAmount = Math.random() > 0.55 ? +(Math.random() * 0.45).toFixed(2) : 0;
      state.fx.scanlinesAmount = Math.random() > 0.55 ? +(Math.random() * 0.5).toFixed(2) : 0;
      state.fx.vhsWobble = Math.random() > 0.7 ? +(Math.random() * 0.35).toFixed(2) : 0;
      state.fx.bloomAmount = Math.random() > 0.45 ? +(Math.random() * 0.65).toFixed(2) : 0;
      state.fx.signalWarp = Math.random() > 0.65 ? +(Math.random() * 0.5).toFixed(2) : 0;
      state.fx.vignetteAmount = +(0.1 + Math.random() * 0.45).toFixed(2);
      applyState(state, true, false);
      showToast('Optical FX mutated');
    }

    function mutateAll() {
      mutateColors();
      mutateShapes();
      mutateTypo();
      mutateFx();
      state.meta.presetId = 'custom-chaos';
      highlightActivePreset();
      showToast('🎲 Creative chaos generated!');
    }

    document.getElementById('btnChaos').addEventListener('click', mutateAll);
    document.getElementById('mutAll').addEventListener('click', mutateAll);
    document.getElementById('mutColors').addEventListener('click', mutateColors);
    document.getElementById('mutShapes').addEventListener('click', mutateShapes);
    document.getElementById('mutTypo').addEventListener('click', mutateTypo);
    document.getElementById('mutFx').addEventListener('click', mutateFx);
    document.getElementById('mutSeed').addEventListener('click', () => {
      state.meta.seed = Math.floor(1 + Math.random() * 99999);
      applyState(state, true, true);
      showToast(`New seed: #${state.meta.seed}`);
    });

    document.getElementById('btnRotatePalette').addEventListener('click', () => {
      const c = state.palette.colors;
      c.push(c.shift());
      applyState(state, true, false);
    });
    document.getElementById('btnRandomPalette').addEventListener('click', mutateColors);

    // ---- Saved Custom Presets (LocalStorage + JSON Import/Export) ----
    function getSavedPresets() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      } catch {
        return [];
      }
    }

    function renderSavedPresets() {
      const list = document.getElementById('savedList');
      const items = getSavedPresets();
      if (!items.length) {
        list.innerHTML = '<div style="font-size:11px; color:var(--text-2); padding:4px 0;">No custom presets saved yet.</div>';
        return;
      }
      list.innerHTML = '';
      items.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = 'saved-item';
        row.innerHTML = `<span class="saved-item-name">${item.name}</span><button class="btn btn-sm" data-load="${idx}">Load</button><button class="btn btn-sm" data-del="${idx}">✕</button>`;
        row.querySelector('[data-load]').addEventListener('click', () => {
          applyState(IntroStudio.buildConfig(item.config), true, true);
          showToast(`Preset loaded: ${item.name}`);
        });
        row.querySelector('[data-del]').addEventListener('click', () => {
          const next = getSavedPresets();
          next.splice(idx, 1);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          renderSavedPresets();
        });
        list.appendChild(row);
      });
    }

    document.getElementById('btnSavePreset').addEventListener('click', () => {
      const inp = document.getElementById('inputSaveName');
      const name = inp.value.trim() || `${state.typography.title || 'My Intro'} (${new Date().toLocaleTimeString().slice(0, 5)})`;
      const items = getSavedPresets();
      const cfgCopy = IntroStudio.deepClone(state);
      cfgCopy.meta.name = name;
      items.unshift({ name, config: cfgCopy });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 30)));
      inp.value = '';
      renderSavedPresets();
      showToast(`Saved: ${name}`);
    });

    document.getElementById('btnExportJSON').addEventListener('click', () => {
      exporter.exportConfigJSON(state);
      showToast('JSON preset downloaded');
    });

    document.getElementById('btnImportJSON').addEventListener('click', () => {
      document.getElementById('fileImportJSON').click();
    });

    document.getElementById('fileImportJSON').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          applyState(IntroStudio.buildConfig(parsed), true, true);
          showToast('JSON preset imported');
        } catch (err) {
          showToast('Error: invalid JSON file');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // ---- Custom Font Upload ----
    document.getElementById('btnUploadFont').addEventListener('click', () => {
      document.getElementById('fileUploadFont').click();
    });
    document.getElementById('fileUploadFont').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const family = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9 _-]/g, '').trim() || 'CustomFont';
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const dataUrl = reader.result;
          const ff = new FontFace(family, `url(${dataUrl})`);
          const loaded = await ff.load();
          document.fonts.add(loaded);
          exporter.registerCustomFont(family, dataUrl);

          [
            document.getElementById('selPrimaryFont'),
            document.getElementById('selSecondaryFont'),
            document.getElementById('selHero3DFont'),
            document.getElementById('selOrbit3DFont')
          ].filter(Boolean).forEach((sel) => {
            const opt = document.createElement('option');
            opt.value = family;
            opt.textContent = `★ ${family} (Custom)`;
            sel.insertBefore(opt, sel.firstChild);
          });
          state.typography.fontFamily = family;
          if (state.scene3d && state.scene3d.enabled) {
            state.scene3d.heroFont = family;
          }
          applyState(state, true, false);
          showToast(`Font loaded: ${family}`);
        } catch (err) {
          showToast('Failed to load font: ' + err.message);
        }
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });

    // ---- Custom Logo Upload ----
    document.getElementById('btnUploadLogo').addEventListener('click', () => {
      document.getElementById('fileUploadLogo').click();
    });
    document.getElementById('fileUploadLogo').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.standby.badgeImageData = reader.result;
        state.standby.badgeStyle = 'image';
        state.standby.badgeEnabled = true;
        applyState(state, true, false);
        showToast('Corner logo uploaded');
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });
    document.getElementById('btnClearLogo').addEventListener('click', () => {
      state.standby.badgeImageData = null;
      if (state.standby.badgeStyle === 'image') state.standby.badgeStyle = 'outline-bubble';
      applyState(state, true, false);
      showToast('Custom logo removed');
    });

    // ---- Countdown Controls ----
    document.getElementById('btnToggleCountdown').addEventListener('click', () => {
      state.standby.countdownRunning = !state.standby.countdownRunning;
      showToast(state.standby.countdownRunning ? 'Countdown running' : 'Countdown paused');
    });
    document.getElementById('btnResetCountdown').addEventListener('click', () => {
      engine.resetCountdown();
      showToast('Countdown reset');
    });

    // ---- Audio Reactivity Engine (MP3/WAV or Microphone) ----
    let audioCtx = null;
    let analyser = null;
    let freqData = null;
    let audioEl = null;
    let mediaDest = null;
    let micStream = null;

    function ensureAudioContext() {
      if (!audioCtx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        audioCtx = new AC();
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.78;
        freqData = new Uint8Array(analyser.frequencyBinCount);
        mediaDest = audioCtx.createMediaStreamDestination();
        exporter.audioDestStream = mediaDest.stream;
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
    }

    document.getElementById('btnUploadAudio').addEventListener('click', () => {
      document.getElementById('fileUploadAudio').click();
    });

    document.getElementById('fileUploadAudio').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      ensureAudioContext();
      if (audioEl) {
        audioEl.pause();
        audioEl.src = '';
      }
      audioEl = new Audio();
      audioEl.loop = true;
      audioEl.crossOrigin = 'anonymous';
      audioEl.src = URL.createObjectURL(file);

      const srcNode = audioCtx.createMediaElementSource(audioEl);
      srcNode.connect(analyser);
      analyser.connect(audioCtx.destination);
      analyser.connect(mediaDest);

      audioEl.play().catch(() => {});
      state.interactive.audioReactive = true;
      syncAllControlsFromState();

      document.getElementById('audioTrackBar').style.display = 'flex';
      document.getElementById('audioTrackName').textContent = file.name;
      document.getElementById('btnAudioPlay').textContent = '⏸';
      showToast(`Audio loaded: ${file.name}`);
      e.target.value = '';
    });

    document.getElementById('btnAudioPlay').addEventListener('click', () => {
      if (!audioEl) return;
      if (audioEl.paused) {
        if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
        audioEl.play();
        document.getElementById('btnAudioPlay').textContent = '⏸';
      } else {
        audioEl.pause();
        document.getElementById('btnAudioPlay').textContent = '▶';
      }
    });

    document.getElementById('btnAudioStop').addEventListener('click', () => {
      if (!audioEl) return;
      audioEl.pause();
      audioEl.currentTime = 0;
      document.getElementById('btnAudioPlay').textContent = '▶';
    });

    document.getElementById('btnMicAudio').addEventListener('click', async () => {
      try {
        ensureAudioContext();
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const micSrc = audioCtx.createMediaStreamSource(micStream);
        micSrc.connect(analyser);
        state.interactive.audioReactive = true;
        syncAllControlsFromState();
        showToast('Microphone connected to visual reactor');
      } catch (err) {
        showToast('Microphone access failed: ' + err.message);
      }
    });

    const meterBass = document.getElementById('meterBass');
    const meterMid = document.getElementById('meterMid');
    const meterTreble = document.getElementById('meterTreble');
    const telemetryEl = document.getElementById('stageTelemetry');

    setInterval(() => {
      if (analyser && freqData) {
        analyser.getByteFrequencyData(freqData);
        let b = 0, m = 0, tr = 0;
        for (let i = 0; i < 10; i++) b += freqData[i];
        for (let i = 10; i < 45; i++) m += freqData[i];
        for (let i = 45; i < 100; i++) tr += freqData[i];
        engine.audio.bass = b / (10 * 255);
        engine.audio.mid = m / (35 * 255);
        engine.audio.treble = tr / (55 * 255);
        engine.audio.level = (engine.audio.bass + engine.audio.mid + engine.audio.treble) / 3;
        engine.audio.bins = freqData;

        meterBass.style.width = `${Math.round(engine.audio.bass * 100)}%`;
        meterMid.style.width = `${Math.round(engine.audio.mid * 100)}%`;
        meterTreble.style.width = `${Math.round(engine.audio.treble * 100)}%`;
      }
      if (telemetryEl) {
        const label = (state.meta.name || 'CUSTOM').toUpperCase();
        telemetryEl.textContent = `${engine.canvas.width}×${engine.canvas.height} • ${engine.fps} FPS • ${label}`;
      }
    }, 60);

    // ---- Export Actions (PNG, OBS HTML, Solo 3D, Video Modal) ----
    document.getElementById('btnSnapshot').addEventListener('click', () => {
      exporter.captureSnapshotPNG();
      showToast('PNG snapshot saved');
    });

    document.getElementById('btnExportOBS').addEventListener('click', () => {
      exporter.exportStandaloneOBSHTML(state);
      showToast('Standalone OBS HTML downloaded');
    });

    const btnExportSolo3D = document.getElementById('btnExportSolo3DOBS');
    if (btnExportSolo3D) {
      btnExportSolo3D.addEventListener('click', () => {
        exporter.exportStandaloneSolo3DOBSHTML(state);
        showToast('🧊 Transparent Solo 3D OBS HTML downloaded');
      });
    }

    const btnRecordSolo3D = document.getElementById('btnRecordSolo3DLoop');
    if (btnRecordSolo3D) {
      btnRecordSolo3D.addEventListener('click', () => {
        state.scene3d.enabled = true;
        state.scene3d.solo3DMode = true;
        state.scene3d.perfectLoop = true;
        applyState(state, true, false);
        openRecModal();
        const durSel = document.getElementById('recDuration');
        const loopChk = document.getElementById('recSeamlessLoop');
        const targetDur = String(state.scene3d.loopDuration || 8);
        if (durSel && Array.from(durSel.options).some((o) => o.value === targetDur)) {
          durSel.value = targetDur;
        }
        if (loopChk) loopChk.checked = true;
        showToast(`🔁 Ready to record transparent ${targetDur}s 3D loop (WebM VP9)`);
      });
    }

    // Video Recording Modal
    const recModal = document.getElementById('recordModal');
    const recFormatSel = document.getElementById('recFormat');
    const btnOpenRecord = document.getElementById('btnOpenRecord');
    const btnStartStopRec = document.getElementById('btnStartStopRec');
    const recProgressBox = document.getElementById('recProgressBox');
    const recProgressFill = document.getElementById('recProgressFill');
    const recTimeLabel = document.getElementById('recTimeLabel');
    const recStatusLabel = document.getElementById('recStatusLabel');
    const recOverlay = document.getElementById('recOverlay');
    const recOverlayText = document.getElementById('recOverlayText');

    function populateRecFormats() {
      const formats = exporter.getSupportedFormats();
      recFormatSel.innerHTML = '';
      if (!formats.length) {
        const o = document.createElement('option');
        o.value = 'video/webm';
        o.textContent = 'WebM Standard';
        recFormatSel.appendChild(o);
        return;
      }
      formats.forEach((f) => {
        const o = document.createElement('option');
        o.value = f.mime;
        o.textContent = f.label;
        recFormatSel.appendChild(o);
      });
    }

    function openRecModal() {
      populateRecFormats();
      updateCanvasAspect();
      const loopChk = document.getElementById('recSeamlessLoop');
      if (loopChk && state.scene3d && state.scene3d.perfectLoop) {
        loopChk.checked = true;
        const durSel = document.getElementById('recDuration');
        const dStr = String(state.scene3d.loopDuration || 8);
        if (durSel && Array.from(durSel.options).some((o) => o.value === dStr)) durSel.value = dStr;
      }
      recModal.classList.add('open');
    }
    function closeRecModal() {
      recModal.classList.remove('open');
    }

    btnOpenRecord.addEventListener('click', () => {
      if (exporter.isRecording) {
        exporter.stopRecording();
      } else {
        openRecModal();
      }
    });
    document.getElementById('btnCloseModal').addEventListener('click', closeRecModal);
    document.getElementById('btnCancelModal').addEventListener('click', closeRecModal);

    btnStartStopRec.addEventListener('click', () => {
      if (exporter.isRecording) {
        exporter.stopRecording();
        return;
      }
      const opts = {
        mimeType: recFormatSel.value,
        duration: parseInt(document.getElementById('recDuration').value, 10),
        fps: parseInt(document.getElementById('recFps').value, 10),
        bitrateMbps: parseInt(document.getElementById('recBitrate').value, 10),
        includeAudio: document.getElementById('recIncludeAudio').checked,
        seamlessLoop: !!(document.getElementById('recSeamlessLoop') && document.getElementById('recSeamlessLoop').checked)
      };

      exporter.startRecording(opts, {
        onStart: () => {
          btnOpenRecord.classList.add('recording');
          btnOpenRecord.textContent = '■ Stop REC';
          btnStartStopRec.classList.add('recording');
          btnStartStopRec.textContent = '■ Stop Recording';
          recProgressBox.style.display = 'flex';
          recStatusLabel.textContent = opts.duration > 0 ? `Recording loop (${opts.duration}s)...` : 'Manual recording in progress...';
          recOverlay.classList.add('visible');
          showToast('Recording started...');
        },
        onProgress: ({ elapsed, duration, percent }) => {
          const s = elapsed.toFixed(1);
          recTimeLabel.textContent = duration > 0 ? `${s}s / ${duration}s` : `${s}s`;
          recProgressFill.style.width = duration > 0 ? `${percent}%` : '100%';
          const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
          const ss = String(Math.floor(elapsed % 60)).padStart(2, '0');
          recOverlayText.textContent = `REC ${mm}:${ss}`;
        },
        onComplete: ({ filename, sizeBytes }) => {
          const mb = (sizeBytes / (1024 * 1024)).toFixed(2);
          btnOpenRecord.classList.remove('recording');
          btnOpenRecord.textContent = '● Record Video';
          btnStartStopRec.classList.remove('recording');
          btnStartStopRec.textContent = '● Start Recording';
          recProgressBox.style.display = 'none';
          recProgressFill.style.width = '0%';
          recOverlay.classList.remove('visible');
          closeRecModal();
          showToast(`Video saved: ${filename} (${mb} MB)`);
        },
        onError: (msg) => {
          btnOpenRecord.classList.remove('recording');
          btnOpenRecord.textContent = '● Record Video';
          btnStartStopRec.classList.remove('recording');
          btnStartStopRec.textContent = '● Start Recording';
          recOverlay.classList.remove('visible');
          showToast(msg);
        }
      });
    });

    // ---- Keyboard Shortcuts ----
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'f' || e.key === 'F') {
        toggleCleanMode();
      } else if (e.key === 'Escape') {
        if (document.body.classList.contains('clean-mode')) toggleCleanMode(false);
        if (recModal.classList.contains('open')) closeRecModal();
      } else if (e.key === 'r' || e.key === 'R') {
        mutateAll();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        document.getElementById('btnUndo').click();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        document.getElementById('btnRedo').click();
      }
    });

    // ---- Boot ----
    populateFontSelects();
    renderQuickStrip();
    renderCategoryChips();
    renderPresetGallery();
    renderPaletteLibrary();
    renderSavedPresets();
    bindAllControls();
    bindOrbitControls();
    updateCanvasAspect();
    syncAllControlsFromState();
    highlightActivePreset();

    // ---- Visual Interactive Canvas Gizmo ----
    gizmo = IntroStudio.CanvasGizmo
      ? new IntroStudio.CanvasGizmo({
          canvasFrame,
          canvas,
          engine,
          getState: () => state,
          onMutate: (recordHistory) => {
            engine.setConfig(state, false);
            syncAllControlsFromState();
            if (recordHistory) pushHistory();
          },
          onSelectJump: (id, tab, cardId) => {
            switchTab(tab);
            if (cardId) {
              const cardEl = document.getElementById(cardId);
              if (cardEl) {
                cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                cardEl.classList.remove('card-flash');
                void cardEl.offsetWidth;
                cardEl.classList.add('card-flash');
              }
            }
          },
          toast: showToast
        })
      : null;

    // ---- Interactive Step-by-Step Tutorial ----
    const tutorial = IntroStudio.IntroTutorial
      ? new IntroStudio.IntroTutorial({
          switchTab,
          loadPreset: loadPresetById,
          toast: showToast
        })
      : null;

    const btnTut = document.getElementById('btnStartTutorial');
    if (btnTut && tutorial) {
      btnTut.addEventListener('click', () => {
        if (tutorial.active) tutorial.stop();
        else tutorial.start(0);
      });
    }

    // Start engine once fonts are ready
    let started = false;
    const startOnce = () => {
      if (started) return;
      started = true;
      engine.start();
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(startOnce);
      setTimeout(startOnce, 600);
    } else {
      startOnce();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})(window);

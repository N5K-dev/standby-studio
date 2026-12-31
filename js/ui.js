(function (global) {
  'use strict';

  const IntroStudio = global.IntroStudio;
  const STORAGE_KEY = 'standby_studio_saved_presets_v1';
  const FAV_STORAGE_KEY = 'standby_studio_fav_themes_v1';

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

    // ---- Clean Quick Strip + Reworked Theme Browser Modal ----
    const CURATED_QUICK_IDS = [
      'fgc-tekken8-iron', 'fgc-sf6-drive', 'fgc-cotw-wolves', 'fgc-2xko-tag',
      'la-persiana', 'nordi-3d-orbit', 'layout-revista-persiana', 'frutiger-aero',
      'a24-cinema', 'tokyo-lofi-vhs'
    ];

    function loadFavoriteIds() {
      try {
        const raw = localStorage.getItem(FAV_STORAGE_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        return new Set(Array.isArray(arr) ? arr : []);
      } catch (_) {
        return new Set();
      }
    }

    const favoriteThemeIds = loadFavoriteIds();
    function saveFavoriteIds() {
      try {
        localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(Array.from(favoriteThemeIds)));
      } catch (_) {
        // ignore
      }
    }

    function toggleFavoriteTheme(id) {
      if (!id) return;
      if (favoriteThemeIds.has(id)) {
        favoriteThemeIds.delete(id);
        showToast('Removed from favorites');
      } else {
        favoriteThemeIds.add(id);
        showToast('★ Saved to favorites');
      }
      saveFavoriteIds();
      updateActiveThemeCard();
      renderInlineThemeGallery();
      renderThemeBrowser();
      renderQuickStrip();
    }

    const tbState = {
      view: 'all', // all, favorites, tsh, 3d, layout
      category: 'All',
      tags: new Set(),
      search: '',
      sort: 'featured'
    };

    // ---- Live 16:9 Offscreen Thumbnail Generator (Lazy + Zero Extra Network) ----
    const thumbCache = new Map();
    const thumbQueue = [];
    const thumbQueuedSet = new Set();
    let thumbProcessing = false;
    let thumbEngine = null;
    let thumbCanvas = null;

    function getThumbEngine() {
      if (thumbEngine) return thumbEngine;
      thumbCanvas = document.createElement('canvas');
      thumbCanvas.width = 320;
      thumbCanvas.height = 180;
      const bootCfg = IntroStudio.buildConfig(IntroStudio.PRESETS[0].patch);
      bootCfg.meta.width = 320;
      bootCfg.meta.height = 180;
      thumbEngine = new IntroStudio.IntroEngine(thumbCanvas, bootCfg);
      thumbEngine.isExportMode = true;
      return thumbEngine;
    }

    function renderPresetThumbnailDataUrl(preset) {
      const te = getThumbEngine();
      const cfg = IntroStudio.buildConfig(preset.patch);
      cfg.meta.width = 320;
      cfg.meta.height = 180;
      if (cfg.fx) {
        cfg.fx.bloomAmount = 0;
        cfg.fx.chromaticAmount = 0;
      }
      // Avoid creating a second WebGL context for thumbnails: render crisp 2D chrome fallback for 3D themes
      const was3D = !!(cfg.scene3d && cfg.scene3d.enabled);
      if (was3D) {
        cfg.scene3d.enabled = false;
        cfg.scene3d.solo3DMode = false;
        cfg.typography.hide2DText = false;
        cfg.typography.fillMode = 'chrome';
        cfg.typography.strokeWidth = Math.max(cfg.typography.strokeWidth || 0, 4);
      }
      // Strict zero-network rule for thumbnails: only paint FGC renders already loaded in main engine cache!
      const hadFgc = !!(cfg.fgc && cfg.fgc.enabled);
      if (hadFgc && cfg.fgc.slots) {
        let anyCached = false;
        cfg.fgc.slots.forEach((sl) => {
          const src = sl && (sl.customDataUrl || sl.imageUrl);
          if (src && engine && engine._fgcCache && engine._fgcCache.has(src)) {
            const cachedEntry = engine._fgcCache.get(src);
            if (cachedEntry && cachedEntry.loaded) {
              te._fgcCache.set(src, cachedEntry);
              anyCached = true;
            }
          }
        });
        if (!anyCached) {
          // Keep FGC dividers/VS badge visible without triggering unrequested network fetches
          cfg.fgc.slots.forEach((sl) => {
            if (sl) { sl.imageUrl = ''; sl.customDataUrl = ''; }
          });
        }
      }

      te.setConfig(cfg, true);
      te.time = 1.6;
      te.render();

      // Draw subtle orbital ring accent on 3D thumbnails so 3D themes look instantly recognizable
      if (was3D) {
        const tctx = thumbCanvas.getContext('2d');
        tctx.save();
        tctx.translate(160, 90);
        tctx.rotate(-0.32);
        tctx.strokeStyle = 'rgba(255,255,255,0.68)';
        tctx.lineWidth = 2.5;
        tctx.beginPath();
        tctx.ellipse(0, 0, 118, 34, 0, 0, Math.PI * 2);
        tctx.stroke();
        tctx.restore();
      }
      try {
        return thumbCanvas.toDataURL('image/jpeg', 0.8);
      } catch (_) {
        return '';
      }
    }

    function pumpThumbQueue() {
      if (thumbProcessing || !thumbQueue.length) return;
      thumbProcessing = true;
      const runNext = () => {
        const item = thumbQueue.shift();
        if (!item) {
          thumbProcessing = false;
          return;
        }
        thumbQueuedSet.delete(item.id);
        let url = thumbCache.get(item.id);
        if (!url) {
          const preset = IntroStudio.PRESETS.find((p) => p.id === item.id);
          if (preset) {
            url = renderPresetThumbnailDataUrl(preset);
            if (url) thumbCache.set(item.id, url);
          }
        }
        if (url) {
          document.querySelectorAll(`img[data-thumb-id="${item.id}"]`).forEach((im) => {
            im.src = url;
          });
        }
        if (thumbQueue.length) {
          setTimeout(runNext, 16);
        } else {
          thumbProcessing = false;
        }
      };
      setTimeout(runNext, 8);
    }

    function queuePresetThumb(presetId) {
      if (!presetId || thumbCache.has(presetId) || thumbQueuedSet.has(presetId)) return;
      thumbQueuedSet.add(presetId);
      thumbQueue.push({ id: presetId });
      pumpThumbQueue();
    }

    let thumbObserver = null;
    if (typeof IntersectionObserver !== 'undefined') {
      thumbObserver = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            const pid = en.target.dataset.thumbId;
            if (pid) queuePresetThumb(pid);
            thumbObserver.unobserve(en.target);
          }
        });
      }, { rootMargin: '120px' });
    }

    function attachThumbImage(imgEl, presetId) {
      imgEl.dataset.thumbId = presetId;
      if (thumbCache.has(presetId)) {
        imgEl.src = thumbCache.get(presetId);
      } else if (thumbObserver) {
        thumbObserver.observe(imgEl);
      } else {
        queuePresetThumb(presetId);
      }
    }

    function getThemeTagClass(tag) {
      if (tag === 'TSH Renders') return 'tsh';
      if (tag === 'FGC' || tag === 'Tekken 8' || tag === 'SF6' || tag === 'CotW' || tag === '2XKO' || tag === 'VS Matchup') return 'fgc';
      if (tag === '3D Chrome') return 'd3';
      return '';
    }

    function updateActiveThemeCard() {
      const totalEl = document.getElementById('themeTotalCount');
      if (totalEl) totalEl.textContent = String(IntroStudio.PRESETS.length);
      const favBtn = document.getElementById('btnFavActiveTheme');
      if (favBtn) {
        const isFav = !!(state.meta && state.meta.presetId && favoriteThemeIds.has(state.meta.presetId));
        favBtn.textContent = isFav ? '★' : '☆';
        favBtn.classList.toggle('active', isFav);
      }
    }

    function populateInlineFilterControls() {
      const catSel = document.getElementById('inlineCatSelect');
      if (catSel) {
        const all = IntroStudio.PRESETS;
        const cats = ['All', ...Array.from(new Set(all.map((p) => p.category)))];
        catSel.innerHTML = '';
        cats.forEach((c) => {
          const count = c === 'All' ? all.length : all.filter((p) => p.category === c).length;
          const opt = document.createElement('option');
          opt.value = c;
          opt.textContent = c === 'All' ? `All Categories (${count})` : `${c} (${count})`;
          catSel.appendChild(opt);
        });
        catSel.value = tbState.category;
      }
      const viewSel = document.getElementById('inlineViewSelect');
      if (viewSel) viewSel.value = tbState.view;

      const tagWrap = document.getElementById('inlineTagChips');
      if (tagWrap) {
        const tags = IntroStudio.THEME_TAGS || [];
        tagWrap.innerHTML = '';
        tags.forEach((t) => {
          const chip = document.createElement('button');
          chip.className = 'tb-tag-chip' + (tbState.tags.has(t) ? ' active' : '');
          chip.textContent = t;
          chip.addEventListener('click', () => {
            if (tbState.tags.has(t)) tbState.tags.delete(t);
            else tbState.tags.add(t);
            renderInlineThemeGallery();
          });
          tagWrap.appendChild(chip);
        });
      }
    }

    function renderInlineThemeGallery() {
      const grid = document.getElementById('inlinePresetGrid');
      if (!grid) return;

      const catSel = document.getElementById('inlineCatSelect');
      if (catSel && catSel.value !== tbState.category) catSel.value = tbState.category;
      const viewSel = document.getElementById('inlineViewSelect');
      if (viewSel && viewSel.value !== tbState.view) viewSel.value = tbState.view;
      const searchEl = document.getElementById('inlineThemeSearch');
      if (searchEl && searchEl.value !== tbState.search) searchEl.value = tbState.search;

      const tagWrap = document.getElementById('inlineTagChips');
      if (tagWrap) {
        tagWrap.querySelectorAll('.tb-tag-chip').forEach((ch) => {
          ch.classList.toggle('active', tbState.tags.has(ch.textContent));
        });
      }
      const activeTagCountEl = document.getElementById('inlineActiveTagCount');
      if (activeTagCountEl) {
        activeTagCountEl.textContent = tbState.tags.size ? `(${tbState.tags.size})` : '';
      }

      const filtered = getFilteredThemes();
      const countEl = document.getElementById('inlineThemeCount');
      if (countEl) countEl.textContent = `${filtered.length} / ${IntroStudio.PRESETS.length}`;
      const resetBtn = document.getElementById('btnInlineResetFilters');
      if (resetBtn) {
        const hasFilters = tbState.view !== 'all' || tbState.category !== 'All' || tbState.tags.size > 0 || tbState.search.trim().length > 0;
        resetBtn.style.display = hasFilters ? '' : 'none';
      }

      grid.innerHTML = '';
      if (!filtered.length) {
        grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:18px 8px; color:var(--text-2); font-size:11px;">No themes match these filters.</div>`;
        return;
      }

      filtered.forEach((p) => {
        const pal = p.patch.palette || IntroStudio.DEFAULT_CONFIG.palette;
        const isFav = favoriteThemeIds.has(p.id);
        const hasTsh = !!(p.patch && p.patch.fgc && p.patch.fgc.enabled);
        const has3d = !!(p.patch && p.patch.scene3d && p.patch.scene3d.enabled);
        const hasFrame = !!(p.patch && p.patch.layout && p.patch.layout.mode && p.patch.layout.mode !== 'none');

        const card = document.createElement('div');
        card.className = 'thumb-card' + (state.meta.presetId === p.id ? ' active' : '');
        card.dataset.presetId = p.id;
        card.title = p.description;
        card.innerHTML = `
          <div class="thumb-media" style="background: linear-gradient(135deg, ${pal.bg}, ${pal.bg2 || pal.colors[0]});">
            <img alt="${p.name}" />
            <div class="thumb-media-badges">
              ${hasTsh ? '<span class="tb-tech-badge tsh">🥋 TSH</span>' : ''}
              ${has3d ? '<span class="tb-tech-badge d3">🧊 3D</span>' : ''}
              ${hasFrame ? '<span class="tb-tech-badge frame">📺</span>' : ''}
            </div>
            <button class="thumb-fav-btn ${isFav ? 'fav' : ''}" title="${isFav ? 'Remove favorite' : 'Favorite'}">${isFav ? '★' : '☆'}</button>
          </div>
          <div class="thumb-info">
            <div class="thumb-title">${p.name}</div>
            <div class="thumb-meta">${p.tag}</div>
          </div>
        `;
        const imgEl = card.querySelector('img');
        attachThumbImage(imgEl, p.id);

        card.addEventListener('click', (e) => {
          if (e.target.closest('.thumb-fav-btn')) {
            e.stopPropagation();
            toggleFavoriteTheme(p.id);
            return;
          }
          loadPresetById(p.id);
        });
        grid.appendChild(card);
      });
    }

    function renderQuickStrip() {
      const strip = document.getElementById('quickStrip');
      if (!strip) return;
      strip.innerHTML = '';

      const browseBtn = document.createElement('button');
      browseBtn.className = 'btn btn-accent btn-sm';
      browseBtn.style.whiteSpace = 'nowrap';
      browseBtn.innerHTML = `🗂 Browse All (${IntroStudio.PRESETS.length})`;
      browseBtn.addEventListener('click', () => openThemeBrowser());
      strip.appendChild(browseBtn);

      const sep = document.createElement('span');
      sep.className = 'strip-label';
      sep.textContent = 'Pinned';
      strip.appendChild(sep);

      const idList = [];
      favoriteThemeIds.forEach((fid) => {
        if (IntroStudio.PRESETS.some((p) => p.id === fid)) idList.push(fid);
      });
      CURATED_QUICK_IDS.forEach((cid) => {
        if (!idList.includes(cid)) idList.push(cid);
      });
      const shown = idList.slice(0, 10);

      shown.forEach((pid) => {
        const p = IntroStudio.PRESETS.find((x) => x.id === pid);
        if (!p) return;
        const pal = p.patch.palette || IntroStudio.DEFAULT_CONFIG.palette;
        const btn = document.createElement('button');
        btn.className = 'quick-pill' + (state.meta.presetId === p.id ? ' active' : '');
        btn.dataset.presetId = p.id;
        btn.innerHTML = `<span class="pill-dots"><i style="background:${pal.bg}"></i><i style="background:${pal.colors[0]}"></i><i style="background:${pal.colors[1]}"></i></span>${favoriteThemeIds.has(p.id) ? '★ ' : ''}${p.name}`;
        btn.addEventListener('click', () => loadPresetById(p.id));
        strip.appendChild(btn);
      });
    }

    function getFilteredThemes() {
      const q = tbState.search.trim().toLowerCase();
      let list = IntroStudio.PRESETS.filter((p) => {
        if (tbState.view === 'favorites' && !favoriteThemeIds.has(p.id)) return false;
        if (tbState.view === 'tsh' && !(p.patch && p.patch.fgc && p.patch.fgc.enabled)) return false;
        if (tbState.view === '3d' && !(p.patch && p.patch.scene3d && p.patch.scene3d.enabled)) return false;
        if (tbState.view === 'layout' && !(p.patch && p.patch.layout && p.patch.layout.mode && p.patch.layout.mode !== 'none')) return false;
        if (tbState.category !== 'All' && p.category !== tbState.category) return false;

        if (tbState.tags.size > 0) {
          const pTags = p.tags || [];
          for (const reqTag of tbState.tags) {
            if (!pTags.includes(reqTag)) return false;
          }
        }
        if (q) {
          const hay = `${p.name} ${p.tag} ${p.category} ${p.description} ${(p.tags || []).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (tbState.sort === 'az') {
        list = list.slice().sort((a, b) => a.name.localeCompare(b.name));
      } else if (tbState.sort === 'fgc') {
        list = list.slice().sort((a, b) => {
          const af = (a.tags || []).includes('TSH Renders') ? 2 : (a.tags || []).includes('FGC') ? 1 : 0;
          const bf = (b.tags || []).includes('TSH Renders') ? 2 : (b.tags || []).includes('FGC') ? 1 : 0;
          return bf - af;
        });
      } else if (tbState.sort === '3d') {
        list = list.slice().sort((a, b) => {
          const a3 = (a.patch && a.patch.scene3d && a.patch.scene3d.enabled) ? 1 : 0;
          const b3 = (b.patch && b.patch.scene3d && b.patch.scene3d.enabled) ? 1 : 0;
          return b3 - a3;
        });
      }
      return list;
    }

    function renderThemeBrowserSidebar() {
      const all = IntroStudio.PRESETS;
      const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = String(v); };
      setTxt('tbViewCountAll', all.length);
      setTxt('tbViewCountFav', favoriteThemeIds.size);
      setTxt('tbViewCountTsh', all.filter((p) => p.patch && p.patch.fgc && p.patch.fgc.enabled).length);
      setTxt('tbViewCount3d', all.filter((p) => p.patch && p.patch.scene3d && p.patch.scene3d.enabled).length);
      setTxt('tbViewCountLayout', all.filter((p) => p.patch && p.patch.layout && p.patch.layout.mode && p.patch.layout.mode !== 'none').length);

      document.querySelectorAll('[data-tb-view]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.tbView === tbState.view);
      });

      const catWrap = document.getElementById('tbCategoryList');
      if (catWrap) {
        const cats = ['All', ...Array.from(new Set(all.map((p) => p.category)))];
        catWrap.innerHTML = '';
        cats.forEach((c) => {
          const count = c === 'All' ? all.length : all.filter((p) => p.category === c).length;
          const btn = document.createElement('button');
          btn.className = 'tb-cat-btn' + (c === tbState.category ? ' active' : '');
          btn.innerHTML = `<span>${c}</span><em>${count}</em>`;
          btn.addEventListener('click', () => {
            tbState.category = c;
            renderThemeBrowser();
          });
          catWrap.appendChild(btn);
        });
      }

      const tagWrap = document.getElementById('tbTagChips');
      if (tagWrap) {
        const tags = IntroStudio.THEME_TAGS || [];
        tagWrap.innerHTML = '';
        tags.forEach((t) => {
          const chip = document.createElement('button');
          chip.className = 'tb-tag-chip' + (tbState.tags.has(t) ? ' active' : '');
          chip.textContent = t;
          chip.addEventListener('click', () => {
            if (tbState.tags.has(t)) tbState.tags.delete(t);
            else tbState.tags.add(t);
            renderThemeBrowser();
          });
          tagWrap.appendChild(chip);
        });
      }
    }

    function renderThemeBrowser() {
      renderThemeBrowserSidebar();
      const filtered = getFilteredThemes();
      const countEl = document.getElementById('tbCountLabel');
      if (countEl) countEl.textContent = `Showing ${filtered.length} of ${IntroStudio.PRESETS.length}`;

      const activeBar = document.getElementById('tbActiveBar');
      if (activeBar) {
        const pills = [];
        if (tbState.view !== 'all') pills.push(`View: ${tbState.view.toUpperCase()}`);
        if (tbState.category !== 'All') pills.push(`Category: ${tbState.category}`);
        tbState.tags.forEach((t) => pills.push(`Tag: ${t}`));
        if (tbState.search.trim()) pills.push(`"${tbState.search.trim()}"`);
        if (pills.length) {
          activeBar.style.display = 'flex';
          activeBar.innerHTML = `<span style="font-size:10.5px; color:var(--text-2);">Active filters:</span>` +
            pills.map((x) => `<span class="tag-pill d3">${x}</span>`).join('');
        } else {
          activeBar.style.display = 'none';
        }
      }

      const grid = document.getElementById('tbGrid');
      const empty = document.getElementById('tbEmpty');
      if (!grid) return;
      grid.innerHTML = '';
      if (empty) empty.style.display = filtered.length ? 'none' : 'flex';

      const keepOpenEl = document.getElementById('tbKeepOpen');

      filtered.forEach((p) => {
        const pal = p.patch.palette || IntroStudio.DEFAULT_CONFIG.palette;
        const isFav = favoriteThemeIds.has(p.id);
        const hasTsh = !!(p.patch && p.patch.fgc && p.patch.fgc.enabled);
        const has3d = !!(p.patch && p.patch.scene3d && p.patch.scene3d.enabled);
        const hasFrame = !!(p.patch && p.patch.layout && p.patch.layout.mode && p.patch.layout.mode !== 'none');

        const card = document.createElement('div');
        card.className = 'tb-card' + (state.meta.presetId === p.id ? ' active' : '');
        card.dataset.presetId = p.id;
        card.innerHTML = `
          <div class="thumb-media" style="background: linear-gradient(135deg, ${pal.bg}, ${pal.bg2 || pal.colors[0]});">
            <img alt="${p.name}" />
            <div class="thumb-media-badges">
              ${hasTsh ? '<span class="tb-tech-badge tsh">🥋 TSH</span>' : ''}
              ${has3d ? '<span class="tb-tech-badge d3">🧊 3D</span>' : ''}
              ${hasFrame ? '<span class="tb-tech-badge frame">📺 FRAME</span>' : ''}
            </div>
            <button class="thumb-fav-btn tb-fav-btn ${isFav ? 'fav' : ''}" title="${isFav ? 'Remove favorite' : 'Favorite theme'}">${isFav ? '★' : '☆'}</button>
          </div>
          <div class="tb-card-title">${p.name}</div>
          <div class="tb-card-desc">${p.description}</div>
          <div class="tb-card-tags">
            ${(p.tags || []).slice(0, 4).map((t) => `<span class="tag-pill ${getThemeTagClass(t)}">${t}</span>`).join('')}
          </div>
        `;
        attachThumbImage(card.querySelector('img'), p.id);
        card.addEventListener('click', (e) => {
          if (e.target.closest('.tb-fav-btn')) {
            e.stopPropagation();
            toggleFavoriteTheme(p.id);
            return;
          }
          loadPresetById(p.id);
          if (!(keepOpenEl && keepOpenEl.checked)) {
            closeThemeBrowser();
          }
        });
        grid.appendChild(card);
      });
    }

    const themeBrowserModal = document.getElementById('themeBrowserModal');
    function openThemeBrowser(opts) {
      if (opts) {
        tbState.view = opts.view || 'all';
        tbState.category = opts.category || 'All';
        tbState.tags.clear();
        if (opts.tag) tbState.tags.add(opts.tag);
        tbState.search = '';
        const sEl = document.getElementById('tbSearch');
        if (sEl) sEl.value = '';
      }
      renderThemeBrowser();
      if (themeBrowserModal) themeBrowserModal.classList.add('open');
      const sEl = document.getElementById('tbSearch');
      if (sEl) setTimeout(() => sEl.focus(), 40);
    }

    function closeThemeBrowser() {
      if (themeBrowserModal) themeBrowserModal.classList.remove('open');
    }

    function resetThemeBrowserFilters() {
      tbState.view = 'all';
      tbState.category = 'All';
      tbState.tags.clear();
      tbState.search = '';
      const sEl = document.getElementById('tbSearch');
      if (sEl) sEl.value = '';
      const isEl = document.getElementById('inlineThemeSearch');
      if (isEl) isEl.value = '';
      renderInlineThemeGallery();
      renderThemeBrowser();
    }

    function bindThemeBrowserEvents() {
      populateInlineFilterControls();

      const inlineSearch = document.getElementById('inlineThemeSearch');
      if (inlineSearch) {
        inlineSearch.addEventListener('input', (e) => {
          tbState.search = e.target.value;
          renderInlineThemeGallery();
        });
      }
      const inlineCat = document.getElementById('inlineCatSelect');
      if (inlineCat) {
        inlineCat.addEventListener('change', (e) => {
          tbState.category = e.target.value;
          renderInlineThemeGallery();
        });
      }
      const inlineView = document.getElementById('inlineViewSelect');
      if (inlineView) {
        inlineView.addEventListener('change', (e) => {
          tbState.view = e.target.value;
          renderInlineThemeGallery();
        });
      }
      const btnToggleTags = document.getElementById('btnToggleInlineTags');
      const inlineTagWrap = document.getElementById('inlineTagChips');
      if (btnToggleTags && inlineTagWrap) {
        btnToggleTags.addEventListener('click', () => {
          const open = inlineTagWrap.style.display === 'none';
          inlineTagWrap.style.display = open ? 'flex' : 'none';
          btnToggleTags.classList.toggle('active', open);
        });
      }
      const btnInlineReset = document.getElementById('btnInlineResetFilters');
      if (btnInlineReset) btnInlineReset.addEventListener('click', resetThemeBrowserFilters);

      const btnOpen = document.getElementById('btnOpenThemeBrowser');
      if (btnOpen) btnOpen.addEventListener('click', () => openThemeBrowser());
      const btnTop = document.getElementById('btnTopThemeBrowser');
      if (btnTop) btnTop.addEventListener('click', () => openThemeBrowser());
      const btnClose = document.getElementById('btnCloseThemeBrowser');
      if (btnClose) btnClose.addEventListener('click', closeThemeBrowser);
      if (themeBrowserModal) {
        themeBrowserModal.addEventListener('click', (e) => {
          if (e.target === themeBrowserModal) closeThemeBrowser();
        });
      }
      const btnFavActive = document.getElementById('btnFavActiveTheme');
      if (btnFavActive) {
        btnFavActive.addEventListener('click', () => {
          if (state.meta && state.meta.presetId) toggleFavoriteTheme(state.meta.presetId);
        });
      }
      const qv = document.getElementById('tbQuickViews');
      if (qv) {
        qv.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-tb-view]');
          if (!btn) return;
          tbState.view = btn.dataset.tbView;
          renderInlineThemeGallery();
          renderThemeBrowser();
        });
      }
      const tbSearch = document.getElementById('tbSearch');
      if (tbSearch) {
        tbSearch.addEventListener('input', (e) => {
          tbState.search = e.target.value;
          renderInlineThemeGallery();
          renderThemeBrowser();
        });
      }
      const tbSort = document.getElementById('tbSort');
      if (tbSort) {
        tbSort.addEventListener('change', (e) => {
          tbState.sort = e.target.value;
          renderInlineThemeGallery();
          renderThemeBrowser();
        });
      }
      const btnReset = document.getElementById('tbResetFilters');
      if (btnReset) btnReset.addEventListener('click', resetThemeBrowserFilters);
      const btnEmptyReset = document.getElementById('tbEmptyReset');
      if (btnEmptyReset) btnEmptyReset.addEventListener('click', resetThemeBrowserFilters);
    }

    function highlightActivePreset() {
      document.querySelectorAll('[data-preset-id]').forEach((el) => {
        el.classList.toggle('active', el.dataset.presetId === state.meta.presetId);
      });
      updateActiveThemeCard();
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

    // ---- FGC / TSH 244-Game Live Asset Browser & Slot Controller ----
    let activeFgcSlot = 0;
    let tshCatalog = null;
    let tshCurrentBaseCfg = null;
    let tshCurrentPackCfg = null;
    let tshLoadedKey = '';

    function getActiveFgcSlotObj() {
      if (!state.fgc || !Array.isArray(state.fgc.slots)) return null;
      return state.fgc.slots[activeFgcSlot] || state.fgc.slots[0];
    }

    function setTshStatus(msg, isLoading) {
      const el = document.getElementById('fgcTshStatus');
      if (!el) return;
      el.textContent = msg;
      el.classList.toggle('loading', !!isLoading);
    }

    async function updateFgcCacheStatsUI() {
      const el = document.getElementById('fgcCacheStats');
      if (!el || !IntroStudio.tshLoader || !IntroStudio.tshLoader.getCacheStats) return;
      const stats = await IntroStudio.tshLoader.getCacheStats();
      const mb = (stats.bytes / (1024 * 1024)).toFixed(1);
      el.textContent = `⚡ On-Demand Cache: ${stats.count} render${stats.count === 1 ? '' : 's'} (${mb} MB)`;
    }

    function updateFgcPreviewUI() {
      const slot = getActiveFgcSlotObj();
      if (!slot) return;
      const imgEl = document.getElementById('fgcPreviewImg');
      const nameEl = document.getElementById('fgcPreviewName');
      const metaEl = document.getElementById('fgcPreviewMeta');
      const src = slot.customDataUrl || slot.imageUrl || '';
      if (imgEl) {
        const cachedObj = IntroStudio.tshLoader && IntroStudio.tshLoader.blobCache && IntroStudio.tshLoader.blobCache._objectUrls.get(src);
        const displaySrc = cachedObj || src;
        if (imgEl.src !== displaySrc) imgEl.src = displaySrc;
      }
      if (nameEl) nameEl.textContent = slot.character || slot.codename || `Fighter ${activeFgcSlot + 1}`;
      if (metaEl) {
        if (slot.customDataUrl) {
          metaEl.textContent = 'Custom uploaded PNG';
        } else {
          const eyeStr = slot.eyesightX > 0 ? ` • Eye (${slot.eyesightX},${slot.eyesightY})` : '';
          metaEl.textContent = `${slot.game || 'tsh'} / ${slot.pack || 'full'} • Skin ${slot.skin || '0'}${eyeStr}`;
        }
      }
    }

    function renderFgcQuickGamePills() {
      const wrap = document.getElementById('fgcQuickGames');
      if (!wrap || !IntroStudio.tshLoader) return;
      const slot = getActiveFgcSlotObj();
      const curGame = slot ? slot.game : '';
      wrap.innerHTML = '';
      IntroStudio.tshLoader.getFeaturedGames().slice(0, 10).forEach((g) => {
        const btn = document.createElement('button');
        btn.className = 'fgc-game-pill' + (g.code === curGame ? ' active' : '');
        btn.textContent = g.short;
        btn.title = g.label;
        btn.addEventListener('click', () => {
          const s = getActiveFgcSlotObj();
          if (!s) return;
          const gs = document.getElementById('fgcGameSearch');
          if (gs) gs.value = '';
          s.game = g.code;
          s.customDataUrl = '';
          state.fgc.enabled = true;
          s.enabled = true;
          populateFgcGameSelect();
          loadTshGameForSlot(g.code, null, null, true);
        });
        wrap.appendChild(btn);
      });
    }

    function populateFgcGameSelect() {
      const sel = document.getElementById('fgcGameSelect');
      if (!sel || !tshCatalog) return;
      const q = (document.getElementById('fgcGameSearch') ? document.getElementById('fgcGameSearch').value : '').trim().toLowerCase();
      const slot = getActiveFgcSlotObj();
      const curCode = slot ? slot.game : 'tekken8';

      sel.innerHTML = '';
      const filtered = tshCatalog.games.filter((g) => {
        if (!q) return true;
        return g.name.toLowerCase().includes(q) || g.code.toLowerCase().includes(q);
      });

      filtered.forEach((g) => {
        const opt = document.createElement('option');
        opt.value = g.code;
        opt.textContent = `${g.name} [${g.code}] (${g.packs.length} packs)`;
        sel.appendChild(opt);
      });

      if (Array.from(sel.options).some((o) => o.value === curCode)) {
        sel.value = curCode;
      }
      renderFgcQuickGamePills();
    }

    function populateFgcPackSelect(gameCode, selectedPack) {
      const sel = document.getElementById('fgcPackSelect');
      if (!sel || !tshCatalog) return;
      const g = tshCatalog.byCode[gameCode];
      sel.innerHTML = '';
      if (!g || !g.packs) return;
      g.packs.forEach((p) => {
        const opt = document.createElement('option');
        opt.value = p.code;
        opt.textContent = `${p.name} (${p.code})${p.hasEyesight ? ' 🎯' : ''}`;
        sel.appendChild(opt);
      });
      if (selectedPack && Array.from(sel.options).some((o) => o.value === selectedPack)) {
        sel.value = selectedPack;
      } else {
        sel.value = IntroStudio.tshLoader.pickBestPack(g);
      }
    }

    function populateFgcCharSelect(baseCfg, selectedCodename) {
      const sel = document.getElementById('fgcCharSelect');
      if (!sel || !baseCfg) return;
      const q = (document.getElementById('fgcCharSearch') ? document.getElementById('fgcCharSearch').value : '').trim().toLowerCase();
      sel.innerHTML = '';
      const list = baseCfg.characters.filter((c) => {
        if (!q) return true;
        return c.name.toLowerCase().includes(q) || c.codename.toLowerCase().includes(q);
      });
      list.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c.codename;
        opt.textContent = c.name;
        sel.appendChild(opt);
      });
      if (selectedCodename && Array.from(sel.options).some((o) => o.value === selectedCodename)) {
        sel.value = selectedCodename;
      }
    }

    function populateFgcSkinSelect(baseCfg, packCfg, codename, selectedSkin) {
      const sel = document.getElementById('fgcSkinSelect');
      if (!sel || !IntroStudio.tshLoader) return;
      const skins = IntroStudio.tshLoader.getAvailableSkins(baseCfg, packCfg, codename);
      sel.innerHTML = '';
      skins.forEach((sk) => {
        const opt = document.createElement('option');
        opt.value = sk.id;
        opt.textContent = sk.label;
        sel.appendChild(opt);
      });
      if (selectedSkin && Array.from(sel.options).some((o) => o.value === String(selectedSkin))) {
        sel.value = String(selectedSkin);
      }
    }

    function applyTshSelectionToSlot(gameCode, packCode, codename, skinId, recordHistory) {
      const slot = getActiveFgcSlotObj();
      if (!slot || !tshCurrentBaseCfg || !tshCurrentPackCfg || !IntroStudio.tshLoader) return;
      const resolved = IntroStudio.tshLoader.resolveAssetUrl(gameCode, packCode, tshCurrentPackCfg, codename, skinId);
      const charInfo = tshCurrentBaseCfg.byCodename[codename];
      const charName = charInfo ? charInfo.name : codename;

      slot.game = gameCode;
      slot.pack = packCode;
      slot.codename = codename;
      slot.character = charName;
      slot.skin = String(skinId || '0');
      slot.imageUrl = resolved.url;
      slot.fallbackUrl = resolved.fallbackUrl;
      slot.customDataUrl = '';
      slot.eyesightX = resolved.eyesightX;
      slot.eyesightY = resolved.eyesightY;
      slot.nameplateLabel = charName.toUpperCase();
      const gInfo = tshCatalog && tshCatalog.byCode[gameCode];
      slot.nameplateSub = `P${activeFgcSlot + 1} // ${(gInfo ? gInfo.name : gameCode).toUpperCase().slice(0, 18)}`;

      state.fgc.enabled = true;
      slot.enabled = true;
      if (activeFgcSlot === 1) state.fgc.presetMode = 'versus';

      engine.setConfig(state, false);
      syncAllControlsFromState();
      if (recordHistory) pushHistory();
      showToast(`🥋 Loaded: ${charName} (${gameCode}/${packCode})`);
    }

    async function loadTshGameForSlot(gameCode, preferredPack, preferredCodename, autoApplyFirst) {
      if (!IntroStudio.tshLoader) return;
      await ensureTshCatalogLoaded(false);
      if (!tshCatalog) return;
      const gInfo = tshCatalog.byCode[gameCode] || tshCatalog.games[0];
      if (!gInfo) return;
      const actualGame = gInfo.code;
      const packCode = preferredPack && gInfo.packs.some((p) => p.code === preferredPack)
        ? preferredPack
        : IntroStudio.tshLoader.pickBestPack(gInfo);

      populateFgcPackSelect(actualGame, packCode);
      setTshStatus(`Loading ${actualGame}...`, true);

      try {
        const [baseCfg, packCfg] = await Promise.all([
          IntroStudio.tshLoader.fetchBaseConfig(actualGame),
          IntroStudio.tshLoader.fetchPackConfig(actualGame, packCode)
        ]);
        tshCurrentBaseCfg = baseCfg;
        tshCurrentPackCfg = packCfg;
        tshLoadedKey = `${actualGame}/${packCode}`;

        const slot = getActiveFgcSlotObj();
        const targetCode = preferredCodename && baseCfg.byCodename[preferredCodename]
          ? preferredCodename
          : (baseCfg.characters[0] ? baseCfg.characters[0].codename : '');

        populateFgcCharSelect(baseCfg, targetCode);
        populateFgcSkinSelect(baseCfg, packCfg, targetCode, slot ? slot.skin : '0');
        setTshStatus(`${tshCatalog.total} Games • ${baseCfg.characters.length} Chars`, false);

        if (autoApplyFirst && targetCode) {
          applyTshSelectionToSlot(actualGame, packCode, targetCode, '0', true);
        } else {
          updateFgcPreviewUI();
        }
      } catch (err) {
        setTshStatus('TSH offline / error', false);
        showToast(`TSH load error: ${err.message || err}`);
      }
    }

    async function ensureTshCatalogLoaded(forceRefresh) {
      if (!IntroStudio.tshLoader) return;
      if (tshCatalog && !forceRefresh) return;
      setTshStatus('Syncing 244 games...', true);
      tshCatalog = await IntroStudio.tshLoader.fetchCatalog(forceRefresh);
      populateFgcGameSelect();
      const slot = getActiveFgcSlotObj();
      if (slot) {
        await loadTshGameForSlot(slot.game || 'tekken8', slot.pack || 'full', slot.codename || 'kaz', false);
      } else {
        setTshStatus(`${tshCatalog.total} Games Ready`, false);
      }
    }

    function syncFgcControlsFromState() {
      const slot = getActiveFgcSlotObj();
      if (!slot) return;
      const tabWrap = document.getElementById('fgcSlotTabs');
      if (tabWrap) {
        tabWrap.querySelectorAll('[data-fgc-slot]').forEach((b) => {
          b.classList.toggle('active', parseInt(b.dataset.fgcSlot, 10) === activeFgcSlot);
        });
      }
      document.querySelectorAll('[data-fgc-field]').forEach((el) => {
        const field = el.dataset.fgcField;
        const val = slot[field];
        if (el.type === 'checkbox') el.checked = !!val;
        else if (el.type === 'color') el.value = normalizeColorForInput(val);
        else if (val !== undefined && val !== null) el.value = val;

        const badge = document.querySelector(`[data-fgc-val="${field}"]`);
        if (badge) badge.textContent = formatReadout(val, el.dataset.suffix || '');
      });
      renderFgcQuickGamePills();
      updateFgcPreviewUI();
    }

    function bindFgcControls() {
      const slotTabs = document.getElementById('fgcSlotTabs');
      if (slotTabs) {
        slotTabs.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-fgc-slot]');
          if (!btn) return;
          activeFgcSlot = parseInt(btn.dataset.fgcSlot, 10) || 0;
          syncFgcControlsFromState();
          const slot = getActiveFgcSlotObj();
          if (slot && tshCatalog) {
            populateFgcGameSelect();
            loadTshGameForSlot(slot.game || 'tekken8', slot.pack || 'full', slot.codename || '', false);
          }
        });
      }

      document.querySelectorAll('[data-fgc-field]').forEach((el) => {
        const field = el.dataset.fgcField;
        const evt = el.type === 'range' || el.type === 'text' || el.type === 'color' ? 'input' : 'change';
        el.addEventListener(evt, () => {
          const slot = getActiveFgcSlotObj();
          if (!slot) return;
          let val;
          if (el.type === 'checkbox') val = el.checked;
          else if (el.type === 'range' || el.type === 'number') val = parseFloat(el.value);
          else val = el.value;
          slot[field] = val;
          if (field === 'enabled' && val && activeFgcSlot === 1) {
            state.fgc.presetMode = 'versus';
            state.fgc.enabled = true;
          }
          const badge = document.querySelector(`[data-fgc-val="${field}"]`);
          if (badge) badge.textContent = formatReadout(val, el.dataset.suffix || '');
          engine.setConfig(state, false);
          pushHistory();
        });
      });

      const gameSearch = document.getElementById('fgcGameSearch');
      if (gameSearch) {
        gameSearch.addEventListener('input', () => populateFgcGameSelect());
      }

      const gameSel = document.getElementById('fgcGameSelect');
      if (gameSel) {
        gameSel.addEventListener('change', () => {
          const gCode = gameSel.value;
          const charSearch = document.getElementById('fgcCharSearch');
          if (charSearch) charSearch.value = '';
          loadTshGameForSlot(gCode, null, null, true);
        });
      }

      const packSel = document.getElementById('fgcPackSelect');
      if (packSel) {
        packSel.addEventListener('change', () => {
          const slot = getActiveFgcSlotObj();
          const gCode = (document.getElementById('fgcGameSelect') && document.getElementById('fgcGameSelect').value) || (slot && slot.game) || 'tekken8';
          loadTshGameForSlot(gCode, packSel.value, slot ? slot.codename : null, true);
        });
      }

      const charSearch = document.getElementById('fgcCharSearch');
      if (charSearch) {
        charSearch.addEventListener('input', () => {
          const slot = getActiveFgcSlotObj();
          if (tshCurrentBaseCfg) populateFgcCharSelect(tshCurrentBaseCfg, slot ? slot.codename : '');
        });
      }

      const charSel = document.getElementById('fgcCharSelect');
      if (charSel) {
        charSel.addEventListener('change', () => {
          const gCode = (document.getElementById('fgcGameSelect') && document.getElementById('fgcGameSelect').value) || 'tekken8';
          const pCode = (document.getElementById('fgcPackSelect') && document.getElementById('fgcPackSelect').value) || 'full';
          const cn = charSel.value;
          if (tshCurrentBaseCfg && tshCurrentPackCfg) {
            populateFgcSkinSelect(tshCurrentBaseCfg, tshCurrentPackCfg, cn, '0');
            applyTshSelectionToSlot(gCode, pCode, cn, '0', true);
          }
        });
      }

      const skinSel = document.getElementById('fgcSkinSelect');
      if (skinSel) {
        skinSel.addEventListener('change', () => {
          const gCode = (document.getElementById('fgcGameSelect') && document.getElementById('fgcGameSelect').value) || 'tekken8';
          const pCode = (document.getElementById('fgcPackSelect') && document.getElementById('fgcPackSelect').value) || 'full';
          const cn = (document.getElementById('fgcCharSelect') && document.getElementById('fgcCharSelect').value) || '';
          if (cn) applyTshSelectionToSlot(gCode, pCode, cn, skinSel.value, true);
        });
      }

      const btnSwap = document.getElementById('btnFgcSwap');
      if (btnSwap) {
        btnSwap.addEventListener('click', () => {
          if (!state.fgc || !state.fgc.slots || state.fgc.slots.length < 2) return;
          const a = state.fgc.slots[0];
          const b = state.fgc.slots[1];
          const swapKeys = ['game', 'pack', 'character', 'codename', 'skin', 'imageUrl', 'fallbackUrl', 'customDataUrl', 'eyesightX', 'eyesightY', 'nameplateLabel', 'nameplateSub'];
          swapKeys.forEach((k) => {
            const tmp = a[k];
            a[k] = b[k];
            b[k] = tmp;
          });
          applyState(state, true, false);
          showToast('⇄ Swapped Fighter 1 & Fighter 2');
        });
      }

      const btnRand = document.getElementById('btnFgcRandom');
      if (btnRand) {
        btnRand.addEventListener('click', async () => {
          await ensureTshCatalogLoaded(false);
          if (!tshCurrentBaseCfg || !tshCurrentBaseCfg.characters.length) return;
          const pool = tshCurrentBaseCfg.characters.filter((c) => c.codename.toLowerCase() !== 'random');
          const picked = pool[Math.floor(Math.random() * pool.length)] || tshCurrentBaseCfg.characters[0];
          const gCode = (document.getElementById('fgcGameSelect') && document.getElementById('fgcGameSelect').value) || 'tekken8';
          const pCode = (document.getElementById('fgcPackSelect') && document.getElementById('fgcPackSelect').value) || 'full';
          populateFgcCharSelect(tshCurrentBaseCfg, picked.codename);
          populateFgcSkinSelect(tshCurrentBaseCfg, tshCurrentPackCfg, picked.codename, '0');
          applyTshSelectionToSlot(gCode, pCode, picked.codename, '0', true);
        });
      }

      const btnRefresh = document.getElementById('btnTshRefresh');
      if (btnRefresh) {
        btnRefresh.addEventListener('click', async () => {
          await ensureTshCatalogLoaded(true);
          showToast(`↻ Synced ${tshCatalog ? tshCatalog.total : 0} TSH games`);
        });
      }

      const btnUpload = document.getElementById('btnFgcUpload');
      const fileUpload = document.getElementById('fileFgcUpload');
      if (btnUpload && fileUpload) {
        btnUpload.addEventListener('click', () => fileUpload.click());
        fileUpload.addEventListener('change', (e) => {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => {
            const slot = getActiveFgcSlotObj();
            if (!slot) return;
            slot.customDataUrl = reader.result;
            slot.character = f.name.replace(/\.[^.]+$/, '').slice(0, 28);
            slot.eyesightX = 0;
            slot.eyesightY = 0;
            state.fgc.enabled = true;
            slot.enabled = true;
            applyState(state, true, false);
            showToast(`⬆ Custom render loaded: ${slot.character}`);
          };
          reader.readAsDataURL(f);
          fileUpload.value = '';
        });
      }

      const btnClearCustom = document.getElementById('btnFgcClearCustom');
      if (btnClearCustom) {
        btnClearCustom.addEventListener('click', () => {
          const slot = getActiveFgcSlotObj();
          if (!slot) return;
          slot.customDataUrl = '';
          applyState(state, true, false);
          showToast('↺ Switched back to TSH live render');
        });
      }

      const btnResetSlot = document.getElementById('btnFgcResetSlot');
      if (btnResetSlot) {
        btnResetSlot.addEventListener('click', () => {
          const slot = getActiveFgcSlotObj();
          if (!slot) return;
          slot.x = activeFgcSlot === 0 ? (state.fgc.presetMode === 'versus' ? 24 : 74) : 76;
          slot.y = 54;
          slot.scale = 0.96;
          slot.rotation = 0;
          slot.opacity = 1.0;
          slot.cropShape = 'none';
          slot.bottomFade = 0.22;
          slot.frameBorder = 0;
          applyState(state, true, false);
          showToast('↺ Fighter transform reset');
        });
      }

      const btnClearCache = document.getElementById('btnFgcClearCache');
      if (btnClearCache && IntroStudio.tshLoader) {
        btnClearCache.addEventListener('click', async () => {
          await IntroStudio.tshLoader.clearRenderCache();
          if (engine && engine._fgcCache) engine._fgcCache.clear();
          updateFgcCacheStatsUI();
          showToast('🗑 Local TSH render cache cleared');
        });
      }

      if (IntroStudio.tshLoader && IntroStudio.tshLoader.onCacheChange) {
        IntroStudio.tshLoader.onCacheChange((ev) => {
          if (ev.state === 'downloading') {
            setTshStatus('⬇ Downloading PNG...', true);
          } else if (ev.state === 'cached') {
            setTshStatus('⚡ Loaded from Cache', false);
            updateFgcPreviewUI();
            updateFgcCacheStatsUI();
            if (state.meta && state.meta.presetId) {
              thumbCache.delete(state.meta.presetId);
              setTimeout(() => queuePresetThumb(state.meta.presetId), 120);
            }
          } else if (ev.state === 'downloaded') {
            const kb = Math.max(1, Math.round((ev.bytes || 0) / 1024));
            setTshStatus(`✓ Cached (${kb} KB)`, false);
            updateFgcPreviewUI();
            updateFgcCacheStatsUI();
            if (state.meta && state.meta.presetId) {
              thumbCache.delete(state.meta.presetId);
              setTimeout(() => queuePresetThumb(state.meta.presetId), 120);
            }
          } else if (ev.state === 'cleared') {
            setTshStatus('Cache cleared', false);
            updateFgcCacheStatsUI();
          }
        });
      }
      updateFgcCacheStatsUI();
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
      syncFgcControlsFromState();
      updateActiveThemeCard();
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
          if (path === 'fgc.presetMode' && val === 'versus' && state.fgc && state.fgc.slots && state.fgc.slots[1]) {
            state.fgc.slots[1].enabled = true;
            state.fgc.enabled = true;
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
          if (path === 'palette.text' || path === 'scene3d.solo3DMode' || path === 'fgc.presetMode') {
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
      if (tab === 'fgc') {
        ensureTshCatalogLoaded(false);
      }
    }

    document.getElementById('tabsNav').addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      switchTab(btn.dataset.tab);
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
      } else if (e.key === 't' || e.key === 'T') {
        if (themeBrowserModal && themeBrowserModal.classList.contains('open')) closeThemeBrowser();
        else openThemeBrowser();
      } else if (e.key === 'Escape') {
        if (themeBrowserModal && themeBrowserModal.classList.contains('open')) closeThemeBrowser();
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
    bindThemeBrowserEvents();
    renderInlineThemeGallery();
    renderThemeBrowser();
    renderPaletteLibrary();
    renderSavedPresets();
    bindAllControls();
    bindOrbitControls();
    bindFgcControls();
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
            if (id === 'fgc0' || id === 'fgc1') {
              activeFgcSlot = id === 'fgc1' ? 1 : 0;
              syncFgcControlsFromState();
            }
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

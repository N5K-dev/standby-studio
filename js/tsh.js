(function (global) {
  'use strict';

  const IntroStudio = (global.IntroStudio = global.IntroStudio || {});

  const TSH_RAW_BASE = 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main';
  const TSH_CDN_BASE = 'https://cdn.jsdelivr.net/gh/joaorb64/StreamHelperAssets@main';
  const CATALOG_CACHE_KEY = 'standby_tsh_catalog_v1';
  const CATALOG_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours
  const IDB_NAME = 'standby_tsh_render_cache_v1';
  const IDB_STORE = 'renders';

  const FEATURED_GAMES = [
    { code: 'tekken8', short: 'T8', label: 'Tekken 8', accent: '#E51937' },
    { code: 'sf6', short: 'SF6', label: 'Street Fighter 6', accent: '#FF2D95' },
    { code: 'ffcotw', short: 'CotW', label: 'Fatal Fury: CotW', accent: '#FFB800' },
    { code: 'riotpl', short: '2XKO', label: '2XKO', accent: '#B8FF00' },
    { code: 'ggst', short: 'GGST', label: 'Guilty Gear -STRIVE-', accent: '#D62828' },
    { code: 'gbvsr', short: 'GBVSR', label: 'Granblue Versus: Rising', accent: '#38BDF8' },
    { code: 'kofxv', short: 'KOFXV', label: 'King of Fighters XV', accent: '#F97316' },
    { code: 'uni2', short: 'UNI2', label: 'Under Night II', accent: '#A855F7' },
    { code: 'dbfz', short: 'DBFZ', label: 'Dragon Ball FighterZ', accent: '#FF6B00' },
    { code: 'ssbu', short: 'SSBU', label: 'Smash Ultimate', accent: '#EF4444' },
    { code: 'mk1', short: 'MK1', label: 'Mortal Kombat 1', accent: '#FACC15' },
    { code: 'roa2', short: 'RoA2', label: 'Rivals of Aether II', accent: '#60A5FA' },
    { code: 'mtfs', short: 'Tokon', label: 'Marvel Tokon: Fighting Souls', accent: '#F43F5E' },
    { code: 'sf3ts', short: '3S', label: 'SFIII: 3rd Strike', accent: '#3B82F6' },
    { code: 'mvc2', short: 'MvC2', label: 'Marvel vs. Capcom 2', accent: '#EC4899' }
  ];

  const FALLBACK_CATALOG = {
    tekken8: {
      name: 'Tekken 8',
      assets: {
        full: { name: 'Official Renders', description: 'Official renders from Bandai Namco', has_eyesight_data: true },
        vs_renders: { name: 'VS Renders', description: 'Renders used in the VS screen', has_eyesight_data: true },
        costume_select: { name: 'Costume Select', description: 'Character select renders', has_eyesight_data: true }
      }
    },
    sf6: {
      name: 'Street Fighter 6',
      assets: {
        full: { name: 'Renders', description: 'Character Renders', has_eyesight_data: true },
        versus_screen: { name: 'Versus Screen', description: 'VS screen portraits', has_eyesight_data: true },
        art: { name: 'Official Art', description: 'SF6 illustration art', has_eyesight_data: true },
        comic: { name: 'Comic Style', description: 'Comic book renders', has_eyesight_data: true },
        cartoon: { name: 'Cartoon Style', description: 'Cartoon portraits', has_eyesight_data: true },
        chibi: { name: 'Chibi', description: 'Chibi renders', has_eyesight_data: false },
        pixel_art: { name: 'Pixel Art', description: 'Pixel sprites', has_eyesight_data: false }
      }
    },
    ffcotw: {
      name: 'Fatal Fury: City of the Wolves',
      assets: {
        full: { name: 'Renders', description: 'Official SNK character renders', has_eyesight_data: true }
      }
    },
    riotpl: {
      name: '2XKO',
      assets: {
        full: { name: 'Renders', description: 'Official 2XKO champion renders', has_eyesight_data: true }
      }
    },
    ggst: {
      name: 'Guilty Gear -STRIVE-',
      assets: {
        full: { name: 'Renders', description: 'Official character renders', has_eyesight_data: true },
        chibi: { name: 'Chibi', description: 'Chibi art', has_eyesight_data: false }
      }
    }
  };

  const PACK_PRIORITY = [
    'full', 'renders', 'render', 'vs_renders', 'versus_screen', 'portrait', 'portraits',
    'art', 'character_select', 'costume_select', 'website', 'comic', 'cartoon', 'chibi', 'icon', 'icons'
  ];

  const NON_CHAR_PACK_RE = /^(base_files|stage|stages|variant|logo|logos|title|hud|badge|flag|country|rank|ranks|controller)/i;

  function toCdnUrl(rawUrl) {
    if (!rawUrl || !rawUrl.startsWith(TSH_RAW_BASE)) return rawUrl;
    return TSH_CDN_BASE + rawUrl.slice(TSH_RAW_BASE.length);
  }

  // ---- IndexedDB On-Demand Render Blob Cache ----
  // Downloads ONLY the exact PNG render requested by the user, caches it locally in IndexedDB,
  // and serves it in <5ms on future visits (even offline!).
  class TSHBlobCache {
    constructor() {
      this._dbPromise = null;
      this._objectUrls = new Map(); // rawUrl -> blob: URL
      this._inflight = new Map();   // rawUrl -> Promise<{ objectUrl, fromCache, bytes }>
    }

    _openDB() {
      if (this._dbPromise) return this._dbPromise;
      if (typeof indexedDB === 'undefined') return Promise.resolve(null);
      this._dbPromise = new Promise((resolve) => {
        try {
          const req = indexedDB.open(IDB_NAME, 1);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(IDB_STORE)) {
              db.createObjectStore(IDB_STORE, { keyPath: 'url' });
            }
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(null);
        } catch (_) {
          resolve(null);
        }
      });
      return this._dbPromise;
    }

    async _idbGet(url) {
      const db = await this._openDB();
      if (!db) return null;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, 'readonly');
          const req = tx.objectStore(IDB_STORE).get(url);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        } catch (_) {
          resolve(null);
        }
      });
    }

    async _idbPut(url, blob) {
      const db = await this._openDB();
      if (!db) return;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).put({ url, blob, size: blob.size || 0, ts: Date.now() });
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch (_) {
          resolve();
        }
      });
    }

    async getStats() {
      const db = await this._openDB();
      if (!db) return { count: this._objectUrls.size, bytes: 0 };
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, 'readonly');
          const req = tx.objectStore(IDB_STORE).getAll();
          req.onsuccess = () => {
            const items = req.result || [];
            let bytes = 0;
            for (let i = 0; i < items.length; i++) bytes += items[i].size || 0;
            resolve({ count: items.length, bytes });
          };
          req.onerror = () => resolve({ count: 0, bytes: 0 });
        } catch (_) {
          resolve({ count: 0, bytes: 0 });
        }
      });
    }

    async clearAll() {
      this._objectUrls.forEach((objUrl) => {
        try { URL.revokeObjectURL(objUrl); } catch (_) {}
      });
      this._objectUrls.clear();
      const db = await this._openDB();
      if (!db) return;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).clear();
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch (_) {
          resolve();
        }
      });
    }

    async fetchOnDemand(rawUrl, fallbackUrl) {
      if (!rawUrl) return null;
      if (rawUrl.startsWith('data:') || rawUrl.startsWith('blob:')) {
        return { objectUrl: rawUrl, fromCache: true, bytes: 0 };
      }
      if (this._objectUrls.has(rawUrl)) {
        return { objectUrl: this._objectUrls.get(rawUrl), fromCache: true, bytes: 0 };
      }
      if (this._inflight.has(rawUrl)) {
        return this._inflight.get(rawUrl);
      }

      const task = (async () => {
        // 1. Check persistent IndexedDB cache first (instant offline hit!)
        const cached = await this._idbGet(rawUrl);
        if (cached && cached.blob) {
          const objectUrl = URL.createObjectURL(cached.blob);
          this._objectUrls.set(rawUrl, objectUrl);
          return { objectUrl, fromCache: true, bytes: cached.size || cached.blob.size || 0 };
        }

        // 2. Download ONLY this single render on demand (try fast jsDelivr CDN first, then raw GitHub, then fallbackUrl)
        const candidates = [];
        const cdn = toCdnUrl(rawUrl);
        if (cdn !== rawUrl) candidates.push(cdn);
        candidates.push(rawUrl);
        if (fallbackUrl && fallbackUrl !== rawUrl) {
          const fbCdn = toCdnUrl(fallbackUrl);
          if (fbCdn !== fallbackUrl) candidates.push(fbCdn);
          candidates.push(fallbackUrl);
        }

        for (let i = 0; i < candidates.length; i++) {
          try {
            const res = await fetch(candidates[i], { mode: 'cors' });
            if (!res.ok) continue;
            const blob = await res.blob();
            if (!blob || blob.size < 100) continue;
            await this._idbPut(rawUrl, blob);
            const objectUrl = URL.createObjectURL(blob);
            this._objectUrls.set(rawUrl, objectUrl);
            return { objectUrl, fromCache: false, bytes: blob.size };
          } catch (_) {
            // Try next candidate
          }
        }
        return null;
      })();

      this._inflight.set(rawUrl, task);
      try {
        return await task;
      } finally {
        this._inflight.delete(rawUrl);
      }
    }
  }

  class TSHAssetLoader {
    constructor() {
      this._catalog = null;
      this._catalogPromise = null;
      this._baseConfigCache = new Map();
      this._packConfigCache = new Map();
      this.blobCache = new TSHBlobCache();
      this._listeners = [];
    }

    onCacheChange(fn) {
      if (typeof fn === 'function') this._listeners.push(fn);
    }

    _notifyCacheChange(info) {
      this._listeners.forEach((fn) => {
        try { fn(info); } catch (_) {}
      });
    }

    getFeaturedGames() {
      return FEATURED_GAMES;
    }

    async fetchRenderOnDemand(rawUrl, fallbackUrl) {
      this._notifyCacheChange({ state: 'downloading', url: rawUrl });
      const res = await this.blobCache.fetchOnDemand(rawUrl, fallbackUrl);
      this._notifyCacheChange({
        state: res ? (res.fromCache ? 'cached' : 'downloaded') : 'error',
        url: rawUrl,
        bytes: res ? res.bytes : 0
      });
      return res;
    }

    async getCacheStats() {
      return this.blobCache.getStats();
    }

    async clearRenderCache() {
      await this.blobCache.clearAll();
      this._notifyCacheChange({ state: 'cleared' });
    }

    async _fetchJsonFast(relPath) {
      const urls = [`${TSH_CDN_BASE}/${relPath}`, `${TSH_RAW_BASE}/${relPath}`];
      let lastErr = null;
      for (let i = 0; i < urls.length; i++) {
        try {
          const res = await fetch(urls[i], { mode: 'cors' });
          if (res.ok) return await res.json();
          lastErr = new Error(`HTTP ${res.status}`);
        } catch (err) {
          lastErr = err;
        }
      }
      throw lastErr || new Error('Network error');
    }

    async fetchCatalog(forceRefresh) {
      if (this._catalog && !forceRefresh) return this._catalog;
      if (this._catalogPromise && !forceRefresh) return this._catalogPromise;

      this._catalogPromise = (async () => {
        if (!forceRefresh && typeof localStorage !== 'undefined') {
          try {
            const raw = localStorage.getItem(CATALOG_CACHE_KEY);
            if (raw) {
              const parsed = JSON.parse(raw);
              if (parsed && parsed.ts && (Date.now() - parsed.ts) < CATALOG_TTL_MS && parsed.data) {
                this._catalog = this._normalizeCatalog(parsed.data);
                return this._catalog;
              }
            }
          } catch (_) {}
        }

        try {
          const data = await this._fetchJsonFast('assets.json');
          if (typeof localStorage !== 'undefined') {
            try {
              localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
            } catch (_) {}
          }
          this._catalog = this._normalizeCatalog(data);
          return this._catalog;
        } catch (err) {
          this._catalog = this._normalizeCatalog(FALLBACK_CATALOG);
          this._catalog._offlineFallback = true;
          this._catalog._error = err && err.message ? err.message : 'Network error';
          return this._catalog;
        } finally {
          this._catalogPromise = null;
        }
      })();

      return this._catalogPromise;
    }

    _normalizeCatalog(raw) {
      const games = [];
      const byCode = {};
      const featIndex = {};
      FEATURED_GAMES.forEach((f, idx) => { featIndex[f.code] = idx; });

      Object.keys(raw || {}).forEach((code) => {
        const entry = raw[code];
        if (!entry || !entry.assets) return;
        const packs = [];
        Object.keys(entry.assets).forEach((pCode) => {
          if (pCode === 'base_files') return;
          const pInfo = entry.assets[pCode] || {};
          packs.push({
            code: pCode,
            name: pInfo.name || pCode,
            description: pInfo.description || '',
            credits: pInfo.credits || '',
            hasEyesight: !!pInfo.has_eyesight_data,
            isCharacterPack: !NON_CHAR_PACK_RE.test(pCode)
          });
        });

        packs.sort((a, b) => {
          if (a.isCharacterPack !== b.isCharacterPack) return a.isCharacterPack ? -1 : 1;
          const ia = PACK_PRIORITY.indexOf(a.code.toLowerCase());
          const ib = PACK_PRIORITY.indexOf(b.code.toLowerCase());
          if (ia !== -1 || ib !== -1) {
            return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
          }
          if (a.hasEyesight !== b.hasEyesight) return a.hasEyesight ? -1 : 1;
          return a.name.localeCompare(b.name);
        });

        if (!packs.length) return;
        const item = {
          code,
          name: entry.name || code.toUpperCase(),
          featuredRank: featIndex[code] != null ? featIndex[code] : 999,
          packs
        };
        games.push(item);
        byCode[code] = item;
      });

      games.sort((a, b) => {
        if (a.featuredRank !== b.featuredRank) return a.featuredRank - b.featuredRank;
        return a.name.localeCompare(b.name);
      });

      return { games, byCode, total: games.length };
    }

    pickBestPack(gameItem) {
      if (!gameItem || !gameItem.packs || !gameItem.packs.length) return 'full';
      const preferred = gameItem.packs.find((p) => p.code === 'full') ||
        gameItem.packs.find((p) => p.isCharacterPack) ||
        gameItem.packs[0];
      return preferred ? preferred.code : 'full';
    }

    async fetchBaseConfig(gameCode) {
      if (this._baseConfigCache.has(gameCode)) return this._baseConfigCache.get(gameCode);
      const data = await this._fetchJsonFast(`games/${encodeURIComponent(gameCode)}/base_files/config.json`);
      const charMap = data.character_to_codename || {};
      const characters = [];

      Object.keys(charMap).forEach((displayName) => {
        const info = charMap[displayName];
        if (!info || !info.codename) return;
        const skinNames = {};
        if (info.skin_name && typeof info.skin_name === 'object') {
          Object.keys(info.skin_name).forEach((k) => {
            const v = info.skin_name[k];
            skinNames[k] = typeof v === 'string' ? v : (v && v.name) ? v.name : `Alt ${k}`;
          });
        }
        characters.push({
          name: displayName,
          codename: String(info.codename),
          smashggName: info.smashgg_name || displayName,
          skinNames
        });
      });

      characters.sort((a, b) => {
        const aRand = a.codename.toLowerCase() === 'random' || a.name.toLowerCase() === 'random';
        const bRand = b.codename.toLowerCase() === 'random' || b.name.toLowerCase() === 'random';
        if (aRand !== bRand) return aRand ? 1 : -1;
        return a.name.localeCompare(b.name);
      });

      const parsed = {
        gameName: data.name || gameCode,
        characters,
        byCodename: Object.fromEntries(characters.map((c) => [c.codename, c])),
        raw: data
      };
      this._baseConfigCache.set(gameCode, parsed);
      return parsed;
    }

    async fetchPackConfig(gameCode, packCode) {
      const key = `${gameCode}/${packCode}`;
      if (this._packConfigCache.has(key)) return this._packConfigCache.get(key);
      const data = await this._fetchJsonFast(`games/${encodeURIComponent(gameCode)}/${encodeURIComponent(packCode)}/config.json`);
      const parsed = {
        name: data.name || packCode,
        description: data.description || '',
        credits: data.credits || '',
        prefix: data.prefix != null ? String(data.prefix) : '',
        postfix: data.postfix != null ? String(data.postfix) : '',
        eyesights: data.eyesights || {},
        skinMapping: data.skin_mapping || {},
        uncroppedEdge: data.uncropped_edge || [],
        raw: data
      };
      this._packConfigCache.set(key, parsed);
      return parsed;
    }

    getAvailableSkins(baseConfig, packConfig, codename) {
      const skinSet = new Set(['0']);
      const charInfo = baseConfig && baseConfig.byCodename && baseConfig.byCodename[codename];
      const skinNames = (charInfo && charInfo.skinNames) || {};

      if (packConfig && packConfig.eyesights && packConfig.eyesights[codename]) {
        Object.keys(packConfig.eyesights[codename]).forEach((k) => skinSet.add(String(k)));
      }
      if (packConfig && packConfig.skinMapping && packConfig.skinMapping[codename]) {
        Object.keys(packConfig.skinMapping[codename]).forEach((k) => skinSet.add(String(k)));
      }
      Object.keys(skinNames).forEach((k) => skinSet.add(String(k)));

      return Array.from(skinSet)
        .sort((a, b) => Number(a) - Number(b))
        .map((id) => ({
          id,
          label: skinNames[id] || (id === '0' ? 'Default (0)' : `Skin / Color ${id}`)
        }));
    }

    resolveAssetUrl(gameCode, packCode, packConfig, codename, skinId) {
      const skinStr = skinId != null ? String(skinId) : '0';
      const mapping = packConfig && packConfig.skinMapping && packConfig.skinMapping[codename];
      const mappedSkin = (mapping && mapping[skinStr] != null) ? String(mapping[skinStr]) : skinStr;
      const pre = (packConfig && packConfig.prefix) || '';
      const post = (packConfig && packConfig.postfix) || '';

      const encodedName = encodeURIComponent(`${pre}${codename}${post}${mappedSkin}.png`);
      const primaryUrl = `${TSH_RAW_BASE}/games/${encodeURIComponent(gameCode)}/${encodeURIComponent(packCode)}/${encodedName}`;
      const fallbackUrl = `${TSH_RAW_BASE}/games/${encodeURIComponent(gameCode)}/${encodeURIComponent(packCode)}/${encodeURIComponent(`${pre}${codename}.png`)}`;

      const eyeGroup = packConfig && packConfig.eyesights && packConfig.eyesights[codename];
      const eye = (eyeGroup && (eyeGroup[skinStr] || eyeGroup[mappedSkin] || eyeGroup['0'])) || null;

      return {
        url: primaryUrl,
        fallbackUrl,
        eyesightX: eye && typeof eye.x === 'number' ? eye.x : 0,
        eyesightY: eye && typeof eye.y === 'number' ? eye.y : 0,
        credits: (packConfig && packConfig.credits) || ''
      };
    }

    async loadCharacterRender(gameCode, packCode, codename, skinId) {
      const [baseCfg, packCfg] = await Promise.all([
        this.fetchBaseConfig(gameCode),
        this.fetchPackConfig(gameCode, packCode)
      ]);
      const resolved = this.resolveAssetUrl(gameCode, packCode, packCfg, codename, skinId);
      const charInfo = baseCfg.byCodename[codename];
      return {
        ...resolved,
        character: charInfo ? charInfo.name : codename,
        codename,
        game: gameCode,
        pack: packCode,
        skin: skinId != null ? String(skinId) : '0',
        skins: this.getAvailableSkins(baseCfg, packCfg, codename)
      };
    }
  }

  IntroStudio.TSH_RAW_BASE = TSH_RAW_BASE;
  IntroStudio.TSH_CDN_BASE = TSH_CDN_BASE;
  IntroStudio.TSHAssetLoader = TSHAssetLoader;
  IntroStudio.tshLoader = new TSHAssetLoader();
})(window);

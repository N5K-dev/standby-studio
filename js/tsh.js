(function (global) {
  'use strict';

  const IntroStudio = (global.IntroStudio = global.IntroStudio || {});

  const TSH_RAW_BASE = 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main';
  const CATALOG_CACHE_KEY = 'standby_tsh_catalog_v1';
  const CATALOG_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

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
    { code: 'sf3ts', short: '3S', label: 'SFIII: 3rd Strike', accent: '#3B82F6' },
    { code: 'mvc2', short: 'MvC2', label: 'Marvel vs. Capcom 2', accent: '#EC4899' }
  ];

  // Fallback minimal metadata so UI still works instantly before/without network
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

  // Filter out non-character packs (stage icons, variant icons, game logos)
  const NON_CHAR_PACK_RE = /^(base_files|stage|stages|variant|logo|logos|title|hud|badge|flag|country|rank|ranks|controller)/i;

  class TSHAssetLoader {
    constructor() {
      this._catalog = null;
      this._catalogPromise = null;
      this._baseConfigCache = new Map();
      this._packConfigCache = new Map();
    }

    getFeaturedGames() {
      return FEATURED_GAMES;
    }

    async fetchCatalog(forceRefresh) {
      if (this._catalog && !forceRefresh) return this._catalog;
      if (this._catalogPromise && !forceRefresh) return this._catalogPromise;

      this._catalogPromise = (async () => {
        // Try localStorage cache first for instant startup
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
          } catch (_) {
            // ignore storage errors
          }
        }

        try {
          const res = await fetch(`${TSH_RAW_BASE}/assets.json`, { mode: 'cors' });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          if (typeof localStorage !== 'undefined') {
            try {
              localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
            } catch (_) {
              // ignore quota errors
            }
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

        // Sort packs so character full renders come first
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
      const url = `${TSH_RAW_BASE}/games/${encodeURIComponent(gameCode)}/base_files/config.json`;
      const res = await fetch(url, { mode: 'cors' });
      if (!res.ok) throw new Error(`Failed loading ${gameCode} characters (HTTP ${res.status})`);
      const data = await res.json();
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
      const url = `${TSH_RAW_BASE}/games/${encodeURIComponent(gameCode)}/${encodeURIComponent(packCode)}/config.json`;
      const res = await fetch(url, { mode: 'cors' });
      if (!res.ok) throw new Error(`Failed loading ${key} pack config (HTTP ${res.status})`);
      const data = await res.json();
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
  IntroStudio.TSHAssetLoader = TSHAssetLoader;
  IntroStudio.tshLoader = new TSHAssetLoader();
})(window);

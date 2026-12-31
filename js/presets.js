(function (global) {
  'use strict';

  const IntroStudio = (global.IntroStudio = global.IntroStudio || {});

  IntroStudio.FONTS = [
    // Editorial & Ultra Condensed
    { name: 'Six Caps', category: 'Editorial / Condensed', label: 'Six Caps (Condensed Editorial)' },
    { name: 'Anton', category: 'Editorial / Condensed', label: 'Anton (Bold Impact)' },
    { name: 'Bebas Neue', category: 'Editorial / Condensed', label: 'Bebas Neue (Broadcast Pro)' },
    { name: 'Big Shoulders Display', category: 'Editorial / Condensed', label: 'Big Shoulders Display' },
    { name: 'Oswald', category: 'Editorial / Condensed', label: 'Oswald (Editorial)' },
    { name: 'Teko', category: 'Editorial / Condensed', label: 'Teko (Tall Tactical)' },
    { name: 'Archivo Black', category: 'Editorial / Condensed', label: 'Archivo Black (Brutalist)' },

    // Fighting / Action / Esports
    { name: 'Russo One', category: 'Fighting / Action', label: 'Russo One (Arena)' },
    { name: 'Chakra Petch', category: 'Fighting / Action', label: 'Chakra Petch (Sci-Fi)' },
    { name: 'Orbitron', category: 'Fighting / Action', label: 'Orbitron (Futuristic)' },
    { name: 'Audiowide', category: 'Fighting / Action', label: 'Audiowide (Synth / Apex)' },
    { name: 'Michroma', category: 'Fighting / Action', label: 'Michroma (Tech HUD)' },
    { name: 'Black Ops One', category: 'Fighting / Action', label: 'Black Ops One (Military)' },
    { name: 'Rajdhani', category: 'Fighting / Action', label: 'Rajdhani (Tactical)' },

    // Street / Hip-Hop / Pop / Graffiti
    { name: 'Bungee', category: 'Street / Pop / Hip-Hop', label: 'Bungee (Urban Block)' },
    { name: 'Rubik Mono One', category: 'Street / Pop / Hip-Hop', label: 'Rubik Mono (Chunky)' },
    { name: 'Bangers', category: 'Street / Pop / Hip-Hop', label: 'Bangers (Comic / SF6)' },
    { name: 'Permanent Marker', category: 'Street / Pop / Hip-Hop', label: 'Permanent Marker (Graffiti)' },
    { name: 'Righteous', category: 'Street / Pop / Hip-Hop', label: 'Righteous (Pop / Funk)' },
    { name: 'Syne', category: 'Street / Pop / Hip-Hop', label: 'Syne (Avant-Garde / Rave)' },

    // Punk / Underground / Gothic / GTA
    { name: 'UnifrakturMaguntia', category: 'Punk / Gothic / GTA', label: 'Unifraktur (San Andreas)' },
    { name: 'Pirata One', category: 'Punk / Gothic / GTA', label: 'Pirata One (West Coast)' },
    { name: 'Rubik Glitch', category: 'Punk / Gothic / GTA', label: 'Rubik Glitch (Error / Rave)' },
    { name: 'Creepster', category: 'Punk / Gothic / GTA', label: 'Creepster (Punk Zine)' },
    { name: 'Special Elite', category: 'Punk / Gothic / GTA', label: 'Special Elite (Zine Type)' },

    // Retro 80s / Arcade / Vice City
    { name: 'Pacifico', category: 'Retro / Arcade / 80s', label: 'Pacifico (Vice Script)' },
    { name: 'Yellowtail', category: 'Retro / Arcade / 80s', label: 'Yellowtail (Miami Neon)' },
    { name: 'Monoton', category: 'Retro / Arcade / 80s', label: 'Monoton (80s Disco)' },
    { name: 'Press Start 2P', category: 'Retro / Arcade / 80s', label: 'Press Start 2P (Neo Geo)' },
    { name: 'Silkscreen', category: 'Retro / Arcade / 80s', label: 'Silkscreen (Pixel HUD)' },

    // Modern / Serif / Lo-Fi
    { name: 'Space Grotesk', category: 'Modern / Lo-Fi', label: 'Space Grotesk (Swiss)' },
    { name: 'Playfair Display', category: 'Modern / Lo-Fi', label: 'Playfair Display (Cinema / Serif)' },
    { name: 'JetBrains Mono', category: 'Modern / Lo-Fi', label: 'JetBrains Mono (Code)' },
    { name: 'Montserrat', category: 'Modern / Lo-Fi', label: 'Montserrat (Broadcast)' },

    // Chrome / Cyber-Metal / Sigil / Experimental
    { name: 'Metal Mania', category: 'Chrome / Cyber-Metal / Sigil', label: 'Metal Mania (GOAT Chrome)' },
    { name: 'New Rocker', category: 'Chrome / Cyber-Metal / Sigil', label: 'New Rocker (Gothic Chrome)' },
    { name: 'Grenze Gotisch', category: 'Chrome / Cyber-Metal / Sigil', label: 'Grenze Gotisch (Cyber-Sigil)' },
    { name: 'Nosifer', category: 'Chrome / Cyber-Metal / Sigil', label: 'Nosifer (Liquid Drip Metal)' },
    { name: 'Rubik Burned', category: 'Chrome / Cyber-Metal / Sigil', label: 'Rubik Burned (Acid Sigil)' },
    { name: 'Rubik Wet Paint', category: 'Chrome / Cyber-Metal / Sigil', label: 'Rubik Wet Paint (Street Acid)' },
    { name: 'Lacquer', category: 'Chrome / Cyber-Metal / Sigil', label: 'Lacquer (Underground Scratch)' },
    { name: 'Modak', category: 'Chrome / Cyber-Metal / Sigil', label: 'Modak (Deluxe Bubble Chrome)' },
    { name: 'Titan One', category: 'Chrome / Cyber-Metal / Sigil', label: 'Titan One (Glossy Liquid Pop)' },
    { name: 'Bungee Shade', category: 'Chrome / Cyber-Metal / Sigil', label: 'Bungee Shade (3D Inline)' },
    { name: 'Cinzel Decorative', category: 'Chrome / Cyber-Metal / Sigil', label: 'Cinzel Decorative (CRT Synth)' },
    { name: 'Major Mono Display', category: 'Chrome / Cyber-Metal / Sigil', label: 'Major Mono (Glass Blueprint)' }
  ];

  IntroStudio.PALETTES = [
    { id: 'persiana', name: 'Warm Riso Studio', bg: '#EFE3D1', bg2: '#E4CEB7', colors: ['#F24D29', '#0068FF', '#F5A623', '#78D68B', '#F7B0A5'], text: '#FFFCEB', accent: '#FFFCEB' },
    { id: 'punk-zine', name: 'Riot Punk Zine', bg: '#111111', bg2: '#1C1C1C', colors: ['#FF006E', '#FFE600', '#FFFFFF', '#00F5D4', '#FF2A2A'], text: '#FFE600', accent: '#FF006E' },
    { id: 'pop-y2k', name: 'Y2K Candy Pop', bg: '#160B2E', bg2: '#2D1259', colors: ['#FF4FD8', '#00F0FF', '#FFE94A', '#8B5CF6', '#FF7849'], text: '#FFFFFF', accent: '#00F0FF' },
    { id: 'acid-rave', name: 'Underground Acid', bg: '#050705', bg2: '#0D140B', colors: ['#CCFF00', '#00FF87', '#7B2CBF', '#FFFFFF', '#00E5FF'], text: '#CCFF00', accent: '#FFFFFF' },
    { id: 'hiphop-90s', name: 'Boom Bap 90s', bg: '#181210', bg2: '#2A1D17', colors: ['#FFB703', '#E63946', '#2A9D8F', '#F4A261', '#F1FAEE'], text: '#FFF3D6', accent: '#FFB703' },
    { id: 'tekken', name: 'Iron Fist Electric', bg: '#060812', bg2: '#160B1E', colors: ['#00D9FF', '#FF1E42', '#FFB800', '#6E3AFF', '#FFFFFF'], text: '#FFFFFF', accent: '#00D9FF' },
    { id: 'sf6', name: 'Metro City Paint', bg: '#0D0B1A', bg2: '#1B1136', colors: ['#FF007F', '#00F5FF', '#FFE600', '#FF6B00', '#9D4EDD'], text: '#FFFFFF', accent: '#FFE600' },
    { id: 'fatal-fury', name: 'South Town Neo Geo', bg: '#12061A', bg2: '#3B0A2A', colors: ['#FF3D00', '#FFBE0B', '#FF006E', '#FB5607', '#FFF3B0'], text: '#FFF3B0', accent: '#FF3D00' },
    { id: 'cod-ops', name: 'Spec Ops Night', bg: '#080C0A', bg2: '#101A14', colors: ['#4ADE80', '#F59E0B', '#22D3EE', '#EF4444', '#64748B'], text: '#E2FCE9', accent: '#F59E0B' },
    { id: 'apex', name: 'Outlands Champion', bg: '#101216', bg2: '#1C1F26', colors: ['#DA292A', '#FFFFFF', '#38BDF8', '#F97316', '#94A3B8'], text: '#FFFFFF', accent: '#DA292A' },
    { id: 'battlefield', name: 'Frostbite Storm', bg: '#07131B', bg2: '#0F2533', colors: ['#00D2FF', '#FF6A00', '#FF9E2C', '#1E6F9F', '#E0F7FF'], text: '#F0FAFF', accent: '#FF6A00' },
    { id: 'the-finals', name: 'Virtual Arena Show', bg: '#D21F3C', bg2: '#9E1129', colors: ['#FFD60A', '#FFFFFF', '#111111', '#FF4D6D', '#FFE866'], text: '#FFFFFF', accent: '#FFD60A' },
    { id: 'gta-vice', name: 'Vice City 1986', bg: '#120524', bg2: '#330B4F', colors: ['#FF47B8', '#00F0FF', '#FF9E00', '#9D4EDD', '#FFE66D'], text: '#FF70D9', accent: '#00F0FF' },
    { id: 'gta-sa', name: 'Grove Street Gold', bg: '#14110B', bg2: '#2B2012', colors: ['#2EC44D', '#F4A226', '#E76F51', '#E9C46A', '#F7EDE2'], text: '#FFF8E7', accent: '#2EC44D' },
    { id: 'gta-iv', name: 'Liberty City Noir', bg: '#121417', bg2: '#22262B', colors: ['#D4A359', '#8B95A1', '#E5E7EB', '#4B5563', '#B45309'], text: '#F3F4F6', accent: '#D4A359' },
    { id: 'gta-v', name: 'Los Santos Heist', bg: '#0F172A', bg2: '#1E293B', colors: ['#22C55E', '#38BDF8', '#FB7185', '#FACC15', '#F8FAFC'], text: '#FFFFFF', accent: '#22C55E' },
    { id: 'gta-vi', name: 'Leonida Sunset', bg: '#230C33', bg2: '#631D5B', colors: ['#FF5E9C', '#FF9F43', '#2DE2E6', '#A55EEA', '#FFF275'], text: '#FFF9F0', accent: '#2DE2E6' },
    { id: 'persona', name: 'Phantom Rebel', bg: '#D90429', bg2: '#8D0801', colors: ['#0B090A', '#FFFFFF', '#EF233C', '#FFD166', '#161A1D'], text: '#FFFFFF', accent: '#0B090A' },
    { id: 'cyberpunk', name: 'Night City 2077', bg: '#0B0A10', bg2: '#1A1708', colors: ['#FCEE0A', '#00F0FF', '#FF003C', '#9D4EDD', '#FFFFFF'], text: '#FCEE0A', accent: '#00F0FF' },
    { id: 'mecha', name: 'NERV Evangelion', bg: '#0A0A0C', bg2: '#19080A', colors: ['#E60012', '#FF6B00', '#FFFFFF', '#7209B7', '#00F5D4'], text: '#FFFFFF', accent: '#E60012' },
    { id: 'lofi', name: 'Midnight Lo-Fi', bg: '#1A1626', bg2: '#2B223C', colors: ['#F4A896', '#95D5B2', '#FFD166', '#B8B8FF', '#F8EDEB'], text: '#FFF4EC', accent: '#F4A896' },
    { id: 'swiss', name: 'Swiss Bauhaus', bg: '#F4F1EA', bg2: '#E7E2D5', colors: ['#E63946', '#1D3557', '#FFB703', '#111111', '#457B9D'], text: '#111111', accent: '#E63946' },
    { id: 'toxic-vapor', name: 'Toxic Vaporwave', bg: '#0C061F', bg2: '#1C0D42', colors: ['#FF2E93', '#00F5D4', '#A855F7', '#FACC15', '#38BDF8'], text: '#F8FAFC', accent: '#FF2E93' },
    { id: 'warm-terracotta', name: 'Editorial Terracotta', bg: '#F6EDE4', bg2: '#EAD7C3', colors: ['#C8553D', '#2D6A4F', '#E9C46A', '#264653', '#F4A261'], text: '#264653', accent: '#C8553D' },
    { id: 'liquid-glass', name: 'Liquid Glass Mercury', bg: '#030408', bg2: '#0C101C', colors: ['#FFFFFF', '#94A3B8', '#C4B5FD', '#38BDF8', '#1E293B'], text: '#F8FAFC', accent: '#E2E8F0' },
    { id: 'amethyst-chrome', name: 'GOAT Amethyst Chrome', bg: '#040108', bg2: '#150626', colors: ['#C084FC', '#F0ABFC', '#7E22CE', '#FFFFFF', '#A855F7'], text: '#F5D0FE', accent: '#D946EF' },
    { id: 'oilslick-holo', name: 'Oil-Slick Holographic', bg: '#020204', bg2: '#0B0B12', colors: ['#00F5FF', '#FF38D4', '#8CFF00', '#FFFFFF', '#8B5CF6'], text: '#FFFFFF', accent: '#00F5FF' },
    { id: 'deluxe-chrome', name: 'Deluxe Bubble Chrome', bg: '#0B090C', bg2: '#1C0D18', colors: ['#FF1E7A', '#7CE8FF', '#FF7AB8', '#FFFFFF', '#A21CAF'], text: '#FFFFFF', accent: '#FF2E88' },
    { id: 'polygon1993', name: 'Polygon1993 CRT Bleed', bg: '#05040D', bg2: '#17082E', colors: ['#FF007F', '#00F0FF', '#3B82F6', '#CCFF00', '#FFFFFF'], text: '#FFFFFF', accent: '#00F0FF' },
    { id: 'sakoasko', name: 'SakoAsko Tropical Manual', bg: '#F5EFE2', bg2: '#E9DFCB', colors: ['#E63946', '#1D4ED8', '#F59E0B', '#10B981', '#111827'], text: '#111827', accent: '#E63946' },
    { id: 'el-stitch', name: 'el_stitch 80s Vector', bg: '#0A0910', bg2: '#1C1129', colors: ['#A3FF12', '#FF2A85', '#00E5FF', '#FFE600', '#FFFFFF'], text: '#A3FF12', accent: '#FF2A85' },
    { id: 'trillobyte', name: 'Trillobyte Data Decay', bg: '#040608', bg2: '#0B131A', colors: ['#00FF9C', '#00D9FF', '#FF004D', '#E2E8F0', '#7C3AED'], text: '#E2E8F0', accent: '#00FF9C' }
  ];

  IntroStudio.DEFAULT_CONFIG = {
    meta: {
      presetId: 'la-persiana',
      name: 'Warm Riso Studio',
      width: 1920,
      height: 1080,
      fpsLimit: 60,
      speedGlobal: 1.0,
      seed: 42
    },
    palette: {
      bg: '#EFE3D1',
      bg2: '#E4CEB7',
      colors: ['#F24D29', '#0068FF', '#F5A623', '#78D68B', '#F7B0A5'],
      text: '#FFFCEB',
      accent: '#FFFCEB'
    },
    background: {
      mode: 'mesh', // solid, linear, radial, mesh, sunburst, grid, topo, stripes, split, plasma, halftone, horizon
      angle: 135,
      animate: true,
      speed: 0.65,
      intensity: 0.72,
      gridScale: 48,
      secondaryOpacity: 0.55
    },
    layer1: {
      enabled: true,
      type: 'riso-orbs', // riso-orbs, metaballs, splatters, electric, bauhaus, voxels, slashes, hexgrid, topo, synth-sun, punk-cutouts, vinyl-rings, light-blades, acid-ribbons, comic-panels, particles
      count: 9,
      scale: 1.18,
      scaleVar: 0.55,
      speed: 0.75,
      motion: 'float', // float, orbit, bounce, vortex, wave, rise, flow-x, pulse, chaos
      softness: 0.28,
      stipple: 0.78, // Risograph stipple dither edge strength!
      strokeWidth: 0,
      opacity: 0.94,
      blendMode: 'source-over',
      parallax: 0.35
    },
    layer2: {
      enabled: true,
      type: 'metaballs',
      count: 4,
      scale: 1.45,
      scaleVar: 0.4,
      speed: 0.45,
      motion: 'wave',
      softness: 0.55,
      stipple: 0.65,
      strokeWidth: 0,
      opacity: 0.52,
      blendMode: 'source-over',
      parallax: 0.15
    },
    typography: {
      title: 'YOUR NAME HERE',
      eyebrow: '',
      subtitle: '',
      fontFamily: 'Six Caps',
      secondaryFont: 'Space Grotesk',
      size: 380,
      scaleX: 0.94,
      scaleY: 1.18,
      letterSpacing: 8,
      lineHeight: 0.9,
      skewX: 0,
      rotation: 0,
      offsetX: 0,
      offsetY: 14,
      uppercase: true,
      fillMode: 'solid', // solid, gradient, chrome, outline, duotone
      textColor: '#FFFCEB',
      textColor2: '#FFD166',
      strokeWidth: 0,
      strokeColor: '#111111',
      shadowType: 'soft', // none, soft, hard, neon, extrude
      shadowDepth: 16,
      shadowColor: 'rgba(180, 55, 25, 0.22)',
      backing: 'none', // none, pill, tape, ribbon, tactical, brush
      backingColor: '#111111',
      animation: 'breathe', // none, breathe, wave, glitch, typewriter, bounce, strobe, tilt, slice, stutter, bass
      animSpeed: 0.75,
      animAmount: 0.28,
      chromeGlints: 0.0
    },
    standby: {
      badgeEnabled: true,
      badgeText: 'YN',
      badgeStyle: 'outline-bubble', // outline-bubble, solid-pill, stamp, hex, raw, image
      badgePosition: 'bottom-right', // bottom-right, bottom-left, top-right, top-left, bottom-center
      badgeScale: 1.0,
      badgeOffsetX: 0,
      badgeOffsetY: 0,
      badgeOpacity: 0.95,
      badgeImageData: null,
      countdownEnabled: false,
      countdownSeconds: 300,
      countdownRunning: true,
      countdownPrefix: 'STARTING IN',
      countdownDoneText: 'LIVE NOW!',
      countdownStyle: 'minimal', // minimal, pill, lcd, tactical, arcade
      countdownPosition: 'bottom-left',
      countdownOffsetX: 0,
      countdownOffsetY: 0,
      countdownScale: 1.0,
      statusEnabled: false,
      statusText: 'STANDBY • STARTING SOON',
      statusPosition: 'top-left',
      tickerEnabled: false,
      tickerText: 'STARTING SOON  •  WELCOME TO THE STREAM  •  GET READY  •  LIVE BROADCAST',
      tickerPosition: 'bottom', // bottom, top
      tickerSpeed: 1.0,
      hudOverlay: 'none', // none, viewfinder, tactical, arcade, gta-wanted, vhs, zine, cinema, swiss, finals
      hudOpacity: 0.8
    },
    fx: {
      grainAmount: 0.42,
      grainSize: 2,
      grainColored: false,
      grainFps: 15,
      halftoneAmount: 0.0,
      halftoneSize: 8,
      chromaticAmount: 0.0,
      glitchAmount: 0.0,
      glitchFreq: 0.35,
      scanlinesAmount: 0.0,
      scanlinesDensity: 3,
      vhsWobble: 0.0,
      bloomAmount: 0.0,
      signalWarp: 0.0,
      vignetteAmount: 0.12,
      vignetteColor: '#3A190E',
      dustAmount: 0.08,
      contrast: 1.04,
      saturation: 1.08,
      brightness: 1.0,
      hueShift: 0,
      frameEnabled: false,
      frameStyle: 'solid', // solid, neon-glow, gradient, double, corners, chamfer, dashed
      frameWidth: 4,
      frameRadius: 16,
      frameInset: 18,
      frameUseAccent: true,
      frameColor: '#FF2A55',
      frameColor2: '#00F0FF',
      frameGlow: 0.45,
      frameOpacity: 0.92
    },
    interactive: {
      mouseMode: 'repel', // none, repel, attract, parallax
      mouseStrength: 0.45,
      audioReactive: false,
      audioSensitivity: 1.2,
      visualizerMode: 'none' // none, bars, wave, radial
    },
    scene3d: {
      enabled: false,
      solo3DMode: false, // Render ONLY the 3D scene on 100% transparent background (hides bg, 2D layers, HUDs & layout!)
      perfectLoop: false, // Quantize all 3D motions, orbits, waves & HDRI reflections to exact integer cycles for seamless video loops!
      loopDuration: 8, // Seconds per exact seamless loop (4, 6, 8, 10, 12, 15)
      hide2DText: true,
      heroEnabled: true,
      heroUseMainTitle: true,
      heroText: 'YOUR NAME\nSTARTING SOON',
      heroFont: 'Archivo Black',
      heroScale: 1.18,
      heroDepth: 0.52,
      heroBevel: 0.82,
      heroBend: 0.08,
      heroWave: 0.0,
      heroMaterial: 'studio-chrome', // studio-chrome, amethyst-violet, oil-slick, bubble-magenta, liquid-gold, ice-glass, cyber-neon, tinted-metal
      heroTint: '#FFFFFF',
      heroMotion: 'orbit-drift', // orbit-drift, spin-360, wave-3d, corkscrew, barrel-roll, slam-bounce, pendulum, turntable, float3d, dramatic, static
      heroMotionSpeed: 0.85,
      offsetX: 0,
      offsetY: 0,
      heroRotX: 6,
      heroRotY: -10,
      heroRotZ: -4,
      cameraFov: 42,
      cameraDist: 6.2,
      cameraRotX: 0,
      cameraRotY: 0,
      cameraAutoOrbit: false,
      cameraDragOrbit: true,
      envSpeed: 0.9,
      specular: 0.95,
      contrast: 0.88,
      backDarken: 0.82,
      propType: 'none', // none, glass-star-3d, torus-knot, chrome-spheres, cyber-rings, crystal-shards, voxels-3d
      propCount: 1,
      propScale: 1.0,
      propSpeed: 0.8,
      propZ: -0.65,
      propMaterial: 'studio-chrome',
      orbits: [
        {
          enabled: true,
          text: 'STARTING SOON  •  STAND BY  •  ',
          font: 'Archivo Black',
          uppercase: true,
          mode: 'ring', // ring, helix, halo, wave-ribbon, double-ring
          radiusX: 1.55,
          radiusZ: 1.28,
          bandHeight: 0.54,
          depth: 0.09,
          repeat: 2,
          offsetY: 0,
          tiltX: 24,
          tiltY: 14,
          tiltZ: -52,
          speed: 0.85,
          material: 'studio-chrome',
          tint: '#FFFFFF'
        },
        {
          enabled: false,
          text: 'STAY TUNED  •  GOING LIVE SOON  •  ',
          font: 'Space Grotesk',
          uppercase: true,
          mode: 'ring',
          radiusX: 2.35,
          radiusZ: 1.85,
          bandHeight: 0.36,
          depth: 0.05,
          repeat: 3,
          offsetY: 0,
          tiltX: -28,
          tiltY: -18,
          tiltZ: 34,
          speed: -0.65,
          material: 'studio-chrome',
          tint: '#00F0FF'
        },
        {
          enabled: false,
          text: 'LIVE STREAM  ✦  STANDBY 3D  ✦  ',
          font: 'Orbitron',
          uppercase: true,
          mode: 'halo',
          radiusX: 2.65,
          radiusZ: 2.65,
          bandHeight: 0.32,
          depth: 0.04,
          repeat: 3,
          offsetY: -0.85,
          tiltX: 18,
          tiltY: 0,
          tiltZ: -8,
          speed: 0.5,
          material: 'oil-slick',
          tint: '#FF38D4'
        }
      ]
    },
    layout: {
      mode: 'none', // none, nordi-os, glass-museum, magazine, pvm-studio, arcade-kiosk, cinema-dock
      transparentBg: false, // 100% alpha transparent outer/global background for OBS overlay!
      chatSide: 'right', // right, left
      chatWidthPct: 32,
      centerVisualInStage: true,
      skin: 'auto', // auto, obsidian, paper, cyber, retro98
      chatDimOpacity: 0.72,
      borderWidth: 2,
      radius: 14,
      padding: 26,
      channelName: 'YOUR CHANNEL',
      gameTitle: 'SPECIAL STREAM',
      musicTitle: 'Standby Radio • Mix',
      editionTag: '#042',
      chatTitle: 'STANDBY // INFO'
    },
    fgc: {
      enabled: false,
      presetMode: 'solo', // solo, versus
      zOrder: 'behind-text', // behind-shapes, behind-text, between-text-3d, front
      vsDivider: 'none', // none, slash, lightning, split-bar, ribbon
      vsDividerColor: '#FF2A55',
      vsBadgeText: 'VS',
      vsBadgeShow: false,
      stageBackdrop: 0.0,
      audioReact: 0.35,
      slots: [
        {
          enabled: true,
          game: 'tekken8',
          pack: 'full',
          character: 'Kazuya Mishima',
          codename: 'kaz',
          skin: '0',
          imageUrl: 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main/games/tekken8/full/TK8_ch_kaz_icon_new_webp_0.png',
          fallbackUrl: '',
          customDataUrl: '',
          eyesightX: 420,
          eyesightY: 176,
          useEyesight: true,
          x: 74,
          y: 54,
          scale: 0.96,
          rotation: 0,
          flipX: false,
          opacity: 1.0,
          cropShape: 'none', // none, diagonal-slice, card-frame, circle, hex
          bottomFade: 0.22,
          frameBorder: 0,
          frameColor: '#FF2A55',
          brightness: 1.0,
          contrast: 1.06,
          saturate: 1.08,
          hueRotate: 0,
          duotone: 0.0,
          duotoneColor: '#FF2A55',
          rimLight: 0.45,
          rimColor: '#FF2A55',
          rimSize: 26,
          shadowOpacity: 0.65,
          shadowOffsetX: 14,
          shadowOffsetY: 18,
          outlineWidth: 0,
          outlineColor: '#FFFFFF',
          motion: 'breathe', // none, breathe, float, slide-drift, fighting-stance, glitch-step, zoom-pulse
          motionSpeed: 1.0,
          motionAmp: 1.0,
          showNameplate: false,
          nameplateLabel: 'KAZUYA',
          nameplateSub: 'P1 // TEKKEN 8'
        },
        {
          enabled: false,
          game: 'tekken8',
          pack: 'full',
          character: 'Jin Kazama',
          codename: 'jin',
          skin: '0',
          imageUrl: 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main/games/tekken8/full/TK8_ch_jin_icon_new_webp_0.png',
          fallbackUrl: '',
          customDataUrl: '',
          eyesightX: 480,
          eyesightY: 152,
          useEyesight: true,
          x: 24,
          y: 54,
          scale: 0.96,
          rotation: 0,
          flipX: true,
          opacity: 1.0,
          cropShape: 'none',
          bottomFade: 0.22,
          frameBorder: 0,
          frameColor: '#00E5FF',
          brightness: 1.0,
          contrast: 1.06,
          saturate: 1.08,
          hueRotate: 0,
          duotone: 0.0,
          duotoneColor: '#00E5FF',
          rimLight: 0.45,
          rimColor: '#00E5FF',
          rimSize: 26,
          shadowOpacity: 0.65,
          shadowOffsetX: -14,
          shadowOffsetY: 18,
          outlineWidth: 0,
          outlineColor: '#FFFFFF',
          motion: 'breathe',
          motionSpeed: 1.0,
          motionAmp: 1.0,
          showNameplate: false,
          nameplateLabel: 'JIN',
          nameplateSub: 'P2 // TEKKEN 8'
        }
      ]
    }
  };

  function deepMerge(base, patch) {
    if (Array.isArray(patch)) {
      if (Array.isArray(base) && patch.length && typeof patch[0] === 'object' && patch[0] !== null) {
        const out = base.map((item) => (item && typeof item === 'object' ? deepMerge(item, {}) : item));
        for (let i = 0; i < patch.length; i++) {
          out[i] = deepMerge(out[i], patch[i]);
        }
        return out;
      }
      return patch.slice();
    }
    if (patch && typeof patch === 'object') {
      const out = base && typeof base === 'object' && !Array.isArray(base) ? Object.assign({}, base) : {};
      for (const k of Object.keys(patch)) {
        out[k] = deepMerge(out[k], patch[k]);
      }
      return out;
    }
    return patch === undefined ? base : patch;
  }

  IntroStudio.deepClone = function (obj) {
    return JSON.parse(JSON.stringify(obj));
  };

  IntroStudio.buildConfig = function (patch) {
    return deepMerge(IntroStudio.deepClone(IntroStudio.DEFAULT_CONFIG), patch || {});
  };

  IntroStudio.PRESETS = [
    {
      id: 'la-persiana',
      name: 'Warm Riso Studio',
      category: 'Editorial / Culture',
      tag: 'EDITORIAL RISO',
      description: 'Tactile risograph stipple orbs, warm organic blobs, and iconic condensed typography.',
      patch: {
        meta: { presetId: 'la-persiana', name: 'Warm Riso Studio', fpsLimit: 60, speedGlobal: 0.95, seed: 42 },
        palette: { bg: '#EFE3D1', bg2: '#E4CEB7', colors: ['#F24D29', '#0068FF', '#F5A623', '#78D68B', '#F7B0A5'], text: '#FFFCEB', accent: '#FFFCEB' },
        background: { mode: 'mesh', angle: 140, animate: true, speed: 0.55, intensity: 0.75, secondaryOpacity: 0.55 },
        layer1: { enabled: true, type: 'riso-orbs', count: 8, scale: 1.24, scaleVar: 0.45, speed: 0.65, motion: 'float', softness: 0.25, stipple: 0.84, opacity: 0.96, blendMode: 'source-over' },
        layer2: { enabled: true, type: 'metaballs', count: 4, scale: 1.5, scaleVar: 0.35, speed: 0.4, motion: 'wave', softness: 0.5, stipple: 0.72, opacity: 0.58, blendMode: 'source-over' },
        typography: { title: 'YOUR NAME HERE', eyebrow: '', subtitle: '', fontFamily: 'Six Caps', size: 390, scaleX: 0.95, scaleY: 1.2, letterSpacing: 9, textColor: '#FFFCEB', shadowType: 'soft', shadowDepth: 14, shadowColor: 'rgba(180,50,20,0.2)', animation: 'breathe', animSpeed: 0.65, animAmount: 0.22 },
        standby: { badgeEnabled: true, badgeText: 'YN', badgeStyle: 'outline-bubble', badgePosition: 'bottom-right', badgeScale: 1.05, hudOverlay: 'none', countdownEnabled: false, tickerEnabled: false },
        fx: { grainAmount: 0.44, grainSize: 2, grainFps: 14, vignetteAmount: 0.1, vignetteColor: '#4A1F10', dustAmount: 0.08, contrast: 1.04, saturation: 1.1 }
      }
    },
    {
      id: 'retro-punk',
      name: 'Retro Punk Zine',
      category: 'Editorial / Culture',
      tag: 'ANARCHY 12FPS',
      description: 'Photocopied zine cutouts, punk stars, halftone dots, and jittery 12fps stop-motion.',
      patch: {
        meta: { presetId: 'retro-punk', name: 'Retro Punk Zine', fpsLimit: 12, speedGlobal: 1.15, seed: 77 },
        palette: { bg: '#111111', bg2: '#1E1A1D', colors: ['#FF006E', '#FFE600', '#FFFFFF', '#00F5D4', '#FF2A2A'], text: '#FFE600', accent: '#FF006E' },
        background: { mode: 'halftone', angle: 25, animate: true, speed: 0.8, intensity: 0.8, gridScale: 26 },
        layer1: { enabled: true, type: 'punk-cutouts', count: 22, scale: 1.1, scaleVar: 0.6, speed: 1.1, motion: 'chaos', softness: 0.0, stipple: 0.3, strokeWidth: 4, opacity: 0.95, blendMode: 'source-over' },
        layer2: { enabled: true, type: 'splatters', count: 10, scale: 1.3, scaleVar: 0.5, speed: 0.7, motion: 'pulse', softness: 0.05, stipple: 0.4, opacity: 0.7, blendMode: 'screen' },
        typography: { title: 'NO FUTURE LIVE', eyebrow: 'ISSUE #099 // STANDBY', subtitle: 'PIRATE BROADCAST STARTING SOON', fontFamily: 'Archivo Black', secondaryFont: 'Special Elite', size: 175, scaleX: 0.92, scaleY: 1.15, letterSpacing: -2, skewX: -8, rotation: -3, textColor: '#FFE600', strokeWidth: 7, strokeColor: '#000000', shadowType: 'hard', shadowDepth: 16, shadowColor: '#FF006E', backing: 'tape', backingColor: '#0A0A0A', animation: 'stutter', animSpeed: 1.2, animAmount: 0.65 },
        standby: { badgeEnabled: true, badgeText: 'PUNK', badgeStyle: 'stamp', badgePosition: 'top-right', countdownEnabled: true, countdownStyle: 'pill', countdownPosition: 'bottom-left', tickerEnabled: true, tickerText: 'DIY STREAMING  ★  NO SIGNAL  ★  TURN IT UP  ★  STARTING SOON  ★', hudOverlay: 'zine', hudOpacity: 0.9 },
        fx: { grainAmount: 0.58, grainSize: 2, grainFps: 12, halftoneAmount: 0.35, halftoneSize: 7, chromaticAmount: 0.25, glitchAmount: 0.18, dustAmount: 0.45, vignetteAmount: 0.35, vignetteColor: '#000000', contrast: 1.18, saturation: 1.15 }
      }
    },
    {
      id: 'pop-culture',
      name: 'Pop Culture Y2K',
      category: 'Editorial / Culture',
      tag: 'CANDY MEMPHIS',
      description: 'Playful Memphis geometry, vibrant orbs, elastic wave motion, and bold 2000s energy.',
      patch: {
        meta: { presetId: 'pop-culture', name: 'Pop Culture Y2K', fpsLimit: 60, speedGlobal: 1.05, seed: 104 },
        palette: { bg: '#160B2E', bg2: '#2D1259', colors: ['#FF4FD8', '#00F0FF', '#FFE94A', '#8B5CF6', '#FF7849'], text: '#FFFFFF', accent: '#00F0FF' },
        background: { mode: 'sunburst', angle: 0, animate: true, speed: 0.5, intensity: 0.6, gridScale: 24 },
        layer1: { enabled: true, type: 'bauhaus', count: 28, scale: 1.05, scaleVar: 0.6, speed: 0.9, motion: 'bounce', softness: 0.05, stipple: 0.1, strokeWidth: 5, opacity: 0.95, blendMode: 'source-over' },
        layer2: { enabled: true, type: 'riso-orbs', count: 7, scale: 1.1, scaleVar: 0.5, speed: 0.7, motion: 'orbit', softness: 0.25, stipple: 0.3, opacity: 0.65, blendMode: 'screen' },
        typography: { title: 'POP! CULTURE', eyebrow: '★ ON AIR SOON ★', subtitle: 'SEASON 04 • LIVE STREAM', fontFamily: 'Bungee', secondaryFont: 'Space Grotesk', size: 170, scaleX: 1.0, scaleY: 1.08, letterSpacing: 6, fillMode: 'gradient', textColor: '#FFE94A', textColor2: '#FF4FD8', strokeWidth: 8, strokeColor: '#160B2E', shadowType: 'extrude', shadowDepth: 16, shadowColor: '#00F0FF', backing: 'none', animation: 'wave', animSpeed: 1.1, animAmount: 0.55 },
        standby: { badgeEnabled: true, badgeText: 'Y2K', badgeStyle: 'solid-pill', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'pill', countdownPosition: 'bottom-left', tickerEnabled: true, tickerText: '✦ STARTING SOON ✦ POP CULTURE VIBES ✦ STAY TUNED ✦ LIVE STREAM ✦', hudOverlay: 'none' },
        fx: { grainAmount: 0.14, halftoneAmount: 0.18, halftoneSize: 9, chromaticAmount: 0.15, vignetteAmount: 0.2, vignetteColor: '#090314', contrast: 1.06, saturation: 1.2 }
      }
    },
    {
      id: 'underground-rave',
      name: 'Underground Acid',
      category: 'Editorial / Culture',
      tag: 'ACID TECHNO',
      description: 'Acid ribbons, hypnotic vortices, underground club energy, and chromatic glitch.',
      patch: {
        meta: { presetId: 'underground-rave', name: 'Underground Acid', fpsLimit: 60, speedGlobal: 1.25, seed: 303 },
        palette: { bg: '#050705', bg2: '#0D140B', colors: ['#CCFF00', '#00FF87', '#7B2CBF', '#FFFFFF', '#00E5FF'], text: '#CCFF00', accent: '#FFFFFF' },
        background: { mode: 'plasma', angle: 45, animate: true, speed: 1.1, intensity: 0.7 },
        layer1: { enabled: true, type: 'acid-ribbons', count: 10, scale: 1.25, scaleVar: 0.4, speed: 1.2, motion: 'vortex', softness: 0.2, stipple: 0.15, strokeWidth: 3, opacity: 0.92, blendMode: 'lighter' },
        layer2: { enabled: true, type: 'particles', count: 70, scale: 0.85, scaleVar: 0.6, speed: 1.3, motion: 'vortex', opacity: 0.75, blendMode: 'screen' },
        typography: { title: 'UNDERGROUND', eyebrow: 'WAREHOUSE SESSION // 140 BPM', subtitle: 'LOADING SOUND SYSTEM...', fontFamily: 'Syne', secondaryFont: 'JetBrains Mono', size: 175, scaleX: 1.15, scaleY: 0.92, letterSpacing: 12, fillMode: 'outline', textColor: '#CCFF00', strokeWidth: 4, strokeColor: '#CCFF00', shadowType: 'neon', shadowDepth: 26, shadowColor: '#CCFF00', animation: 'glitch', animSpeed: 1.3, animAmount: 0.65 },
        standby: { badgeEnabled: true, badgeText: '303', badgeStyle: 'hex', badgePosition: 'bottom-right', statusEnabled: true, statusText: 'ACID SIGNAL // STANDBY', countdownEnabled: true, countdownStyle: 'lcd', countdownPosition: 'bottom-left', hudOverlay: 'viewfinder', hudOpacity: 0.75 },
        fx: { grainAmount: 0.32, chromaticAmount: 0.55, glitchAmount: 0.38, glitchFreq: 0.55, scanlinesAmount: 0.35, scanlinesDensity: 3, vhsWobble: 0.2, vignetteAmount: 0.45, vignetteColor: '#000000', contrast: 1.15, saturation: 1.2 }
      }
    },
    {
      id: 'hip-hop',
      name: 'Hip Hop Boom Bap',
      category: 'Editorial / Culture',
      tag: '90S VINYL',
      description: 'Spinning 90s vinyl records, spray splatters, analog film grain, and golden-era warmth.',
      patch: {
        meta: { presetId: 'hip-hop', name: 'Hip Hop Boom Bap', fpsLimit: 24, speedGlobal: 0.95, seed: 94 },
        palette: { bg: '#181210', bg2: '#2C1D15', colors: ['#FFB703', '#E63946', '#2A9D8F', '#F4A261', '#F1FAEE'], text: '#FFF3D6', accent: '#FFB703' },
        background: { mode: 'radial', angle: 90, animate: true, speed: 0.4, intensity: 0.8 },
        layer1: { enabled: true, type: 'vinyl-rings', count: 10, scale: 1.2, scaleVar: 0.4, speed: 0.8, motion: 'orbit', softness: 0.1, stipple: 0.25, strokeWidth: 4, opacity: 0.9, blendMode: 'source-over' },
        layer2: { enabled: true, type: 'splatters', count: 14, scale: 1.25, scaleVar: 0.55, speed: 0.5, motion: 'float', softness: 0.15, stipple: 0.5, opacity: 0.72, blendMode: 'screen' },
        typography: { title: 'REAL HIP HOP', eyebrow: 'SIDE A • TRACK 01', subtitle: 'BEAT LOADING • GOING LIVE SOON', fontFamily: 'Permanent Marker', secondaryFont: 'Bebas Neue', size: 215, scaleX: 1.0, scaleY: 1.05, letterSpacing: 6, rotation: -3, fillMode: 'gradient', textColor: '#FFB703', textColor2: '#FFF3D6', strokeWidth: 6, strokeColor: '#181210', shadowType: 'hard', shadowDepth: 14, shadowColor: '#E63946', animation: 'bass', animSpeed: 1.1, animAmount: 0.5 },
        standby: { badgeEnabled: true, badgeText: '90s', badgeStyle: 'stamp', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'minimal', countdownPosition: 'bottom-left', tickerEnabled: true, tickerText: 'GOLDEN ERA VIBES  ●  BOOM BAP SESSIONS  ●  LIVE ON AIR SOON  ●', hudOverlay: 'cinema', hudOpacity: 0.85 },
        fx: { grainAmount: 0.48, grainSize: 2, grainFps: 18, dustAmount: 0.35, vignetteAmount: 0.42, vignetteColor: '#0A0503', contrast: 1.1, saturation: 1.12 }
      }
    },
    {
      id: 'tekken',
      name: 'Tekken Iron Fist',
      category: 'Fighting',
      tag: 'ELECTRIC WIND',
      description: 'High-voltage electric arcs, volcanic sparks, kinetic slashes, and chrome steel.',
      patch: {
        meta: { presetId: 'tekken', name: 'Tekken Iron Fist', fpsLimit: 60, speedGlobal: 1.35, seed: 808 },
        palette: { bg: '#060812', bg2: '#1A081C', colors: ['#00D9FF', '#FF1E42', '#FFB800', '#7B2CBF', '#FFFFFF'], text: '#FFFFFF', accent: '#00D9FF' },
        background: { mode: 'linear', angle: 125, animate: true, speed: 0.9, intensity: 0.85 },
        layer1: { enabled: true, type: 'electric', count: 14, scale: 1.3, scaleVar: 0.4, speed: 1.5, motion: 'chaos', softness: 0.2, stipple: 0.0, strokeWidth: 4, opacity: 0.95, blendMode: 'lighter' },
        layer2: { enabled: true, type: 'slashes', count: 18, scale: 1.3, scaleVar: 0.5, speed: 1.4, motion: 'flow-x', opacity: 0.72, blendMode: 'screen' },
        typography: { title: 'GET READY FOR\nTHE NEXT BATTLE', eyebrow: 'KING OF IRON FIST // STANDBY', subtitle: 'ROUND 1 • FIGHTING SOON', fontFamily: 'Russo One', secondaryFont: 'Chakra Petch', size: 138, scaleX: 0.96, scaleY: 1.12, letterSpacing: 6, lineHeight: 0.98, skewX: -12, fillMode: 'chrome', textColor: '#FFFFFF', textColor2: '#00D9FF', strokeWidth: 5, strokeColor: '#050712', shadowType: 'neon', shadowDepth: 32, shadowColor: '#00D9FF', animation: 'strobe', animSpeed: 1.25, animAmount: 0.6 },
        standby: { badgeEnabled: true, badgeText: 'T8', badgeStyle: 'hex', badgePosition: 'bottom-right', statusEnabled: true, statusText: 'MATCHMAKING • PREPARING ARENA', countdownEnabled: true, countdownStyle: 'tactical', countdownPosition: 'bottom-left', hudOverlay: 'cinema', hudOpacity: 0.85 },
        fx: { grainAmount: 0.22, chromaticAmount: 0.42, glitchAmount: 0.2, vignetteAmount: 0.48, vignetteColor: '#02030A', contrast: 1.18, saturation: 1.22 }
      }
    },
    {
      id: 'street-fighter',
      name: 'Street Fighter Urban',
      category: 'Fighting',
      tag: 'SF6 PAINT DRIVE',
      description: 'Neon street paint explosions, kinetic drive-impact slashes, and bold urban attitude.',
      patch: {
        meta: { presetId: 'street-fighter', name: 'Street Fighter Urban', fpsLimit: 60, speedGlobal: 1.2, seed: 66 },
        palette: { bg: '#0D0B1A', bg2: '#1F113B', colors: ['#FF007F', '#00F5FF', '#FFE600', '#FF6B00', '#9D4EDD'], text: '#FFFFFF', accent: '#FFE600' },
        background: { mode: 'split', angle: 160, animate: true, speed: 0.8, intensity: 0.75 },
        layer1: { enabled: true, type: 'splatters', count: 22, scale: 1.35, scaleVar: 0.6, speed: 1.15, motion: 'pulse', softness: 0.08, stipple: 0.35, opacity: 0.96, blendMode: 'source-over' },
        layer2: { enabled: true, type: 'slashes', count: 14, scale: 1.4, scaleVar: 0.5, speed: 1.5, motion: 'flow-x', opacity: 0.8, blendMode: 'lighter' },
        typography: { title: 'HERE COMES A\nNEW CHALLENGER', eyebrow: 'DRIVE IMPACT // STREAM STARTING', subtitle: 'METRO CITY FIGHTING LOUNGE', fontFamily: 'Bangers', secondaryFont: 'Bungee', size: 175, scaleX: 1.02, scaleY: 1.1, letterSpacing: 7, lineHeight: 0.96, skewX: -10, rotation: -3, fillMode: 'gradient', textColor: '#FFE600', textColor2: '#FF007F', strokeWidth: 9, strokeColor: '#0A0716', shadowType: 'extrude', shadowDepth: 18, shadowColor: '#00F5FF', backing: 'brush', backingColor: '#FF007F', animation: 'bounce', animSpeed: 1.2, animAmount: 0.55 },
        standby: { badgeEnabled: true, badgeText: 'SF', badgeStyle: 'solid-pill', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'arcade', countdownPosition: 'bottom-left', tickerEnabled: true, tickerText: 'DRIVE IMPACT READY  ///  NEW CHALLENGER APPROACHING  ///  LIVE SETS SOON  ///', hudOverlay: 'none' },
        fx: { grainAmount: 0.24, halftoneAmount: 0.25, halftoneSize: 8, chromaticAmount: 0.32, vignetteAmount: 0.3, vignetteColor: '#05030D', contrast: 1.14, saturation: 1.25 }
      }
    },
    {
      id: 'fatal-fury',
      name: 'Fatal Fury Neo Geo',
      category: 'Fighting',
      tag: 'SOUTH TOWN 90S',
      description: 'Blazing arcade sunset, authentic CRT scanlines, pixel typography, and 90s SNK energy.',
      patch: {
        meta: { presetId: 'fatal-fury', name: 'Fatal Fury Neo Geo', fpsLimit: 60, speedGlobal: 1.05, seed: 1995 },
        palette: { bg: '#12061A', bg2: '#420B26', colors: ['#FF3D00', '#FFBE0B', '#FF006E', '#FB5607', '#FFF3B0'], text: '#FFF3B0', accent: '#FF3D00' },
        background: { mode: 'horizon', angle: 0, animate: true, speed: 0.9, intensity: 0.85, gridScale: 52 },
        layer1: { enabled: true, type: 'synth-sun', count: 5, scale: 1.25, scaleVar: 0.3, speed: 0.7, motion: 'pulse', softness: 0.15, opacity: 0.95, blendMode: 'source-over' },
        layer2: { enabled: true, type: 'particles', count: 60, scale: 1.0, scaleVar: 0.6, speed: 1.2, motion: 'rise', opacity: 0.85, blendMode: 'lighter' },
        typography: { title: 'FATAL FURY', eyebrow: 'ARE YOU OKAY? // BUSTER WOLF!', subtitle: 'INSERT COIN • STARTING SOON', fontFamily: 'Press Start 2P', secondaryFont: 'Silkscreen', size: 118, scaleX: 1.0, scaleY: 1.25, letterSpacing: 6, skewX: -6, fillMode: 'gradient', textColor: '#FFF3B0', textColor2: '#FF3D00', strokeWidth: 8, strokeColor: '#1E0414', shadowType: 'extrude', shadowDepth: 14, shadowColor: '#9D0208', animation: 'strobe', animSpeed: 0.9, animAmount: 0.45 },
        standby: { badgeEnabled: true, badgeText: 'SNK', badgeStyle: 'solid-pill', badgePosition: 'top-right', countdownEnabled: true, countdownStyle: 'arcade', countdownPosition: 'bottom-left', hudOverlay: 'arcade', hudOpacity: 0.92 },
        fx: { grainAmount: 0.2, scanlinesAmount: 0.55, scanlinesDensity: 3, chromaticAmount: 0.28, vhsWobble: 0.1, vignetteAmount: 0.42, vignetteColor: '#0A0208', contrast: 1.15, saturation: 1.2 }
      }
    },
    {
      id: 'call-of-duty',
      name: 'Call of Duty Spec Ops',
      category: 'Shooters',
      tag: 'TACTICAL HUD',
      description: 'Live topographic map, tactical radar sweep, military telemetry, and Spec-Ops styling.',
      patch: {
        meta: { presetId: 'call-of-duty', name: 'Call of Duty Spec Ops', fpsLimit: 60, speedGlobal: 0.9, seed: 141 },
        palette: { bg: '#070B09', bg2: '#0F1A14', colors: ['#4ADE80', '#F59E0B', '#22D3EE', '#EF4444', '#64748B'], text: '#E6F9EE', accent: '#F59E0B' },
        background: { mode: 'topo', angle: 0, animate: true, speed: 0.55, intensity: 0.8, gridScale: 56 },
        layer1: { enabled: true, type: 'topo', count: 10, scale: 1.15, scaleVar: 0.4, speed: 0.65, motion: 'wave', strokeWidth: 2, opacity: 0.85, blendMode: 'screen' },
        layer2: { enabled: true, type: 'particles', count: 55, scale: 0.7, scaleVar: 0.5, speed: 0.6, motion: 'float', opacity: 0.6, blendMode: 'lighter' },
        typography: { title: 'DEPLOYING SOON', eyebrow: 'TASK FORCE 141 // CLASSIFIED BRIEFING', subtitle: 'STANDBY FOR INSERTION • COMMS ONLINE', fontFamily: 'Black Ops One', secondaryFont: 'JetBrains Mono', size: 162, scaleX: 1.0, scaleY: 1.08, letterSpacing: 10, fillMode: 'solid', textColor: '#E6F9EE', shadowType: 'neon', shadowDepth: 18, shadowColor: '#4ADE80', backing: 'tactical', backingColor: 'rgba(10, 22, 16, 0.72)', animation: 'typewriter', animSpeed: 0.85, animAmount: 0.5 },
        standby: { badgeEnabled: true, badgeText: 'TF141', badgeStyle: 'hex', badgePosition: 'top-right', statusEnabled: true, statusText: 'SAT-LINK ACTIVE // STANDBY', countdownEnabled: true, countdownStyle: 'tactical', countdownPosition: 'bottom-left', tickerEnabled: true, tickerText: 'OBJECTIVE: STREAM START  //  UAV ONLINE  //  SQUAD READY  //  ENCRYPTION VERIFIED  //', hudOverlay: 'tactical', hudOpacity: 0.9 },
        fx: { grainAmount: 0.28, scanlinesAmount: 0.35, scanlinesDensity: 3, chromaticAmount: 0.16, glitchAmount: 0.15, vignetteAmount: 0.48, vignetteColor: '#020503', contrast: 1.12, saturation: 1.0 }
      }
    },
    {
      id: 'apex-legends',
      name: 'Apex Legends Arena',
      category: 'Shooters',
      tag: 'HOLO HEX',
      description: 'Holographic hex shields, clean broadcast slices, and championship crimson accents.',
      patch: {
        meta: { presetId: 'apex-legends', name: 'Apex Legends Arena', fpsLimit: 60, speedGlobal: 1.05, seed: 2019 },
        palette: { bg: '#101216', bg2: '#1C2029', colors: ['#DA292A', '#FFFFFF', '#38BDF8', '#F97316', '#94A3B8'], text: '#FFFFFF', accent: '#DA292A' },
        background: { mode: 'split', angle: 118, animate: true, speed: 0.6, intensity: 0.7 },
        layer1: { enabled: true, type: 'hexgrid', count: 16, scale: 1.1, scaleVar: 0.4, speed: 0.85, motion: 'pulse', strokeWidth: 3, opacity: 0.88, blendMode: 'screen' },
        layer2: { enabled: true, type: 'slashes', count: 12, scale: 1.15, scaleVar: 0.4, speed: 1.1, motion: 'flow-x', opacity: 0.65, blendMode: 'lighter' },
        typography: { title: 'APEX ARENA', eyebrow: 'CHAMPION SQUAD // DROPPING SOON', subtitle: 'OUTLANDS BROADCAST FEED', fontFamily: 'Chakra Petch', secondaryFont: 'Rajdhani', size: 205, scaleX: 1.04, scaleY: 1.05, letterSpacing: 12, skewX: -8, fillMode: 'solid', textColor: '#FFFFFF', shadowType: 'hard', shadowDepth: 10, shadowColor: '#DA292A', backing: 'ribbon', backingColor: '#DA292A', animation: 'slice', animSpeed: 1.0, animAmount: 0.5 },
        standby: { badgeEnabled: true, badgeText: 'APEX', badgeStyle: 'hex', badgePosition: 'bottom-right', statusEnabled: true, statusText: 'DROPSHIP READY • STANDBY', countdownEnabled: true, countdownStyle: 'tactical', countdownPosition: 'bottom-left', hudOverlay: 'tactical', hudOpacity: 0.82 },
        fx: { grainAmount: 0.16, chromaticAmount: 0.18, scanlinesAmount: 0.18, vignetteAmount: 0.36, vignetteColor: '#050608', contrast: 1.1, saturation: 1.1 }
      }
    },
    {
      id: 'battlefield',
      name: 'Battlefield Frostbite',
      category: 'Shooters',
      tag: 'TEAL & ORANGE',
      description: 'Anamorphic light blades, storm embers, RGB glitch bursts, and cinematic atmosphere.',
      patch: {
        meta: { presetId: 'battlefield', name: 'Battlefield Frostbite', fpsLimit: 60, speedGlobal: 0.95, seed: 2042 },
        palette: { bg: '#07131B', bg2: '#102A3A', colors: ['#00D2FF', '#FF6A00', '#FF9E2C', '#1E6F9F', '#E0F7FF'], text: '#F0FAFF', accent: '#FF6A00' },
        background: { mode: 'linear', angle: 145, animate: true, speed: 0.5, intensity: 0.85 },
        layer1: { enabled: true, type: 'light-blades', count: 14, scale: 1.35, scaleVar: 0.5, speed: 0.85, motion: 'flow-x', softness: 0.45, opacity: 0.92, blendMode: 'lighter' },
        layer2: { enabled: true, type: 'particles', count: 90, scale: 0.9, scaleVar: 0.6, speed: 1.35, motion: 'flow-x', opacity: 0.85, blendMode: 'lighter' },
        typography: { title: 'BATTLEFIELD', eyebrow: 'ALL-OUT WARFARE // STANDBY', subtitle: 'SERVER LOADING • SQUAD DEPLOYING', fontFamily: 'Teko', secondaryFont: 'Rajdhani', size: 295, scaleX: 1.05, scaleY: 1.05, letterSpacing: 18, fillMode: 'solid', textColor: '#F0FAFF', shadowType: 'neon', shadowDepth: 26, shadowColor: '#00D2FF', animation: 'glitch', animSpeed: 0.9, animAmount: 0.55 },
        standby: { badgeEnabled: true, badgeText: 'BF', badgeStyle: 'raw', badgePosition: 'bottom-right', statusEnabled: true, statusText: 'CONQUEST • GOING LIVE SOON', countdownEnabled: true, countdownStyle: 'minimal', countdownPosition: 'bottom-left', hudOverlay: 'cinema', hudOpacity: 0.9 },
        fx: { grainAmount: 0.28, chromaticAmount: 0.45, glitchAmount: 0.42, glitchFreq: 0.45, scanlinesAmount: 0.22, dustAmount: 0.22, vignetteAmount: 0.5, vignetteColor: '#02080D', contrast: 1.18, saturation: 1.15 }
      }
    },
    {
      id: 'the-finals',
      name: 'The Finals Gameshow',
      category: 'Shooters',
      tag: 'CASH OUT SHOW',
      description: 'Gameshow crimson, floating gold voxels, virtual arena energy, and brutalist display type.',
      patch: {
        meta: { presetId: 'the-finals', name: 'The Finals Gameshow', fpsLimit: 60, speedGlobal: 1.2, seed: 10000 },
        palette: { bg: '#D21F3C', bg2: '#9E1129', colors: ['#FFD60A', '#FFFFFF', '#111111', '#FF4D6D', '#FFE866'], text: '#FFFFFF', accent: '#FFD60A' },
        background: { mode: 'stripes', angle: 120, animate: true, speed: 0.9, intensity: 0.55, gridScale: 70 },
        layer1: { enabled: true, type: 'voxels', count: 24, scale: 1.15, scaleVar: 0.55, speed: 1.1, motion: 'bounce', strokeWidth: 3, opacity: 0.95, blendMode: 'source-over' },
        layer2: { enabled: true, type: 'bauhaus', count: 14, scale: 1.0, scaleVar: 0.5, speed: 0.85, motion: 'flow-x', opacity: 0.55, blendMode: 'overlay' },
        typography: { title: 'THE FINALS', eyebrow: 'CAN YOU REACH THE TOP? // LIVE SHOW', subtitle: 'CONTESTANTS ENTERING THE ARENA', fontFamily: 'Archivo Black', secondaryFont: 'Space Grotesk', size: 215, scaleX: 0.95, scaleY: 1.15, letterSpacing: 4, skewX: -8, fillMode: 'solid', textColor: '#FFFFFF', shadowType: 'hard', shadowDepth: 16, shadowColor: '#111111', backing: 'ribbon', backingColor: '#111111', animation: 'slice', animSpeed: 1.15, animAmount: 0.55 },
        standby: { badgeEnabled: true, badgeText: 'TF', badgeStyle: 'solid-pill', badgePosition: 'top-right', statusEnabled: true, statusText: 'CASHOUT READY // SPONSOR FEED', countdownEnabled: true, countdownStyle: 'pill', countdownPosition: 'bottom-left', tickerEnabled: true, tickerText: 'OSPZE • HOLTOW • ISEUL-T • VAIIYA • ENGAIMO • THE WORLD IS WATCHING •', hudOverlay: 'finals', hudOpacity: 0.95 },
        fx: { grainAmount: 0.16, chromaticAmount: 0.18, glitchAmount: 0.16, vignetteAmount: 0.25, vignetteColor: '#4A0410', contrast: 1.12, saturation: 1.18 }
      }
    },
    {
      id: 'gta-vice',
      name: 'GTA Vice City 80s',
      category: 'GTA',
      tag: 'MIAMI NEON',
      description: 'Synthwave horizon grid, segmented sunset, Miami neon pink/cyan, and 80s VHS tape.',
      patch: {
        meta: { presetId: 'gta-vice', name: 'GTA Vice City 80s', fpsLimit: 60, speedGlobal: 0.9, seed: 1986 },
        palette: { bg: '#120524', bg2: '#3B0A59', colors: ['#FF47B8', '#00F0FF', '#FF9E00', '#9D4EDD', '#FFE66D'], text: '#FF70D9', accent: '#00F0FF' },
        background: { mode: 'horizon', angle: 0, animate: true, speed: 0.75, intensity: 0.9, gridScale: 54 },
        layer1: { enabled: true, type: 'synth-sun', count: 6, scale: 1.35, scaleVar: 0.3, speed: 0.6, motion: 'pulse', softness: 0.22, opacity: 0.96, blendMode: 'source-over' },
        layer2: { enabled: true, type: 'riso-orbs', count: 8, scale: 0.95, scaleVar: 0.5, speed: 0.55, motion: 'float', softness: 0.45, stipple: 0.3, opacity: 0.5, blendMode: 'screen' },
        typography: { title: 'Vice City', eyebrow: 'WELCOME TO THE 80s', subtitle: 'OCEAN BEACH FM • STARTING SOON', fontFamily: 'Pacifico', secondaryFont: 'Monoton', size: 250, scaleX: 1.0, scaleY: 1.05, letterSpacing: 4, rotation: -4, fillMode: 'gradient', textColor: '#FF70D9', textColor2: '#00F0FF', strokeWidth: 6, strokeColor: '#FFFFFF', shadowType: 'neon', shadowDepth: 34, shadowColor: '#FF00A8', animation: 'breathe', animSpeed: 0.8, animAmount: 0.4 },
        standby: { badgeEnabled: true, badgeText: 'VC', badgeStyle: 'outline-bubble', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'lcd', countdownPosition: 'bottom-left', hudOverlay: 'vhs', hudOpacity: 0.85 },
        fx: { grainAmount: 0.26, scanlinesAmount: 0.42, scanlinesDensity: 3, chromaticAmount: 0.34, vhsWobble: 0.32, vignetteAmount: 0.38, vignetteColor: '#0A0216', contrast: 1.1, saturation: 1.24 }
      }
    },
    {
      id: 'gta-san-andreas',
      name: 'GTA San Andreas',
      category: 'GTA',
      tag: 'WEST COAST',
      description: 'Golden West Coast sunset, classic gothic lettering, Grove green, and comic panels.',
      patch: {
        meta: { presetId: 'gta-san-andreas', name: 'GTA San Andreas', fpsLimit: 30, speedGlobal: 0.85, seed: 1992 },
        palette: { bg: '#16110A', bg2: '#332310', colors: ['#2EC44D', '#F4A226', '#E76F51', '#E9C46A', '#F7EDE2'], text: '#FFF8E7', accent: '#2EC44D' },
        background: { mode: 'linear', angle: 165, animate: true, speed: 0.4, intensity: 0.85 },
        layer1: { enabled: true, type: 'comic-panels', count: 10, scale: 1.25, scaleVar: 0.4, speed: 0.55, motion: 'float', strokeWidth: 7, opacity: 0.85, blendMode: 'source-over' },
        layer2: { enabled: true, type: 'riso-orbs', count: 6, scale: 1.3, scaleVar: 0.4, speed: 0.45, motion: 'float', softness: 0.5, stipple: 0.55, opacity: 0.45, blendMode: 'screen' },
        typography: { title: 'San Andreas', eyebrow: 'GROVE STREET • HOME', subtitle: 'AH SHIT, HERE WE GO AGAIN... LIVE SOON', fontFamily: 'UnifrakturMaguntia', secondaryFont: 'Bebas Neue', size: 245, scaleX: 1.0, scaleY: 1.08, letterSpacing: 4, uppercase: false, fillMode: 'solid', textColor: '#FFF8E7', strokeWidth: 11, strokeColor: '#0A0805', shadowType: 'hard', shadowDepth: 14, shadowColor: '#000000', animation: 'breathe', animSpeed: 0.65, animAmount: 0.3 },
        standby: { badgeEnabled: true, badgeText: 'GSF', badgeStyle: 'stamp', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'minimal', countdownPosition: 'bottom-left', hudOverlay: 'gta-wanted', hudOpacity: 0.9 },
        fx: { grainAmount: 0.36, grainSize: 2, dustAmount: 0.22, vignetteAmount: 0.46, vignetteColor: '#0E0903', contrast: 1.12, saturation: 1.15 }
      }
    },
    {
      id: 'gta-iv',
      name: 'GTA IV Liberty Noir',
      category: 'GTA',
      tag: 'GRITTY NOIR',
      description: 'Gritty desaturated urban collage, atmospheric light beams, amber and slate noir tones.',
      patch: {
        meta: { presetId: 'gta-iv', name: 'GTA IV Liberty Noir', fpsLimit: 24, speedGlobal: 0.75, seed: 2008 },
        palette: { bg: '#101215', bg2: '#23282E', colors: ['#D4A359', '#8B95A1', '#E5E7EB', '#4B5563', '#B45309'], text: '#F3F4F6', accent: '#D4A359' },
        background: { mode: 'radial', angle: 180, animate: true, speed: 0.3, intensity: 0.8 },
        layer1: { enabled: true, type: 'comic-panels', count: 12, scale: 1.2, scaleVar: 0.45, speed: 0.45, motion: 'flow-x', strokeWidth: 6, opacity: 0.78, blendMode: 'source-over' },
        layer2: { enabled: true, type: 'light-blades', count: 10, scale: 1.2, scaleVar: 0.4, speed: 0.6, motion: 'flow-x', softness: 0.55, opacity: 0.42, blendMode: 'screen' },
        typography: { title: 'LIBERTY CITY', eyebrow: 'WELCOME TO THE AMERICAN DREAM', subtitle: 'STANDBY • BROADCAST INITIALIZING', fontFamily: 'Oswald', secondaryFont: 'Playfair Display', size: 225, scaleX: 0.92, scaleY: 1.15, letterSpacing: 14, fillMode: 'solid', textColor: '#F3F4F6', strokeWidth: 6, strokeColor: '#090B0D', shadowType: 'hard', shadowDepth: 12, shadowColor: '#D4A359', animation: 'tilt', animSpeed: 0.6, animAmount: 0.35 },
        standby: { badgeEnabled: true, badgeText: 'LC', badgeStyle: 'raw', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'minimal', countdownPosition: 'bottom-left', hudOverlay: 'cinema', hudOpacity: 0.92 },
        fx: { grainAmount: 0.45, grainSize: 2, grainFps: 16, dustAmount: 0.38, vignetteAmount: 0.55, vignetteColor: '#000000', contrast: 1.18, saturation: 0.72 }
      }
    },
    {
      id: 'gta-v',
      name: 'GTA V Los Santos',
      category: 'GTA',
      tag: 'HEIST POP-ART',
      description: 'High-contrast heist pop-art vector blocks, cash green, and California sky blue.',
      patch: {
        meta: { presetId: 'gta-v', name: 'GTA V Los Santos', fpsLimit: 60, speedGlobal: 0.95, seed: 2013 },
        palette: { bg: '#0F172A', bg2: '#1E293B', colors: ['#22C55E', '#38BDF8', '#FB7185', '#FACC15', '#F8FAFC'], text: '#FFFFFF', accent: '#22C55E' },
        background: { mode: 'split', angle: 130, animate: true, speed: 0.5, intensity: 0.78 },
        layer1: { enabled: true, type: 'comic-panels', count: 12, scale: 1.25, scaleVar: 0.45, speed: 0.7, motion: 'float', strokeWidth: 8, opacity: 0.92, blendMode: 'source-over' },
        layer2: { enabled: true, type: 'particles', count: 45, scale: 1.0, scaleVar: 0.5, speed: 0.7, motion: 'rise', opacity: 0.6, blendMode: 'screen' },
        typography: { title: 'LOS SANTOS', eyebrow: 'HEIST SETUP // LOBBY OPEN', subtitle: 'LOADING ONLINE SESSION...', fontFamily: 'Anton', secondaryFont: 'Montserrat', size: 255, scaleX: 1.0, scaleY: 1.08, letterSpacing: 6, fillMode: 'solid', textColor: '#FFFFFF', strokeWidth: 10, strokeColor: '#000000', shadowType: 'hard', shadowDepth: 16, shadowColor: '#22C55E', backing: 'tape', backingColor: '#000000', animation: 'breathe', animSpeed: 0.85, animAmount: 0.35 },
        standby: { badgeEnabled: true, badgeText: 'V', badgeStyle: 'stamp', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'pill', countdownPosition: 'bottom-left', hudOverlay: 'gta-wanted', hudOpacity: 0.9 },
        fx: { grainAmount: 0.18, halftoneAmount: 0.16, halftoneSize: 9, vignetteAmount: 0.3, vignetteColor: '#020617', contrast: 1.12, saturation: 1.18 }
      }
    },
    {
      id: 'gta-vi',
      name: 'GTA VI Leonida',
      category: 'GTA',
      tag: 'VICE SUNSET',
      description: 'Hyper-saturated tropical sunset with textured orbs, neon magenta, and turquoise glow.',
      patch: {
        meta: { presetId: 'gta-vi', name: 'GTA VI Leonida', fpsLimit: 60, speedGlobal: 0.85, seed: 2026 },
        palette: { bg: '#230C33', bg2: '#6B1D5C', colors: ['#FF5E9C', '#FF9F43', '#2DE2E6', '#A55EEA', '#FFF275'], text: '#FFF9F0', accent: '#2DE2E6' },
        background: { mode: 'mesh', angle: 145, animate: true, speed: 0.65, intensity: 0.88 },
        layer1: { enabled: true, type: 'riso-orbs', count: 9, scale: 1.35, scaleVar: 0.5, speed: 0.6, motion: 'float', softness: 0.38, stipple: 0.68, opacity: 0.9, blendMode: 'screen' },
        layer2: { enabled: true, type: 'metaballs', count: 5, scale: 1.4, scaleVar: 0.4, speed: 0.45, motion: 'wave', softness: 0.55, stipple: 0.5, opacity: 0.55, blendMode: 'lighter' },
        typography: { title: 'LEONIDA', eyebrow: 'WELCOME BACK TO VICE', subtitle: 'STREAM STARTING • STAY TUNED', fontFamily: 'Big Shoulders Display', secondaryFont: 'Yellowtail', size: 320, scaleX: 1.0, scaleY: 1.12, letterSpacing: 14, fillMode: 'gradient', textColor: '#FFF9F0', textColor2: '#FF9F43', strokeWidth: 4, strokeColor: '#230C33', shadowType: 'neon', shadowDepth: 28, shadowColor: '#FF5E9C', animation: 'breathe', animSpeed: 0.7, animAmount: 0.32 },
        standby: { badgeEnabled: true, badgeText: 'VI', badgeStyle: 'outline-bubble', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'minimal', countdownPosition: 'bottom-left', hudOverlay: 'none' },
        fx: { grainAmount: 0.34, grainSize: 2, grainFps: 18, chromaticAmount: 0.16, vignetteAmount: 0.28, vignetteColor: '#12031E', contrast: 1.1, saturation: 1.24 }
      }
    },
    {
      id: 'persona',
      name: 'Persona Phantom',
      category: 'Aesthetic',
      tag: 'SHIBUYA CUTOUT',
      description: 'High-contrast crimson, jet black, and white diagonal cutouts with rebel stars.',
      patch: {
        meta: { presetId: 'persona', name: 'Persona Phantom', fpsLimit: 30, speedGlobal: 1.2, seed: 555 },
        palette: { bg: '#D90429', bg2: '#9B041E', colors: ['#0B090A', '#FFFFFF', '#EF233C', '#FFD166', '#161A1D'], text: '#FFFFFF', accent: '#0B090A' },
        background: { mode: 'sunburst', angle: 12, animate: true, speed: 0.8, intensity: 0.65, gridScale: 18 },
        layer1: { enabled: true, type: 'punk-cutouts', count: 20, scale: 1.25, scaleVar: 0.55, speed: 1.05, motion: 'orbit', strokeWidth: 5, opacity: 0.95, blendMode: 'source-over' },
        layer2: { enabled: true, type: 'comic-panels', count: 8, scale: 1.2, scaleVar: 0.4, speed: 0.8, motion: 'bounce', strokeWidth: 8, opacity: 0.85, blendMode: 'source-over' },
        typography: { title: 'TAKE YOUR TIME', eyebrow: 'PHANTOM BROADCAST', subtitle: 'SHOWTIME STARTS IN A MOMENT', fontFamily: 'Archivo Black', secondaryFont: 'Bebas Neue', size: 172, scaleX: 0.94, scaleY: 1.18, letterSpacing: 2, skewX: -12, rotation: -5, fillMode: 'solid', textColor: '#FFFFFF', strokeWidth: 9, strokeColor: '#0B090A', shadowType: 'hard', shadowDepth: 18, shadowColor: '#0B090A', backing: 'ribbon', backingColor: '#0B090A', animation: 'stutter', animSpeed: 1.0, animAmount: 0.55 },
        standby: { badgeEnabled: true, badgeText: 'P5', badgeStyle: 'stamp', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'pill', countdownPosition: 'top-left', hudOverlay: 'zine', hudOpacity: 0.85 },
        fx: { grainAmount: 0.25, halftoneAmount: 0.28, halftoneSize: 8, vignetteAmount: 0.25, vignetteColor: '#3D000A', contrast: 1.2, saturation: 1.15 }
      }
    },
    {
      id: 'cyberpunk',
      name: 'Cyberpunk Netrunner',
      category: 'Aesthetic',
      tag: 'NIGHT CITY 2077',
      description: 'Cyber yellow, netrunner glitch slices, holographic hex grids, and tactical telemetry.',
      patch: {
        meta: { presetId: 'cyberpunk', name: 'Cyberpunk Netrunner', fpsLimit: 60, speedGlobal: 1.15, seed: 2077 },
        palette: { bg: '#0B0A10', bg2: '#1A1606', colors: ['#FCEE0A', '#00F0FF', '#FF003C', '#9D4EDD', '#FFFFFF'], text: '#FCEE0A', accent: '#00F0FF' },
        background: { mode: 'grid', angle: 0, animate: true, speed: 0.9, intensity: 0.75, gridScale: 44 },
        layer1: { enabled: true, type: 'hexgrid', count: 18, scale: 1.15, scaleVar: 0.45, speed: 1.0, motion: 'wave', strokeWidth: 2, opacity: 0.85, blendMode: 'lighter' },
        layer2: { enabled: true, type: 'electric', count: 8, scale: 1.1, scaleVar: 0.4, speed: 1.25, motion: 'chaos', opacity: 0.7, blendMode: 'screen' },
        typography: { title: 'WAKE UP SAMURAI', eyebrow: 'NETWATCH // BREACH PROTOCOL', subtitle: 'NEURAL STREAM CONNECTING...', fontFamily: 'Orbitron', secondaryFont: 'JetBrains Mono', size: 145, scaleX: 1.0, scaleY: 1.12, letterSpacing: 10, skewX: -8, fillMode: 'solid', textColor: '#FCEE0A', strokeWidth: 4, strokeColor: '#000000', shadowType: 'hard', shadowDepth: 10, shadowColor: '#00F0FF', backing: 'tactical', backingColor: 'rgba(10,10,16,0.78)', animation: 'glitch', animSpeed: 1.2, animAmount: 0.65 },
        standby: { badgeEnabled: true, badgeText: '2077', badgeStyle: 'hex', badgePosition: 'bottom-right', statusEnabled: true, statusText: 'JACKED IN // STANDBY', countdownEnabled: true, countdownStyle: 'lcd', countdownPosition: 'bottom-left', tickerEnabled: true, tickerText: 'BREACH PROTOCOL 0x9F  //  NIGHT CITY LIVE FEED  //  CORPO SIGNAL BYPASSED  //', hudOverlay: 'tactical', hudOpacity: 0.9 },
        fx: { grainAmount: 0.24, chromaticAmount: 0.5, glitchAmount: 0.45, glitchFreq: 0.55, scanlinesAmount: 0.42, scanlinesDensity: 3, vignetteAmount: 0.4, vignetteColor: '#000000', contrast: 1.18, saturation: 1.22 }
      }
    },
    {
      id: 'anime-mecha',
      name: 'Anime Mecha Title',
      category: 'Aesthetic',
      tag: 'EPISODE CARD',
      description: 'Dramatic mecha episode title card with monumental serif type and precision geometry.',
      patch: {
        meta: { presetId: 'anime-mecha', name: 'Anime Mecha Title', fpsLimit: 24, speedGlobal: 0.9, seed: 1995 },
        palette: { bg: '#08080A', bg2: '#160709', colors: ['#E60012', '#FF6B00', '#FFFFFF', '#7209B7', '#00F5D4'], text: '#FFFFFF', accent: '#E60012' },
        background: { mode: 'stripes', angle: 45, animate: true, speed: 0.4, intensity: 0.32, gridScale: 90 },
        layer1: { enabled: true, type: 'hexgrid', count: 14, scale: 1.3, scaleVar: 0.35, speed: 0.7, motion: 'pulse', strokeWidth: 3, opacity: 0.72, blendMode: 'lighter' },
        layer2: { enabled: true, type: 'slashes', count: 10, scale: 1.2, scaleVar: 0.4, speed: 0.85, motion: 'flow-x', opacity: 0.55, blendMode: 'screen' },
        typography: { title: 'EPISODE: 01\nSTANDBY', eyebrow: 'MAGI SYSTEM // ALERT', subtitle: 'SYNCHRONIZATION RATIO 99.8%', fontFamily: 'Playfair Display', secondaryFont: 'JetBrains Mono', size: 175, scaleX: 0.82, scaleY: 1.25, letterSpacing: 4, lineHeight: 0.95, fillMode: 'solid', textColor: '#FFFFFF', shadowType: 'hard', shadowDepth: 8, shadowColor: '#E60012', animation: 'slice', animSpeed: 0.85, animAmount: 0.4 },
        standby: { badgeEnabled: true, badgeText: '01', badgeStyle: 'raw', badgePosition: 'top-right', statusEnabled: true, statusText: 'EMERGENCY // STREAM LAUNCH', countdownEnabled: true, countdownStyle: 'lcd', countdownPosition: 'bottom-right', hudOverlay: 'viewfinder', hudOpacity: 0.92 },
        fx: { grainAmount: 0.34, grainSize: 2, grainFps: 14, scanlinesAmount: 0.25, chromaticAmount: 0.22, vignetteAmount: 0.42, vignetteColor: '#000000', contrast: 1.22, saturation: 1.1 }
      }
    },
    {
      id: 'lofi-chill',
      name: 'Lo-Fi Midnight Café',
      category: 'Aesthetic',
      tag: 'CHILL BOKEH',
      description: 'Soft midnight glow, pastel bokeh orbs, drifting particles, and warm lo-fi calm.',
      patch: {
        meta: { presetId: 'lofi-chill', name: 'Lo-Fi Midnight Café', fpsLimit: 30, speedGlobal: 0.65, seed: 404 },
        palette: { bg: '#1A1626', bg2: '#2B223C', colors: ['#F4A896', '#95D5B2', '#FFD166', '#B8B8FF', '#F8EDEB'], text: '#FFF4EC', accent: '#F4A896' },
        background: { mode: 'mesh', angle: 120, animate: true, speed: 0.35, intensity: 0.65 },
        layer1: { enabled: true, type: 'riso-orbs', count: 12, scale: 1.05, scaleVar: 0.65, speed: 0.45, motion: 'float', softness: 0.6, stipple: 0.45, opacity: 0.72, blendMode: 'screen' },
        layer2: { enabled: true, type: 'particles', count: 55, scale: 0.8, scaleVar: 0.6, speed: 0.45, motion: 'rise', opacity: 0.65, blendMode: 'screen' },
        typography: { title: 'Starting Soon', eyebrow: 'CHILL BEATS & GOOD VIBES', subtitle: 'grab a coffee — we are starting shortly', fontFamily: 'Playfair Display', secondaryFont: 'Space Grotesk', size: 210, scaleX: 1.0, scaleY: 1.0, letterSpacing: 3, uppercase: false, fillMode: 'solid', textColor: '#FFF4EC', shadowType: 'soft', shadowDepth: 24, shadowColor: 'rgba(244, 168, 150, 0.35)', animation: 'breathe', animSpeed: 0.5, animAmount: 0.25 },
        standby: { badgeEnabled: true, badgeText: 'LOFI', badgeStyle: 'outline-bubble', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'minimal', countdownPosition: 'bottom-left', hudOverlay: 'cinema', hudOpacity: 0.65 },
        fx: { grainAmount: 0.32, grainSize: 2, grainFps: 12, dustAmount: 0.25, vignetteAmount: 0.38, vignetteColor: '#0D0916', contrast: 1.02, saturation: 1.04 }
      }
    },
    {
      id: 'swiss-broadcast',
      name: 'Swiss Bauhaus Studio',
      category: 'Editorial / Culture',
      tag: 'MINIMAL GRID',
      description: 'Swiss editorial design on ivory paper, pure Bauhaus geometry, and typographic precision.',
      patch: {
        meta: { presetId: 'swiss-broadcast', name: 'Swiss Bauhaus Studio', fpsLimit: 60, speedGlobal: 0.85, seed: 1925 },
        palette: { bg: '#F4F1EA', bg2: '#E7E2D5', colors: ['#E63946', '#1D3557', '#FFB703', '#111111', '#457B9D'], text: '#111111', accent: '#E63946' },
        background: { mode: 'grid', angle: 0, animate: false, speed: 0.2, intensity: 0.3, gridScale: 80 },
        layer1: { enabled: true, type: 'bauhaus', count: 16, scale: 1.25, scaleVar: 0.5, speed: 0.65, motion: 'orbit', softness: 0.0, stipple: 0.15, strokeWidth: 4, opacity: 0.92, blendMode: 'multiply' },
        layer2: { enabled: false, type: 'riso-orbs', count: 4, scale: 1.0, opacity: 0.4 },
        typography: { title: 'STARTING SOON', eyebrow: 'STUDIO BROADCAST • 01', subtitle: 'DESIGN • CULTURE • LIVE', fontFamily: 'Space Grotesk', secondaryFont: 'JetBrains Mono', size: 178, scaleX: 0.96, scaleY: 1.0, letterSpacing: -4, fillMode: 'solid', textColor: '#111111', shadowType: 'none', animation: 'wave', animSpeed: 0.7, animAmount: 0.25 },
        standby: { badgeEnabled: true, badgeText: 'CH01', badgeStyle: 'solid-pill', badgePosition: 'top-right', countdownEnabled: true, countdownStyle: 'minimal', countdownPosition: 'bottom-left', hudOverlay: 'swiss', hudOpacity: 0.85 },
        fx: { grainAmount: 0.22, grainSize: 1, grainFps: 12, vignetteAmount: 0.08, vignetteColor: '#8B7D6B', contrast: 1.05, saturation: 1.0 }
      }
    },

    // ---- CROMO, LIQUID GLASS & ARTISTAS DIGITALES ----
    {
      id: 'glass-star-entity',
      name: 'Glass Star Entity',
      category: 'Chrome & Digital Art',
      tag: 'LIQUID GLASS',
      description: 'Hyper-polished liquid glass star over dark mercury waves with technical blueprint HUD.',
      patch: {
        meta: { presetId: 'glass-star-entity', name: 'Glass Star Entity', fpsLimit: 60, speedGlobal: 0.85, seed: 909 },
        palette: { bg: '#030408', bg2: '#0B101D', colors: ['#FFFFFF', '#CBD5E1', '#C4B5FD', '#38BDF8', '#334155'], text: '#F8FAFC', accent: '#E2E8F0' },
        background: { mode: 'mercury-waves', angle: 120, animate: true, speed: 0.65, intensity: 0.92, gridScale: 52 },
        layer1: { enabled: true, type: 'glass-stars', count: 5, scale: 1.48, scaleVar: 0.55, speed: 0.55, motion: 'float', softness: 0.15, stipple: 0.0, strokeWidth: 2, opacity: 0.98, blendMode: 'screen' },
        layer2: { enabled: true, type: 'liquid-mercury', count: 8, scale: 1.5, scaleVar: 0.45, speed: 0.5, motion: 'orbit', softness: 0.35, opacity: 0.72, blendMode: 'lighter' },
        typography: { title: 'GLASS STAR', eyebrow: 'ENTITY 001 // LIQUID CHROME', subtitle: 'REFRACTIVE STANDBY STREAM', fontFamily: 'Major Mono Display', secondaryFont: 'JetBrains Mono', size: 165, scaleX: 1.06, scaleY: 1.08, letterSpacing: 14, fillMode: 'chrome-liquid', textColor: '#FFFFFF', textColor2: '#94A3B8', strokeWidth: 2, strokeColor: '#FFFFFF', shadowType: 'neon', shadowDepth: 26, shadowColor: '#93C5FD', animation: 'breathe', animSpeed: 0.65, animAmount: 0.28, chromeGlints: 0.85 },
        standby: { badgeEnabled: true, badgeText: '✦', badgeStyle: 'raw', badgePosition: 'top-right', countdownEnabled: true, countdownStyle: 'minimal', countdownPosition: 'bottom-center', hudOverlay: 'glass-spec', hudOpacity: 0.9 },
        fx: { grainAmount: 0.14, chromaticAmount: 0.3, bloomAmount: 0.62, vignetteAmount: 0.42, vignetteColor: '#000000', contrast: 1.18, saturation: 1.08 }
      }
    },
    {
      id: 'goat-chrome',
      name: 'GOAT Amethyst Chrome',
      category: 'Chrome & Digital Art',
      tag: 'VIOLET METAL',
      description: 'Beveled gothic-metal lettering in liquid amethyst chrome with diamond star glints.',
      patch: {
        meta: { presetId: 'goat-chrome', name: 'GOAT Amethyst Chrome', fpsLimit: 60, speedGlobal: 0.9, seed: 777 },
        palette: { bg: '#040108', bg2: '#160529', colors: ['#D8B4FE', '#F0ABFC', '#9333EA', '#FFFFFF', '#581C87'], text: '#F5D0FE', accent: '#E879F9' },
        background: { mode: 'radial', angle: 90, animate: true, speed: 0.45, intensity: 0.75 },
        layer1: { enabled: true, type: 'cyber-sigils', count: 5, scale: 1.38, scaleVar: 0.35, speed: 0.6, motion: 'pulse', strokeWidth: 3, opacity: 0.72, blendMode: 'screen' },
        layer2: { enabled: true, type: 'glass-stars', count: 7, scale: 0.7, scaleVar: 0.6, speed: 0.55, motion: 'float', opacity: 0.65, blendMode: 'lighter' },
        typography: { title: 'GOAT', eyebrow: 'CHROMATIC EDITION', subtitle: 'STARTING SOON', fontFamily: 'Metal Mania', secondaryFont: 'Space Grotesk', size: 330, scaleX: 1.08, scaleY: 1.12, letterSpacing: 12, skewX: -8, fillMode: 'chrome-violet', textColor: '#F5D0FE', textColor2: '#9333EA', strokeWidth: 5, strokeColor: '#1E0538', shadowType: 'neon', shadowDepth: 34, shadowColor: '#A855F7', animation: 'breathe', animSpeed: 0.75, animAmount: 0.32, chromeGlints: 1.0 },
        standby: { badgeEnabled: true, badgeText: '✦', badgeStyle: 'hex', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'minimal', countdownPosition: 'bottom-left', hudOverlay: 'none' },
        fx: { grainAmount: 0.16, chromaticAmount: 0.24, bloomAmount: 0.72, vignetteAmount: 0.55, vignetteColor: '#020005', contrast: 1.22, saturation: 1.2 }
      }
    },
    {
      id: 'cyber-sigil-chrome',
      name: 'Cyber-Sigil Oil-Slick',
      category: 'Chrome & Digital Art',
      tag: 'HOLO SIGIL',
      description: 'Symmetrical cyber-sigils and iridescent oil-slick chrome over pure obsidian black.',
      patch: {
        meta: { presetId: 'cyber-sigil-chrome', name: 'Cyber-Sigil Oil-Slick', fpsLimit: 60, speedGlobal: 1.0, seed: 666 },
        palette: { bg: '#020204', bg2: '#0A0B14', colors: ['#00F5FF', '#FF38D4', '#8CFF00', '#FFFFFF', '#8B5CF6'], text: '#FFFFFF', accent: '#00F5FF' },
        background: { mode: 'mercury-waves', angle: 90, animate: true, speed: 0.75, intensity: 0.55 },
        layer1: { enabled: true, type: 'cyber-sigils', count: 7, scale: 1.45, scaleVar: 0.4, speed: 0.75, motion: 'pulse', strokeWidth: 4, opacity: 0.95, blendMode: 'lighter' },
        layer2: { enabled: true, type: 'liquid-mercury', count: 6, scale: 1.25, scaleVar: 0.45, speed: 0.6, motion: 'vortex', opacity: 0.48, blendMode: 'screen' },
        typography: { title: 'SIGIL LIVE', eyebrow: 'CHROMATIC METAL // 00', subtitle: 'TRANSMITTING SOON', fontFamily: 'Grenze Gotisch', secondaryFont: 'JetBrains Mono', size: 255, scaleX: 0.9, scaleY: 1.38, letterSpacing: 6, fillMode: 'chrome-oilslick', textColor: '#FFFFFF', textColor2: '#00F5FF', strokeWidth: 4, strokeColor: '#040408', shadowType: 'neon', shadowDepth: 26, shadowColor: '#FF38D4', animation: 'tilt', animSpeed: 0.85, animAmount: 0.35, chromeGlints: 0.92 },
        standby: { badgeEnabled: true, badgeText: 'X', badgeStyle: 'raw', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'lcd', countdownPosition: 'bottom-left', hudOverlay: 'none' },
        fx: { grainAmount: 0.18, chromaticAmount: 0.38, bloomAmount: 0.58, vignetteAmount: 0.5, vignetteColor: '#000000', contrast: 1.24, saturation: 1.28 }
      }
    },
    {
      id: 'deluxe-bubble-chrome',
      name: 'Deluxe Bubble Chrome',
      category: 'Chrome & Digital Art',
      tag: 'GLOSSY Y2K',
      description: 'Glossy bubble chrome lettering in ice cyan and hot magenta with 4-point glints.',
      patch: {
        meta: { presetId: 'deluxe-bubble-chrome', name: 'Deluxe Bubble Chrome', fpsLimit: 60, speedGlobal: 0.9, seed: 2002 },
        palette: { bg: '#0B090C', bg2: '#1F0C1B', colors: ['#FF1E7A', '#7CE8FF', '#FF7AB8', '#FFFFFF', '#A21CAF'], text: '#FFFFFF', accent: '#FF2E88' },
        background: { mode: 'radial', angle: 135, animate: true, speed: 0.5, intensity: 0.72 },
        layer1: { enabled: true, type: 'glass-stars', count: 14, scale: 0.65, scaleVar: 0.65, speed: 0.65, motion: 'float', opacity: 0.88, blendMode: 'screen' },
        layer2: { enabled: true, type: 'riso-orbs', count: 6, scale: 1.15, scaleVar: 0.5, speed: 0.45, motion: 'orbit', softness: 0.55, stipple: 0.28, opacity: 0.42, blendMode: 'screen' },
        typography: { title: 'DELUXE', eyebrow: '★ CHROME EDITION ★', subtitle: 'ONCE SEMPAI • STARTING SOON', fontFamily: 'Modak', secondaryFont: 'Space Grotesk', size: 280, scaleX: 1.05, scaleY: 1.08, letterSpacing: 10, rotation: -4, fillMode: 'chrome-bubble', textColor: '#7CE8FF', textColor2: '#FF1E7A', strokeWidth: 7, strokeColor: '#4A0424', shadowType: 'neon', shadowDepth: 28, shadowColor: '#FF1E7A', animation: 'wave', animSpeed: 0.85, animAmount: 0.42, chromeGlints: 1.0 },
        standby: { badgeEnabled: true, badgeText: 'DLX', badgeStyle: 'outline-bubble', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'minimal', countdownPosition: 'bottom-left', hudOverlay: 'none' },
        fx: { grainAmount: 0.28, grainSize: 2, dustAmount: 0.32, chromaticAmount: 0.2, bloomAmount: 0.6, vignetteAmount: 0.44, vignetteColor: '#050206', contrast: 1.15, saturation: 1.24 }
      }
    },
    {
      id: 'polygon1993-crt',
      name: 'Polygon1993 Analog CRT',
      category: 'Chrome & Digital Art',
      tag: 'VIDEO SYNTH',
      description: 'Analog circuit-bending, CRT video-feedback tunnels, bleeding phosphor, and voltage warp.',
      patch: {
        meta: { presetId: 'polygon1993-crt', name: 'Polygon1993 Analog CRT', fpsLimit: 30, speedGlobal: 1.1, seed: 1993 },
        palette: { bg: '#05040D', bg2: '#17082E', colors: ['#FF007F', '#00F0FF', '#3B82F6', '#CCFF00', '#FFFFFF'], text: '#FFFFFF', accent: '#00F0FF' },
        background: { mode: 'crt-phosphor', angle: 0, animate: true, speed: 1.15, intensity: 0.9, gridScale: 42 },
        layer1: { enabled: true, type: 'crt-feedback', count: 12, scale: 1.32, scaleVar: 0.3, speed: 1.05, motion: 'vortex', strokeWidth: 4, opacity: 0.94, blendMode: 'lighter' },
        layer2: { enabled: true, type: 'acid-ribbons', count: 6, scale: 1.1, scaleVar: 0.4, speed: 1.2, motion: 'wave', strokeWidth: 3, opacity: 0.62, blendMode: 'screen' },
        typography: { title: 'SIGNAL 1993', eyebrow: 'ANALOG FEEDBACK // CH-03', subtitle: 'TUBE WARMING UP • STANDBY', fontFamily: 'Cinzel Decorative', secondaryFont: 'JetBrains Mono', size: 182, scaleX: 1.0, scaleY: 1.12, letterSpacing: 12, fillMode: 'chrome-oilslick', textColor: '#FFFFFF', textColor2: '#00F0FF', strokeWidth: 3, strokeColor: '#0A0218', shadowType: 'neon', shadowDepth: 30, shadowColor: '#FF007F', animation: 'glitch', animSpeed: 1.05, animAmount: 0.5, chromeGlints: 0.45 },
        standby: { badgeEnabled: true, badgeText: 'CRT', badgeStyle: 'hex', badgePosition: 'top-right', statusEnabled: true, statusText: 'ANALOG SYNC LOCK // 59.94HZ', countdownEnabled: true, countdownStyle: 'lcd', countdownPosition: 'bottom-left', hudOverlay: 'crt-synth', hudOpacity: 0.92 },
        fx: { grainAmount: 0.34, grainColored: true, grainFps: 24, chromaticAmount: 0.65, glitchAmount: 0.35, glitchFreq: 0.5, scanlinesAmount: 0.62, scanlinesDensity: 3, vhsWobble: 0.35, signalWarp: 0.55, bloomAmount: 0.52, vignetteAmount: 0.55, vignetteColor: '#020108', contrast: 1.22, saturation: 1.32 }
      }
    },
    {
      id: 'sakoasko-window',
      name: 'SakoAsko Manual Portal',
      category: 'Chrome & Digital Art',
      tag: 'SURREAL DIAGRAM',
      description: 'Clean-line geometric portals, retro instruction diagrams, and saturated editorial tones.',
      patch: {
        meta: { presetId: 'sakoasko-window', name: 'SakoAsko Manual Portal', fpsLimit: 24, speedGlobal: 0.8, seed: 505 },
        palette: { bg: '#F5EFE2', bg2: '#E9DFCB', colors: ['#E63946', '#1D4ED8', '#F59E0B', '#10B981', '#111827'], text: '#111827', accent: '#E63946' },
        background: { mode: 'grid', angle: 0, animate: false, speed: 0.2, intensity: 0.35, gridScale: 64 },
        layer1: { enabled: true, type: 'op-diagrams', count: 14, scale: 1.2, scaleVar: 0.45, speed: 0.65, motion: 'float', strokeWidth: 4, opacity: 0.95, blendMode: 'source-over' },
        layer2: { enabled: true, type: 'bauhaus', count: 10, scale: 0.95, scaleVar: 0.5, speed: 0.45, motion: 'orbit', strokeWidth: 4, opacity: 0.68, blendMode: 'multiply' },
        typography: { title: 'FIG. 01\nPORTAL', eyebrow: 'OBSERVATION MANUAL // PAGE 42', subtitle: 'PLEASE STAND BY • BROADCAST IN PROGRESS', fontFamily: 'Archivo Black', secondaryFont: 'JetBrains Mono', size: 175, scaleX: 0.96, scaleY: 1.06, letterSpacing: 2, lineHeight: 0.95, fillMode: 'solid', textColor: '#111827', strokeWidth: 0, shadowType: 'hard', shadowDepth: 12, shadowColor: '#F59E0B', backing: 'tape', backingColor: '#F5EFE2', animation: 'stutter', animSpeed: 0.6, animAmount: 0.25 },
        standby: { badgeEnabled: true, badgeText: 'FIG.1', badgeStyle: 'stamp', badgePosition: 'top-right', countdownEnabled: true, countdownStyle: 'minimal', countdownPosition: 'bottom-left', hudOverlay: 'swiss', hudOpacity: 0.92 },
        fx: { grainAmount: 0.32, grainSize: 1, grainFps: 12, halftoneAmount: 0.16, halftoneSize: 8, dustAmount: 0.16, vignetteAmount: 0.12, vignetteColor: '#7A6852', contrast: 1.08, saturation: 1.14 }
      }
    },
    {
      id: 'el-stitch-hypno',
      name: 'el_stitch 80s Vector',
      category: 'Chrome & Digital Art',
      tag: 'HYPNO STREET',
      description: 'Hypnotic vector spiral, 80s/90s streetwear horror-sci-fi energy, and crisp acid paint.',
      patch: {
        meta: { presetId: 'el-stitch-hypno', name: 'el_stitch 80s Vector', fpsLimit: 60, speedGlobal: 1.1, seed: 888 },
        palette: { bg: '#0A0910', bg2: '#1D0F2E', colors: ['#A3FF12', '#FF2A85', '#00E5FF', '#FFE600', '#FFFFFF'], text: '#A3FF12', accent: '#FF2A85' },
        background: { mode: 'hypno-warp', angle: 0, animate: true, speed: 0.85, intensity: 0.85, gridScale: 36 },
        layer1: { enabled: true, type: 'op-diagrams', count: 16, scale: 1.15, scaleVar: 0.5, speed: 0.95, motion: 'orbit', strokeWidth: 5, opacity: 0.92, blendMode: 'source-over' },
        layer2: { enabled: true, type: 'punk-cutouts', count: 14, scale: 0.95, scaleVar: 0.55, speed: 1.0, motion: 'vortex', strokeWidth: 4, opacity: 0.8, blendMode: 'screen' },
        typography: { title: 'BIZARRE LIVE', eyebrow: 'VECTOR HORROR CLUB // 1989', subtitle: 'DON\'T TOUCH THAT DIAL • BACK SOON', fontFamily: 'Rubik Wet Paint', secondaryFont: 'Bungee', size: 192, scaleX: 1.0, scaleY: 1.1, letterSpacing: 6, rotation: -3, fillMode: 'gradient', textColor: '#A3FF12', textColor2: '#00E5FF', strokeWidth: 9, strokeColor: '#0A0910', shadowType: 'extrude', shadowDepth: 16, shadowColor: '#FF2A85', animation: 'bounce', animSpeed: 1.05, animAmount: 0.45 },
        standby: { badgeEnabled: true, badgeText: '80S', badgeStyle: 'solid-pill', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'pill', countdownPosition: 'bottom-left', tickerEnabled: true, tickerText: '★ HYPNOTIC STREAM ★ STREETWEAR VECTOR ENERGY ★ STAY TUNED ★', hudOverlay: 'zine', hudOpacity: 0.82 },
        fx: { grainAmount: 0.24, halftoneAmount: 0.22, halftoneSize: 8, chromaticAmount: 0.28, bloomAmount: 0.35, vignetteAmount: 0.34, vignetteColor: '#040208', contrast: 1.16, saturation: 1.24 }
      }
    },
    {
      id: 'micah-shader-morph',
      name: 'Micah Alhadeff Shader',
      category: 'Chrome & Digital Art',
      tag: 'CODE MUTATION',
      description: 'Mutating liquid mercury surfaces, algorithmic shader distortion, and liminal digital art.',
      patch: {
        meta: { presetId: 'micah-shader-morph', name: 'Micah Alhadeff Shader', fpsLimit: 60, speedGlobal: 1.05, seed: 4096 },
        palette: { bg: '#06070C', bg2: '#131626', colors: ['#7DF9FF', '#E879F9', '#C0C8D8', '#38BDF8', '#4F46E5'], text: '#F1F5F9', accent: '#7DF9FF' },
        background: { mode: 'mercury-waves', angle: 45, animate: true, speed: 0.95, intensity: 0.95, gridScale: 44 },
        layer1: { enabled: true, type: 'liquid-mercury', count: 12, scale: 1.45, scaleVar: 0.55, speed: 0.9, motion: 'chaos', strokeWidth: 2, opacity: 0.92, blendMode: 'lighter' },
        layer2: { enabled: true, type: 'pixel-sort', count: 18, scale: 1.2, scaleVar: 0.5, speed: 1.1, motion: 'flow-x', opacity: 0.55, blendMode: 'difference' },
        typography: { title: 'MUTATING\nSYSTEM', eyebrow: 'SHADER PIPELINE // POST-HUMAN', subtitle: 'COMPILING REALITY BUFFER...', fontFamily: 'Syne', secondaryFont: 'JetBrains Mono', size: 175, scaleX: 1.12, scaleY: 0.98, letterSpacing: 10, lineHeight: 0.92, fillMode: 'chrome-oilslick', textColor: '#F1F5F9', textColor2: '#7DF9FF', strokeWidth: 3, strokeColor: '#06070C', shadowType: 'neon', shadowDepth: 22, shadowColor: '#7DF9FF', animation: 'slice', animSpeed: 1.0, animAmount: 0.55, chromeGlints: 0.7 },
        standby: { badgeEnabled: true, badgeText: 'GLB', badgeStyle: 'hex', badgePosition: 'top-right', statusEnabled: true, statusText: 'SHADER KERNEL MUTATING', countdownEnabled: true, countdownStyle: 'lcd', countdownPosition: 'bottom-left', hudOverlay: 'glass-spec', hudOpacity: 0.84 },
        fx: { grainAmount: 0.2, chromaticAmount: 0.48, glitchAmount: 0.32, glitchFreq: 0.45, signalWarp: 0.36, bloomAmount: 0.45, vignetteAmount: 0.38, vignetteColor: '#020308', contrast: 1.18, saturation: 1.22 }
      }
    },
    {
      id: 'trillobyte-decay',
      name: 'Trillobyte Data Decay',
      category: 'Chrome & Digital Art',
      tag: 'PIXEL SORT',
      description: 'Algorithmic pixel-sorting, corrupted memory blocks, underground tech-noir, and live decay.',
      patch: {
        meta: { presetId: 'trillobyte-decay', name: 'Trillobyte Data Decay', fpsLimit: 30, speedGlobal: 1.15, seed: 1337 },
        palette: { bg: '#040608', bg2: '#0A131A', colors: ['#00FF9C', '#00D9FF', '#FF004D', '#E2E8F0', '#7C3AED'], text: '#E2E8F0', accent: '#00FF9C' },
        background: { mode: 'crt-phosphor', angle: 90, animate: true, speed: 0.85, intensity: 0.65, gridScale: 36 },
        layer1: { enabled: true, type: 'pixel-sort', count: 36, scale: 1.3, scaleVar: 0.65, speed: 1.25, motion: 'rise', strokeWidth: 2, opacity: 0.92, blendMode: 'screen' },
        layer2: { enabled: true, type: 'crt-feedback', count: 7, scale: 1.15, scaleVar: 0.4, speed: 0.8, motion: 'pulse', strokeWidth: 2, opacity: 0.55, blendMode: 'lighter' },
        typography: { title: 'DATA_DECAY', eyebrow: 'MEM_ADDR 0x7FF9 // CORRUPTED LOOP', subtitle: 'BUFFER STREAM INITIALIZING...', fontFamily: 'Rubik Glitch', secondaryFont: 'JetBrains Mono', size: 196, scaleX: 1.0, scaleY: 1.14, letterSpacing: 8, fillMode: 'chrome-liquid', textColor: '#E2E8F0', textColor2: '#00FF9C', strokeWidth: 4, strokeColor: '#040608', shadowType: 'hard', shadowDepth: 10, shadowColor: '#FF004D', backing: 'tactical', backingColor: 'rgba(4,8,12,0.82)', animation: 'typewriter', animSpeed: 1.1, animAmount: 0.6, chromeGlints: 0.35 },
        standby: { badgeEnabled: true, badgeText: '0xFF', badgeStyle: 'raw', badgePosition: 'top-right', statusEnabled: true, statusText: 'BITSTREAM ACTIVE // STANDBY', countdownEnabled: true, countdownStyle: 'lcd', countdownPosition: 'bottom-left', tickerEnabled: true, tickerText: 'PIXEL_SORT_ENGINE // MEMORY_BANK_09 // CYBER_UNDERGROUND // LIVE SOON //', hudOverlay: 'crt-synth', hudOpacity: 0.86 },
        fx: { grainAmount: 0.3, chromaticAmount: 0.52, glitchAmount: 0.55, glitchFreq: 0.6, scanlinesAmount: 0.48, scanlinesDensity: 3, signalWarp: 0.32, bloomAmount: 0.35, vignetteAmount: 0.46, vignetteColor: '#000000', contrast: 1.22, saturation: 1.18 }
      }
    },

    // ---- 3D REAL-TIME WEBGL CROMO & FRASES ORBITALES ----
    {
      id: 'nordi-3d-orbit',
      name: '3D Chrome Orbit',
      category: '3D Chrome & Orbits',
      tag: '3D ORBITAL TEXT',
      description: 'Real-time extruded studio chrome 3D text with orbital 3D ribbon sweeping in front and behind.',
      patch: {
        meta: { presetId: 'nordi-3d-orbit', name: '3D Chrome Orbit', fpsLimit: 60, speedGlobal: 1.0, seed: 500 },
        palette: { bg: '#000000', bg2: '#050608', colors: ['#FFFFFF', '#94A3B8', '#334155', '#CBD5E1', '#64748B'], text: '#FFFFFF', accent: '#FFFFFF' },
        background: { mode: 'solid', animate: false, intensity: 0 },
        layer1: { enabled: false },
        layer2: { enabled: false },
        typography: { title: "YOUR NAME\nSTARTING", uppercase: false, fontFamily: 'Archivo Black', secondaryFont: 'Archivo Black', letterSpacing: -2, lineHeight: 1.02, chromeGlints: 0.0 },
        standby: { badgeEnabled: false, countdownEnabled: false, statusEnabled: false, tickerEnabled: false, hudOverlay: 'none' },
        fx: { grainAmount: 0.04, bloomAmount: 0.22, chromaticAmount: 0.04, vignetteAmount: 0.15, vignetteColor: '#000000', contrast: 1.12, saturation: 1.0 },
        scene3d: {
          enabled: true,
          hide2DText: true,
          heroEnabled: true,
          heroUseMainTitle: true,
          heroFont: 'Archivo Black',
          heroScale: 1.22,
          heroDepth: 0.54,
          heroBevel: 0.84,
          heroBend: 0.08,
          heroWave: 0.04,
          heroMaterial: 'studio-chrome',
          heroMotion: 'orbit-drift',
          heroMotionSpeed: 0.85,
          heroRotX: 5,
          heroRotY: -12,
          heroRotZ: -5,
          cameraFov: 42,
          cameraDist: 5.9,
          envSpeed: 0.85,
          specular: 1.05,
          contrast: 0.95,
          backDarken: 0.84,
          propType: 'none',
          orbits: [
            {
              enabled: true,
              text: 'STARTING SOON  •  STAND BY  •  ',
              font: 'Archivo Black',
              uppercase: true,
              mode: 'ring',
              radiusX: 1.52,
              radiusZ: 1.22,
              bandHeight: 0.56,
              depth: 0.09,
              repeat: 2,
              offsetY: 0.0,
              tiltX: 24,
              tiltY: 14,
              tiltZ: -52,
              speed: 0.88,
              material: 'studio-chrome',
              tint: '#FFFFFF'
            },
            { enabled: false },
            { enabled: false }
          ]
        }
      }
    },
    {
      id: 'chrome-vortex-3d',
      name: 'Multi-Orbit 3D Chaos',
      category: '3D Chrome & Orbits',
      tag: '3 ORBITS + KNOT',
      description: '3 independent 3D orbital phrases spinning around iridescent chrome 3D text and a Torus Knot.',
      patch: {
        meta: { presetId: 'chrome-vortex-3d', name: 'Multi-Orbit 3D Chaos', fpsLimit: 60, speedGlobal: 1.05, seed: 3003 },
        palette: { bg: '#030308', bg2: '#0B081B', colors: ['#00F5FF', '#FF38D4', '#8CFF00', '#FFFFFF', '#A855F7'], text: '#FFFFFF', accent: '#00F5FF' },
        background: { mode: 'radial', animate: true, speed: 0.5, intensity: 0.6 },
        layer1: { enabled: true, type: 'particles', count: 55, scale: 0.65, speed: 0.6, motion: 'vortex', opacity: 0.45, blendMode: 'lighter' },
        layer2: { enabled: false },
        typography: { title: 'GOING LIVE\nSOON', uppercase: true, fontFamily: 'Syne', secondaryFont: 'Space Grotesk', letterSpacing: 2, lineHeight: 0.95, chromeGlints: 0.65 },
        standby: { badgeEnabled: true, badgeText: '3D', badgeStyle: 'hex', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'lcd', countdownPosition: 'bottom-left', hudOverlay: 'none' },
        fx: { grainAmount: 0.14, bloomAmount: 0.48, chromaticAmount: 0.22, vignetteAmount: 0.42, vignetteColor: '#000000', contrast: 1.15, saturation: 1.18 },
        scene3d: {
          enabled: true,
          hide2DText: true,
          heroEnabled: true,
          heroFont: 'Syne',
          heroScale: 1.08,
          heroDepth: 0.56,
          heroBevel: 0.88,
          heroBend: 0.12,
          heroWave: 0.08,
          heroMaterial: 'oil-slick',
          heroMotion: 'float3d',
          heroMotionSpeed: 0.9,
          cameraFov: 46,
          cameraDist: 6.4,
          cameraAutoOrbit: true,
          envSpeed: 1.15,
          specular: 1.1,
          contrast: 0.9,
          propType: 'torus-knot',
          propCount: 1,
          propScale: 1.35,
          propSpeed: 0.65,
          propZ: -1.1,
          propMaterial: 'oil-slick',
          orbits: [
            {
              enabled: true,
              text: 'STARTING SOON  ✦  STAY TUNED  ✦  ',
              font: 'Archivo Black',
              mode: 'ring',
              radiusX: 1.95,
              radiusZ: 1.45,
              bandHeight: 0.44,
              depth: 0.08,
              repeat: 2,
              tiltX: 28,
              tiltY: 12,
              tiltZ: -40,
              speed: 0.95,
              material: 'oil-slick'
            },
            {
              enabled: true,
              text: 'GET READY • GOING LIVE SOON  •  ',
              font: 'Space Grotesk',
              mode: 'ring',
              radiusX: 2.35,
              radiusZ: 1.75,
              bandHeight: 0.34,
              depth: 0.06,
              repeat: 2,
              tiltX: -24,
              tiltY: -18,
              tiltZ: 36,
              speed: -0.72,
              material: 'studio-chrome'
            },
            {
              enabled: true,
              text: 'AUDIO CHECK • VIDEO CHECK • SIGNAL LOCK • ',
              font: 'Orbitron',
              mode: 'halo',
              radiusX: 2.7,
              radiusZ: 2.7,
              bandHeight: 0.28,
              depth: 0.04,
              repeat: 2,
              offsetY: -0.95,
              tiltX: 16,
              tiltY: 0,
              tiltZ: -6,
              speed: 0.55,
              material: 'cyber-neon'
            }
          ]
        }
      }
    },
    {
      id: 'amethyst-3d-goat',
      name: 'GOAT 3D Amethyst Metal',
      category: '3D Chrome & Orbits',
      tag: '3D VIOLET METAL',
      description: 'Extruded gothic-metal 3D lettering in liquid amethyst chrome with double orbital ring.',
      patch: {
        meta: { presetId: 'amethyst-3d-goat', name: 'GOAT 3D Amethyst Metal', fpsLimit: 60, speedGlobal: 0.95, seed: 7770 },
        palette: { bg: '#040108', bg2: '#140424', colors: ['#D8B4FE', '#F0ABFC', '#9333EA', '#FFFFFF', '#581C87'], text: '#F5D0FE', accent: '#E879F9' },
        background: { mode: 'radial', animate: true, speed: 0.4, intensity: 0.72 },
        layer1: { enabled: true, type: 'cyber-sigils', count: 5, scale: 1.3, speed: 0.55, motion: 'pulse', opacity: 0.38, blendMode: 'screen' },
        layer2: { enabled: false },
        typography: { title: 'GOAT', uppercase: true, fontFamily: 'Metal Mania', secondaryFont: 'Cinzel Decorative', letterSpacing: 10, chromeGlints: 0.95 },
        standby: { badgeEnabled: true, badgeText: '✦', badgeStyle: 'raw', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'minimal', countdownPosition: 'bottom-left', hudOverlay: 'none' },
        fx: { grainAmount: 0.14, bloomAmount: 0.65, chromaticAmount: 0.2, vignetteAmount: 0.5, vignetteColor: '#020006', contrast: 1.18, saturation: 1.2 },
        scene3d: {
          enabled: true,
          hide2DText: true,
          heroEnabled: true,
          heroFont: 'Metal Mania',
          heroScale: 1.32,
          heroDepth: 0.62,
          heroBevel: 0.95,
          heroBend: 0.1,
          heroWave: 0.0,
          heroMaterial: 'amethyst-violet',
          heroMotion: 'dramatic',
          heroMotionSpeed: 0.75,
          cameraFov: 40,
          cameraDist: 5.8,
          envSpeed: 0.95,
          specular: 1.15,
          contrast: 0.95,
          propType: 'crystal-shards',
          propCount: 6,
          propScale: 0.95,
          propSpeed: 0.75,
          propMaterial: 'amethyst-violet',
          orbits: [
            {
              enabled: true,
              text: 'CHROMATIC EDITION  ✦  STARTING SOON  ✦  ',
              font: 'Cinzel Decorative',
              mode: 'double-ring',
              radiusX: 1.95,
              radiusZ: 1.55,
              bandHeight: 0.38,
              depth: 0.07,
              repeat: 2,
              tiltX: 22,
              tiltY: 8,
              tiltZ: -38,
              speed: 0.75,
              material: 'amethyst-violet'
            },
            { enabled: false },
            { enabled: false }
          ]
        }
      }
    },
    {
      id: 'glass-entity-3d',
      name: 'Liquid Glass 3D Entity',
      category: '3D Chrome & Orbits',
      tag: '3D GLASS STAR',
      description: 'True 3D liquid glass star sculpture surrounded by orbital technical rings and blueprint HUD.',
      patch: {
        meta: { presetId: 'glass-entity-3d', name: 'Liquid Glass 3D Entity', fpsLimit: 60, speedGlobal: 0.9, seed: 9090 },
        palette: { bg: '#020307', bg2: '#0B101D', colors: ['#FFFFFF', '#CBD5E1', '#93C5FD', '#C4B5FD', '#334155'], text: '#F8FAFC', accent: '#E2E8F0' },
        background: { mode: 'mercury-waves', animate: true, speed: 0.55, intensity: 0.75 },
        layer1: { enabled: false },
        layer2: { enabled: false },
        typography: { title: 'GLASS\nENTITY', uppercase: true, fontFamily: 'Major Mono Display', secondaryFont: 'JetBrains Mono', letterSpacing: 6, chromeGlints: 0.75 },
        standby: { badgeEnabled: false, countdownEnabled: true, countdownStyle: 'minimal', countdownPosition: 'bottom-center', hudOverlay: 'glass-spec', hudOpacity: 0.92 },
        fx: { grainAmount: 0.12, bloomAmount: 0.58, chromaticAmount: 0.24, vignetteAmount: 0.42, vignetteColor: '#000000', contrast: 1.18, saturation: 1.05 },
        scene3d: {
          enabled: true,
          hide2DText: true,
          heroEnabled: false,
          heroMaterial: 'ice-glass',
          cameraFov: 42,
          cameraDist: 5.9,
          cameraAutoOrbit: true,
          envSpeed: 0.85,
          specular: 1.2,
          contrast: 0.95,
          propType: 'glass-star-3d',
          propCount: 1,
          propScale: 1.38,
          propSpeed: 0.75,
          propZ: 0.0,
          propMaterial: 'ice-glass',
          orbits: [
            {
              enabled: true,
              text: 'GLASS STAR ENTITY  •  LIQUID CHROME  •  ',
              font: 'Major Mono Display',
              mode: 'ring',
              radiusX: 1.85,
              radiusZ: 1.85,
              bandHeight: 0.4,
              depth: 0.06,
              repeat: 2,
              tiltX: 25,
              tiltY: 0,
              tiltZ: -32,
              speed: 0.82,
              material: 'ice-glass'
            },
            {
              enabled: true,
              text: 'STANDBY STREAM  ✦  60FPS REALTIME  ✦  ',
              font: 'JetBrains Mono',
              mode: 'ring',
              radiusX: 2.3,
              radiusZ: 2.3,
              bandHeight: 0.28,
              depth: 0.04,
              repeat: 2,
              tiltX: -30,
              tiltY: 18,
              tiltZ: 42,
              speed: -0.64,
              material: 'studio-chrome'
            },
            { enabled: false }
          ]
        }
      }
    },
    {
      id: 'helix-rave-3d',
      name: 'Acid Helix 3D Rave',
      category: '3D Chrome & Orbits',
      tag: '3D DNA HELIX',
      description: '3D DNA helix ribbon wrapping cyber-neon chrome text with metallic gyro rings and CRT glow.',
      patch: {
        meta: { presetId: 'helix-rave-3d', name: 'Acid Helix 3D Rave', fpsLimit: 60, speedGlobal: 1.15, seed: 3030 },
        palette: { bg: '#04040A', bg2: '#130624', colors: ['#00F0FF', '#FF007F', '#CCFF00', '#FFFFFF', '#7C3AED'], text: '#FFFFFF', accent: '#00F0FF' },
        background: { mode: 'crt-phosphor', animate: true, speed: 0.9, intensity: 0.65 },
        layer1: { enabled: false },
        layer2: { enabled: false },
        typography: { title: 'ACID LIVE', uppercase: true, fontFamily: 'Orbitron', secondaryFont: 'Syne', letterSpacing: 6, chromeGlints: 0.55 },
        standby: { badgeEnabled: true, badgeText: '303', badgeStyle: 'hex', badgePosition: 'top-right', countdownEnabled: true, countdownStyle: 'lcd', countdownPosition: 'bottom-left', hudOverlay: 'crt-synth', hudOpacity: 0.85 },
        fx: { grainAmount: 0.22, scanlinesAmount: 0.35, chromaticAmount: 0.42, signalWarp: 0.22, bloomAmount: 0.52, vignetteAmount: 0.45, vignetteColor: '#000000', contrast: 1.2, saturation: 1.25 },
        scene3d: {
          enabled: true,
          hide2DText: true,
          heroEnabled: true,
          heroFont: 'Orbitron',
          heroScale: 1.12,
          heroDepth: 0.58,
          heroBevel: 0.85,
          heroBend: 0.14,
          heroWave: 0.18,
          heroMaterial: 'cyber-neon',
          heroMotion: 'pendulum',
          heroMotionSpeed: 1.1,
          cameraFov: 48,
          cameraDist: 6.2,
          envSpeed: 1.35,
          specular: 1.1,
          contrast: 0.9,
          propType: 'cyber-rings',
          propCount: 3,
          propScale: 1.35,
          propSpeed: 0.95,
          propMaterial: 'cyber-neon',
          orbits: [
            {
              enabled: true,
              text: 'UNDERGROUND SESSION  ///  WAIT FOR DROP  ///  ',
              font: 'Syne',
              mode: 'helix',
              radiusX: 1.85,
              radiusZ: 1.45,
              bandHeight: 0.42,
              depth: 0.08,
              repeat: 3,
              tiltX: 14,
              tiltY: 0,
              tiltZ: -26,
              speed: 1.05,
              material: 'cyber-neon'
            },
            {
              enabled: true,
              text: 'SYSTEM ONLINE  •  LIVE SIGNAL  •  ',
              font: 'JetBrains Mono',
              mode: 'wave-ribbon',
              radiusX: 2.35,
              radiusZ: 1.9,
              bandHeight: 0.3,
              depth: 0.05,
              repeat: 3,
              tiltX: -18,
              tiltY: 20,
              tiltZ: 22,
              speed: -0.8,
              material: 'oil-slick'
            },
            { enabled: false }
          ]
        }
      }
    },
    {
      id: 'gold-finals-3d',
      name: '3D Gold Arena Broadcast',
      category: '3D Chrome & Orbits',
      tag: '3D LIQUID GOLD',
      description: 'Floating 3D gold voxels, liquid gold extruded text, and arena orbital ribbons in real time.',
      patch: {
        meta: { presetId: 'gold-finals-3d', name: '3D Gold Arena Broadcast', fpsLimit: 60, speedGlobal: 1.0, seed: 9999 },
        palette: { bg: '#0E0A06', bg2: '#241406', colors: ['#FFD60A', '#FF9F1C', '#FFFFFF', '#D21F3C', '#111111'], text: '#FFF8E0', accent: '#FFD60A' },
        background: { mode: 'stripes', angle: 125, animate: true, speed: 0.55, intensity: 0.35, gridScale: 72 },
        layer1: { enabled: false },
        layer2: { enabled: false },
        typography: { title: 'SHOWTIME\nLIVE 3D', uppercase: true, fontFamily: 'Archivo Black', secondaryFont: 'Bebas Neue', letterSpacing: 4, lineHeight: 0.94, chromeGlints: 0.85 },
        standby: { badgeEnabled: true, badgeText: 'VIP', badgeStyle: 'solid-pill', badgePosition: 'top-right', countdownEnabled: true, countdownStyle: 'pill', countdownPosition: 'bottom-left', hudOverlay: 'finals', hudOpacity: 0.92 },
        fx: { grainAmount: 0.14, bloomAmount: 0.45, chromaticAmount: 0.1, vignetteAmount: 0.38, vignetteColor: '#080400', contrast: 1.14, saturation: 1.16 },
        scene3d: {
          enabled: true,
          hide2DText: true,
          heroEnabled: true,
          heroFont: 'Archivo Black',
          heroScale: 1.15,
          heroDepth: 0.62,
          heroBevel: 0.86,
          heroBend: 0.06,
          heroWave: 0.0,
          heroMaterial: 'liquid-gold',
          heroMotion: 'pendulum',
          heroMotionSpeed: 0.85,
          cameraFov: 42,
          cameraDist: 6.2,
          envSpeed: 0.9,
          specular: 1.1,
          contrast: 0.92,
          propType: 'voxels-3d',
          propCount: 8,
          propScale: 0.85,
          propSpeed: 0.72,
          propMaterial: 'liquid-gold',
          orbits: [
            {
              enabled: true,
              text: 'THE WORLD IS WATCHING  ★  CASHOUT READY  ★  ',
              font: 'Archivo Black',
              mode: 'ring',
              radiusX: 2.05,
              radiusZ: 1.55,
              bandHeight: 0.42,
              depth: 0.08,
              repeat: 2,
              tiltX: 22,
              tiltY: -10,
              tiltZ: -34,
              speed: 0.85,
              material: 'liquid-gold'
            },
            {
              enabled: true,
              text: 'STANDBY ARENA  •  ENTERING LOBBY  •  ',
              font: 'Bebas Neue',
              mode: 'ring',
              radiusX: 2.45,
              radiusZ: 1.85,
              bandHeight: 0.36,
              depth: 0.06,
              repeat: 3,
              tiltX: -26,
              tiltY: 16,
              tiltZ: 28,
              speed: -0.65,
              material: 'studio-chrome'
            },
            { enabled: false }
          ]
        }
      }
    },
    {
      id: 'bubble-deluxe-3d',
      name: 'Deluxe 3D Bubble Wave',
      category: '3D Chrome & Orbits',
      tag: '3D WAVE CHROME',
      description: 'Liquid magenta bubble-chrome 3D text with fluid wave distortion, mercury spheres, and double orbit.',
      patch: {
        meta: { presetId: 'bubble-deluxe-3d', name: 'Deluxe 3D Bubble Wave', fpsLimit: 60, speedGlobal: 1.0, seed: 8088 },
        palette: { bg: '#0B070C', bg2: '#220B1C', colors: ['#FF1E7A', '#7CE8FF', '#FF7AB8', '#FFFFFF', '#A21CAF'], text: '#FFFFFF', accent: '#FF2E88' },
        background: { mode: 'radial', animate: true, speed: 0.55, intensity: 0.72 },
        layer1: { enabled: true, type: 'particles', count: 40, scale: 0.7, speed: 0.55, motion: 'float', opacity: 0.45, blendMode: 'lighter' },
        layer2: { enabled: false },
        typography: { title: 'DELUXE\nSTREAM', uppercase: true, fontFamily: 'Modak', secondaryFont: 'Titan One', letterSpacing: 4, lineHeight: 0.94, chromeGlints: 0.9 },
        standby: { badgeEnabled: true, badgeText: '✦', badgeStyle: 'raw', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'pill', countdownPosition: 'bottom-left', hudOverlay: 'none' },
        fx: { grainAmount: 0.12, bloomAmount: 0.62, chromaticAmount: 0.16, vignetteAmount: 0.42, vignetteColor: '#09030B', contrast: 1.16, saturation: 1.24 },
        scene3d: {
          enabled: true,
          hide2DText: true,
          heroEnabled: true,
          heroFont: 'Modak',
          heroScale: 1.24,
          heroDepth: 0.64,
          heroBevel: 1.15,
          heroBend: 0.12,
          heroWave: 0.18,
          heroMaterial: 'bubble-magenta',
          heroMotion: 'wave-3d',
          heroMotionSpeed: 0.9,
          cameraFov: 44,
          cameraDist: 6.0,
          envSpeed: 1.1,
          specular: 1.22,
          contrast: 0.96,
          propType: 'chrome-spheres',
          propCount: 5,
          propScale: 0.95,
          propSpeed: 0.7,
          propMaterial: 'bubble-magenta',
          orbits: [
            {
              enabled: true,
              text: 'DELUXE LIVE  ✦  STARTING SOON  ✦  ',
              font: 'Titan One',
              mode: 'double-ring',
              radiusX: 1.92,
              radiusZ: 1.5,
              bandHeight: 0.42,
              depth: 0.08,
              repeat: 2,
              tiltX: 24,
              tiltY: -8,
              tiltZ: -36,
              speed: 0.85,
              material: 'bubble-magenta'
            },
            { enabled: false },
            { enabled: false }
          ]
        }
      }
    },
    {
      id: 'tekken-3d-storm',
      name: 'Tekken 3D Electric Slam',
      category: '3D Chrome & Orbits',
      tag: '3D SLAM + VOLTS',
      description: 'Rhythmic 3D slam-bounce metal text with electric arcs and dual cyber-neon orbital rings.',
      patch: {
        meta: { presetId: 'tekken-3d-storm', name: 'Tekken 3D Electric Slam', fpsLimit: 60, speedGlobal: 1.15, seed: 8888 },
        palette: { bg: '#050712', bg2: '#16071E', colors: ['#00D9FF', '#FF1E42', '#FFB800', '#7B2CBF', '#FFFFFF'], text: '#FFFFFF', accent: '#00D9FF' },
        background: { mode: 'linear', angle: 130, animate: true, speed: 0.85, intensity: 0.8 },
        layer1: { enabled: true, type: 'electric', count: 10, scale: 1.25, speed: 1.4, motion: 'chaos', strokeWidth: 3, opacity: 0.72, blendMode: 'lighter' },
        layer2: { enabled: false },
        typography: { title: 'NEXT\nBATTLE', uppercase: true, fontFamily: 'Russo One', secondaryFont: 'Chakra Petch', letterSpacing: 6, lineHeight: 0.92, chromeGlints: 0.75 },
        standby: { badgeEnabled: true, badgeText: 'KO', badgeStyle: 'hex', badgePosition: 'top-right', countdownEnabled: true, countdownStyle: 'tactical', countdownPosition: 'bottom-left', hudOverlay: 'cinema', hudOpacity: 0.85 },
        fx: { grainAmount: 0.16, bloomAmount: 0.56, chromaticAmount: 0.28, glitchAmount: 0.12, vignetteAmount: 0.44, vignetteColor: '#02030A', contrast: 1.18, saturation: 1.2 },
        scene3d: {
          enabled: true,
          hide2DText: true,
          heroEnabled: true,
          heroFont: 'Russo One',
          heroScale: 1.24,
          heroDepth: 0.68,
          heroBevel: 0.95,
          heroBend: 0.1,
          heroMaterial: 'studio-chrome',
          heroMotion: 'slam-bounce',
          heroMotionSpeed: 1.0,
          cameraFov: 46,
          cameraDist: 5.9,
          envSpeed: 1.3,
          specular: 1.25,
          contrast: 1.0,
          propType: 'cyber-rings',
          propCount: 2,
          propScale: 1.45,
          propSpeed: 1.0,
          propMaterial: 'cyber-neon',
          orbits: [
            {
              enabled: true,
              text: 'GET READY FOR THE NEXT BATTLE  ⚡  ',
              font: 'Chakra Petch',
              mode: 'ring',
              radiusX: 1.98,
              radiusZ: 1.5,
              bandHeight: 0.42,
              depth: 0.08,
              repeat: 2,
              tiltX: 20,
              tiltY: 12,
              tiltZ: -38,
              speed: 1.1,
              material: 'cyber-neon'
            },
            {
              enabled: true,
              text: 'ROUND 1 • FIGHT SOON • LIVE ARENA • ',
              font: 'Archivo Black',
              mode: 'ring',
              radiusX: 2.38,
              radiusZ: 1.8,
              bandHeight: 0.3,
              depth: 0.05,
              repeat: 2,
              tiltX: -22,
              tiltY: -14,
              tiltZ: 30,
              speed: -0.82,
              material: 'studio-chrome'
            },
            { enabled: false }
          ]
        }
      }
    },

    // ---- LAYOUTS COMPLETOS "ANCLA + CARTUCHO" (CON HUECO DE CHAT) ----
    {
      id: 'layout-pvm-nordi',
      name: 'Sony PVM Rack Studio',
      category: 'Broadcast Layouts',
      tag: 'PVM + 3D ORBIT',
      description: 'Classic Sony PVM monitor framing your 3D intro with a cartridge deck and clean side panel.',
      patch: {
        meta: { presetId: 'layout-pvm-nordi', name: 'Sony PVM Rack Studio', fpsLimit: 60, speedGlobal: 1.0, seed: 501 },
        palette: { bg: '#050507', bg2: '#120812', colors: ['#EF4444', '#FFFFFF', '#4ADE80', '#38BDF8', '#94A3B8'], text: '#FFFFFF', accent: '#EF4444' },
        background: { mode: 'solid', animate: false, intensity: 0 },
        layer1: { enabled: false },
        layer2: { enabled: false },
        typography: { title: "YOUR CHANNEL\nLIVE SOON", uppercase: false, fontFamily: 'Archivo Black', secondaryFont: 'JetBrains Mono', letterSpacing: -2, lineHeight: 1.02 },
        standby: { badgeEnabled: false, countdownEnabled: false, statusEnabled: false, tickerEnabled: false, hudOverlay: 'none' },
        fx: { grainAmount: 0.14, scanlinesAmount: 0.24, bloomAmount: 0.28, chromaticAmount: 0.12, vignetteAmount: 0.22, vignetteColor: '#000000', contrast: 1.12, saturation: 1.12 },
        scene3d: {
          enabled: true,
          hide2DText: true,
          heroEnabled: true,
          heroUseMainTitle: true,
          heroFont: 'Archivo Black',
          heroScale: 1.16,
          heroDepth: 0.56,
          heroBevel: 0.85,
          heroBend: 0.08,
          heroMaterial: 'tinted-metal',
          heroTint: '#EF4444',
          heroMotion: 'pendulum',
          heroMotionSpeed: 0.8,
          heroRotX: 5,
          heroRotY: -12,
          heroRotZ: -4,
          cameraFov: 42,
          cameraDist: 5.9,
          specular: 1.05,
          contrast: 0.92,
          backDarken: 0.84,
          propType: 'none',
          orbits: [
            {
              enabled: true,
              text: 'STARTING SOON  •  STAND BY  •  ',
              font: 'Archivo Black',
              uppercase: true,
              mode: 'ring',
              radiusX: 1.54,
              radiusZ: 1.24,
              bandHeight: 0.54,
              depth: 0.09,
              repeat: 2,
              tiltX: 24,
              tiltY: 14,
              tiltZ: -52,
              speed: 0.88,
              material: 'tinted-metal',
              tint: '#EF4444'
            },
            { enabled: false },
            { enabled: false }
          ]
        },
        layout: {
          mode: 'pvm-studio',
          chatSide: 'right',
          chatWidthPct: 33,
          skin: 'obsidian',
          chatDimOpacity: 0.86,
          padding: 24,
          channelName: 'YOUR CHANNEL',
          gameTitle: 'LOADING SESSION',
          musicTitle: 'Synthwave Pirate Radio',
          editionTag: 'CH-03',
          chatTitle: 'STANDBY // PVM-02'
                                      }
      }
    },
    {
      id: 'layout-nordi-os',
      name: 'Retro OS 2099 Desktop',
      category: 'Broadcast Layouts',
      tag: 'OS DESKTOP 3D',
      description: 'Retro OS desktop with 3D intro window, side info window, live equalizer radio, and taskbar.',
      patch: {
        meta: { presetId: 'layout-nordi-os', name: 'Retro OS 2099 Desktop', fpsLimit: 60, speedGlobal: 1.0, seed: 2099 },
        palette: { bg: '#05060D', bg2: '#140B29', colors: ['#00F0FF', '#FF38D4', '#8CFF00', '#FFFFFF', '#7C3AED'], text: '#FFFFFF', accent: '#00F0FF' },
        background: { mode: 'crt-phosphor', animate: true, speed: 0.7, intensity: 0.55 },
        layer1: { enabled: true, type: 'particles', count: 45, scale: 0.65, speed: 0.65, motion: 'vortex', opacity: 0.45, blendMode: 'lighter' },
        layer2: { enabled: false },
        typography: { title: 'YOUR CHANNEL\nSTARTING', uppercase: true, fontFamily: 'Syne', secondaryFont: 'JetBrains Mono', chromeGlints: 0.5 },
        standby: { badgeEnabled: false, countdownEnabled: false, statusEnabled: false, tickerEnabled: false, hudOverlay: 'none' },
        fx: { grainAmount: 0.12, scanlinesAmount: 0.16, bloomAmount: 0.36, chromaticAmount: 0.18, vignetteAmount: 0.25, vignetteColor: '#000000', contrast: 1.12, saturation: 1.16 },
        scene3d: {
          enabled: true,
          hide2DText: true,
          heroEnabled: true,
          heroFont: 'Syne',
          heroScale: 1.08,
          heroDepth: 0.52,
          heroBevel: 0.85,
          heroBend: 0.1,
          heroMaterial: 'oil-slick',
          heroMotion: 'float3d',
          heroMotionSpeed: 0.85,
          cameraFov: 44,
          cameraDist: 6.1,
          propType: 'torus-knot',
          propCount: 1,
          propScale: 1.15,
          propSpeed: 0.6,
          propZ: -1.1,
          propMaterial: 'oil-slick',
          orbits: [
            {
              enabled: true,
              text: 'YOUR CHANNEL ONLINE  ✦  STANDBY  ✦  ',
              font: 'Space Grotesk',
              mode: 'ring',
              radiusX: 1.85,
              radiusZ: 1.45,
              bandHeight: 0.42,
              depth: 0.07,
              repeat: 2,
              tiltX: 26,
              tiltY: 12,
              tiltZ: -38,
              speed: 0.9,
              material: 'studio-chrome'
            },
            { enabled: false },
            { enabled: false }
          ]
        },
        layout: {
          mode: 'nordi-os',
          chatSide: 'right',
          chatWidthPct: 32,
          skin: 'cyber',
          chatDimOpacity: 0.82,
          padding: 20,
          channelName: 'YOUR CHANNEL',
          gameTitle: 'STREET FIGHTER 6',
          musicTitle: 'Polygon1993 — Analog Tape 04',
          editionTag: 'OS v2.6',
          chatTitle: 'INFO_PANEL.EXE'
                                      }
      }
    },
    {
      id: 'layout-glass-museum',
      name: 'Museum Glass 3D Frame',
      category: 'Broadcast Layouts',
      tag: 'MUSEUM GLASS',
      description: 'Liquid Glass gallery framing a 3D star and orbital rings alongside a frosted glass side panel.',
      patch: {
        meta: { presetId: 'layout-glass-museum', name: 'Museum Glass 3D Frame', fpsLimit: 60, speedGlobal: 0.9, seed: 9091 },
        palette: { bg: '#020307', bg2: '#0B101D', colors: ['#FFFFFF', '#CBD5E1', '#93C5FD', '#C4B5FD', '#334155'], text: '#F8FAFC', accent: '#E2E8F0' },
        background: { mode: 'mercury-waves', animate: true, speed: 0.5, intensity: 0.72 },
        layer1: { enabled: false },
        layer2: { enabled: false },
        typography: { title: 'GLASS ENTITY', uppercase: true, fontFamily: 'Major Mono Display', secondaryFont: 'JetBrains Mono', chromeGlints: 0.6 },
        standby: { badgeEnabled: false, countdownEnabled: false, statusEnabled: false, tickerEnabled: false, hudOverlay: 'none' },
        fx: { grainAmount: 0.12, bloomAmount: 0.5, chromaticAmount: 0.2, vignetteAmount: 0.35, vignetteColor: '#000000', contrast: 1.15, saturation: 1.05 },
        scene3d: {
          enabled: true,
          hide2DText: true,
          heroEnabled: false,
          heroMaterial: 'ice-glass',
          cameraFov: 42,
          cameraDist: 5.8,
          cameraAutoOrbit: true,
          specular: 1.2,
          contrast: 0.95,
          propType: 'glass-star-3d',
          propCount: 1,
          propScale: 1.32,
          propSpeed: 0.72,
          propZ: 0.0,
          propMaterial: 'ice-glass',
          orbits: [
            {
              enabled: true,
              text: 'EXHIBITION 01  •  LIQUID GLASS  •  ',
              font: 'Major Mono Display',
              mode: 'ring',
              radiusX: 1.85,
              radiusZ: 1.85,
              bandHeight: 0.38,
              depth: 0.06,
              repeat: 2,
              tiltX: 25,
              tiltY: 0,
              tiltZ: -32,
              speed: 0.78,
              material: 'ice-glass'
            },
            {
              enabled: true,
              text: 'STARTING SOON  ✦  LIVE STREAM  ✦  ',
              font: 'JetBrains Mono',
              mode: 'ring',
              radiusX: 2.28,
              radiusZ: 2.28,
              bandHeight: 0.28,
              depth: 0.04,
              repeat: 2,
              tiltX: -28,
              tiltY: 16,
              tiltZ: 40,
              speed: -0.6,
              material: 'studio-chrome'
            },
            { enabled: false }
          ]
        },
        layout: {
          mode: 'glass-museum',
          chatSide: 'right',
          chatWidthPct: 33,
          centerVisualInStage: true,
          skin: 'obsidian',
          chatDimOpacity: 0.68,
          padding: 28,
          radius: 16,
          channelName: 'YOUR CHANNEL',
          gameTitle: 'APEX LEGENDS',
          musicTitle: 'Ambient Chrome Mix',
          editionTag: '#042',
          chatTitle: 'GALLERY // NOTES'
                                      }
      }
    },
    {
      id: 'layout-revista-persiana',
      name: 'Editorial Magazine Frame',
      category: 'Broadcast Layouts',
      tag: 'EDITORIAL RISO',
      description: 'Live editorial magazine cover on the left, barcode/issue header block, and clean open side panel.',
      patch: {
        meta: { presetId: 'layout-revista-persiana', name: 'Editorial Magazine Frame', fpsLimit: 60, speedGlobal: 0.9, seed: 42 },
        palette: { bg: '#EFE3D1', bg2: '#E4CEB7', colors: ['#F24D29', '#0068FF', '#F5A623', '#78D68B', '#F7B0A5'], text: '#FFFCEB', accent: '#F24D29' },
        background: { mode: 'mesh', angle: 140, animate: true, speed: 0.55, intensity: 0.75 },
        layer1: { enabled: true, type: 'riso-orbs', count: 8, scale: 1.22, scaleVar: 0.45, speed: 0.62, motion: 'float', softness: 0.25, stipple: 0.84, opacity: 0.96 },
        layer2: { enabled: true, type: 'metaballs', count: 4, scale: 1.5, scaleVar: 0.35, speed: 0.4, motion: 'wave', softness: 0.5, stipple: 0.72, opacity: 0.58 },
        typography: { title: 'YOUR CHANNEL\nLIVE SOON', uppercase: true, fontFamily: 'Six Caps', size: 320, scaleX: 0.95, scaleY: 1.14, letterSpacing: 8, lineHeight: 0.88, textColor: '#FFFCEB', shadowType: 'soft', shadowDepth: 14, shadowColor: 'rgba(180,50,20,0.22)', animation: 'breathe', animSpeed: 0.65, animAmount: 0.22 },
        standby: { badgeEnabled: true, badgeText: 'YC', badgeStyle: 'outline-bubble', badgePosition: 'bottom-right', hudOverlay: 'none', countdownEnabled: false, tickerEnabled: false },
        fx: { grainAmount: 0.34, grainSize: 2, grainFps: 14, vignetteAmount: 0.08, vignetteColor: '#4A1F10', dustAmount: 0.06, contrast: 1.04, saturation: 1.1 },
        layout: {
          mode: 'magazine',
          chatSide: 'right',
          chatWidthPct: 33,
          skin: 'paper',
          chatDimOpacity: 0.94,
          padding: 26,
          borderWidth: 2,
          channelName: 'YOUR CHANNEL',
          gameTitle: 'TALK & INDIES',
          musicTitle: 'Standby Radio • Mix',
          editionTag: 'NO. 019',
          chatTitle: 'PROGRAM // NOTES'
                                      }
      }
    },

    // ---- TRENDING MODERN STANDBY OVERLAYS & BROADCAST FRAMES ----
    {
      id: 'frutiger-aero',
      name: 'Frutiger Aero 2006',
      category: 'Aesthetic',
      tag: 'Y2K GLOSS',
      description: 'Early-2000s glossy sky-blue and aqua-lime optimism with floating glass bubbles and crisp modern type.',
      patch: {
        meta: { presetId: 'frutiger-aero', name: 'Frutiger Aero 2006', fpsLimit: 60, speedGlobal: 0.8, seed: 2006 },
        palette: { bg: '#0B63B6', bg2: '#38BDF8', colors: ['#7EE787', '#38BDF8', '#E0F7FF', '#00D2FF', '#A3E635'], text: '#FFFFFF', accent: '#7EE787' },
        background: { mode: 'mesh', angle: 135, animate: true, speed: 0.5, intensity: 0.82 },
        layer1: { enabled: true, type: 'riso-orbs', count: 14, scale: 1.15, scaleVar: 0.6, speed: 0.55, motion: 'rise', softness: 0.55, stipple: 0.08, opacity: 0.78, blendMode: 'screen' },
        layer2: { enabled: true, type: 'metaballs', count: 5, scale: 1.55, scaleVar: 0.4, speed: 0.4, motion: 'wave', softness: 0.65, stipple: 0.0, opacity: 0.52, blendMode: 'lighter' },
        typography: { title: 'STARTING SOON', eyebrow: 'WELCOME BACK • 2006 EDITION', subtitle: 'PURE LIQUID AERO STANDBY', fontFamily: 'Space Grotesk', secondaryFont: 'Montserrat', size: 185, scaleX: 1.0, scaleY: 1.02, letterSpacing: -2, fillMode: 'gradient', textColor: '#FFFFFF', textColor2: '#D4F7FF', strokeWidth: 2, strokeColor: 'rgba(11,99,182,0.5)', shadowType: 'soft', shadowDepth: 26, shadowColor: 'rgba(3, 55, 112, 0.45)', animation: 'breathe', animSpeed: 0.6, animAmount: 0.25 },
        standby: { badgeEnabled: true, badgeText: '06', badgeStyle: 'outline-bubble', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'pill', countdownPosition: 'bottom-left', hudOverlay: 'none' },
        fx: { grainAmount: 0.05, bloomAmount: 0.32, vignetteAmount: 0.14, vignetteColor: '#042A54', contrast: 1.06, saturation: 1.16 }
      }
    },
    {
      id: 'a24-cinema',
      name: 'A24 Analog Cinema',
      category: 'Editorial / Culture',
      tag: '35MM FILM',
      description: 'Warm indie cinema title card with letterbox bars, poetic serif typography, dust motes, and 24fps film grain.',
      patch: {
        meta: { presetId: 'a24-cinema', name: 'A24 Analog Cinema', fpsLimit: 24, speedGlobal: 0.55, seed: 35 },
        palette: { bg: '#0D0B0A', bg2: '#1C1612', colors: ['#E8C89B', '#D97742', '#F5EFE6', '#6B5B4E', '#B45309'], text: '#F5EFE6', accent: '#E8C89B' },
        background: { mode: 'radial', angle: 180, animate: true, speed: 0.28, intensity: 0.72 },
        layer1: { enabled: true, type: 'light-blades', count: 5, scale: 1.4, scaleVar: 0.4, speed: 0.3, motion: 'float', softness: 0.75, opacity: 0.28, blendMode: 'screen' },
        layer2: { enabled: true, type: 'particles', count: 40, scale: 0.65, scaleVar: 0.6, speed: 0.3, motion: 'rise', opacity: 0.55, blendMode: 'screen' },
        typography: { title: 'PLAYING SOON', eyebrow: 'A LIVE BROADCAST PRESENTATION', subtitle: 'FEATURE PRESENTATION BEGINS SHORTLY', fontFamily: 'Playfair Display', secondaryFont: 'JetBrains Mono', size: 190, scaleX: 0.96, scaleY: 1.04, letterSpacing: 16, fillMode: 'solid', textColor: '#F5EFE6', shadowType: 'soft', shadowDepth: 18, shadowColor: 'rgba(0,0,0,0.65)', animation: 'breathe', animSpeed: 0.4, animAmount: 0.14 },
        standby: { badgeEnabled: false, countdownEnabled: true, countdownStyle: 'minimal', countdownPosition: 'bottom-center', hudOverlay: 'cinema', hudOpacity: 0.95 },
        fx: { grainAmount: 0.42, grainSize: 2, grainFps: 18, dustAmount: 0.38, vignetteAmount: 0.52, vignetteColor: '#050403', contrast: 1.12, saturation: 0.88 }
      }
    },
    {
      id: 'terminal-amber',
      name: 'Amber CRT Terminal',
      category: 'Chrome & Digital Art',
      tag: 'LAIN-CORE CRT',
      description: 'Monochrome amber phosphor terminal boot screen with pixel-sort decay, scanlines, and analog VHS drift.',
      patch: {
        meta: { presetId: 'terminal-amber', name: 'Amber CRT Terminal', fpsLimit: 30, speedGlobal: 0.9, seed: 1998 },
        palette: { bg: '#0A0702', bg2: '#1C1204', colors: ['#FFB000', '#FF7B00', '#FFE299', '#8A5200', '#FFF3CC'], text: '#FFB000', accent: '#FFB000' },
        background: { mode: 'grid', angle: 0, animate: true, speed: 0.35, intensity: 0.5, gridScale: 42 },
        layer1: { enabled: true, type: 'pixel-sort', count: 24, scale: 1.15, scaleVar: 0.5, speed: 0.9, motion: 'rise', opacity: 0.58, blendMode: 'lighter' },
        layer2: { enabled: true, type: 'topo', count: 6, scale: 1.1, speed: 0.45, motion: 'wave', strokeWidth: 1.5, opacity: 0.4, blendMode: 'screen' },
        typography: { title: 'SYSTEM BOOT', eyebrow: 'BIOS REV 4.02 // STANDBY MODE', subtitle: 'INITIALIZING STREAM FEED... STAND BY', fontFamily: 'Silkscreen', secondaryFont: 'JetBrains Mono', size: 155, scaleX: 1.0, scaleY: 1.08, letterSpacing: 8, fillMode: 'solid', textColor: '#FFB000', shadowType: 'neon', shadowDepth: 22, shadowColor: '#FF7B00', animation: 'typewriter', animSpeed: 0.9, animAmount: 0.5 },
        standby: { badgeEnabled: true, badgeText: 'SYS', badgeStyle: 'raw', badgePosition: 'top-right', statusEnabled: true, statusText: 'SIGNAL LOCK // 60HZ', countdownEnabled: true, countdownStyle: 'lcd', countdownPosition: 'bottom-left', tickerEnabled: true, tickerText: 'SYSTEM BOOT... LOADING VIDEO FEED... AUDIO CHECK OK... STAND BY... ', hudOverlay: 'crt-synth', hudOpacity: 0.88 },
        fx: { grainAmount: 0.32, scanlinesAmount: 0.58, scanlinesDensity: 3, vhsWobble: 0.18, chromaticAmount: 0.18, bloomAmount: 0.38, vignetteAmount: 0.52, vignetteColor: '#040200', contrast: 1.18, saturation: 1.1 }
      }
    },
    {
      id: 'tokyo-lofi-vhs',
      name: 'Tokyo Lo-Fi Rain VHS',
      category: 'Aesthetic',
      tag: 'ANIME VHS 24FPS',
      description: 'Melancholic midnight neon rain streaks, dreamy indigo haze, 1986 VHS camcorder HUD, and chill standby cadence.',
      patch: {
        meta: { presetId: 'tokyo-lofi-vhs', name: 'Tokyo Lo-Fi Rain VHS', fpsLimit: 24, speedGlobal: 0.72, seed: 1989 },
        palette: { bg: '#0C0A1E', bg2: '#1F1238', colors: ['#FF4D94', '#38BDF8', '#C084FC', '#FDE047', '#E0E7FF'], text: '#F8FAFC', accent: '#FF4D94' },
        background: { mode: 'linear', angle: 160, animate: true, speed: 0.35, intensity: 0.78 },
        layer1: { enabled: true, type: 'light-blades', count: 10, scale: 1.25, scaleVar: 0.5, speed: 0.55, motion: 'flow-x', softness: 0.55, opacity: 0.62, blendMode: 'screen' },
        layer2: { enabled: true, type: 'particles', count: 75, scale: 0.7, scaleVar: 0.5, speed: 0.9, motion: 'rise', opacity: 0.58, blendMode: 'lighter' },
        typography: { title: 'Starting Soon', eyebrow: 'TOKYO LATE NIGHT // TAPE 04', subtitle: 'chill beats while we get set up', fontFamily: 'Yellowtail', secondaryFont: 'JetBrains Mono', size: 235, scaleX: 1.0, scaleY: 1.02, letterSpacing: 4, uppercase: false, rotation: -3, fillMode: 'gradient', textColor: '#F8FAFC', textColor2: '#FF4D94', shadowType: 'neon', shadowDepth: 26, shadowColor: '#38BDF8', animation: 'breathe', animSpeed: 0.55, animAmount: 0.25 },
        standby: { badgeEnabled: false, countdownEnabled: true, countdownStyle: 'minimal', countdownPosition: 'bottom-center', hudOverlay: 'vhs', hudOpacity: 0.88 },
        fx: { grainAmount: 0.34, scanlinesAmount: 0.36, scanlinesDensity: 3, chromaticAmount: 0.28, vhsWobble: 0.22, bloomAmount: 0.34, vignetteAmount: 0.44, vignetteColor: '#05030D', contrast: 1.1, saturation: 1.14 }
      }
    },
    {
      id: 'cozy-botanical',
      name: 'Cozy Botanical Riso',
      category: 'Editorial / Culture',
      tag: 'ORGANIC 15FPS',
      description: 'Tactile sage green, warm cream paper, terracotta, and butter-yellow risograph blobs with gentle organic motion.',
      patch: {
        meta: { presetId: 'cozy-botanical', name: 'Cozy Botanical Riso', fpsLimit: 15, speedGlobal: 0.65, seed: 314 },
        palette: { bg: '#F4EFE4', bg2: '#E5DEC9', colors: ['#5C8D6B', '#D96B43', '#E9C46A', '#2D5A43', '#E7A894'], text: '#243B2E', accent: '#D96B43' },
        background: { mode: 'mesh', angle: 125, animate: true, speed: 0.4, intensity: 0.58 },
        layer1: { enabled: true, type: 'riso-orbs', count: 9, scale: 1.18, scaleVar: 0.5, speed: 0.45, motion: 'float', softness: 0.32, stipple: 0.78, opacity: 0.88, blendMode: 'multiply' },
        layer2: { enabled: true, type: 'metaballs', count: 4, scale: 1.4, scaleVar: 0.35, speed: 0.3, motion: 'wave', softness: 0.55, stipple: 0.6, opacity: 0.45, blendMode: 'source-over' },
        typography: { title: 'GRAB A COFFEE', eyebrow: 'COZY STREAM • STARTING SOON', subtitle: 'SETTLE IN • WE GO LIVE IN A MOMENT', fontFamily: 'Righteous', secondaryFont: 'Space Grotesk', size: 195, scaleX: 0.98, scaleY: 1.05, letterSpacing: 4, fillMode: 'solid', textColor: '#243B2E', shadowType: 'hard', shadowDepth: 10, shadowColor: '#E9C46A', animation: 'breathe', animSpeed: 0.55, animAmount: 0.2 },
        standby: { badgeEnabled: true, badgeText: 'COZY', badgeStyle: 'outline-bubble', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'minimal', countdownPosition: 'bottom-left', hudOverlay: 'swiss', hudOpacity: 0.72 },
        fx: { grainAmount: 0.38, grainSize: 2, grainFps: 12, dustAmount: 0.12, vignetteAmount: 0.1, vignetteColor: '#5C4F3D', contrast: 1.04, saturation: 1.06 }
      }
    },
    {
      id: 'valorant-tactical',
      name: 'Valorant Arena Broadcast',
      category: 'Shooters',
      tag: 'ESPORTS HUD',
      description: 'Crisp crimson, off-white, and obsidian esports split screen with kinetic diagonal slashes and tactical HUD.',
      patch: {
        meta: { presetId: 'valorant-tactical', name: 'Valorant Arena Broadcast', fpsLimit: 60, speedGlobal: 1.1, seed: 2025 },
        palette: { bg: '#0F1923', bg2: '#1C2B3A', colors: ['#FF4655', '#ECE8E1', '#38BDF8', '#FF7B85', '#1F2937'], text: '#ECE8E1', accent: '#FF4655' },
        background: { mode: 'split', angle: 124, animate: true, speed: 0.65, intensity: 0.8 },
        layer1: { enabled: true, type: 'slashes', count: 16, scale: 1.3, scaleVar: 0.45, speed: 1.2, motion: 'flow-x', opacity: 0.82, blendMode: 'screen' },
        layer2: { enabled: true, type: 'bauhaus', count: 10, scale: 0.9, scaleVar: 0.4, speed: 0.55, motion: 'float', strokeWidth: 3, opacity: 0.35, blendMode: 'source-over' },
        typography: { title: 'MATCH STARTING', eyebrow: 'AGENT SELECT // LIVE BROADCAST', subtitle: 'LOBBY READY • STAND BY', fontFamily: 'Big Shoulders Display', secondaryFont: 'Rajdhani', size: 260, scaleX: 1.02, scaleY: 1.08, letterSpacing: 12, skewX: -6, fillMode: 'solid', textColor: '#ECE8E1', shadowType: 'hard', shadowDepth: 12, shadowColor: '#FF4655', backing: 'ribbon', backingColor: '#FF4655', animation: 'slice', animSpeed: 0.95, animAmount: 0.48 },
        standby: { badgeEnabled: true, badgeText: 'VAL', badgeStyle: 'hex', badgePosition: 'top-right', statusEnabled: true, statusText: 'MATCH FOUND // STANDBY', countdownEnabled: true, countdownStyle: 'tactical', countdownPosition: 'bottom-left', hudOverlay: 'tactical', hudOpacity: 0.88 },
        fx: { grainAmount: 0.14, chromaticAmount: 0.14, vignetteAmount: 0.32, vignetteColor: '#070C12', contrast: 1.12, saturation: 1.08 }
      }
    },
    {
      id: 'midnight-radio',
      name: 'Midnight Synthwave Radio',
      category: 'Editorial / Culture',
      tag: 'VINYL 80S',
      description: 'Deep twilight synthwave horizon paired with spinning vinyl records and warm glowing radio standby vibes.',
      patch: {
        meta: { presetId: 'midnight-radio', name: 'Midnight Synthwave Radio', fpsLimit: 60, speedGlobal: 0.85, seed: 881 },
        palette: { bg: '#0E0720', bg2: '#270B45', colors: ['#FF6B35', '#00E5FF', '#FF2E93', '#FFD166', '#A855F7'], text: '#FFF8F0', accent: '#FF6B35' },
        background: { mode: 'horizon', angle: 0, animate: true, speed: 0.65, intensity: 0.85, gridScale: 56 },
        layer1: { enabled: true, type: 'vinyl-rings', count: 9, scale: 1.18, scaleVar: 0.4, speed: 0.75, motion: 'orbit', strokeWidth: 3, opacity: 0.86, blendMode: 'screen' },
        layer2: { enabled: true, type: 'particles', count: 55, scale: 0.8, scaleVar: 0.5, speed: 0.65, motion: 'rise', opacity: 0.6, blendMode: 'lighter' },
        typography: { title: 'BE RIGHT BACK', eyebrow: 'FM 104.5 • MIDNIGHT RADIO', subtitle: 'ENJOY THE MUSIC • BACK IN A MINUTE', fontFamily: 'Monoton', secondaryFont: 'Space Grotesk', size: 175, scaleX: 1.0, scaleY: 1.06, letterSpacing: 10, fillMode: 'gradient', textColor: '#FFD166', textColor2: '#FF2E93', shadowType: 'neon', shadowDepth: 28, shadowColor: '#FF2E93', animation: 'breathe', animSpeed: 0.75, animAmount: 0.32 },
        standby: { badgeEnabled: true, badgeText: 'FM', badgeStyle: 'outline-bubble', badgePosition: 'bottom-right', countdownEnabled: true, countdownStyle: 'pill', countdownPosition: 'bottom-left', tickerEnabled: true, tickerText: '♫ MIDNIGHT RADIO STANDBY ♫ BE RIGHT BACK ♫ STAY TUNED ♫', hudOverlay: 'none' },
        fx: { grainAmount: 0.2, scanlinesAmount: 0.26, chromaticAmount: 0.22, bloomAmount: 0.38, vignetteAmount: 0.36, vignetteColor: '#070212', contrast: 1.1, saturation: 1.2 }
      }
    },
    {
      id: 'y2k-acid-3d',
      name: 'Y2K Acid Brutalism 3D',
      category: '3D Chrome & Orbits',
      tag: '3D CYBER ACID',
      description: 'Void black and acid lime extruded 3D chrome title with spinning orbital ring and metallic gyroscope rings.',
      patch: {
        meta: { presetId: 'y2k-acid-3d', name: 'Y2K Acid Brutalism 3D', fpsLimit: 60, speedGlobal: 1.05, seed: 2000 },
        palette: { bg: '#050605', bg2: '#0E150A', colors: ['#CCFF00', '#FFFFFF', '#00F5FF', '#A3FF12', '#18181B'], text: '#CCFF00', accent: '#CCFF00' },
        background: { mode: 'grid', angle: 0, animate: true, speed: 0.5, intensity: 0.35, gridScale: 56 },
        layer1: { enabled: false },
        layer2: { enabled: false },
        typography: { title: 'SYSTEM\nSTANDBY', uppercase: true, fontFamily: 'Syne', secondaryFont: 'JetBrains Mono', letterSpacing: 4, lineHeight: 0.94, chromeGlints: 0.6 },
        standby: { badgeEnabled: true, badgeText: 'Y2K', badgeStyle: 'hex', badgePosition: 'top-right', countdownEnabled: true, countdownStyle: 'lcd', countdownPosition: 'bottom-left', hudOverlay: 'viewfinder', hudOpacity: 0.8 },
        fx: { grainAmount: 0.16, bloomAmount: 0.42, chromaticAmount: 0.2, scanlinesAmount: 0.2, vignetteAmount: 0.42, vignetteColor: '#000000', contrast: 1.18, saturation: 1.18 },
        scene3d: {
          enabled: true,
          hide2DText: true,
          heroEnabled: true,
          heroFont: 'Syne',
          heroScale: 1.16,
          heroDepth: 0.58,
          heroBevel: 0.9,
          heroBend: 0.1,
          heroMaterial: 'tinted-metal',
          heroTint: '#CCFF00',
          heroMotion: 'corkscrew',
          heroMotionSpeed: 0.85,
          cameraFov: 44,
          cameraDist: 6.0,
          envSpeed: 1.0,
          specular: 1.15,
          contrast: 0.95,
          propType: 'cyber-rings',
          propCount: 2,
          propScale: 1.4,
          propSpeed: 0.75,
          propMaterial: 'studio-chrome',
          orbits: [
            {
              enabled: true,
              text: 'SYSTEM BOOT  ///  STANDBY MODE  ///  ',
              font: 'JetBrains Mono',
              mode: 'ring',
              radiusX: 1.95,
              radiusZ: 1.5,
              bandHeight: 0.38,
              depth: 0.07,
              repeat: 2,
              tiltX: 24,
              tiltY: -12,
              tiltZ: -36,
              speed: 0.95,
              material: 'studio-chrome'
            },
            { enabled: false },
            { enabled: false }
          ]
        }
      }
    },
    {
      id: 'layout-bento-brutalist',
      name: 'Brutalist Bento Editorial',
      category: 'Broadcast Layouts',
      tag: 'BENTO GRID',
      description: 'Stark Swiss paper Editorial Magazine frame with Bauhaus geometry, barcode header, and clean open side panel.',
      patch: {
        meta: { presetId: 'layout-bento-brutalist', name: 'Brutalist Bento Editorial', fpsLimit: 60, speedGlobal: 0.85, seed: 1928 },
        palette: { bg: '#F4F1EA', bg2: '#E7E2D5', colors: ['#E63946', '#1D3557', '#FFB703', '#111111', '#457B9D'], text: '#111111', accent: '#E63946' },
        background: { mode: 'grid', angle: 0, animate: false, speed: 0.2, intensity: 0.32, gridScale: 72 },
        layer1: { enabled: true, type: 'bauhaus', count: 16, scale: 1.2, scaleVar: 0.45, speed: 0.6, motion: 'orbit', strokeWidth: 4, opacity: 0.9, blendMode: 'multiply' },
        layer2: { enabled: false },
        typography: { title: 'YOUR CHANNEL\nSTARTING', uppercase: true, fontFamily: 'Archivo Black', secondaryFont: 'JetBrains Mono', size: 170, scaleX: 0.96, scaleY: 1.06, letterSpacing: -2, lineHeight: 0.92, textColor: '#111111', shadowType: 'hard', shadowDepth: 10, shadowColor: '#FFB703', animation: 'wave', animSpeed: 0.65, animAmount: 0.22 },
        standby: { badgeEnabled: true, badgeText: '01', badgeStyle: 'solid-pill', badgePosition: 'bottom-right', hudOverlay: 'none', countdownEnabled: false, tickerEnabled: false },
        fx: { grainAmount: 0.22, grainSize: 1, grainFps: 12, vignetteAmount: 0.06, vignetteColor: '#7A6852', contrast: 1.06, saturation: 1.04 },
        layout: {
          mode: 'magazine',
          chatSide: 'right',
          chatWidthPct: 33,
          skin: 'paper',
          chatDimOpacity: 0.94,
          padding: 24,
          borderWidth: 2.5,
          channelName: 'YOUR CHANNEL',
          gameTitle: 'DESIGN & GAMING',
          musicTitle: 'Swiss Radio • Lo-Fi',
          editionTag: 'NO. 01',
          chatTitle: 'SCHEDULE // NOTES'
        }
      }
    },
    {
      id: 'layout-lofi-kiosk',
      name: 'Shibuya Arcade Kiosk',
      category: 'Broadcast Layouts',
      tag: 'ARCADE FRAME',
      description: 'Neon Shibuya broadcast kiosk frame with 80s synthwave horizon, top marquee bar, and clean open side panel.',
      patch: {
        meta: { presetId: 'layout-lofi-kiosk', name: 'Shibuya Arcade Kiosk', fpsLimit: 60, speedGlobal: 0.9, seed: 1988 },
        palette: { bg: '#120524', bg2: '#330B4F', colors: ['#FF47B8', '#00F0FF', '#FF9E00', '#9D4EDD', '#FFE66D'], text: '#FFFFFF', accent: '#00F0FF' },
        background: { mode: 'horizon', angle: 0, animate: true, speed: 0.7, intensity: 0.88, gridScale: 52 },
        layer1: { enabled: true, type: 'synth-sun', count: 5, scale: 1.25, scaleVar: 0.25, speed: 0.55, motion: 'pulse', softness: 0.2, opacity: 0.94, blendMode: 'source-over' },
        layer2: { enabled: true, type: 'particles', count: 45, scale: 0.8, scaleVar: 0.5, speed: 0.75, motion: 'rise', opacity: 0.65, blendMode: 'lighter' },
        typography: { title: 'STARTING\nSOON', uppercase: true, fontFamily: 'Bungee', secondaryFont: 'JetBrains Mono', size: 195, scaleX: 1.0, scaleY: 1.06, letterSpacing: 6, lineHeight: 0.96, fillMode: 'gradient', textColor: '#FF70D9', textColor2: '#00F0FF', strokeWidth: 6, strokeColor: '#120524', shadowType: 'neon', shadowDepth: 28, shadowColor: '#FF00A8', animation: 'breathe', animSpeed: 0.75, animAmount: 0.3 },
        standby: { badgeEnabled: false, countdownEnabled: false, statusEnabled: false, tickerEnabled: false, hudOverlay: 'none' },
        fx: { grainAmount: 0.18, scanlinesAmount: 0.28, chromaticAmount: 0.2, bloomAmount: 0.34, vignetteAmount: 0.3, vignetteColor: '#0A0216', contrast: 1.1, saturation: 1.2 },
        layout: {
          mode: 'arcade-kiosk',
          chatSide: 'right',
          chatWidthPct: 31,
          skin: 'cyber',
          chatDimOpacity: 0.76,
          padding: 24,
          radius: 14,
          channelName: 'YOUR CHANNEL',
          gameTitle: 'NIGHT SESSION',
          musicTitle: 'Synthwave FM • Live',
          editionTag: 'CH-08',
          chatTitle: 'LIVE INFO // PANEL'
        }
      }
    },

    // ========================================================
    // FGC DEDICATED SERIES — TSH LIVE RENDERS (T8, SF6, CotW, 2XKO)
    // ========================================================
    {
      id: 'fgc-tekken8-iron',
      name: 'Tekken 8: Iron Fist Standby',
      category: 'Fighting',
      tag: 'TEKKEN 8 • TSH',
      tags: ['FGC', 'TSH Renders', 'Tekken 8', 'Cyber / Neon'],
      description: 'Official Tekken 8 TSH character render (Kazuya) with crimson electric aura, sparks, kinetic title, and tournament countdown.',
      patch: {
        meta: { presetId: 'fgc-tekken8-iron', name: 'Tekken 8: Iron Fist Standby', fpsLimit: 60, speedGlobal: 1.05, seed: 8001 },
        palette: { bg: '#09070D', bg2: '#230816', colors: ['#E51937', '#FF6B00', '#00D4FF', '#FFD166', '#FFFFFF'], text: '#FFFFFF', accent: '#E51937' },
        background: { mode: 'stripes', angle: -24, animate: true, speed: 0.75, intensity: 0.85, gridScale: 56 },
        layer1: { enabled: true, type: 'shards', count: 22, scale: 1.1, scaleVar: 0.55, speed: 1.2, motion: 'swarm', strokeWidth: 2, opacity: 0.72, blendMode: 'lighter' },
        layer2: { enabled: true, type: 'sparks', count: 44, scale: 1.05, scaleVar: 0.5, speed: 1.5, motion: 'rise', opacity: 0.82, blendMode: 'lighter' },
        typography: { title: 'TEKKEN 8\nSTARTING SOON', subtitle: 'IRON FIST TOURNAMENT STANDBY', uppercase: true, fontFamily: 'Teko', secondaryFont: 'Chakra Petch', size: 220, scaleX: 1.0, scaleY: 1.08, letterSpacing: 6, lineHeight: 0.84, offsetX: -290, offsetY: -10, fillMode: 'gradient', textColor: '#FFFFFF', textColor2: '#FF4D6D', strokeWidth: 6, strokeColor: '#09070D', shadowType: 'hard', shadowDepth: 14, shadowColor: '#E51937', animation: 'breathe', animSpeed: 0.9, animAmount: 0.35 },
        standby: { badgeEnabled: true, badgeText: 'T8', badgeStyle: 'hex', badgePosition: 'top-left', countdownEnabled: true, countdownSeconds: 300, countdownPrefix: 'NEXT SET IN', countdownStyle: 'tactical', countdownPosition: 'bottom-left', statusEnabled: true, statusText: 'TEKKEN 8 • LIVE TOURNAMENT STREAM', statusPosition: 'top-right', tickerEnabled: true, tickerText: 'THE KING OF IRON FIST TOURNAMENT  •  FT2 POOLS  •  GET READY FOR THE NEXT BATTLE  •  ', tickerPosition: 'bottom', tickerSpeed: 1.15, hudOverlay: 'tactical', hudOpacity: 0.65 },
        fx: { grainAmount: 0.16, chromaticAmount: 0.22, bloomAmount: 0.26, vignetteAmount: 0.38, vignetteColor: '#050208', contrast: 1.12, saturation: 1.18 },
        fgc: {
          enabled: true,
          presetMode: 'solo',
          zOrder: 'behind-text',
          stageBackdrop: 0.2,
          audioReact: 0.45,
          slots: [
            {
              enabled: true,
              game: 'tekken8',
              pack: 'full',
              character: 'Kazuya Mishima',
              codename: 'kaz',
              skin: '0',
              imageUrl: 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main/games/tekken8/full/TK8_ch_kaz_icon_new_webp_0.png',
              eyesightX: 420,
              eyesightY: 176,
              useEyesight: true,
              x: 73,
              y: 55,
              scale: 1.06,
              flipX: false,
              cropShape: 'none',
              bottomFade: 0.26,
              rimLight: 0.72,
              rimColor: '#E51937',
              rimSize: 34,
              shadowOpacity: 0.75,
              motion: 'fighting-stance',
              motionSpeed: 0.85,
              motionAmp: 0.85,
              showNameplate: true,
              nameplateLabel: 'KAZUYA MISHIMA',
              nameplateSub: 'TEKKEN 8 // MAIN STAGE'
            },
            { enabled: false }
          ]
        }
      }
    },
    {
      id: 'fgc-tekken8-vs',
      name: 'Tekken 8: Main Event VS',
      category: 'Fighting',
      tag: 'T8 VS • TSH',
      tags: ['FGC', 'TSH Renders', 'Tekken 8', 'VS Matchup', 'Tactical / HUD'],
      description: 'Two-fighter VS Standby screen (Kazuya vs Jin) with diagonal lightning clash, VS emblem, and animated nameplates.',
      patch: {
        meta: { presetId: 'fgc-tekken8-vs', name: 'Tekken 8: Main Event VS', fpsLimit: 60, speedGlobal: 1.1, seed: 8008 },
        palette: { bg: '#080810', bg2: '#1C0A1C', colors: ['#E51937', '#00D9FF', '#FFB800', '#FFFFFF', '#7B2CBF'], text: '#FFFFFF', accent: '#FFB800' },
        background: { mode: 'split', angle: -16, animate: true, speed: 0.8, intensity: 0.9, gridScale: 52 },
        layer1: { enabled: true, type: 'bolts', count: 12, scale: 1.1, scaleVar: 0.45, speed: 1.5, motion: 'swarm', strokeWidth: 3, opacity: 0.75, blendMode: 'lighter' },
        layer2: { enabled: true, type: 'sparks', count: 40, scale: 0.95, scaleVar: 0.5, speed: 1.4, motion: 'rise', opacity: 0.72, blendMode: 'lighter' },
        typography: { title: 'UP NEXT', subtitle: 'TOP 8 WINNERS FINALS • FT3', uppercase: true, fontFamily: 'Archivo Black', secondaryFont: 'JetBrains Mono', size: 126, scaleX: 1.04, scaleY: 1.0, letterSpacing: 10, lineHeight: 0.92, offsetX: 0, offsetY: -395, fillMode: 'solid', textColor: '#FFFFFF', strokeWidth: 5, strokeColor: '#080810', shadowType: 'hard', shadowDepth: 10, shadowColor: '#E51937', animation: 'breathe', animSpeed: 0.9, animAmount: 0.25 },
        standby: { badgeEnabled: false, countdownEnabled: true, countdownSeconds: 180, countdownPrefix: 'MATCH STARTS IN', countdownStyle: 'arcade', countdownPosition: 'bottom-center', statusEnabled: false, tickerEnabled: false, hudOverlay: 'arcade', hudOpacity: 0.65 },
        fx: { grainAmount: 0.14, chromaticAmount: 0.2, bloomAmount: 0.28, vignetteAmount: 0.35, vignetteColor: '#04040A', contrast: 1.12, saturation: 1.18 },
        fgc: {
          enabled: true,
          presetMode: 'versus',
          zOrder: 'behind-text',
          vsDivider: 'lightning',
          vsDividerColor: '#FFB800',
          vsBadgeText: 'VS',
          vsBadgeShow: true,
          stageBackdrop: 0.28,
          audioReact: 0.5,
          slots: [
            {
              enabled: true,
              game: 'tekken8',
              pack: 'full',
              character: 'Kazuya Mishima',
              codename: 'kaz',
              skin: '0',
              imageUrl: 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main/games/tekken8/full/TK8_ch_kaz_icon_new_webp_0.png',
              eyesightX: 420,
              eyesightY: 176,
              useEyesight: true,
              x: 24,
              y: 56,
              scale: 0.98,
              flipX: true,
              cropShape: 'diagonal-slice',
              bottomFade: 0.18,
              frameBorder: 5,
              frameColor: '#E51937',
              rimLight: 0.7,
              rimColor: '#E51937',
              rimSize: 28,
              motion: 'breathe',
              motionSpeed: 1.0,
              showNameplate: true,
              nameplateLabel: 'PLAYER 1',
              nameplateSub: 'KAZUYA • TEKKEN 8'
            },
            {
              enabled: true,
              game: 'tekken8',
              pack: 'full',
              character: 'Jin Kazama',
              codename: 'jin',
              skin: '0',
              imageUrl: 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main/games/tekken8/full/TK8_ch_jin_icon_new_webp_0.png',
              eyesightX: 480,
              eyesightY: 152,
              useEyesight: true,
              x: 76,
              y: 56,
              scale: 0.98,
              flipX: false,
              cropShape: 'diagonal-slice',
              bottomFade: 0.18,
              frameBorder: 5,
              frameColor: '#00D9FF',
              rimLight: 0.7,
              rimColor: '#00D9FF',
              rimSize: 28,
              motion: 'breathe',
              motionSpeed: 1.0,
              showNameplate: true,
              nameplateLabel: 'PLAYER 2',
              nameplateSub: 'JIN • TEKKEN 8'
            }
          ]
        }
      }
    },
    {
      id: 'fgc-sf6-drive',
      name: 'SF6: Drive Impact Graffiti',
      category: 'Fighting',
      tag: 'SF6 • TSH',
      tags: ['FGC', 'TSH Renders', 'SF6', 'Street / Graffiti', 'Cyber / Neon'],
      description: 'Street Fighter 6 neon paint splatters, crisp white sticker cutout on Chun-Li TSH render, and Metro City street type.',
      patch: {
        meta: { presetId: 'fgc-sf6-drive', name: 'SF6: Drive Impact Graffiti', fpsLimit: 60, speedGlobal: 1.05, seed: 6006 },
        palette: { bg: '#0E0B1A', bg2: '#23103A', colors: ['#FF2D95', '#00F0FF', '#FFE600', '#A855F7', '#FFFFFF'], text: '#FFFFFF', accent: '#FFE600' },
        background: { mode: 'split', angle: -18, animate: true, speed: 0.7, intensity: 0.92, gridScale: 54 },
        layer1: { enabled: true, type: 'splatter', count: 22, scale: 1.32, scaleVar: 0.52, speed: 0.85, motion: 'pulse', softness: 0.15, opacity: 0.88, blendMode: 'source-over' },
        layer2: { enabled: true, type: 'halftone', count: 14, scale: 1.25, scaleVar: 0.4, speed: 0.5, motion: 'drift', opacity: 0.45, blendMode: 'screen' },
        typography: { title: 'STREET\nFIGHTER 6', subtitle: 'DRIVE IMPACT // STARTING SOON', uppercase: true, fontFamily: 'Permanent Marker', secondaryFont: 'Chakra Petch', size: 185, scaleX: 1.0, scaleY: 1.05, letterSpacing: 4, lineHeight: 0.9, offsetX: -300, offsetY: -20, fillMode: 'gradient', textColor: '#FFE600', textColor2: '#FF2D95', strokeWidth: 9, strokeColor: '#0E0B1A', shadowType: 'hard', shadowDepth: 14, shadowColor: '#00F0FF', animation: 'tilt', animSpeed: 0.95, animAmount: 0.35 },
        standby: { badgeEnabled: true, badgeText: 'SF6', badgeStyle: 'solid-pill', badgePosition: 'top-left', countdownEnabled: true, countdownSeconds: 300, countdownPrefix: 'DRIVE GAUGE READY', countdownStyle: 'pill', countdownPosition: 'bottom-left', statusEnabled: true, statusText: 'METRO CITY • RANKED & LOBBIES', statusPosition: 'top-right', tickerEnabled: true, tickerText: 'HERE COMES A NEW CHALLENGER  ✦  STREET FIGHTER 6  ✦  DRIVE PARRY  ✦  STARTING SOON  ✦  ', tickerPosition: 'bottom', tickerSpeed: 1.2, hudOverlay: 'none' },
        fx: { grainAmount: 0.2, halftoneAmount: 0.18, halftoneSize: 7, chromaticAmount: 0.18, bloomAmount: 0.22, vignetteAmount: 0.3, vignetteColor: '#070410', contrast: 1.12, saturation: 1.24 },
        fgc: {
          enabled: true,
          presetMode: 'solo',
          zOrder: 'behind-text',
          stageBackdrop: 0.12,
          audioReact: 0.55,
          slots: [
            {
              enabled: true,
              game: 'sf6',
              pack: 'full',
              character: 'Chun-Li',
              codename: 'ChunLi',
              skin: '0',
              imageUrl: 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main/games/sf6/full/file_ChunLi_0.png',
              eyesightX: 516,
              eyesightY: 427,
              useEyesight: true,
              x: 72,
              y: 55,
              scale: 1.05,
              flipX: false,
              cropShape: 'none',
              bottomFade: 0.22,
              rimLight: 0.65,
              rimColor: '#00F0FF',
              rimSize: 30,
              outlineWidth: 7,
              outlineColor: '#FFFFFF',
              shadowOpacity: 0.72,
              motion: 'float',
              motionSpeed: 0.9,
              motionAmp: 0.85,
              showNameplate: true,
              nameplateLabel: 'CHUN-LI',
              nameplateSub: 'SF6 // METRO CITY'
            },
            { enabled: false }
          ]
        }
      }
    },
    {
      id: 'fgc-sf6-versus',
      name: 'SF6: New Challenger VS',
      category: 'Fighting',
      tag: 'SF6 VS • TSH',
      tags: ['FGC', 'TSH Renders', 'SF6', 'VS Matchup', 'Street / Graffiti'],
      description: 'Classic Ryu vs Ken SF6 graffiti battle standby with neon slash divider, sticker outlines, and arcade ticker.',
      patch: {
        meta: { presetId: 'fgc-sf6-versus', name: 'SF6: New Challenger VS', fpsLimit: 60, speedGlobal: 1.08, seed: 6066 },
        palette: { bg: '#0C0918', bg2: '#1F0C2E', colors: ['#FF2D95', '#00F0FF', '#FFE600', '#FF5500', '#FFFFFF'], text: '#FFFFFF', accent: '#FF2D95' },
        background: { mode: 'sunburst', angle: 0, animate: true, speed: 0.55, intensity: 0.72, gridScale: 42 },
        layer1: { enabled: true, type: 'splatter', count: 16, scale: 1.25, scaleVar: 0.5, speed: 0.8, motion: 'pulse', opacity: 0.68, blendMode: 'screen' },
        layer2: { enabled: true, type: 'sparks', count: 36, scale: 1.0, scaleVar: 0.5, speed: 1.35, motion: 'rise', opacity: 0.75, blendMode: 'lighter' },
        typography: { title: 'NEW CHALLENGER', subtitle: 'STREET FIGHTER 6 • MATCH STANDBY', uppercase: true, fontFamily: 'Bangers', secondaryFont: 'Chakra Petch', size: 138, scaleX: 1.04, scaleY: 1.0, letterSpacing: 6, lineHeight: 0.9, offsetX: 0, offsetY: -395, fillMode: 'gradient', textColor: '#FFE600', textColor2: '#FF2D95', strokeWidth: 8, strokeColor: '#0C0918', shadowType: 'hard', shadowDepth: 10, shadowColor: '#00F0FF', animation: 'bounce', animSpeed: 0.8, animAmount: 0.28 },
        standby: { badgeEnabled: false, countdownEnabled: true, countdownSeconds: 180, countdownPrefix: 'ROUND 1 IN', countdownStyle: 'pill', countdownPosition: 'bottom-center', statusEnabled: false, tickerEnabled: false, hudOverlay: 'none' },
        fx: { grainAmount: 0.16, halftoneAmount: 0.16, halftoneSize: 8, chromaticAmount: 0.18, bloomAmount: 0.22, vignetteAmount: 0.34, vignetteColor: '#06030D', contrast: 1.12, saturation: 1.22 },
        fgc: {
          enabled: true,
          presetMode: 'versus',
          zOrder: 'behind-text',
          vsDivider: 'slash',
          vsDividerColor: '#FFE600',
          vsBadgeText: 'VS',
          vsBadgeShow: true,
          stageBackdrop: 0.25,
          audioReact: 0.5,
          slots: [
            {
              enabled: true,
              game: 'sf6',
              pack: 'full',
              character: 'Ryu',
              codename: 'Ryu',
              skin: '0',
              imageUrl: 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main/games/sf6/full/file_Ryu_0.png',
              eyesightX: 538,
              eyesightY: 226,
              useEyesight: true,
              x: 24,
              y: 56,
              scale: 0.96,
              flipX: false,
              cropShape: 'diagonal-slice',
              bottomFade: 0.16,
              frameBorder: 6,
              frameColor: '#00F0FF',
              rimLight: 0.65,
              rimColor: '#00F0FF',
              rimSize: 26,
              outlineWidth: 5,
              outlineColor: '#FFFFFF',
              motion: 'fighting-stance',
              motionSpeed: 0.85,
              showNameplate: true,
              nameplateLabel: 'RYU',
              nameplateSub: 'P1 // WORLD WARRIOR'
            },
            {
              enabled: true,
              game: 'sf6',
              pack: 'full',
              character: 'Ken',
              codename: 'Ken',
              skin: '0',
              imageUrl: 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main/games/sf6/full/file_Ken_0.png',
              eyesightX: 692,
              eyesightY: 317,
              useEyesight: true,
              x: 76,
              y: 56,
              scale: 0.96,
              flipX: true,
              cropShape: 'diagonal-slice',
              bottomFade: 0.16,
              frameBorder: 6,
              frameColor: '#FF2D95',
              rimLight: 0.65,
              rimColor: '#FF2D95',
              rimSize: 26,
              outlineWidth: 5,
              outlineColor: '#FFFFFF',
              motion: 'fighting-stance',
              motionSpeed: 0.85,
              showNameplate: true,
              nameplateLabel: 'KEN',
              nameplateSub: 'P2 // FLAME MASTER'
            }
          ]
        }
      }
    },
    {
      id: 'fgc-cotw-wolves',
      name: 'CotW: South Town Comic',
      category: 'Fighting',
      tag: 'COTW • TSH',
      tags: ['FGC', 'TSH Renders', 'CotW', 'Street / Graffiti', 'Retro / CRT'],
      description: 'Fatal Fury: City of the Wolves comic-book halftone aesthetic with Rock Howard TSH render, SNK gold/crimson palette, and bold ink outline.',
      patch: {
        meta: { presetId: 'fgc-cotw-wolves', name: 'CotW: South Town Comic', fpsLimit: 24, speedGlobal: 1.0, seed: 1999 },
        palette: { bg: '#16110E', bg2: '#3B1410', colors: ['#FFB800', '#FF3B1F', '#FFF6D6', '#00B4D8', '#111111'], text: '#FFF6D6', accent: '#FFB800' },
        background: { mode: 'halftone', angle: 28, animate: true, speed: 0.45, intensity: 0.85, gridScale: 36 },
        layer1: { enabled: true, type: 'chevrons', count: 14, scale: 1.3, scaleVar: 0.35, speed: 1.0, motion: 'drift', strokeWidth: 5, opacity: 0.68, blendMode: 'source-over' },
        layer2: { enabled: true, type: 'stars', count: 14, scale: 1.05, scaleVar: 0.5, speed: 0.75, motion: 'spin', opacity: 0.75, blendMode: 'source-over' },
        typography: { title: 'CITY OF\nTHE WOLVES', subtitle: 'FATAL FURY // REV IT UP STANDBY', uppercase: true, fontFamily: 'Bangers', secondaryFont: 'Russo One', size: 200, scaleX: 1.02, scaleY: 1.06, letterSpacing: 5, lineHeight: 0.88, offsetX: -300, offsetY: -10, fillMode: 'gradient', textColor: '#FFB800', textColor2: '#FF3B1F', strokeWidth: 10, strokeColor: '#111111', shadowType: 'hard', shadowDepth: 16, shadowColor: '#111111', animation: 'stutter', animSpeed: 0.85, animAmount: 0.3 },
        standby: { badgeEnabled: true, badgeText: 'REV', badgeStyle: 'stamp', badgePosition: 'top-left', countdownEnabled: true, countdownSeconds: 300, countdownPrefix: 'SOUTH TOWN LIVE IN', countdownStyle: 'arcade', countdownPosition: 'bottom-left', statusEnabled: true, statusText: 'FATAL FURY: COTW • SNK ARCADE', statusPosition: 'top-right', tickerEnabled: true, tickerText: 'REV IT UP!  ★  FATAL FURY: CITY OF THE WOLVES  ★  SOUTH TOWN TOURNAMENT  ★  STANDBY  ★  ', tickerPosition: 'bottom', tickerSpeed: 1.1, hudOverlay: 'zine', hudOpacity: 0.55 },
        fx: { grainAmount: 0.3, halftoneAmount: 0.24, halftoneSize: 7, chromaticAmount: 0.14, bloomAmount: 0.18, vignetteAmount: 0.32, vignetteColor: '#0A0604', contrast: 1.15, saturation: 1.2 },
        fgc: {
          enabled: true,
          presetMode: 'solo',
          zOrder: 'behind-text',
          stageBackdrop: 0.15,
          audioReact: 0.45,
          slots: [
            {
              enabled: true,
              game: 'ffcotw',
              pack: 'full',
              character: 'Rock Howard',
              codename: 'Rock',
              skin: '0',
              imageUrl: 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main/games/ffcotw/full/file_Rock_0.png',
              eyesightX: 1457,
              eyesightY: 437,
              useEyesight: true,
              x: 73,
              y: 55,
              scale: 1.1,
              flipX: false,
              cropShape: 'none',
              bottomFade: 0.2,
              rimLight: 0.72,
              rimColor: '#FFB800',
              rimSize: 30,
              outlineWidth: 8,
              outlineColor: '#FFF6D6',
              shadowOpacity: 0.8,
              motion: 'breathe',
              motionSpeed: 0.95,
              showNameplate: true,
              nameplateLabel: 'ROCK HOWARD',
              nameplateSub: 'FATAL FURY: COTW // REV'
            },
            { enabled: false }
          ]
        }
      }
    },
    {
      id: 'fgc-cotw-rev',
      name: 'CotW: Wolves Clash VS',
      category: 'Fighting',
      tag: 'COTW VS • TSH',
      tags: ['FGC', 'TSH Renders', 'CotW', 'VS Matchup', 'Retro / CRT'],
      description: 'Terry Bogard vs Rock Howard legacy showdown with comic panels, REV Overdrive ribbon, and fiery rim lighting.',
      patch: {
        meta: { presetId: 'fgc-cotw-rev', name: 'CotW: Wolves Clash VS', fpsLimit: 60, speedGlobal: 1.05, seed: 1995 },
        palette: { bg: '#120C0A', bg2: '#33120B', colors: ['#FF3B1F', '#FFB800', '#00D4FF', '#FFF6D6', '#16110E'], text: '#FFF6D6', accent: '#FF3B1F' },
        background: { mode: 'stripes', angle: -22, animate: true, speed: 0.7, intensity: 0.82, gridScale: 52 },
        layer1: { enabled: true, type: 'sparks', count: 48, scale: 1.1, scaleVar: 0.55, speed: 1.5, motion: 'rise', opacity: 0.82, blendMode: 'lighter' },
        layer2: { enabled: true, type: 'shards', count: 16, scale: 1.0, scaleVar: 0.45, speed: 1.1, motion: 'swarm', opacity: 0.55, blendMode: 'screen' },
        typography: { title: 'REV IT UP!', subtitle: 'FATAL FURY: CITY OF THE WOLVES', uppercase: true, fontFamily: 'Russo One', secondaryFont: 'JetBrains Mono', size: 126, scaleX: 1.05, scaleY: 1.0, letterSpacing: 6, lineHeight: 0.92, offsetX: 0, offsetY: -395, fillMode: 'gradient', textColor: '#FFB800', textColor2: '#FF3B1F', strokeWidth: 7, strokeColor: '#120C0A', shadowType: 'hard', shadowDepth: 10, shadowColor: '#000000', animation: 'breathe', animSpeed: 0.9, animAmount: 0.25 },
        standby: { badgeEnabled: false, countdownEnabled: true, countdownSeconds: 180, countdownPrefix: 'NEXT SET', countdownStyle: 'arcade', countdownPosition: 'bottom-center', statusEnabled: false, tickerEnabled: false, hudOverlay: 'arcade', hudOpacity: 0.6 },
        fx: { grainAmount: 0.2, halftoneAmount: 0.18, halftoneSize: 7, chromaticAmount: 0.16, bloomAmount: 0.26, vignetteAmount: 0.34, vignetteColor: '#080402', contrast: 1.14, saturation: 1.2 },
        fgc: {
          enabled: true,
          presetMode: 'versus',
          zOrder: 'behind-text',
          vsDivider: 'ribbon',
          vsDividerColor: '#FFB800',
          vsBadgeText: 'VS',
          vsBadgeShow: true,
          stageBackdrop: 0.26,
          audioReact: 0.5,
          slots: [
            {
              enabled: true,
              game: 'ffcotw',
              pack: 'full',
              character: 'Terry Bogard',
              codename: 'Terry',
              skin: '0',
              imageUrl: 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main/games/ffcotw/full/file_Terry_0.png',
              eyesightX: 1029,
              eyesightY: 211,
              useEyesight: true,
              x: 24,
              y: 56,
              scale: 1.0,
              flipX: false,
              cropShape: 'card-frame',
              bottomFade: 0.16,
              frameBorder: 6,
              frameColor: '#FF3B1F',
              rimLight: 0.7,
              rimColor: '#FF3B1F',
              rimSize: 28,
              outlineWidth: 5,
              outlineColor: '#FFF6D6',
              motion: 'fighting-stance',
              motionSpeed: 0.9,
              showNameplate: true,
              nameplateLabel: 'TERRY BOGARD',
              nameplateSub: 'P1 // LEGENDARY WOLF'
            },
            {
              enabled: true,
              game: 'ffcotw',
              pack: 'full',
              character: 'Rock Howard',
              codename: 'Rock',
              skin: '0',
              imageUrl: 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main/games/ffcotw/full/file_Rock_0.png',
              eyesightX: 1457,
              eyesightY: 437,
              useEyesight: true,
              x: 76,
              y: 56,
              scale: 1.0,
              flipX: true,
              cropShape: 'card-frame',
              bottomFade: 0.16,
              frameBorder: 6,
              frameColor: '#FFB800',
              rimLight: 0.7,
              rimColor: '#FFB800',
              rimSize: 28,
              outlineWidth: 5,
              outlineColor: '#FFF6D6',
              motion: 'fighting-stance',
              motionSpeed: 0.9,
              showNameplate: true,
              nameplateLabel: 'ROCK HOWARD',
              nameplateSub: 'P2 // NEXT GENERATION'
            }
          ]
        }
      }
    },
    {
      id: 'fgc-2xko-tag',
      name: '2XKO: Duo Tag Overdrive',
      category: 'Fighting',
      tag: '2XKO TAG • TSH',
      tags: ['FGC', 'TSH Renders', '2XKO', 'VS Matchup', 'Street / Graffiti', 'Cyber / Neon'],
      description: 'Signature 2XKO acid-lime & obsidian duo tag aesthetic with Ekko + Ahri TSH renders, crisp comic cutouts, and kinetic slash.',
      patch: {
        meta: { presetId: 'fgc-2xko-tag', name: '2XKO: Duo Tag Overdrive', fpsLimit: 60, speedGlobal: 1.08, seed: 2026 },
        palette: { bg: '#0B0D12', bg2: '#181E2B', colors: ['#B8FF00', '#00F5D4', '#FF2E93', '#7B2CBF', '#FFFFFF'], text: '#FFFFFF', accent: '#B8FF00' },
        background: { mode: 'split', angle: -24, animate: true, speed: 0.75, intensity: 0.9, gridScale: 48 },
        layer1: { enabled: true, type: 'chevrons', count: 16, scale: 1.25, scaleVar: 0.4, speed: 1.15, motion: 'drift', strokeWidth: 4, opacity: 0.65, blendMode: 'lighter' },
        layer2: { enabled: true, type: 'shards', count: 20, scale: 1.0, scaleVar: 0.5, speed: 1.2, motion: 'swarm', opacity: 0.6, blendMode: 'screen' },
        typography: { title: '2XKO\nTAG LIVE', subtitle: 'DUO FUSE STANDBY • RUNETERRA', uppercase: true, fontFamily: 'Archivo Black', secondaryFont: 'JetBrains Mono', size: 152, scaleX: 1.04, scaleY: 0.96, letterSpacing: 6, lineHeight: 0.88, offsetX: 0, offsetY: -365, fillMode: 'solid', textColor: '#B8FF00', strokeWidth: 8, strokeColor: '#0B0D12', shadowType: 'hard', shadowDepth: 12, shadowColor: '#FF2E93', animation: 'slice', animSpeed: 0.95, animAmount: 0.3 },
        standby: { badgeEnabled: true, badgeText: '2X', badgeStyle: 'solid-pill', badgePosition: 'top-left', countdownEnabled: true, countdownSeconds: 300, countdownPrefix: 'TAG IN', countdownStyle: 'tactical', countdownPosition: 'bottom-center', statusEnabled: true, statusText: '2XKO // DOUBLE DOWN FUSE', statusPosition: 'top-right', tickerEnabled: true, tickerText: '2XKO DUO PLAY  ///  HANDSHAKE TAG  ///  FURY BREAK  ///  STARTING SOON  ///  ', tickerPosition: 'bottom', tickerSpeed: 1.25, hudOverlay: 'tactical', hudOpacity: 0.55 },
        fx: { grainAmount: 0.14, chromaticAmount: 0.18, bloomAmount: 0.24, vignetteAmount: 0.3, vignetteColor: '#05060A', contrast: 1.12, saturation: 1.2 },
        fgc: {
          enabled: true,
          presetMode: 'versus',
          zOrder: 'behind-text',
          vsDivider: 'slash',
          vsDividerColor: '#B8FF00',
          vsBadgeText: '2X',
          vsBadgeShow: true,
          stageBackdrop: 0.22,
          audioReact: 0.55,
          slots: [
            {
              enabled: true,
              game: 'riotpl',
              pack: 'full',
              character: 'Ekko',
              codename: 'Ekko',
              skin: '0',
              imageUrl: 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main/games/riotpl/full/file_Ekko_0.png',
              eyesightX: 1953,
              eyesightY: 524,
              useEyesight: true,
              x: 24,
              y: 57,
              scale: 1.02,
              flipX: false,
              cropShape: 'diagonal-slice',
              bottomFade: 0.18,
              frameBorder: 6,
              frameColor: '#B8FF00',
              rimLight: 0.72,
              rimColor: '#B8FF00',
              rimSize: 28,
              outlineWidth: 7,
              outlineColor: '#FFFFFF',
              motion: 'float',
              motionSpeed: 1.0,
              showNameplate: true,
              nameplateLabel: 'EKKO',
              nameplateSub: 'POINT // 2XKO'
            },
            {
              enabled: true,
              game: 'riotpl',
              pack: 'full',
              character: 'Ahri',
              codename: 'Ahri',
              skin: '0',
              imageUrl: 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main/games/riotpl/full/file_Ahri_0.png',
              eyesightX: 1519,
              eyesightY: 541,
              useEyesight: true,
              x: 76,
              y: 57,
              scale: 1.02,
              flipX: true,
              cropShape: 'diagonal-slice',
              bottomFade: 0.18,
              frameBorder: 6,
              frameColor: '#FF2E93',
              rimLight: 0.72,
              rimColor: '#FF2E93',
              rimSize: 28,
              outlineWidth: 7,
              outlineColor: '#FFFFFF',
              motion: 'float',
              motionSpeed: 1.0,
              showNameplate: true,
              nameplateLabel: 'AHRI',
              nameplateSub: 'ASSIST // 2XKO'
            }
          ]
        }
      }
    },
    {
      id: 'fgc-2xko-broadcast',
      name: '2XKO: Runeterra Broadcast Frame',
      category: 'Broadcast Layouts',
      tag: '2XKO FRAME • TSH',
      tags: ['FGC', 'TSH Renders', '2XKO', 'Broadcast Frame', 'Cyber / Neon'],
      description: 'Clean Arcade Kiosk Broadcast Layout powered by 2XKO Jinx TSH render on stage + empty open side panel for OBS.',
      patch: {
        meta: { presetId: 'fgc-2xko-broadcast', name: '2XKO: Runeterra Broadcast Frame', fpsLimit: 60, speedGlobal: 1.0, seed: 2029 },
        palette: { bg: '#0B0C14', bg2: '#1C1430', colors: ['#B8FF00', '#FF2E93', '#00F5D4', '#A855F7', '#FFFFFF'], text: '#FFFFFF', accent: '#B8FF00' },
        background: { mode: 'grid', angle: 0, animate: true, speed: 0.5, intensity: 0.65, gridScale: 52 },
        layer1: { enabled: true, type: 'splatter', count: 14, scale: 1.15, scaleVar: 0.45, speed: 0.7, motion: 'pulse', opacity: 0.72, blendMode: 'screen' },
        layer2: { enabled: false },
        typography: { title: '2XKO\nSTARTING', subtitle: 'LOBBY & RANKED SETS', uppercase: true, fontFamily: 'Archivo Black', secondaryFont: 'JetBrains Mono', size: 155, scaleX: 1.0, scaleY: 1.0, letterSpacing: 4, lineHeight: 0.88, offsetX: -195, offsetY: -220, fillMode: 'solid', textColor: '#B8FF00', strokeWidth: 7, strokeColor: '#0B0C14', shadowType: 'hard', shadowDepth: 10, shadowColor: '#FF2E93', animation: 'breathe', animSpeed: 0.85, animAmount: 0.25 },
        standby: { badgeEnabled: false, countdownEnabled: false, statusEnabled: false, tickerEnabled: false, hudOverlay: 'none' },
        fx: { grainAmount: 0.14, chromaticAmount: 0.14, bloomAmount: 0.2, vignetteAmount: 0.24, vignetteColor: '#05060C', contrast: 1.1, saturation: 1.16 },
        layout: {
          mode: 'arcade-kiosk',
          chatSide: 'right',
          chatWidthPct: 30,
          skin: 'cyber',
          chatDimOpacity: 0.82,
          padding: 22,
          radius: 14,
          channelName: 'YOUR CHANNEL',
          gameTitle: '2XKO // DUO PLAY',
          musicTitle: 'Runeterra Beats • Live',
          editionTag: 'FGC-01',
          chatTitle: 'MATCH INFO // PANEL'
        },
        fgc: {
          enabled: true,
          presetMode: 'solo',
          zOrder: 'behind-text',
          stageBackdrop: 0.12,
          audioReact: 0.45,
          slots: [
            {
              enabled: true,
              game: 'riotpl',
              pack: 'full',
              character: 'Jinx',
              codename: 'Jinx',
              skin: '0',
              imageUrl: 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main/games/riotpl/full/file_Jinx_0.png',
              eyesightX: 1218,
              eyesightY: 674,
              useEyesight: true,
              x: 56,
              y: 59,
              scale: 1.02,
              flipX: false,
              cropShape: 'none',
              bottomFade: 0.22,
              rimLight: 0.7,
              rimColor: '#FF2E93',
              rimSize: 28,
              outlineWidth: 6,
              outlineColor: '#B8FF00',
              motion: 'float',
              motionSpeed: 0.9,
              showNameplate: true,
              nameplateLabel: 'JINX',
              nameplateSub: '2XKO // TSH LIVE RENDER'
            },
            { enabled: false }
          ]
        }
      }
    }
  ];

  // ---- Structured Tag System for the Theme Browser ----
  const THEME_TAGS = [
    'FGC',
    'TSH Renders',
    'Tekken 8',
    'SF6',
    'CotW',
    '2XKO',
    'VS Matchup',
    '3D Chrome',
    'Broadcast Frame',
    'Editorial / Riso',
    'Retro / CRT',
    'Cyber / Neon',
    'Street / Graffiti',
    'Cinema / Lo-Fi',
    'Tactical / HUD'
  ];

  IntroStudio.PRESETS.forEach((p) => {
    const tagSet = new Set(Array.isArray(p.tags) ? p.tags : []);
    const patch = p.patch || {};
    const hay = `${p.id} ${p.name} ${p.tag} ${p.category} ${p.description}`.toLowerCase();

    if (p.category === 'Fighting' || hay.includes('tekken') || hay.includes('street fighter') || hay.includes('sf6') || hay.includes('fatal fury') || hay.includes('cotw') || hay.includes('2xko') || hay.includes('fgc')) {
      tagSet.add('FGC');
    }
    if (patch.fgc && patch.fgc.enabled) {
      tagSet.add('TSH Renders');
      if (patch.fgc.presetMode === 'versus') tagSet.add('VS Matchup');
    }
    if (hay.includes('tekken')) tagSet.add('Tekken 8');
    if (hay.includes('sf6') || hay.includes('street fighter')) tagSet.add('SF6');
    if (hay.includes('cotw') || hay.includes('fatal fury') || hay.includes('wolves')) tagSet.add('CotW');
    if (hay.includes('2xko')) tagSet.add('2XKO');
    if (patch.scene3d && patch.scene3d.enabled) tagSet.add('3D Chrome');
    if (patch.layout && patch.layout.mode && patch.layout.mode !== 'none') tagSet.add('Broadcast Frame');
    if (p.category === 'Editorial / Culture' || hay.includes('riso') || hay.includes('editorial') || hay.includes('magazine') || hay.includes('bento') || hay.includes('botanical') || hay.includes('zine')) {
      tagSet.add('Editorial / Riso');
    }
    if (hay.includes('crt') || hay.includes('vhs') || hay.includes('retro') || hay.includes('pvm') || hay.includes('arcade') || hay.includes('neo geo') || hay.includes('90s') || hay.includes('80s') || hay.includes('terminal') || hay.includes('ps1') || hay.includes('y2k')) {
      tagSet.add('Retro / CRT');
    }
    if (hay.includes('cyber') || hay.includes('neon') || hay.includes('chrome') || hay.includes('acid') || hay.includes('synth') || hay.includes('hologram') || hay.includes('liquid')) {
      tagSet.add('Cyber / Neon');
    }
    if (hay.includes('graffiti') || hay.includes('punk') || hay.includes('hip hop') || hay.includes('street') || hay.includes('urban') || hay.includes('gta') || hay.includes('splatter') || hay.includes('persona') || hay.includes('phantom') || hay.includes('pop')) {
      tagSet.add('Street / Graffiti');
    }
    if (hay.includes('cinema') || hay.includes('a24') || hay.includes('lo-fi') || hay.includes('lofi') || hay.includes('cozy') || hay.includes('vapor') || hay.includes('aero') || hay.includes('radio')) {
      tagSet.add('Cinema / Lo-Fi');
    }
    if (p.category === 'Shooters' || hay.includes('tactical') || hay.includes('hud') || hay.includes('spec ops') || hay.includes('valorant') || hay.includes('apex') || hay.includes('finals') || hay.includes('battlefield') || hay.includes('mecha') || hay.includes('eva') || hay.includes('anime')) {
      tagSet.add('Tactical / HUD');
    }
    if (tagSet.size === 0) {
      tagSet.add('Cyber / Neon');
    }

    p.tags = Array.from(tagSet);
  });

  IntroStudio.THEME_TAGS = THEME_TAGS;
})(window);

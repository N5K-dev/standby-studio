(function (global) {
  'use strict';

  const IntroStudio = (global.IntroStudio = global.IntroStudio || {});

  /**
   * Self-contained Broadcast Layout Compositor ("Anchor + Cartridge" frames).
   * Supports 6 architectural broadcast frames (Editorial Magazine, Sony PVM Rack,
   * Retro OS 2099, Museum Glass, Shibuya Arcade Kiosk, Floating Side Panel)
   * with optional global alpha transparency for OBS.
   * Serialized verbatim via `createLayoutRuntime.toString()` for zero-dependency OBS HTML export.
   */
  function createLayoutRuntime() {
    function hexToRgb(hex) {
      if (!hex || typeof hex !== 'string') return { r: 255, g: 255, b: 255 };
      let h = hex.trim().replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      const n = parseInt(h, 16);
      if (isNaN(n)) return { r: 255, g: 255, b: 255 };
      return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
    }

    function rgba(hex, a) {
      const c = hexToRgb(hex);
      return `rgba(${c.r},${c.g},${c.b},${Math.max(0, Math.min(1, a))})`;
    }

    function clamp(v, lo, hi) {
      return v < lo ? lo : v > hi ? hi : v;
    }

    function getSkinColors(skin, pal) {
      if (skin === 'obsidian') {
        return {
          frameBg: '#0b0d12',
          panelBg: '#0e1118',
          barBg: '#161b26',
          border: 'rgba(255,255,255,0.24)',
          text: '#f8fafc',
          muted: '#94a3b8',
          accent: pal.accent || '#38bdf8',
          isLight: false
        };
      }
      if (skin === 'paper') {
        return {
          frameBg: '#efeae0',
          panelBg: '#f7f3eb',
          barBg: '#e2dacb',
          border: '#141414',
          text: '#111111',
          muted: '#57534e',
          accent: pal.colors[0] || '#e63946',
          isLight: true
        };
      }
      if (skin === 'retro98') {
        return {
          frameBg: '#1d2432',
          panelBg: '#c0c0c0',
          barBg: '#000080',
          border: '#ffffff',
          text: '#111111',
          muted: '#334155',
          accent: '#00d9ff',
          isLight: false
        };
      }
      if (skin === 'cyber') {
        return {
          frameBg: '#05060c',
          panelBg: '#090b16',
          barBg: '#12152b',
          border: pal.accent || '#00f0ff',
          text: '#f8fafc',
          muted: '#7dd3fc',
          accent: pal.accent || '#00f0ff',
          isLight: false
        };
      }
      const bgRgb = hexToRgb(pal.bg || '#000000');
      const luma = (0.299 * bgRgb.r + 0.587 * bgRgb.g + 0.114 * bgRgb.b) / 255;
      const isLight = luma > 0.62;
      return {
        frameBg: isLight ? pal.bg : '#080a0f',
        panelBg: isLight ? '#faf6ee' : '#0b0e15',
        barBg: isLight ? '#18181b' : '#131722',
        border: isLight ? '#141414' : rgba(pal.accent || '#ffffff', 0.45),
        text: isLight ? '#111111' : '#f8fafc',
        muted: isLight ? '#52525b' : '#94a3b8',
        accent: pal.accent || pal.colors[0] || '#ff5d38',
        isLight
      };
    }

    function computeLayoutMetrics(w, h, cfg) {
      const ly = cfg && cfg.layout;
      if (!ly || !ly.mode || ly.mode === 'none') {
        return {
          active: false,
          mode: 'none',
          fullBleedStage: true,
          stageRect: { x: 0, y: 0, w, h, cx: w * 0.5, cy: h * 0.5 },
          sideRect: null,
          infoRect: null,
          barRect: null
        };
      }

      const mode = ly.mode;
      const side = ly.chatSide === 'left' ? 'left' : 'right';
      const wRes = w / 1920;
      const res = Math.min(w, h) / 1080;
      const pad = Math.round((ly.padding != null ? ly.padding : 26) * Math.max(0.55, res));
      const gap = Math.round(22 * wRes);
      const sideFrac = clamp((ly.chatWidthPct || 31) / 100, 0.22, 0.46);

      const topReserve = mode === 'arcade-kiosk' ? Math.round(86 * wRes) : mode === 'nordi-os' ? Math.round(12 * wRes) : 0;
      const botReserve = mode === 'nordi-os' ? Math.round(62 * wRes) : 0;

      const innerX = pad;
      const innerY = pad + topReserve;
      const innerW = w - pad * 2;
      const innerH = h - pad * 2 - topReserve - botReserve;

      const sideW = Math.round(innerW * sideFrac);
      const stageW = innerW - sideW - gap;

      const sideX = side === 'right' ? innerX + stageW + gap : innerX;
      const stageX = side === 'right' ? innerX : innerX + sideW + gap;

      const fullBleedStage = mode === 'cinema-dock' || mode === 'glass-museum';

      let infoRect = null;
      let sideRect = { x: sideX, y: innerY, w: sideW, h: innerH };
      let stageRect = { x: stageX, y: innerY, w: stageW, h: innerH };
      let barRect = null;

      if (mode === 'nordi-os') {
        const titleBarH = Math.round(42 * wRes);
        const radioH = Math.round(92 * wRes);
        stageRect = { x: stageX, y: innerY + titleBarH, w: stageW, h: innerH - titleBarH - radioH - gap };
        barRect = { x: stageX, y: stageRect.y + stageRect.h + gap, w: stageW, h: radioH };
        sideRect = { x: sideX, y: innerY + titleBarH, w: sideW, h: innerH - titleBarH };
      } else if (mode === 'magazine') {
        const infoH = Math.round(innerH * 0.27);
        infoRect = { x: sideX, y: innerY, w: sideW, h: infoH };
        sideRect = { x: sideX, y: innerY + infoH + gap, w: sideW, h: innerH - infoH - gap };
      } else if (mode === 'pvm-studio') {
        const infoH = Math.round(innerH * 0.24);
        const bezel = Math.round(30 * wRes);
        const chin = Math.round(56 * wRes);
        stageRect = { x: stageX + bezel, y: innerY + bezel, w: stageW - bezel * 2, h: innerH - bezel - chin };
        infoRect = { x: sideX, y: innerY, w: sideW, h: infoH };
        sideRect = { x: sideX, y: innerY + infoH + gap, w: sideW, h: innerH - infoH - gap };
      }

      stageRect.cx = stageRect.x + stageRect.w * 0.5;
      stageRect.cy = stageRect.y + stageRect.h * 0.5;

      return {
        active: true,
        mode,
        side,
        fullBleedStage,
        pad,
        gap,
        innerX,
        innerY,
        innerW,
        innerH,
        outerStageBox: { x: stageX, y: innerY, w: stageW, h: innerH },
        stageRect,
        sideRect,
        infoRect,
        barRect
      };
    }

    function formatClockNow() {
      const d = new Date();
      return [d.getHours(), d.getMinutes(), d.getSeconds()]
        .map((n) => String(n).padStart(2, '0'))
        .join(':');
    }

    function drawBarcode(ctx, x, y, w, h, color) {
      ctx.save();
      ctx.fillStyle = color;
      const pattern = [2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1];
      let sum = 0;
      for (let i = 0; i < pattern.length; i++) sum += pattern[i];
      const unit = w / sum;
      let cx = x;
      for (let i = 0; i < pattern.length; i++) {
        const bw = pattern[i] * unit;
        if (i % 2 === 0) ctx.fillRect(cx, y, Math.max(1, bw * 0.9), h);
        cx += bw;
      }
      ctx.restore();
    }

    function renderLayoutChrome(ctx, w, h, t, cfg, metrics, stageSnapshot, audio, countdownSec) {
      if (!metrics || !metrics.active) return;

      const ly = cfg.layout;
      const pal = cfg.palette;
      const wRes = w / 1920;
      const skin = getSkinColors(ly.skin || 'auto', pal);
      const radius = Math.round((ly.radius != null ? ly.radius : 14) * wRes);
      const borderW = Math.max(0, (ly.borderWidth != null ? ly.borderWidth : 2) * wRes);
      const dim = clamp(ly.chatDimOpacity != null ? ly.chatDimOpacity : 0.72, 0, 0.96);

      const channelName = (ly.channelName || 'YOUR CHANNEL').toUpperCase();
      const gameTag = (ly.gameTitle || 'SPECIAL STREAM').toUpperCase();
      const musicTag = ly.musicTitle || 'Standby Radio • Lo-Fi Mix';
      const issueNum = ly.editionTag || '#042';
      const panelTitle = (ly.chatTitle || 'STANDBY // LIVE FEED').toUpperCase();
      const clockStr = formatClockNow();
      const secs = Math.max(0, Math.ceil(countdownSec || 0));
      const cdStr = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;

      ctx.save();

      // Framed layouts: if `transparentBg` is ON, leave outer desktop/margins 100% transparent for OBS!
      if (!metrics.fullBleedStage && stageSnapshot) {
        ctx.clearRect(0, 0, w, h);
        if (!ly.transparentBg) {
          ctx.fillStyle = skin.frameBg;
          ctx.fillRect(0, 0, w, h);

          const g = ctx.createRadialGradient(
            metrics.stageRect.cx, metrics.stageRect.cy, 40 * wRes,
            metrics.stageRect.cx, metrics.stageRect.cy, w * 0.75
          );
          g.addColorStop(0, rgba(pal.colors[0] || skin.accent, 0.14));
          g.addColorStop(1, rgba(skin.frameBg, 0));
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }

        const sr = metrics.stageRect;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(sr.x, sr.y, sr.w, sr.h, Math.max(0, radius * 0.65));
        ctx.clip();
        const scale = Math.max(sr.w / w, sr.h / h);
        const dw = w * scale;
        const dh = h * scale;
        ctx.drawImage(stageSnapshot, sr.cx - dw * 0.5, sr.cy - dh * 0.5, dw, dh);
        ctx.restore();
      }

      if (metrics.mode === 'nordi-os') {
        const tbH = Math.round(42 * wRes);
        const sr = metrics.stageRect;
        const cr = metrics.sideRect;
        const br = metrics.barRect;
        const isRetro = ly.skin === 'retro98';

        const drawWindow = (x, y, ww, hh, title, isAccentBar) => {
          const topY = y - tbH;
          ctx.fillStyle = isRetro ? '#c0c0c0' : skin.barBg;
          ctx.beginPath();
          ctx.roundRect(x, topY, ww, tbH + 4 * wRes, [radius * 0.6, radius * 0.6, 0, 0]);
          ctx.fill();
          ctx.fillStyle = isRetro ? '#000080' : isAccentBar ? rgba(skin.accent, 0.25) : skin.barBg;
          ctx.fillRect(x + 3 * wRes, topY + 3 * wRes, ww - 6 * wRes, tbH - 6 * wRes);
          const dotY = topY + tbH * 0.5;
          ['#ef4444', '#f59e0b', '#22c55e'].forEach((dc, idx) => {
            ctx.fillStyle = dc;
            ctx.beginPath();
            ctx.arc(x + ww - (22 + idx * 20) * wRes, dotY, 6 * wRes, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.font = `700 ${Math.round(17 * wRes)}px "JetBrains Mono", monospace`;
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(title, x + 16 * wRes, dotY);
          if (borderW > 0.05) {
            ctx.strokeStyle = skin.border;
            ctx.lineWidth = borderW;
            ctx.beginPath();
            ctx.roundRect(x, topY, ww, hh + tbH, radius * 0.6);
            ctx.stroke();
          }
        };

        drawWindow(sr.x, sr.y, sr.w, sr.h, `▶ ${channelName}_INTRO.EXE  —  ${gameTag}`, true);

        ctx.fillStyle = isRetro ? `rgba(14, 17, 24, ${Math.max(0.84, dim)})` : rgba(skin.panelBg, Math.max(0.45, dim));
        ctx.fillRect(cr.x, cr.y, cr.w, cr.h);
        drawWindow(cr.x, cr.y, cr.w, cr.h, `● ${panelTitle}`, false);

        if (br) {
          ctx.fillStyle = rgba(skin.panelBg, 0.92);
          ctx.beginPath();
          ctx.roundRect(br.x, br.y, br.w, br.h, radius * 0.5);
          ctx.fill();
          if (borderW > 0.05) {
            ctx.strokeStyle = skin.border;
            ctx.lineWidth = borderW;
            ctx.stroke();
          }
          ctx.font = `700 ${Math.round(14 * wRes)}px "JetBrains Mono", monospace`;
          ctx.fillStyle = skin.accent;
          ctx.textAlign = 'left';
          ctx.fillText('♫ NOW PLAYING // RADIO_STANDBY.MP3', br.x + 20 * wRes, br.y + 28 * wRes);
          ctx.font = `700 ${Math.round(22 * wRes)}px "Space Grotesk", sans-serif`;
          ctx.fillStyle = skin.text;
          ctx.fillText(musicTag, br.x + 20 * wRes, br.y + 62 * wRes);

          const bars = 20;
          const eqW = 240 * wRes;
          const eqX = br.x + br.w - eqW - 22 * wRes;
          const eqY = br.y + br.h - 18 * wRes;
          for (let i = 0; i < bars; i++) {
            const amp = audio && audio.bins
              ? (audio.bins[(i * 3) % audio.bins.length] / 255)
              : (0.25 + 0.65 * Math.abs(Math.sin(t * 4.5 + i * 0.55)));
            const bh = Math.max(6 * wRes, amp * 54 * wRes);
            ctx.fillStyle = i % 3 === 0 ? skin.accent : pal.colors[i % pal.colors.length];
            ctx.fillRect(eqX + i * (eqW / bars), eqY - bh, (eqW / bars) - 4 * wRes, bh);
          }
        }

        const taskH = Math.round(52 * wRes);
        const taskY = h - taskH;
        ctx.fillStyle = isRetro ? '#c0c0c0' : skin.barBg;
        ctx.fillRect(0, taskY, w, taskH);
        ctx.fillStyle = skin.border;
        ctx.fillRect(0, taskY, w, 2 * wRes);

        ctx.fillStyle = skin.accent;
        ctx.beginPath();
        ctx.roundRect(14 * wRes, taskY + 8 * wRes, 168 * wRes, taskH - 16 * wRes, 6 * wRes);
        ctx.fill();
        ctx.font = `800 ${Math.round(16 * wRes)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#050608';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`⊞ ${channelName}-OS`, 98 * wRes, taskY + taskH * 0.5);

        ctx.textAlign = 'left';
        ctx.fillStyle = isRetro ? '#111' : skin.muted;
        ctx.fillText(`CARTRIDGE: ${gameTag}   •   ${issueNum}   •   STANDBY ${cdStr}`, 205 * wRes, taskY + taskH * 0.5);
        ctx.textAlign = 'right';
        ctx.fillStyle = isRetro ? '#111' : skin.text;
        ctx.fillText(`LIVE  •  ${clockStr}`, w - 22 * wRes, taskY + taskH * 0.5);
      } else if (metrics.mode === 'glass-museum') {
        const cr = metrics.sideRect;
        const sr = metrics.stageRect;

        ctx.strokeStyle = rgba('#ffffff', 0.22);
        ctx.lineWidth = 1.5 * wRes;
        ctx.strokeRect(metrics.pad, metrics.pad, w - metrics.pad * 2, h - metrics.pad * 2);

        const px = sr.x + 18 * wRes;
        const py = sr.y + sr.h - 86 * wRes;
        ctx.fillStyle = 'rgba(5, 7, 12, 0.58)';
        ctx.beginPath();
        ctx.roundRect(px, py, 430 * wRes, 72 * wRes, 10 * wRes);
        ctx.fill();
        ctx.strokeStyle = rgba('#ffffff', 0.28);
        ctx.stroke();
        ctx.font = `700 ${Math.round(13 * wRes)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = skin.accent;
        ctx.textAlign = 'left';
        ctx.fillText(`EXHIBITION ${issueNum}  //  ${channelName}`, px + 16 * wRes, py + 25 * wRes);
        ctx.font = `700 ${Math.round(22 * wRes)}px "Space Grotesk", sans-serif`;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`${gameTag}  •  ${cdStr}`, px + 16 * wRes, py + 54 * wRes);

        ctx.fillStyle = `rgba(6, 8, 15, ${dim})`;
        ctx.beginPath();
        ctx.roundRect(cr.x, cr.y, cr.w, cr.h, radius);
        ctx.fill();
        const sheen = ctx.createLinearGradient(cr.x, cr.y, cr.x + cr.w, cr.y + cr.h * 0.55);
        sheen.addColorStop(0, 'rgba(255,255,255,0.14)');
        sheen.addColorStop(0.35, 'rgba(255,255,255,0.02)');
        sheen.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sheen;
        ctx.beginPath();
        ctx.roundRect(cr.x, cr.y, cr.w, cr.h, radius);
        ctx.fill();
        if (borderW > 0.05) {
          ctx.strokeStyle = rgba('#ffffff', 0.48);
          ctx.lineWidth = borderW;
          ctx.stroke();
        }

        ctx.font = `700 ${Math.round(15 * wRes)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.fillText(`✦ ${panelTitle}`, cr.x + 20 * wRes, cr.y + 30 * wRes);
        ctx.textAlign = 'right';
        ctx.fillStyle = rgba('#ffffff', 0.62);
        ctx.fillText(clockStr, cr.x + cr.w - 20 * wRes, cr.y + 30 * wRes);
        ctx.strokeStyle = rgba('#ffffff', 0.18);
        ctx.beginPath();
        ctx.moveTo(cr.x + 16 * wRes, cr.y + 44 * wRes);
        ctx.lineTo(cr.x + cr.w - 16 * wRes, cr.y + 44 * wRes);
        ctx.stroke();
      } else if (metrics.mode === 'magazine') {
        const sr = metrics.stageRect;
        const ir = metrics.infoRect;
        const cr = metrics.sideRect;

        if (borderW > 0.05) {
          ctx.strokeStyle = skin.border;
          ctx.lineWidth = Math.max(1.5 * wRes, borderW * 1.4);
          ctx.strokeRect(sr.x, sr.y, sr.w, sr.h);
        }

        ctx.fillStyle = skin.barBg;
        ctx.fillRect(sr.x, sr.y, Math.min(sr.w, 430 * wRes), 42 * wRes);
        ctx.font = `700 ${Math.round(16 * wRes)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${channelName} MAGAZINE  •  ${issueNum}`, sr.x + 16 * wRes, sr.y + 21 * wRes);

        if (ir) {
          ctx.fillStyle = skin.panelBg;
          ctx.fillRect(ir.x, ir.y, ir.w, ir.h);
          if (borderW > 0.05) {
            ctx.strokeStyle = skin.border;
            ctx.lineWidth = Math.max(1.5 * wRes, borderW * 1.4);
            ctx.strokeRect(ir.x, ir.y, ir.w, ir.h);
          }

          ctx.fillStyle = skin.accent;
          ctx.fillRect(ir.x, ir.y, ir.w, 34 * wRes);
          ctx.font = `800 ${Math.round(15 * wRes)}px "JetBrains Mono", monospace`;
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'left';
          ctx.fillText(`ISSUE ${issueNum}  //  LIVE`, ir.x + 14 * wRes, ir.y + 18 * wRes);
          ctx.font = `800 ${Math.round(32 * wRes)}px "Archivo Black", "Space Grotesk", sans-serif`;
          ctx.fillStyle = skin.text;
          ctx.fillText(gameTag, ir.x + 16 * wRes, ir.y + 76 * wRes);
          ctx.font = `600 ${Math.round(17 * wRes)}px "Space Grotesk", sans-serif`;
          ctx.fillStyle = skin.muted;
          ctx.fillText(`♫ ${musicTag}`, ir.x + 16 * wRes, ir.y + 114 * wRes);
          ctx.font = `700 ${Math.round(28 * wRes)}px "JetBrains Mono", monospace`;
          ctx.fillStyle = skin.text;
          ctx.fillText(cdStr, ir.x + 16 * wRes, ir.y + ir.h - 32 * wRes);
          drawBarcode(ctx, ir.x + ir.w - 185 * wRes, ir.y + ir.h - 68 * wRes, 165 * wRes, 50 * wRes, skin.text);
        }

        // Clean open editorial side box (no demo messages)
        ctx.fillStyle = ly.skin === 'paper' ? skin.panelBg : rgba(skin.panelBg, Math.max(0.7, dim));
        ctx.fillRect(cr.x, cr.y, cr.w, cr.h);
        if (borderW > 0.05) {
          ctx.strokeStyle = skin.border;
          ctx.lineWidth = Math.max(1.5 * wRes, borderW * 1.4);
          ctx.strokeRect(cr.x, cr.y, cr.w, cr.h);
        }
        ctx.font = `800 ${Math.round(16 * wRes)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = skin.text;
        ctx.textAlign = 'left';
        ctx.fillText(panelTitle, cr.x + 16 * wRes, cr.y + 26 * wRes);
        ctx.textAlign = 'right';
        ctx.fillStyle = skin.muted;
        ctx.fillText(clockStr, cr.x + cr.w - 16 * wRes, cr.y + 26 * wRes);
        ctx.fillStyle = skin.border;
        ctx.fillRect(cr.x, cr.y + 42 * wRes, cr.w, 2 * wRes);
      } else if (metrics.mode === 'pvm-studio') {
        const ob = metrics.outerStageBox;
        const sr = metrics.stageRect;
        const ir = metrics.infoRect;
        const cr = metrics.sideRect;

        ctx.save();
        ctx.strokeStyle = '#2b303b';
        ctx.lineWidth = 3 * wRes;
        ctx.fillStyle = '#1b1e24';
        ctx.fillRect(ob.x, ob.y, ob.w, sr.y - ob.y);
        ctx.fillRect(ob.x, sr.y + sr.h, ob.w, (ob.y + ob.h) - (sr.y + sr.h));
        ctx.fillRect(ob.x, sr.y, sr.x - ob.x, sr.h);
        ctx.fillRect(sr.x + sr.w, sr.y, (ob.x + ob.w) - (sr.x + sr.w), sr.h);
        ctx.strokeRect(ob.x, ob.y, ob.w, ob.h);

        ctx.strokeStyle = '#050608';
        ctx.lineWidth = 6 * wRes;
        ctx.strokeRect(sr.x, sr.y, sr.w, sr.h);
        const crtGlare = ctx.createRadialGradient(sr.x + sr.w * 0.14, sr.y + sr.h * 0.16, 4, sr.x + sr.w * 0.14, sr.y + sr.h * 0.16, sr.w * 0.25);
        crtGlare.addColorStop(0, 'rgba(255,255,255,0.12)');
        crtGlare.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = crtGlare;
        ctx.fillRect(sr.x, sr.y, sr.w, sr.h);

        ctx.font = `700 ${Math.round(24 * wRes)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#4ade80';
        ctx.shadowColor = 'rgba(74, 222, 128, 0.75)';
        ctx.shadowBlur = 10 * wRes;
        ctx.textAlign = 'right';
        ctx.fillText(clockStr, sr.x + sr.w - 20 * wRes, sr.y + 34 * wRes);
        ctx.shadowBlur = 0;

        const chinY = sr.y + sr.h + 28 * wRes;
        ctx.fillStyle = Math.floor(t * 2) % 2 === 0 ? '#ef4444' : '#7f1d1d';
        ctx.beginPath();
        ctx.arc(ob.x + 42 * wRes, chinY, 6 * wRes, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = `700 ${Math.round(13 * wRes)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#9ca3af';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`PVM-${channelName}  //  CH-03`, ob.x + 60 * wRes, chinY);
        for (let b = 0; b < 5; b++) {
          ctx.fillStyle = '#0f1116';
          ctx.beginPath();
          ctx.arc(ob.x + ob.w * 0.44 + b * 24 * wRes, chinY, 6 * wRes, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#3f4654';
          ctx.lineWidth = 1.5 * wRes;
          ctx.stroke();
        }
        ['#facc15', '#f8fafc', '#ef4444'].forEach((jc, ji) => {
          const jx = ob.x + ob.w - (110 - ji * 26) * wRes;
          ctx.fillStyle = jc;
          ctx.beginPath();
          ctx.arc(jx, chinY, 8 * wRes, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#090a0d';
          ctx.beginPath();
          ctx.arc(jx, chinY, 3.5 * wRes, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();

        if (ir) {
          ctx.fillStyle = '#15181e';
          ctx.beginPath();
          ctx.roundRect(ir.x, ir.y, ir.w, ir.h, radius * 0.6);
          ctx.fill();
          ctx.strokeStyle = '#313744';
          ctx.lineWidth = 3 * wRes;
          ctx.stroke();
          ctx.fillStyle = '#070a0d';
          ctx.fillRect(ir.x + 14 * wRes, ir.y + 14 * wRes, ir.w - 28 * wRes, ir.h - 28 * wRes);
          ctx.font = `700 ${Math.round(14 * wRes)}px "JetBrains Mono", monospace`;
          ctx.fillStyle = '#4ade80';
          ctx.textAlign = 'left';
          ctx.fillText('▶ DECK A // LOADING CARTRIDGE', ir.x + 28 * wRes, ir.y + 42 * wRes);
          ctx.font = `800 ${Math.round(28 * wRes)}px "Space Grotesk", sans-serif`;
          ctx.fillStyle = '#ffffff';
          ctx.fillText(gameTag, ir.x + 28 * wRes, ir.y + 82 * wRes);
          ctx.font = `600 ${Math.round(15 * wRes)}px "JetBrains Mono", monospace`;
          ctx.fillStyle = skin.accent;
          ctx.fillText(`STANDBY ${cdStr}  •  ♫ ${musicTag}`, ir.x + 28 * wRes, ir.y + ir.h - 32 * wRes);
        }

        ctx.fillStyle = '#181b22';
        ctx.beginPath();
        ctx.roundRect(cr.x, cr.y, cr.w, cr.h, radius * 0.6);
        ctx.fill();
        ctx.strokeStyle = '#313744';
        ctx.lineWidth = 3 * wRes;
        ctx.stroke();
        ctx.fillStyle = `rgba(6, 8, 12, ${Math.max(0.78, dim)})`;
        ctx.fillRect(cr.x + 12 * wRes, cr.y + 44 * wRes, cr.w - 24 * wRes, cr.h - 56 * wRes);
        ctx.font = `700 ${Math.round(15 * wRes)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#4ade80';
        ctx.textAlign = 'left';
        ctx.fillText(`● ${panelTitle}`, cr.x + 18 * wRes, cr.y + 26 * wRes);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#9ca3af';
        ctx.fillText('TELETEXT // LIVE', cr.x + cr.w - 18 * wRes, cr.y + 26 * wRes);
      } else if (metrics.mode === 'arcade-kiosk') {
        const sr = metrics.stageRect;
        const cr = metrics.sideRect;
        const mH = Math.round(70 * wRes);

        ctx.fillStyle = skin.barBg;
        ctx.beginPath();
        ctx.roundRect(metrics.pad, metrics.pad, w - metrics.pad * 2, mH, radius);
        ctx.fill();
        if (borderW > 0.05) {
          ctx.strokeStyle = skin.accent;
          ctx.lineWidth = Math.max(2 * wRes, borderW);
          ctx.stroke();
        }
        ctx.font = `900 ${Math.round(30 * wRes)}px "Archivo Black", "Bungee", sans-serif`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`★ ${channelName}  //  ${gameTag}`, metrics.pad + 26 * wRes, metrics.pad + mH * 0.5);
        ctx.font = `700 ${Math.round(22 * wRes)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = skin.accent;
        ctx.textAlign = 'right';
        ctx.fillText(`OPEN IN ${cdStr}  •  ${clockStr}`, w - metrics.pad - 26 * wRes, metrics.pad + mH * 0.5);

        if (borderW > 0.05) {
          ctx.strokeStyle = rgba(skin.accent, 0.85);
          ctx.lineWidth = Math.max(2 * wRes, borderW * 1.4);
          ctx.beginPath();
          ctx.roundRect(sr.x, sr.y, sr.w, sr.h, radius);
          ctx.stroke();
        }

        ctx.fillStyle = `rgba(7, 8, 14, ${dim})`;
        ctx.beginPath();
        ctx.roundRect(cr.x, cr.y, cr.w, cr.h, radius);
        ctx.fill();
        if (borderW > 0.05) {
          ctx.strokeStyle = skin.accent;
          ctx.lineWidth = Math.max(2 * wRes, borderW);
          ctx.stroke();
        }
        ctx.fillStyle = skin.accent;
        ctx.beginPath();
        ctx.roundRect(cr.x, cr.y, cr.w, 42 * wRes, [radius, radius, 0, 0]);
        ctx.fill();
        ctx.font = `800 ${Math.round(16 * wRes)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#050608';
        ctx.textAlign = 'left';
        ctx.fillText(`✦ ${panelTitle}`, cr.x + 18 * wRes, cr.y + 21 * wRes);
        ctx.textAlign = 'right';
        ctx.fillText(issueNum, cr.x + cr.w - 18 * wRes, cr.y + 21 * wRes);
      } else if (metrics.mode === 'cinema-dock') {
        const cr = metrics.sideRect;
        const sr = metrics.stageRect;

        ctx.fillStyle = `rgba(8, 10, 16, ${dim})`;
        ctx.beginPath();
        ctx.roundRect(cr.x, cr.y, cr.w, cr.h, radius);
        ctx.fill();
        const stripX = metrics.side === 'right' ? cr.x : cr.x + cr.w - 4 * wRes;
        ctx.fillStyle = skin.accent;
        ctx.fillRect(stripX, cr.y + radius, 4 * wRes, cr.h - radius * 2);
        if (borderW > 0.05) {
          ctx.strokeStyle = rgba('#ffffff', 0.22);
          ctx.lineWidth = borderW;
          ctx.beginPath();
          ctx.roundRect(cr.x, cr.y, cr.w, cr.h, radius);
          ctx.stroke();
        }
        ctx.font = `700 ${Math.round(15 * wRes)}px "JetBrains Mono", monospace`;
        ctx.fillStyle = skin.accent;
        ctx.textAlign = 'left';
        ctx.fillText(`● ${panelTitle}`, cr.x + 20 * wRes, cr.y + 30 * wRes);
        ctx.textAlign = 'right';
        ctx.fillStyle = rgba('#ffffff', 0.72);
        ctx.fillText(clockStr, cr.x + cr.w - 20 * wRes, cr.y + 30 * wRes);

        const pillW = Math.min(sr.w - 20 * wRes, 520 * wRes);
        const pillH = 54 * wRes;
        const pillX = sr.x + 10 * wRes;
        const pillY = h - metrics.pad - pillH;
        ctx.fillStyle = 'rgba(8, 10, 16, 0.72)';
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, pillW, pillH, pillH * 0.5);
        ctx.fill();
        ctx.strokeStyle = rgba(skin.accent, 0.5);
        ctx.stroke();
        ctx.font = `700 ${Math.round(17 * wRes)}px "Space Grotesk", sans-serif`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${channelName}  •  ${gameTag}  •  ♫ ${musicTag}`, pillX + 22 * wRes, pillY + pillH * 0.5);
      }

      ctx.restore();
    }

    return {
      computeLayoutMetrics,
      renderLayoutChrome
    };
  }

  IntroStudio.createLayoutRuntime = createLayoutRuntime;
  IntroStudio.LayoutRuntime = createLayoutRuntime();
})(window);

(function (global) {
  'use strict';

  const IntroStudio = (global.IntroStudio = global.IntroStudio || {});

  const GOOGLE_FONTS_HREF =
    'https://fonts.googleapis.com/css2?family=Anton&family=Archivo+Black&family=Audiowide&family=Bangers&family=Bebas+Neue&family=Big+Shoulders+Display:wght@700;900&family=Black+Ops+One&family=Bungee&family=Bungee+Shade&family=Chakra+Petch:wght@600;700&family=Cinzel+Decorative:wght@700;900&family=Creepster&family=Grenze+Gotisch:wght@700;900&family=JetBrains+Mono:wght@500;700&family=Lacquer&family=Major+Mono+Display&family=Metal+Mania&family=Michroma&family=Modak&family=Monoton&family=Montserrat:wght@600;800&family=New+Rocker&family=Nosifer&family=Orbitron:wght@700;900&family=Oswald:wght@600;700&family=Pacifico&family=Permanent+Marker&family=Pirata+One&family=Playfair+Display:wght@700;900&family=Press+Start+2P&family=Rajdhani:wght@600;700&family=Righteous&family=Rubik+Burned&family=Rubik+Glitch&family=Rubik+Mono+One&family=Rubik+Wet+Paint&family=Russo+One&family=Silkscreen:wght@400;700&family=Six+Caps&family=Space+Grotesk:wght@500;700&family=Special+Elite&family=Syne:wght@700;800&family=Teko:wght@600;700&family=Titan+One&family=UnifrakturMaguntia&family=Yellowtail&display=swap';

  IntroStudio.GOOGLE_FONTS_HREF = GOOGLE_FONTS_HREF;

  class IntroExporter {
    constructor(engine) {
      this.engine = engine;
      this.mediaRecorder = null;
      this.chunks = [];
      this.isRecording = false;
      this._timerId = null;
      this._progressInterval = null;
      this.audioDestStream = null;
      this.customFonts = []; // { family, dataUrl }
    }

    registerCustomFont(family, dataUrl) {
      this.customFonts = this.customFonts.filter((f) => f.family !== family);
      this.customFonts.push({ family, dataUrl });
    }

    getSupportedFormats() {
      const candidates = [
        { label: 'WebM VP9 (Best Quality + Alpha Transparency)', mime: 'video/webm;codecs=vp9', ext: 'webm' },
        { label: 'WebM VP9 + Audio (Alpha + Music)', mime: 'video/webm;codecs=vp9,opus', ext: 'webm' },
        { label: 'MP4 H.264 (Opaque BG, if supported)', mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
        { label: 'MP4 Standard', mime: 'video/mp4', ext: 'mp4' },
        { label: 'WebM VP8 (High Compatibility + Alpha)', mime: 'video/webm;codecs=vp8', ext: 'webm' },
        { label: 'WebM Generic', mime: 'video/webm', ext: 'webm' }
      ];
      if (typeof MediaRecorder === 'undefined') return [];
      return candidates.filter((c) => MediaRecorder.isTypeSupported(c.mime));
    }

    startRecording(options, callbacks) {
      if (this.isRecording) return false;
      const cb = callbacks || {};
      const canvas = this.engine.canvas;
      const fps = options.fps || 60;
      const durationSec = options.duration || 0;
      const bitrate = (options.bitrateMbps || 14) * 1_000_000;
      const mimeType = options.mimeType || (this.getSupportedFormats()[0] && this.getSupportedFormats()[0].mime) || 'video/webm';
      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';

      let videoStream;
      try {
        videoStream = canvas.captureStream(fps);
      } catch (err) {
        if (cb.onError) cb.onError('Could not capture canvas stream: ' + err.message);
        return false;
      }

      const tracks = [...videoStream.getVideoTracks()];
      if (options.includeAudio && this.audioDestStream) {
        const audioTracks = this.audioDestStream.getAudioTracks();
        if (audioTracks.length) tracks.push(...audioTracks);
      }

      const combinedStream = new MediaStream(tracks);
      this.chunks = [];

      try {
        const recOpts = { videoBitsPerSecond: bitrate };
        if (mimeType && MediaRecorder.isTypeSupported(mimeType)) {
          recOpts.mimeType = mimeType;
        }
        this.mediaRecorder = new MediaRecorder(combinedStream, recOpts);
      } catch (err) {
        try {
          this.mediaRecorder = new MediaRecorder(combinedStream);
        } catch (err2) {
          if (cb.onError) cb.onError('MediaRecorder startup failed: ' + err2.message);
          return false;
        }
      }

      const seamlessLoop = !!(options.seamlessLoop && durationSec > 0);
      const s3d = this.engine.config && this.engine.config.scene3d;
      const prevLoopOn = s3d ? !!s3d.perfectLoop : false;
      const prevLoopDur = s3d ? s3d.loopDuration : 8;
      if (seamlessLoop && s3d) {
        s3d.perfectLoop = true;
        s3d.loopDuration = durationSec;
        this.engine.time = 0;
        this.engine.render();
      }

      const startTime = performance.now();
      this.isRecording = true;

      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) this.chunks.push(e.data);
      };

      const restoreLoop = () => {
        if (seamlessLoop && s3d) {
          s3d.perfectLoop = prevLoopOn;
          s3d.loopDuration = prevLoopDur;
        }
      };

      this.mediaRecorder.onstop = () => {
        this.isRecording = false;
        this.engine.isExportMode = false;
        restoreLoop();
        clearTimeout(this._timerId);
        clearInterval(this._progressInterval);
        const blob = new Blob(this.chunks, { type: mimeType || 'video/webm' });
        const safeName = (this.engine.config.typography.title || 'stream-intro')
          .replace(/[^a-z0-9-_]+/gi, '_')
          .toLowerCase()
          .slice(0, 32) || 'stream-intro';
        const tag = seamlessLoop ? `_loop${durationSec}s` : '';
        const filename = `${safeName}${tag}_${this.engine.canvas.width}x${this.engine.canvas.height}_${fps}fps.${ext}`;
        this._downloadBlob(blob, filename);
        if (cb.onComplete) cb.onComplete({ filename, sizeBytes: blob.size, ext });
      };

      this.mediaRecorder.onerror = (ev) => {
        this.isRecording = false;
        this.engine.isExportMode = false;
        restoreLoop();
        clearTimeout(this._timerId);
        clearInterval(this._progressInterval);
        if (cb.onError) cb.onError('Recording error: ' + (ev.error ? ev.error.message : 'unknown'));
      };

      this.engine.isExportMode = true;
      if (!this.engine.running) this.engine.start();

      this.mediaRecorder.start(100);
      if (cb.onStart) cb.onStart();

      this._progressInterval = setInterval(() => {
        const elapsed = seamlessLoop ? this.engine.time : (performance.now() - startTime) / 1000;
        const pct = durationSec > 0 ? Math.min(100, (elapsed / durationSec) * 100) : 0;
        if (cb.onProgress) cb.onProgress({ elapsed, duration: durationSec, percent: pct });
        if (seamlessLoop && durationSec > 0 && this.engine.time >= durationSec - 0.016) {
          this.stopRecording();
        }
      }, 30);

      if (durationSec > 0) {
        this._timerId = setTimeout(() => {
          this.stopRecording();
        }, (durationSec + (seamlessLoop ? 0.35 : 0)) * 1000);
      }

      return true;
    }

    stopRecording() {
      if (!this.isRecording || !this.mediaRecorder) return;
      clearTimeout(this._timerId);
      clearInterval(this._progressInterval);
      if (this.mediaRecorder.state !== 'inactive') {
        this.mediaRecorder.stop();
      }
    }

    captureSnapshotPNG() {
      const safeName = (this.engine.config.typography.title || 'intro')
        .replace(/[^a-z0-9-_]+/gi, '_')
        .toLowerCase()
        .slice(0, 32) || 'intro';
      this.engine.canvas.toBlob((blob) => {
        if (blob) this._downloadBlob(blob, `${safeName}_frame.png`);
      }, 'image/png');
    }

    exportConfigJSON(config) {
      const safeName = (config.meta.name || config.typography.title || 'preset')
        .replace(/[^a-z0-9-_]+/gi, '_')
        .toLowerCase()
        .slice(0, 32);
      const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
      this._downloadBlob(blob, `${safeName}_preset.json`);
    }

    exportStandaloneOBSHTML(config, customFilename) {
      const bakedConfig = JSON.stringify(config).replace(/<\/script>/gi, '<\\/script>');
      const engine3dSource = IntroStudio.createWebGL3DRuntime ? IntroStudio.createWebGL3DRuntime.toString() : '';
      const layoutSource = IntroStudio.createLayoutRuntime ? IntroStudio.createLayoutRuntime.toString() : '';
      const engineSource = IntroStudio.createIntroEngineRuntime.toString();
      const isTransparent = !!(
        (config.layout && config.layout.transparentBg) ||
        (config.scene3d && config.scene3d.solo3DMode)
      );

      let customFontCSS = '';
      if (this.customFonts.length) {
        customFontCSS = this.customFonts
          .map((f) => `@font-face { font-family: "${f.family.replace(/"/g, '')}"; src: url("${f.dataUrl}"); }`)
          .join('\n');
      }

      const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${(config.typography.title || 'Stream Intro').replace(/</g, '&lt;')} — OBS Standby</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="${GOOGLE_FONTS_HREF}" rel="stylesheet" />
  <style>
    ${customFontCSS}
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100vw;
      height: 100vh;
      overflow: hidden;
      background: ${isTransparent ? 'transparent' : '#000'};
      display: flex;
      align-items: center;
      justify-content: center;
    }
    canvas {
      width: 100vw;
      height: 100vh;
      object-fit: contain;
      display: block;
    }
  </style>
</head>
<body>
  <canvas id="obsCanvas"></canvas>
  <script>
    (function() {
      const CONFIG = ${bakedConfig};
      window.IntroStudio = window.IntroStudio || {};
      ${engine3dSource}
      ${engine3dSource ? 'const WebGL3DRenderer = createWebGL3DRuntime(); window.IntroStudio.WebGL3DRenderer = WebGL3DRenderer;' : ''}
      ${layoutSource}
      ${layoutSource ? 'const LayoutRuntime = createLayoutRuntime(); window.IntroStudio.LayoutRuntime = LayoutRuntime;' : ''}
      ${engineSource}
      const IntroEngine = createIntroEngineRuntime();
      const canvas = document.getElementById('obsCanvas');
      const engine = new IntroEngine(canvas, CONFIG);
      engine.isExportMode = true;
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function() {
          engine.start();
        });
      } else {
        engine.start();
      }
      window.addEventListener('keydown', function(e) {
        if (e.key === 'r' || e.key === 'R') engine.resetCountdown();
      });
    })();
  </script>
</body>
</html>`;

      const safeName = (config.typography.title || 'stream-intro')
        .replace(/[^a-z0-9-_]+/gi, '_')
        .toLowerCase()
        .slice(0, 32) || 'stream-intro';
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      this._downloadBlob(blob, customFilename || `${safeName}_OBS_Standby.html`);
    }

    exportStandaloneSolo3DOBSHTML(config) {
      const copy = IntroStudio.deepClone(config);
      copy.scene3d = copy.scene3d || {};
      copy.scene3d.enabled = true;
      copy.scene3d.solo3DMode = true;
      copy.scene3d.perfectLoop = true;
      copy.layout = copy.layout || {};
      copy.layout.transparentBg = true;
      const safeName = (copy.typography.title || 'text_3d')
        .replace(/[^a-z0-9-_]+/gi, '_')
        .toLowerCase()
        .slice(0, 28) || 'text_3d';
      this.exportStandaloneOBSHTML(copy, `${safeName}_Solo3D_Alpha_OBS.html`);
    }

    _downloadBlob(blob, filename) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 1500);
    }
  }

  IntroStudio.IntroExporter = IntroExporter;
})(window);

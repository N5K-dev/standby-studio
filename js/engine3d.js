(function (global) {
  'use strict';

  const IntroStudio = (global.IntroStudio = global.IntroStudio || {});

  /**
   * Self-contained native WebGL 3D engine for:
   * - True 3D extruded beveled metallic/chrome/glass/holographic typography (any Google/custom font!)
   * - Up to 3 independent 3D orbital text ribbons/rings/helixes wrapping IN FRONT & BEHIND hero text with real Z-buffer occlusion
   * - Procedural 3D sculptural props (Glass Star, Torus Knot, Mercury Spheres, Gyro Rings, Crystal Shards, Voxels)
   * - Procedural HDRI Studio Environment Map shaders (Studio Chrome softboxes, Amethyst, Oil-Slick, Bubble, Gold, Neon, Glass)
   * Serialized cleanly via `createWebGL3DRuntime.toString()` for zero-dependency OBS standalone HTML export!
   */
  function createWebGL3DRuntime() {
    // ---- Minimal Fast Mat4 / Vec3 Math ----
    function mat4Identity() {
      return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    }

    function mat4Multiply(a, b) {
      const out = new Float32Array(16);
      for (let c = 0; c < 4; c++) {
        const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
        out[c * 4]     = a[0] * b0 + a[4] * b1 + a[8]  * b2 + a[12] * b3;
        out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9]  * b2 + a[13] * b3;
        out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
        out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
      }
      return out;
    }

    function mat4Perspective(fovRad, aspect, near, far) {
      const f = 1.0 / Math.tan(fovRad * 0.5);
      const nf = 1 / (near - far);
      const out = new Float32Array(16);
      out[0] = f / aspect;
      out[5] = f;
      out[10] = (far + near) * nf;
      out[11] = -1;
      out[14] = 2 * far * near * nf;
      return out;
    }

    function mat4Translate(x, y, z) {
      const m = mat4Identity();
      m[12] = x; m[13] = y; m[14] = z;
      return m;
    }

    function mat4Scale(x, y, z) {
      const m = mat4Identity();
      m[0] = x; m[5] = y; m[10] = z;
      return m;
    }

    function mat4RotateX(a) {
      const c = Math.cos(a), s = Math.sin(a);
      const m = mat4Identity();
      m[5] = c; m[6] = s; m[9] = -s; m[10] = c;
      return m;
    }

    function mat4RotateY(a) {
      const c = Math.cos(a), s = Math.sin(a);
      const m = mat4Identity();
      m[0] = c; m[2] = -s; m[8] = s; m[10] = c;
      return m;
    }

    function mat4RotateZ(a) {
      const c = Math.cos(a), s = Math.sin(a);
      const m = mat4Identity();
      m[0] = c; m[1] = s; m[4] = -s; m[5] = c;
      return m;
    }

    function mat4Euler(rx, ry, rz) {
      return mat4Multiply(mat4Multiply(mat4RotateY(ry), mat4RotateX(rx)), mat4RotateZ(rz));
    }

    function hexToVec3(hex) {
      if (!hex || typeof hex !== 'string') return [1, 1, 1];
      let h = hex.trim().replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      const n = parseInt(h, 16);
      if (isNaN(n)) return [1, 1, 1];
      return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
    }

    // ---- Shared Studio HDRI Environment Shader Snippet ----
    const ENV_GLSL = `
      vec3 sampleStudioEnv(vec3 R, int matId, float t, vec3 tintCol, float contrastAmt) {
        vec3 r = normalize(R);
        float ang = atan(r.z, r.x) + t;
        float elev = r.y;

        // Sharp studio softbox panels (creates authentic Nordi5ke glossy black/silver/white chrome reflections!)
        float panel1 = smoothstep(0.45, 0.72, sin(ang * 2.0 + elev * 1.6));
        float panel2 = smoothstep(0.62, 0.88, cos(ang * 3.0 - elev * 2.4 + 0.8));
        float horizon = exp(-abs(elev + 0.08 * sin(ang * 2.0)) * 7.5);
        float topLight = smoothstep(0.28, 0.86, elev);
        float darkValley = smoothstep(-0.65, 0.15, elev);
        float specStreak = pow(max(0.0, sin(ang * 4.0 + elev * 3.2)), 6.0);

        if (matId == 0) {
          // 0: STUDIO CHROME (Nordi5ke iconic high-contrast obsidian-black / polished silver / bright white!)
          float luma = 0.04 + 0.24 * darkValley + 0.78 * panel1 * (0.4 + 0.6 * topLight) + 0.92 * panel2 * 0.65 + 0.85 * horizon + 0.65 * specStreak;
          luma = clamp(pow(luma, 1.0 + contrastAmt * 0.45), 0.0, 1.35);
          vec3 col = vec3(luma * 0.97, luma * 0.99, luma * 1.04);
          return mix(col, col * tintCol, 0.18);
        }
        if (matId == 1) {
          // 1: AMETHYST VIOLET CHROME (GOAT style!)
          float luma = 0.03 + 0.62 * panel1 + 0.85 * horizon + 0.75 * panel2;
          vec3 deepV = vec3(0.05, 0.01, 0.12);
          vec3 midV = vec3(0.62, 0.22, 0.95);
          vec3 hiV = vec3(1.0, 0.88, 1.0);
          vec3 c = mix(deepV, midV, clamp(luma * 0.9, 0.0, 1.0));
          c = mix(c, hiV, smoothstep(0.75, 1.35, luma + specStreak * 0.6));
          return c;
        }
        if (matId == 2) {
          // 2: OIL-SLICK HOLOGRAPHIC (DEATH / Cyber-Sigil iridescent rainbow chrome!)
          float phase = ang * 2.0 + elev * 4.2 + t * 2.0;
          vec3 irid = 0.52 + 0.48 * cos(phase + vec3(0.0, 2.094, 4.188));
          float band = smoothstep(0.18, 0.75, panel1 * 0.7 + horizon * 0.85 + panel2 * 0.5);
          vec3 c = mix(vec3(0.03, 0.03, 0.06), irid * 1.25, band);
          c += vec3(1.0) * pow(max(0.0, panel2 * horizon + specStreak * 0.7), 1.5);
          return c;
        }
        if (matId == 3) {
          // 3: DELUXE BUBBLE CHROME (Ice Cyan top + Hot Magenta lower bounce + white horizon!)
          vec3 topC = vec3(0.45, 0.92, 1.0);
          vec3 botC = vec3(1.0, 0.08, 0.48);
          vec3 base = mix(botC, topC, smoothstep(-0.35, 0.45, elev + 0.15 * sin(ang * 2.0)));
          vec3 c = mix(vec3(0.12, 0.01, 0.08), base, 0.35 + 0.65 * (panel1 * 0.65 + darkValley * 0.45));
          c += vec3(1.0) * (horizon * 0.75 + specStreak * 0.8 + panel2 * 0.45);
          return c;
        }
        if (matId == 4) {
          // 4: LIQUID GOLD ARENA
          float luma = 0.06 + 0.65 * panel1 + 0.82 * horizon + 0.6 * panel2;
          vec3 darkG = vec3(0.14, 0.07, 0.01);
          vec3 gold = vec3(1.0, 0.76, 0.16);
          vec3 whiteG = vec3(1.0, 0.97, 0.84);
          vec3 c = mix(darkG, gold, clamp(luma, 0.0, 1.0));
          return mix(c, whiteG, smoothstep(0.82, 1.45, luma + specStreak * 0.7));
        }
        if (matId == 5) {
          // 5: LIQUID GLASS REFRACTION (Glass Star Entity!)
          float fres = pow(1.0 - abs(r.z), 1.8);
          vec3 glass = vec3(0.06, 0.08, 0.14) + vec3(0.65, 0.82, 1.0) * (panel1 * 0.55 + fres * 0.75);
          glass += vec3(1.0) * (horizon * 0.95 + specStreak * 0.9 + panel2 * 0.5);
          glass.r += fres * 0.22 * sin(ang * 2.0);
          glass.b += fres * 0.3;
          return glass;
        }
        if (matId == 6) {
          // 6: CYBER NEON CHROME (Cyan + Hot Pink + Acid)
          vec3 leftN = vec3(0.0, 0.94, 1.0);
          vec3 rightN = vec3(1.0, 0.06, 0.52);
          vec3 nCol = mix(leftN, rightN, smoothstep(-0.5, 0.5, r.x));
          vec3 c = mix(vec3(0.03, 0.03, 0.08), nCol * 1.15, 0.35 + 0.65 * (panel1 + horizon * 0.6));
          c += vec3(0.85, 1.0, 0.2) * specStreak * 0.75;
          return c;
        }
        // 7: TINTED METALLIC / MATTE COLOR
        float diff = 0.28 + 0.55 * topLight + 0.42 * panel1 + 0.4 * horizon;
        return tintCol * diff + vec3(1.0) * specStreak * 0.5;
      }
    `;

    // ---- Shader 1: Extruded 3D Text / Beveled Glyph Stack & Orbital Text Ribbons ----
    const TEXT_VS = `
      attribute vec3 aPos;
      attribute vec2 aUv;
      attribute vec3 aNormal;
      attribute float aSlice; // -1 = back, 0 = side wall, 1 = front face, 2 = curved ribbon

      uniform mat4 uProj;
      uniform mat4 uView;
      uniform mat4 uModel;
      uniform float uBend;
      uniform float uWave;
      uniform float uTwist;
      uniform float uTime;
      uniform float uWavePhase;

      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      varying float vSlice;
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;

      void main() {
        vec3 p = aPos;
        vec3 n = aNormal;

        // Optional 3D cylindrical bend, corkscrew twist & liquid wave on Hero 3D text!
        if (abs(uBend) > 0.001 && aSlice < 1.5) {
          float ang = p.x * uBend;
          float rad = 1.0 / uBend;
          float zOff = p.z;
          p.x = sin(ang) * (rad + zOff);
          p.z = (cos(ang) - 1.0) * rad + cos(ang) * zOff;
          float nx = n.x * cos(ang) + n.z * sin(ang);
          float nz = -n.x * sin(ang) + n.z * cos(ang);
          n.x = nx; n.z = nz;
        }
        if (abs(uTwist) > 0.001 && aSlice < 1.5) {
          float tw = p.x * uTwist;
          float ct = cos(tw);
          float st = sin(tw);
          float ny = p.y * ct - p.z * st;
          float nz = p.y * st + p.z * ct;
          p.y = ny; p.z = nz;
          float nny = n.y * ct - n.z * st;
          float nnz = n.y * st + n.z * ct;
          n.y = nny; n.z = nnz;
        }
        if (abs(uWave) > 0.001 && aSlice < 1.5) {
          float wOff = sin(p.x * 2.4 + uWavePhase * 2.0) * uWave * 0.24;
          p.y += wOff;
          p.z += cos(p.x * 2.0 + uWavePhase) * uWave * 0.2;
        }

        vec4 worldPos = uModel * vec4(p, 1.0);
        vec4 viewPos = uView * worldPos;
        gl_Position = uProj * viewPos;

        vUv = aUv;
        mat3 rotMat = mat3(uModel[0].xyz, uModel[1].xyz, uModel[2].xyz);
        vWorldNormal = normalize(rotMat * n);
        vViewDir = normalize(-viewPos.xyz);
        vSlice = aSlice;
        vLocalPos = p;
        vWorldPos = worldPos.xyz;
      }
    `;

    const TEXT_FS = `
      precision highp float;
      uniform sampler2D uTex;
      uniform vec2 uTexel;
      uniform int uMatId;
      uniform float uTime;
      uniform float uBevel;
      uniform float uSpec;
      uniform float uContrast;
      uniform float uBackDarken;
      uniform vec3 uTint;
      uniform float uRibbonMode;
      uniform float uZClip;
      uniform vec3 uPlaneN;

      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      varying float vSlice;
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;

      ${ENV_GLSL}

      void main() {
        float planeSide = dot(vWorldPos, uPlaneN);
        if (uZClip < -0.5 && planeSide > 0.0) discard;
        if (uZClip > 0.5 && planeSide <= 0.0) discard;
        vec4 texel = texture2D(uTex, vUv);
        float a = texel.a;
        if (a < 0.42) discard;

        // Compute smooth 3D glyph bevel gradient from alpha mask (multi-tap Sobel!)
        vec2 stepPx = uTexel * (1.5 + uBevel * 3.8);
        float aL = texture2D(uTex, vUv - vec2(stepPx.x, 0.0)).a;
        float aR = texture2D(uTex, vUv + vec2(stepPx.x, 0.0)).a;
        float aD = texture2D(uTex, vUv - vec2(0.0, stepPx.y)).a;
        float aU = texture2D(uTex, vUv + vec2(0.0, stepPx.y)).a;
        vec2 grad = vec2(aL - aR, aD - aU);

        vec3 baseN = normalize(vWorldNormal);
        if (!gl_FrontFacing) baseN = -baseN;

        vec3 N = baseN;
        float isSide = 0.0;
        vec3 tangentX = normalize(cross(abs(baseN.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), baseN));
        vec3 tangentY = normalize(cross(baseN, tangentX));

        if (vSlice > -0.5 && vSlice < 0.5) {
          // Extruded 3D side wall slice! Derive outward world-space metallic side normal from glyph contour gradient!
          isSide = 1.0;
          float gLen = length(grad);
          if (gLen > 0.015) {
            vec2 gDir = grad / gLen;
            N = normalize(tangentX * gDir.x - tangentY * gDir.y + baseN * 0.16);
          }
        } else {
          // Front / Back / Curved Orbital Ribbon face: inflate bevel normal near glyph edges!
          float bevelAmt = uBevel * 1.45;
          N = normalize(baseN + tangentX * (grad.x * bevelAmt) - tangentY * (grad.y * bevelAmt));
        }

        vec3 V = normalize(vViewDir);
        vec3 R = reflect(-V, N);
        vec3 envCol = sampleStudioEnv(R, uMatId, uTime, uTint, uContrast);

        // Fresnel metallic rim highlight
        float ndv = max(0.0, dot(N, V));
        float fresnel = pow(1.0 - ndv, 3.0);

        // Directional studio key & rim lights
        vec3 keyDir = normalize(vec3(0.45, 0.68, 0.72));
        vec3 rimDir = normalize(vec3(-0.7, 0.35, -0.55));
        float specKey = pow(max(0.0, dot(R, keyDir)), 22.0) * (0.65 + uSpec * 0.85);
        float specRim = pow(max(0.0, dot(R, rimDir)), 14.0) * (0.45 + uSpec * 0.55);

        vec3 color = envCol * (0.72 + 0.45 * uSpec);
        color += vec3(1.0) * (specKey * 0.85 + specRim * 0.45);
        color += mix(vec3(1.0), uTint, 0.4) * fresnel * (0.35 + uSpec * 0.4);

        // Slightly darker metallic shading on extruded 3D sidewalls for unmistakable depth readability!
        if (isSide > 0.5) {
          color *= 0.62;
          color += vec3(0.95) * fresnel * 0.45;
        }

        // Orbital ribbon back-side depth shading (just like "DALE TIEMPO" turning dark chrome behind "Nordi5ke"!)
        if (uRibbonMode > 0.5) {
          float frontFacing = gl_FrontFacing ? 1.0 : (1.0 - uBackDarken * 0.68);
          float depthFade = clamp(0.42 + (vWorldNormal.z * 0.35 + 0.45), 0.25, 1.15);
          color *= frontFacing * depthFade;
        }

        gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
      }
    `;

    // ---- Shader 2: Solid 3D Sculptural Meshes (Torus Knot, Glass Star, Spheres, Rings, Voxels) ----
    const MESH_VS = `
      attribute vec3 aPos;
      attribute vec3 aNormal;
      uniform mat4 uProj;
      uniform mat4 uView;
      uniform mat4 uModel;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;

      void main() {
        vec4 worldPos = uModel * vec4(aPos, 1.0);
        vec4 viewPos = uView * worldPos;
        gl_Position = uProj * viewPos;
        mat3 rotMat = mat3(uModel[0].xyz, uModel[1].xyz, uModel[2].xyz);
        vWorldNormal = normalize(rotMat * aNormal);
        vViewDir = normalize(-viewPos.xyz);
      }
    `;

    const MESH_FS = `
      precision highp float;
      uniform int uMatId;
      uniform float uTime;
      uniform float uSpec;
      uniform float uContrast;
      uniform vec3 uTint;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;

      ${ENV_GLSL}

      void main() {
        vec3 N = normalize(vWorldNormal);
        if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(vViewDir);
        vec3 R = reflect(-V, N);
        vec3 envCol = sampleStudioEnv(R, uMatId, uTime, uTint, uContrast);
        float fresnel = pow(1.0 - max(0.0, dot(N, V)), 3.0);
        vec3 keyDir = normalize(vec3(0.45, 0.7, 0.75));
        float spec = pow(max(0.0, dot(R, keyDir)), 28.0) * (0.7 + uSpec * 0.9);
        vec3 col = envCol * (0.78 + 0.38 * uSpec) + vec3(1.0) * spec + mix(vec3(1.0), uTint, 0.35) * fresnel * 0.55;
        gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
      }
    `;

    const MAT_MAP = {
      'studio-chrome': 0,
      'amethyst-violet': 1,
      'oil-slick': 2,
      'bubble-magenta': 3,
      'liquid-gold': 4,
      'ice-glass': 5,
      'cyber-neon': 6,
      'tinted-metal': 7
    };

    // ---- Procedural 3D Mesh Builders ----
    function buildExtrudedStackGeometry(slices, width, height, depth) {
      // High-performance 28-slice chamfered 3D stack rendered front-to-back for Early-Z speedup!
      const positions = [];
      const uvs = [];
      const normals = [];
      const sliceAttr = [];
      const indices = [];
      const count = Math.max(8, slices);
      const xSegs = 12;
      const hw = width * 0.5;
      const hh = height * 0.5;
      let vOff = 0;

      for (let idxSlice = 0; idxSlice < count; idxSlice++) {
        // Draw front-to-back (count-1 down to 0) so opaque front layers reject hidden back fragments!
        const i = count - 1 - idxSlice;
        const f = count === 1 ? 0.5 : i / (count - 1);
        const z = (f - 0.5) * depth;
        const isFront = i === count - 1;
        const isBack = i === 0;
        const sTag = isFront ? 1.0 : isBack ? -1.0 : 0.0;
        const nz = isBack ? -1.0 : 1.0;

        // Subtle rounded chamfer expansion on front/back edge slices for Cinema 4D cast-metal silhouette
        const edgeDist = Math.min(f, 1 - f);
        const chamfer = edgeDist < 0.08 ? 0.992 + (edgeDist / 0.08) * 0.008 : 1.0;

        for (let sx = 0; sx <= xSegs; sx++) {
          const u = sx / xSegs;
          const x = (-hw + u * width) * chamfer;
          positions.push(x, -hh * chamfer, z, x, hh * chamfer, z);
          uvs.push(u, 1, u, 0);
          normals.push(0, 0, nz, 0, 0, nz);
          sliceAttr.push(sTag, sTag);
          if (sx < xSegs) {
            const b = vOff + sx * 2;
            indices.push(b, b + 2, b + 3, b, b + 3, b + 1);
          }
        }
        vOff += (xSegs + 1) * 2;
      }
      return {
        pos: new Float32Array(positions),
        uv: new Float32Array(uvs),
        norm: new Float32Array(normals),
        slice: new Float32Array(sliceAttr),
        idx: new Uint16Array(indices)
      };
    }

    function buildOrbitalRibbonGeometry(mode, radiusX, radiusZ, bandHeight, depth, turns) {
      const segs = 64;
      const layers = depth > 0.015 ? 5 : 1;
      const positions = [];
      const uvs = [];
      const normals = [];
      const sliceAttr = [];
      const indices = [];

      let vertOffset = 0;
      for (let l = 0; l < layers; l++) {
        const lf = layers === 1 ? 0.5 : l / (layers - 1);
        const rOff = (lf - 0.5) * depth;
        const isOuter = l === layers - 1 || layers === 1;
        const isInner = l === 0 && layers > 1;
        const sTag = (isOuter || isInner) ? 2.0 : 0.0;

        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          // Angle goes PI -> -PI so front (+Z) sweeps Left (-X) to Right (+X) and text reads cleanly!
          const a = Math.PI - u * Math.PI * 2 * (turns || 1);
          const ca = Math.cos(a);
          const sa = Math.sin(a);
          const rx = radiusX + rOff;
          const rz = radiusZ + rOff;

          let x0, y0, z0, x1, y1, z1, nx, ny, nz;

          if (mode === 'halo') {
            // Flat Saturn ring lying in XZ plane
            const rIn = Math.max(0.2, rx - bandHeight * 0.5);
            const rOut = rx + bandHeight * 0.5;
            const zIn = Math.max(0.2, rz - bandHeight * 0.5);
            const zOut = rz + bandHeight * 0.5;
            const yShift = (lf - 0.5) * depth;
            x0 = ca * rOut; y0 = yShift; z0 = sa * zOut;
            x1 = ca * rIn;  y1 = yShift; z1 = sa * zIn;
            nx = 0; ny = 1; nz = 0;
          } else {
            let yCenter = 0;
            if (mode === 'helix') {
              yCenter = (u - 0.5) * bandHeight * 3.4;
            } else if (mode === 'wave-ribbon') {
              yCenter = Math.sin(a * 2.0) * bandHeight * 1.15;
            }
            x0 = ca * rx; y0 = yCenter - bandHeight * 0.5; z0 = sa * rz;
            x1 = ca * rx; y1 = yCenter + bandHeight * 0.5; z1 = sa * rz;
            nx = ca; ny = 0; nz = sa;
          }

          positions.push(x0, y0, z0, x1, y1, z1);
          uvs.push(u, 1, u, 0);
          normals.push(nx, ny, nz, nx, ny, nz);
          sliceAttr.push(sTag, sTag);

          if (i < segs) {
            const b = vertOffset + i * 2;
            indices.push(b, b + 2, b + 3, b, b + 3, b + 1);
          }
        }
        vertOffset += (segs + 1) * 2;
      }

      return {
        pos: new Float32Array(positions),
        uv: new Float32Array(uvs),
        norm: new Float32Array(normals),
        slice: new Float32Array(sliceAttr),
        idx: new Uint16Array(indices)
      };
    }

    function buildSphereMesh(rad, latSegs, lonSegs) {
      const pos = [], norm = [], idx = [];
      for (let y = 0; y <= latSegs; y++) {
        const v = y / latSegs;
        const theta = v * Math.PI;
        for (let x = 0; x <= lonSegs; x++) {
          const u = x / lonSegs;
          const phi = u * Math.PI * 2;
          const nx = Math.sin(theta) * Math.cos(phi);
          const ny = Math.cos(theta);
          const nz = Math.sin(theta) * Math.sin(phi);
          pos.push(nx * rad, ny * rad, nz * rad);
          norm.push(nx, ny, nz);
        }
      }
      for (let y = 0; y < latSegs; y++) {
        for (let x = 0; x < lonSegs; x++) {
          const a = y * (lonSegs + 1) + x;
          const b = a + lonSegs + 1;
          idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
      return { pos: new Float32Array(pos), norm: new Float32Array(norm), idx: new Uint16Array(idx) };
    }

    function buildTorusKnotMesh(R, r, p, q, tubSegs, radSegs) {
      const pos = [], norm = [], idx = [];
      const pointOnCurve = (u) => {
        const qu = q * u;
        const pu = p * u;
        const cs = Math.cos(qu);
        return [
          R * (2 + cs) * 0.5 * Math.cos(pu),
          R * (2 + cs) * 0.5 * Math.sin(pu),
          R * Math.sin(qu) * 0.5
        ];
      };
      for (let i = 0; i <= tubSegs; i++) {
        const u = (i / tubSegs) * Math.PI * 2;
        const p0 = pointOnCurve(u);
        const p1 = pointOnCurve(u + 0.01);
        let tx = p1[0] - p0[0], ty = p1[1] - p0[1], tz = p1[2] - p0[2];
        const tl = Math.hypot(tx, ty, tz) || 1;
        tx /= tl; ty /= tl; tz /= tl;
        // Normal frame
        let nx = p0[0], ny = p0[1], nz = p0[2];
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        // Binormal = T x N
        let bx = ty * nz - tz * ny;
        let by = tz * nx - tx * nz;
        let bz = tx * ny - ty * nx;
        const bl = Math.hypot(bx, by, bz) || 1;
        bx /= bl; by /= bl; bz /= bl;
        // Re-orthogonalize N = B x T
        nx = by * tz - bz * ty;
        ny = bz * tx - bx * tz;
        nz = bx * ty - by * tx;

        for (let j = 0; j <= radSegs; j++) {
          const v = (j / radSegs) * Math.PI * 2;
          const cv = Math.cos(v), sv = Math.sin(v);
          const vnx = nx * cv + bx * sv;
          const vny = ny * cv + by * sv;
          const vnz = nz * cv + bz * sv;
          pos.push(p0[0] + vnx * r, p0[1] + vny * r, p0[2] + vnz * r);
          norm.push(vnx, vny, vnz);
        }
      }
      for (let i = 0; i < tubSegs; i++) {
        for (let j = 0; j < radSegs; j++) {
          const a = i * (radSegs + 1) + j;
          const b = (i + 1) * (radSegs + 1) + j;
          idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
      return { pos: new Float32Array(pos), norm: new Float32Array(norm), idx: new Uint16Array(idx) };
    }

    function buildGlassStar3DMesh(rx, ry, rz) {
      // Elongated 3D 6-tip faceted crystal star (Glass Star Entity in true 3D!)
      const tips = [
        [0, ry, 0], [0, -ry, 0],
        [rx, 0, 0], [-rx, 0, 0],
        [0, 0, rz], [0, 0, -rz]
      ];
      const waist = Math.min(rx, ry) * 0.16;
      const mid = [
        [waist, waist, waist], [-waist, waist, waist],
        [-waist, -waist, waist], [waist, -waist, waist],
        [waist, waist, -waist], [-waist, waist, -waist],
        [-waist, -waist, -waist], [waist, -waist, -waist]
      ];
      const pos = [], norm = [], idx = [];
      const pushTri = (a, b, c) => {
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
        const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const l = Math.hypot(nx, ny, nz) || 1;
        nx /= l; ny /= l; nz /= l;
        const base = pos.length / 3;
        pos.push(...a, ...b, ...c);
        norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
        idx.push(base, base + 1, base + 2);
      };
      // Top spike (+Y) -> mid 0,1,5,4
      pushTri(tips[0], mid[0], mid[1]); pushTri(tips[0], mid[1], mid[5]);
      pushTri(tips[0], mid[5], mid[4]); pushTri(tips[0], mid[4], mid[0]);
      // Bottom spike (-Y) -> mid 3,2,6,7
      pushTri(tips[1], mid[2], mid[3]); pushTri(tips[1], mid[6], mid[2]);
      pushTri(tips[1], mid[7], mid[6]); pushTri(tips[1], mid[3], mid[7]);
      // Right spike (+X) -> mid 0,4,7,3
      pushTri(tips[2], mid[4], mid[7]); pushTri(tips[2], mid[7], mid[3]);
      pushTri(tips[2], mid[3], mid[0]); pushTri(tips[2], mid[0], mid[4]);
      // Left spike (-X) -> mid 1,2,6,5
      pushTri(tips[3], mid[1], mid[2]); pushTri(tips[3], mid[2], mid[6]);
      pushTri(tips[3], mid[6], mid[5]); pushTri(tips[3], mid[5], mid[1]);
      // Front spike (+Z) -> mid 0,3,2,1
      pushTri(tips[4], mid[0], mid[3]); pushTri(tips[4], mid[3], mid[2]);
      pushTri(tips[4], mid[2], mid[1]); pushTri(tips[4], mid[1], mid[0]);
      // Back spike (-Z) -> mid 4,5,6,7
      pushTri(tips[5], mid[5], mid[4]); pushTri(tips[5], mid[6], mid[5]);
      pushTri(tips[5], mid[7], mid[6]); pushTri(tips[5], mid[4], mid[7]);
      return { pos: new Float32Array(pos), norm: new Float32Array(norm), idx: new Uint16Array(idx) };
    }

    function buildBoxMesh(s) {
      const h = s * 0.5;
      const faces = [
        [[ -h,-h, h],[ h,-h, h],[ h, h, h],[-h, h, h], [ 0, 0, 1]],
        [[  h,-h,-h],[-h,-h,-h],[-h, h,-h],[ h, h,-h], [ 0, 0,-1]],
        [[ -h, h, h],[ h, h, h],[ h, h,-h],[-h, h,-h], [ 0, 1, 0]],
        [[ -h,-h,-h],[ h,-h,-h],[ h,-h, h],[-h,-h, h], [ 0,-1, 0]],
        [[  h,-h, h],[ h,-h,-h],[ h, h,-h],[ h, h, h], [ 1, 0, 0]],
        [[ -h,-h,-h],[-h,-h, h],[-h, h, h],[-h, h,-h], [-1, 0, 0]]
      ];
      const pos = [], norm = [], idx = [];
      faces.forEach((f) => {
        const b = pos.length / 3;
        for (let i = 0; i < 4; i++) { pos.push(...f[i]); norm.push(...f[4]); }
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      });
      return { pos: new Float32Array(pos), norm: new Float32Array(norm), idx: new Uint16Array(idx) };
    }

    function buildTorusRingMesh(R, r, segs, tubeSegs) {
      const pos = [], norm = [], idx = [];
      for (let i = 0; i <= segs; i++) {
        const u = (i / segs) * Math.PI * 2;
        const cu = Math.cos(u), su = Math.sin(u);
        for (let j = 0; j <= tubeSegs; j++) {
          const v = (j / tubeSegs) * Math.PI * 2;
          const cv = Math.cos(v), sv = Math.sin(v);
          const rr = R + r * cv;
          pos.push(rr * cu, r * sv, rr * su);
          norm.push(cv * cu, sv, cv * su);
        }
      }
      for (let i = 0; i < segs; i++) {
        for (let j = 0; j < tubeSegs; j++) {
          const a = i * (tubeSegs + 1) + j;
          const b = (i + 1) * (tubeSegs + 1) + j;
          idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
      return { pos: new Float32Array(pos), norm: new Float32Array(norm), idx: new Uint16Array(idx) };
    }

    class WebGL3DRenderer {
      constructor(width, height) {
        this.canvas = document.createElement('canvas');
        this.canvas.width = width || 1920;
        this.canvas.height = height || 1080;
        this.gl = this.canvas.getContext('webgl', {
          alpha: true,
          antialias: true,
          premultipliedAlpha: false,
          preserveDrawingBuffer: true
        });
        this.supported = !!this.gl;
        if (!this.supported) return;

        this._textProg = this._createProgram(TEXT_VS, TEXT_FS);
        this._meshProg = this._createProgram(MESH_VS, MESH_FS);

        // Texture & geometry caches
        this._heroTex = null;
        this._heroTexKey = '';
        this._heroGeo = null;
        this._heroGeoKey = '';

        this._orbitTex = [null, null, null];
        this._orbitTexKey = ['', '', ''];
        this._orbitGeo = [null, null, null];
        this._orbitGeoKey = ['', '', ''];

        // Pre-built static 3D prop meshes
        this._props = {
          'glass-star-3d': this._uploadMesh(buildGlassStar3DMesh(0.95, 1.85, 0.55)),
          'torus-knot': this._uploadMesh(buildTorusKnotMesh(0.85, 0.24, 2, 3, 96, 18)),
          'chrome-spheres': this._uploadMesh(buildSphereMesh(0.45, 22, 28)),
          'cyber-rings': this._uploadMesh(buildTorusRingMesh(1.45, 0.085, 72, 16)),
          'crystal-shards': this._uploadMesh(buildGlassStar3DMesh(0.45, 0.85, 0.45)),
          'voxels-3d': this._uploadMesh(buildBoxMesh(0.65))
        };

        // Interactive user drag rotation state
        this.dragRotX = 0;
        this.dragRotY = 0;
      }

      resize(w, h) {
        w = Math.max(320, Math.round(w));
        h = Math.max(240, Math.round(h));
        if (this.canvas.width !== w || this.canvas.height !== h) {
          this.canvas.width = w;
          this.canvas.height = h;
        }
      }

      _compileShader(type, src) {
        const gl = this.gl;
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          console.error('WebGL3D shader error:', gl.getShaderInfoLog(sh));
          return null;
        }
        return sh;
      }

      _createProgram(vsSrc, fsSrc) {
        const gl = this.gl;
        const vs = this._compileShader(gl.VERTEX_SHADER, vsSrc);
        const fs = this._compileShader(gl.FRAGMENT_SHADER, fsSrc);
        if (!vs || !fs) return null;
        const prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          console.error('WebGL3D link error:', gl.getProgramInfoLog(prog));
          return null;
        }
        return prog;
      }

      _uploadTextGeo(g) {
        const gl = this.gl;
        const mk = (target, data) => {
          const b = gl.createBuffer();
          gl.bindBuffer(target, b);
          gl.bufferData(target, data, gl.STATIC_DRAW);
          return b;
        };
        return {
          pos: mk(gl.ARRAY_BUFFER, g.pos),
          uv: mk(gl.ARRAY_BUFFER, g.uv),
          norm: mk(gl.ARRAY_BUFFER, g.norm),
          slice: mk(gl.ARRAY_BUFFER, g.slice),
          idx: mk(gl.ELEMENT_ARRAY_BUFFER, g.idx),
          count: g.idx.length
        };
      }

      _uploadMesh(g) {
        const gl = this.gl;
        const mk = (target, data) => {
          const b = gl.createBuffer();
          gl.bindBuffer(target, b);
          gl.bufferData(target, data, gl.STATIC_DRAW);
          return b;
        };
        return {
          pos: mk(gl.ARRAY_BUFFER, g.pos),
          norm: mk(gl.ARRAY_BUFFER, g.norm),
          idx: mk(gl.ELEMENT_ARRAY_BUFFER, g.idx),
          count: g.idx.length
        };
      }

      _uploadCanvasTexture(existingTex, srcCanvas, wrapRepeat) {
        const gl = this.gl;
        const tex = existingTex || gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapRepeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return tex;
      }

      _ensureHeroTexture(text, fontFamily, uppercase, letterSpacing, lineHeight) {
        const key = `${text}|${fontFamily}|${uppercase}|${letterSpacing}|${lineHeight}`;
        if (this._heroTex && this._heroTexKey === key) return;
        this._heroTexKey = key;

        const c = document.createElement('canvas');
        c.width = 1024;
        c.height = 512;
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, c.width, c.height);

        const raw = (text || 'STANDBY').trim();
        const display = uppercase ? raw.toUpperCase() : raw;
        const lines = display.split('\n');
        const font = `"${fontFamily || 'Archivo Black'}", "Anton", sans-serif`;

        // Auto-fit font size cleanly inside 1024x512 with generous padding for bevel gradients
        let fs = Math.min(240, Math.floor(420 / Math.max(1, lines.length)));
        ctx.font = `900 ${fs}px ${font}`;
        let maxW = 1;
        lines.forEach((ln) => {
          const w = ctx.measureText(ln).width + Math.max(0, ln.length - 1) * (letterSpacing || 0);
          if (w > maxW) maxW = w;
        });
        if (maxW > 920) {
          fs = Math.max(36, Math.floor(fs * (920 / maxW)));
        }

        ctx.font = `900 ${fs}px ${font}`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const lh = fs * (lineHeight || 0.98);

        lines.forEach((ln, li) => {
          const ly = c.height * 0.5 + (li - (lines.length - 1) * 0.5) * lh;
          if (!letterSpacing) {
            ctx.fillText(ln, c.width * 0.5, ly);
          } else {
            let tw = 0;
            const ws = [];
            for (let i = 0; i < ln.length; i++) {
              const cw = ctx.measureText(ln[i]).width;
              ws.push(cw);
              tw += cw + (i < ln.length - 1 ? letterSpacing : 0);
            }
            let cx = c.width * 0.5 - tw * 0.5;
            for (let i = 0; i < ln.length; i++) {
              ctx.fillText(ln[i], cx + ws[i] * 0.5, ly);
              cx += ws[i] + letterSpacing;
            }
          }
        });

        this._heroTex = this._uploadCanvasTexture(this._heroTex, c, false);
      }

      _ensureOrbitTexture(idx, phrase, fontFamily, repeatCount, uppercase) {
        const key = `${phrase}|${fontFamily}|${repeatCount}|${uppercase}`;
        if (this._orbitTex[idx] && this._orbitTexKey[idx] === key) return;
        this._orbitTexKey[idx] = key;

        const c = document.createElement('canvas');
        c.width = 2048;
        c.height = 256;
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, c.width, c.height);

        const rep = Math.max(1, Math.min(8, Math.round(repeatCount || 3)));
        const segW = c.width / rep;
        const raw = (phrase || 'DALE TIEMPO • ').trim();
        const txt = (uppercase ? raw.toUpperCase() : raw) + '   ';
        const font = `"${fontFamily || 'Archivo Black'}", "Space Grotesk", sans-serif`;

        let fs = 165;
        ctx.font = `900 ${fs}px ${font}`;
        const tw = ctx.measureText(txt).width || 100;
        fs = Math.max(36, Math.min(185, Math.floor(fs * ((segW * 0.94) / tw))));

        ctx.font = `900 ${fs}px ${font}`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let r = 0; r < rep; r++) {
          ctx.fillText(txt, (r + 0.5) * segW, c.height * 0.52);
        }

        this._orbitTex[idx] = this._uploadCanvasTexture(this._orbitTex[idx], c, true);
      }

      _drawTextObject(geo, tex, texW, texH, proj, view, model, opts) {
        const gl = this.gl;
        const p = this._textProg;
        gl.useProgram(p);

        const enabledLocs = [];
        const bindAttr = (name, buf, size) => {
          const loc = gl.getAttribLocation(p, name);
          if (loc < 0) return;
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
          enabledLocs.push(loc);
        };
        bindAttr('aPos', geo.pos, 3);
        bindAttr('aUv', geo.uv, 2);
        bindAttr('aNormal', geo.norm, 3);
        bindAttr('aSlice', geo.slice, 1);

        gl.uniformMatrix4fv(gl.getUniformLocation(p, 'uProj'), false, proj);
        gl.uniformMatrix4fv(gl.getUniformLocation(p, 'uView'), false, view);
        gl.uniformMatrix4fv(gl.getUniformLocation(p, 'uModel'), false, model);
        gl.uniform1f(gl.getUniformLocation(p, 'uBend'), opts.bend || 0);
        gl.uniform1f(gl.getUniformLocation(p, 'uWave'), opts.wave || 0);
        gl.uniform1f(gl.getUniformLocation(p, 'uTwist'), opts.twist || 0);
        gl.uniform1f(gl.getUniformLocation(p, 'uTime'), opts.time || 0);
        gl.uniform1f(gl.getUniformLocation(p, 'uWavePhase'), opts.wavePhase != null ? opts.wavePhase : (opts.time || 0));
        gl.uniform2f(gl.getUniformLocation(p, 'uTexel'), 1 / texW, 1 / texH);
        gl.uniform1i(gl.getUniformLocation(p, 'uMatId'), MAT_MAP[opts.material] != null ? MAT_MAP[opts.material] : 0);
        gl.uniform1f(gl.getUniformLocation(p, 'uBevel'), opts.bevel != null ? opts.bevel : 0.75);
        gl.uniform1f(gl.getUniformLocation(p, 'uSpec'), opts.spec != null ? opts.spec : 0.9);
        gl.uniform1f(gl.getUniformLocation(p, 'uContrast'), opts.contrast != null ? opts.contrast : 0.85);
        gl.uniform1f(gl.getUniformLocation(p, 'uBackDarken'), opts.backDarken != null ? opts.backDarken : 0.75);
        const tint = hexToVec3(opts.tint || '#ffffff');
        gl.uniform3f(gl.getUniformLocation(p, 'uTint'), tint[0], tint[1], tint[2]);
        gl.uniform1f(gl.getUniformLocation(p, 'uRibbonMode'), opts.ribbonMode ? 1.0 : 0.0);
        gl.uniform1f(gl.getUniformLocation(p, 'uZClip'), opts.zClip || 0.0);
        const pn = opts.planeN || [0, 0, 1];
        gl.uniform3f(gl.getUniformLocation(p, 'uPlaneN'), pn[0], pn[1], pn[2]);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(gl.getUniformLocation(p, 'uTex'), 0);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, geo.idx);
        gl.drawElements(gl.TRIANGLES, geo.count, gl.UNSIGNED_SHORT, 0);
        for (let i = 0; i < enabledLocs.length; i++) gl.disableVertexAttribArray(enabledLocs[i]);
      }

      _drawMeshObject(mesh, proj, view, model, opts) {
        const gl = this.gl;
        const p = this._meshProg;
        gl.useProgram(p);

        const enabledLocs = [];
        const bindAttr = (name, buf, size) => {
          const loc = gl.getAttribLocation(p, name);
          if (loc < 0) return;
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
          enabledLocs.push(loc);
        };
        bindAttr('aPos', mesh.pos, 3);
        bindAttr('aNormal', mesh.norm, 3);

        gl.uniformMatrix4fv(gl.getUniformLocation(p, 'uProj'), false, proj);
        gl.uniformMatrix4fv(gl.getUniformLocation(p, 'uView'), false, view);
        gl.uniformMatrix4fv(gl.getUniformLocation(p, 'uModel'), false, model);
        gl.uniform1i(gl.getUniformLocation(p, 'uMatId'), MAT_MAP[opts.material] != null ? MAT_MAP[opts.material] : 0);
        gl.uniform1f(gl.getUniformLocation(p, 'uTime'), opts.time || 0);
        gl.uniform1f(gl.getUniformLocation(p, 'uSpec'), opts.spec != null ? opts.spec : 0.9);
        gl.uniform1f(gl.getUniformLocation(p, 'uContrast'), opts.contrast != null ? opts.contrast : 0.85);
        const tint = hexToVec3(opts.tint || '#ffffff');
        gl.uniform3f(gl.getUniformLocation(p, 'uTint'), tint[0], tint[1], tint[2]);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idx);
        gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
        for (let i = 0; i < enabledLocs.length; i++) gl.disableVertexAttribArray(enabledLocs[i]);
      }

      render(config, t, bassKick, stageShiftNdcX, stageScaleMul) {
        if (!this.supported || !this._textProg || !this._meshProg) return;
        const s3d = config.scene3d;
        if (!s3d || !s3d.enabled) return;

        const gl = this.gl;
        const w = this.canvas.width;
        const h = this.canvas.height;
        gl.viewport(0, 0, w, h);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.disable(gl.CULL_FACE); // double-sided ribbons so back of orbiting phrases renders behind hero text!

        const fov = ((s3d.cameraFov || 42) * Math.PI) / 180;
        const proj = mat4Perspective(fov, w / h, 0.1, 100.0);
        const userShiftX = ((s3d.offsetX || 0) / w) * 2.0;
        const userShiftY = -((s3d.offsetY || 0) / h) * 2.0;
        proj[8] = -((stageShiftNdcX || 0) + userShiftX);
        proj[9] = -userShiftY;

        const scaleBoost = stageScaleMul && stageScaleMul < 0.98 ? 1 / Math.max(0.62, stageScaleMul) : 1.0;
        const camDist = (s3d.cameraDist || 6.4) * scaleBoost - bassKick * 0.35;
        const isLoop = !!s3d.perfectLoop;
        const loopDur = Math.max(1, Number(s3d.loopDuration) || 8);
        const loopPhi = ((t % loopDur) / loopDur) * Math.PI * 2;
        const snapCycles = (speedVal) => {
          if (Math.abs(speedVal) < 0.04) return 0;
          return Math.sign(speedVal) * Math.max(1, Math.round(Math.abs(speedVal)));
        };

        const camRx = ((s3d.cameraRotX || 0) * Math.PI) / 180 + this.dragRotX;
        const camOrbitAngle = s3d.cameraAutoOrbit ? (isLoop ? Math.sin(loopPhi) * 0.32 : Math.sin(t * 0.45) * 0.32) : 0;
        const camRy = ((s3d.cameraRotY || 0) * Math.PI) / 180 + this.dragRotY + camOrbitAngle;
        const view = mat4Multiply(mat4Translate(0, 0, -camDist), mat4Euler(camRx, camRy, 0));

        const envSpd = s3d.envSpeed != null ? s3d.envSpeed : 1.0;
        const envTime = isLoop ? loopPhi * snapCycles(envSpd) : t * envSpd * 0.45;
        const spec = s3d.specular != null ? s3d.specular : 0.95;
        const contrast = s3d.contrast != null ? s3d.contrast : 0.85;

        // 1. HERO 3D EXTRUDED CHROME TEXT (68-slice chamfered solid 3D extrusion!)
        if (s3d.heroEnabled !== false) {
          const heroText = (s3d.heroUseMainTitle !== false ? config.typography.title : s3d.heroText) || config.typography.title || 'STANDBY';
          const heroFont = s3d.heroFont || config.typography.fontFamily || 'Archivo Black';
          this._ensureHeroTexture(heroText, heroFont, config.typography.uppercase, config.typography.letterSpacing || 0, config.typography.lineHeight || 0.95);

          const depth = Math.max(0.06, s3d.heroDepth != null ? s3d.heroDepth : 0.54);
          const geoKey = `${depth.toFixed(2)}`;
          if (!this._heroGeo || this._heroGeoKey !== geoKey) {
            this._heroGeoKey = geoKey;
            this._heroGeo = this._uploadTextGeo(buildExtrudedStackGeometry(28, 4.4, 2.2, depth));
          }

          let rx = ((s3d.heroRotX || 0) * Math.PI) / 180;
          let ry = ((s3d.heroRotY || 0) * Math.PI) / 180;
          let rz = ((s3d.heroRotZ || 0) * Math.PI) / 180;
          let px = 0, py = 0, pz = 0;
          let dynWave = s3d.heroWave || 0;
          let dynTwist = 0;
          let dynScale = 1.0;
          const spd = s3d.heroMotionSpeed != null ? s3d.heroMotionSpeed : 0.85;
          const m = s3d.heroMotion || 'orbit-drift';
          const k = Math.max(1, Math.round(Math.abs(spd)));
          const lp = loopPhi * k;
          const wavePhase = isLoop ? lp : t * 2.2;

          if (m === 'orbit-drift') {
            if (isLoop) {
              px = Math.sin(lp) * 0.2;
              py = Math.cos(lp) * 0.16;
              pz = Math.sin(lp * 2) * 0.24;
              rx += Math.sin(lp) * 0.24;
              ry += Math.cos(lp) * 0.42 + Math.sin(lp * 2) * 0.12;
              rz += Math.sin(lp) * 0.11;
            } else {
              px = Math.sin(t * spd * 0.62) * 0.2;
              py = Math.cos(t * spd * 0.84) * 0.16;
              pz = Math.sin(t * spd * 0.5) * 0.28;
              rx += Math.sin(t * spd * 0.73) * 0.24;
              ry += Math.cos(t * spd * 0.57) * 0.42 + Math.sin(t * spd * 1.14) * 0.12;
              rz += Math.sin(t * spd * 0.46) * 0.11;
            }
          } else if (m === 'spin-360' || m === 'turntable') {
            if (isLoop) {
              ry += lp;
              rx += Math.sin(lp) * 0.22;
              rz += Math.cos(lp) * 0.08;
              py = Math.sin(lp * 2) * 0.12;
            } else {
              ry += t * spd * 0.95;
              rx += Math.sin(t * spd * 0.65) * 0.22;
              rz += Math.cos(t * spd * 0.45) * 0.08;
              py = Math.sin(t * spd * 1.1) * 0.12;
            }
          } else if (m === 'wave-3d') {
            dynWave += 0.42;
            if (isLoop) {
              rx += Math.sin(lp) * 0.22;
              ry += Math.cos(lp) * 0.34;
              py = Math.sin(lp) * 0.14;
            } else {
              rx += Math.sin(t * spd * 0.75) * 0.22;
              ry += Math.cos(t * spd * 0.58) * 0.34;
              py = Math.sin(t * spd * 1.0) * 0.14;
            }
          } else if (m === 'corkscrew') {
            if (isLoop) {
              dynTwist = Math.sin(lp) * 0.42;
              ry += Math.sin(lp) * 0.55;
              rx += Math.cos(lp) * 0.25;
              pz = Math.sin(lp) * 0.25;
            } else {
              dynTwist = Math.sin(t * spd * 0.9) * 0.42;
              ry += Math.sin(t * spd * 0.65) * 0.55;
              rx += Math.cos(t * spd * 0.8) * 0.25;
              pz = Math.sin(t * spd * 0.7) * 0.25;
            }
          } else if (m === 'barrel-roll') {
            if (isLoop) {
              rx += lp;
              ry += lp;
              rz += Math.sin(lp) * 0.35;
            } else {
              rx += t * spd * 0.52;
              ry += t * spd * 0.78;
              rz += Math.sin(t * spd * 0.6) * 0.35;
            }
          } else if (m === 'slam-bounce') {
            const beat = isLoop
              ? Math.pow(Math.abs(Math.sin(lp * 2)), 4)
              : Math.pow(Math.abs(Math.sin(t * spd * 1.85)), 4);
            dynScale = 0.94 + beat * 0.24;
            pz = beat * 0.45;
            ry += isLoop ? Math.sin(lp) * 0.3 : Math.sin(t * spd * 0.9) * 0.3;
            rx += (0.18 - beat * 0.32);
          } else if (m === 'pendulum') {
            if (isLoop) {
              ry += Math.sin(lp) * 0.44;
              rx += Math.cos(lp) * 0.18;
              rz += Math.sin(lp) * 0.08;
              pz = Math.cos(lp) * 0.16;
            } else {
              ry += Math.sin(t * spd * 0.92) * 0.4 + Math.sin(t * spd * 0.41) * 0.12;
              rx += Math.cos(t * spd * 0.72) * 0.18;
              rz += Math.sin(t * spd * 0.55) * 0.08;
              pz = Math.cos(t * spd * 0.6) * 0.16;
            }
          } else if (m === 'float3d') {
            if (isLoop) {
              py = Math.sin(lp) * 0.2;
              rx += Math.sin(lp) * 0.22;
              ry += Math.cos(lp) * 0.32;
            } else {
              py = Math.sin(t * spd * 1.1) * 0.2;
              rx += Math.sin(t * spd * 0.8) * 0.22;
              ry += Math.cos(t * spd * 0.65) * 0.32;
            }
          } else if (m === 'dramatic') {
            if (isLoop) {
              ry += Math.sin(lp) * 0.68;
              rx += Math.sin(lp * 2) * 0.28;
              rz += Math.cos(lp) * 0.14;
              pz = Math.sin(lp) * 0.32;
            } else {
              ry += Math.sin(t * spd * 0.72) * 0.68;
              rx += Math.sin(t * spd * 1.05) * 0.28;
              rz += Math.cos(t * spd * 0.8) * 0.14;
              pz = Math.sin(t * spd * 0.55) * 0.32;
            }
          }

          const sc = (s3d.heroScale || 1.12) * dynScale * (1 + bassKick * 0.12);
          const model = mat4Multiply(
            mat4Translate(px, py, pz),
            mat4Multiply(mat4Euler(rx, ry, rz), mat4Scale(sc, sc, sc))
          );

          this._drawTextObject(this._heroGeo, this._heroTex, 1024, 512, proj, view, model, {
            material: s3d.heroMaterial || 'studio-chrome',
            time: envTime,
            wavePhase,
            bevel: s3d.heroBevel != null ? s3d.heroBevel : 0.82,
            spec,
            contrast,
            bend: s3d.heroBend || 0,
            wave: dynWave,
            twist: dynTwist,
            tint: s3d.heroTint || config.palette.accent || '#ffffff',
            ribbonMode: false,
            zClip: 0
          });
        }

        // 2. UP TO 3 INDEPENDENT 3D ORBITAL PHRASE RINGS / HELIXES (WRAPPING IN FRONT & BEHIND!)
        const orbits = s3d.orbits || [];
        for (let i = 0; i < Math.min(3, orbits.length); i++) {
          const orb = orbits[i];
          if (!orb || !orb.enabled || !orb.text || !orb.text.trim()) continue;

          const font = orb.font || config.typography.secondaryFont || 'Archivo Black';
          this._ensureOrbitTexture(i, orb.text, font, orb.repeat || 3, orb.uppercase !== false);

          const rxRad = orb.radiusX || 1.85;
          const rzRad = orb.radiusZ || 1.45;
          const bandH = orb.bandHeight || 0.56;
          const oDepth = orb.depth != null ? orb.depth : 0.08;
          const oMode = orb.mode || 'ring';
          const turns = oMode === 'helix' ? 1.5 : 1;

          const oKey = `${oMode}|${rxRad.toFixed(2)}|${rzRad.toFixed(2)}|${bandH.toFixed(2)}|${oDepth.toFixed(2)}`;
          if (!this._orbitGeo[i] || this._orbitGeoKey[i] !== oKey) {
            this._orbitGeoKey[i] = oKey;
            this._orbitGeo[i] = this._uploadTextGeo(buildOrbitalRibbonGeometry(oMode, rxRad, rzRad, bandH, oDepth, turns));
          }

          const tiltX = ((orb.tiltX || 0) * Math.PI) / 180;
          const tiltY = ((orb.tiltY || 0) * Math.PI) / 180;
          const tiltZ = ((orb.tiltZ || 0) * Math.PI) / 180;
          const orbSpd = orb.speed != null ? orb.speed : 0.85;
          const spin = isLoop ? loopPhi * snapCycles(orbSpd) : t * orbSpd;

          // Spin around ring's own local Y axis, then orient in 3D space with Tilt X/Y/Z!
          const drawRing = (extraTiltZ, spinSign) => {
            const orient = mat4Euler(tiltX, tiltY, tiltZ + extraTiltZ);
            const spun = mat4Multiply(orient, mat4RotateY(spin * spinSign));
            const model = mat4Multiply(mat4Translate(0, orb.offsetY || 0, 0), spun);
            this._drawTextObject(this._orbitGeo[i], this._orbitTex[i], 2048, 256, proj, view, model, {
              material: orb.material || s3d.heroMaterial || 'studio-chrome',
              time: envTime + i * 1.7,
              wavePhase: 0,
              bevel: 0.65,
              spec,
              contrast,
              backDarken: s3d.backDarken != null ? s3d.backDarken : 0.82,
              tint: orb.tint || config.palette.colors[i % 5] || '#ffffff',
              ribbonMode: true
            });
          };

          drawRing(0, 1);
          if (oMode === 'double-ring') {
            drawRing(Math.PI * 0.5, -1);
          }
        }

        // 3. OPTIONAL 3D SCULPTURAL PROPS (IN SAME DEPTH BUFFER!)
        if (s3d.propType && s3d.propType !== 'none' && this._props[s3d.propType]) {
          const mesh = this._props[s3d.propType];
          const count = Math.max(1, Math.min(12, Math.round(s3d.propCount || 1)));
          const pScale = (s3d.propScale || 1.0) * (1 + bassKick * 0.14);
          const pSpd = s3d.propSpeed != null ? s3d.propSpeed : 0.8;
          const pCycles = snapCycles(pSpd);
          const pMat = s3d.propMaterial || s3d.heroMaterial || 'studio-chrome';

          for (let k = 0; k < count; k++) {
            let model;
            if (count === 1) {
              const rot = isLoop
                ? mat4Euler(loopPhi * pCycles, loopPhi * pCycles, 0)
                : mat4Euler(t * pSpd * 0.45, t * pSpd * 0.72, t * pSpd * 0.25);
              model = mat4Multiply(mat4Translate(0, 0, s3d.propZ != null ? s3d.propZ : -0.6), mat4Multiply(rot, mat4Scale(pScale, pScale, pScale)));
            } else {
              const a = isLoop
                ? (k / count) * Math.PI * 2 + loopPhi * pCycles
                : (k / count) * Math.PI * 2 + t * pSpd * 0.55;
              const orbR = 2.4 + (k % 2) * 0.7;
              const px = Math.cos(a) * orbR;
              const py = isLoop
                ? Math.sin(loopPhi * pCycles + k) * 1.15
                : Math.sin(a * 1.5 + k) * 1.15;
              const pz = Math.sin(a) * orbR * 0.8;
              const rot = isLoop
                ? mat4Euler(loopPhi * pCycles + k, loopPhi * pCycles + k * 2, k)
                : mat4Euler(t * pSpd + k, t * pSpd * 1.3 + k * 2, k);
              const sc = pScale * (0.48 + (k % 3) * 0.16);
              model = mat4Multiply(mat4Translate(px, py, pz), mat4Multiply(rot, mat4Scale(sc, sc, sc)));
            }
            this._drawMeshObject(mesh, proj, view, model, {
              material: pMat,
              time: envTime + k,
              spec,
              contrast,
              tint: config.palette.colors[k % 5] || '#ffffff'
            });
          }
        }
      }
    }

    return WebGL3DRenderer;
  }

  IntroStudio.createWebGL3DRuntime = createWebGL3DRuntime;
  IntroStudio.WebGL3DRenderer = createWebGL3DRuntime();
})(window);

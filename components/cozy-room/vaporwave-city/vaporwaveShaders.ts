import * as THREE from "three";

/**
 * Custom GLSL shader library for the Vaporwave 3D City:
 * - Sky dome with sunset aurora, starfield, and twilight cloud bands
 * - Iridescent vaporwave Saturn & multi-band Cassini ring shaders
 * - Striped synthwave sunset sun with atmospheric corona
 * - Animated synthwave perspective grid ground with wet-street reflection sheen
 * - Animated synthwave ocean with caustic shoreline & sun path
 * - Pearlescent marble / holographic Fresnel shader for hero sculptures
 * - Volumetric sky searchlight shafts & holographic glass CRT frame shader
 */

export function createVaporwaveSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 2.02 + vec2(1.7, 9.2);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, -0.25, 1.0);

        vec3 zenith  = vec3(0.035, 0.012, 0.11);
        vec3 upper   = vec3(0.13, 0.03, 0.28);
        vec3 mid     = vec3(0.38, 0.08, 0.48);
        vec3 horizon = vec3(0.88, 0.20, 0.48);
        vec3 peach   = vec3(0.98, 0.56, 0.34);

        vec3 col = mix(horizon, mid, smoothstep(-0.02, 0.20, h));
        col = mix(col, upper, smoothstep(0.18, 0.48, h));
        col = mix(col, zenith, smoothstep(0.45, 0.90, h));

        // Directional sunset warm glow over the ocean (-Z)
        float sunDot = max(0.0, dot(dir, normalize(vec3(0.0, 0.10, -1.0))));
        col += peach * pow(sunDot, 4.5) * 0.42;
        col += vec3(0.95, 0.25, 0.62) * pow(sunDot, 1.8) * 0.16;

        // Soft drifting vaporwave twilight clouds & pastel aurora ribbons
        if (h > 0.02) {
          vec2 cloudUv = dir.xz / (h + 0.22) * 1.45 + vec2(uTime * 0.012, -uTime * 0.008);
          float c = fbm(cloudUv);
          float cloudMask = smoothstep(0.48, 0.78, c) * smoothstep(0.02, 0.18, h) * smoothstep(0.75, 0.25, h);
          vec3 cloudCol = mix(vec3(0.88, 0.32, 0.65), vec3(0.24, 0.72, 0.92), smoothstep(0.12, 0.42, h));
          col = mix(col, cloudCol, cloudMask * 0.32);

          // High-altitude cyan-magenta aurora ribbon
          float ribbon = sin(dir.x * 5.0 + fbm(cloudUv * 1.8) * 3.0 + uTime * 0.18);
          float aurora = smoothstep(0.75, 0.98, abs(ribbon)) * smoothstep(0.26, 0.55, h) * smoothstep(0.92, 0.55, h);
          vec3 auroraCol = mix(vec3(0.08, 0.85, 0.95), vec3(0.85, 0.25, 0.78), 0.5 + 0.5 * sin(dir.z * 3.0));
          col += auroraCol * aurora * 0.22;
        }

        // Multi-scale crisp twinkling starfield
        if (h > 0.10) {
          vec2 suv = dir.xz / (h + 0.32) * 58.0;
          vec2 sid = floor(suv);
          vec2 sf = fract(suv) - 0.5;
          float n = hash(sid);
          if (n > 0.962) {
            float d = length(sf);
            float tw = 0.55 + 0.45 * sin(uTime * 2.8 + n * 120.0);
            float star = smoothstep(0.16, 0.02, d) * tw * smoothstep(0.10, 0.28, h);
            vec3 starCol = mix(vec3(0.72, 0.96, 1.0), vec3(1.0, 0.72, 0.96), fract(n * 19.7));
            col += starCol * star * 0.92;
          }
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createRetroSunMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv - 0.5;
        float r = length(p);
        if (r > 0.5) discard;

        vec3 topCol = vec3(1.0, 0.88, 0.38);
        vec3 midCol = vec3(0.98, 0.38, 0.48);
        vec3 botCol = vec3(0.86, 0.10, 0.54);
        vec3 col = mix(botCol, midCol, smoothstep(0.0, 0.52, vUv.y));
        col = mix(col, topCol, smoothstep(0.45, 0.95, vUv.y));

        if (vUv.y < 0.54) {
          float sliceFreq = 16.0;
          float wave = fract(vUv.y * sliceFreq - uTime * 0.12);
          float cutWidth = mix(0.48, 0.05, vUv.y / 0.54);
          if (wave < cutWidth) discard;
        }
        float edge = smoothstep(0.5, 0.478, r);
        gl_FragColor = vec4(col * 1.42, edge);
      }
    `,
  });
}

export function createSaturnPlanetMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec2 vUv;
      void main() {
        float y = vUv.y;
        float swirl = sin(vUv.x * 12.566 + y * 9.0 + uTime * 0.22) * 0.015;
        float yb = y + swirl;

        float band1 = sin(yb * 30.0) * 0.5 + 0.5;
        float band2 = cos(yb * 14.0 - 0.6) * 0.5 + 0.5;
        float fine  = sin(yb * 68.0 + uTime * 0.15) * 0.5 + 0.5;

        vec3 cViolet = vec3(0.38, 0.15, 0.68);
        vec3 cPink   = vec3(0.95, 0.34, 0.66);
        vec3 cPeach  = vec3(0.98, 0.72, 0.44);
        vec3 cCyan   = vec3(0.18, 0.86, 0.96);

        vec3 col = mix(cViolet, cPink, band1);
        col = mix(col, cPeach, band2 * 0.52);
        col = mix(col, cCyan, smoothstep(0.68, 0.98, fine) * 0.34);

        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        vec3 L = normalize(vec3(0.55, 0.42, 0.72));
        float diff = max(dot(N, L), 0.28);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);

        // Atmospheric rim & vibrant pastel bands that catch selective bloom
        col = col * diff * 1.08 + vec3(0.14, 0.92, 1.0) * fresnel * 1.15;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createSaturnRingMaterial(innerR: number, outerR: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uInnerR: { value: innerR },
      uOuterR: { value: outerR },
    },
    vertexShader: /* glsl */ `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uInnerR;
      uniform float uOuterR;
      varying vec3 vPos;
      void main() {
        float r = length(vPos.xz);
        float t = clamp((r - uInnerR) / max(0.001, uOuterR - uInnerR), 0.0, 1.0);
        float bands = sin(t * 54.0 - uTime * 0.5) * 0.5 + 0.5;
        float fine  = cos(t * 110.0) * 0.5 + 0.5;

        // Distinct Cassini division & Encke gap
        float cassini = smoothstep(0.54, 0.575, t) + smoothstep(0.515, 0.48, t);
        float encke   = smoothstep(0.83, 0.85, t) + smoothstep(0.815, 0.795, t);
        float gapMask = clamp(cassini, 0.08, 1.0) * clamp(encke, 0.25, 1.0);

        vec3 col = mix(vec3(0.08, 0.90, 1.0), vec3(0.98, 0.28, 0.68), t);
        col = mix(col, vec3(1.0, 0.82, 0.48), bands * 0.44 + fine * 0.16);

        float edgeFade = smoothstep(0.0, 0.06, t) * smoothstep(1.0, 0.90, t);
        float alpha = edgeFade * gapMask * (0.68 + bands * 0.30);
        gl_FragColor = vec4(col * 1.28, alpha);
      }
    `,
  });
}

export function createSynthwaveGridGroundMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPulse: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uPulse;
      varying vec3 vWorldPos;

      float gridLine(vec2 coord, float spacing, float width) {
        vec2 g = abs(fract(coord / spacing - 0.5) - 0.5) / max(fwidth(coord / spacing), vec2(0.0001));
        float line = min(g.x, g.y);
        return 1.0 - min(line / width, 1.0);
      }

      void main() {
        vec2 xz = vWorldPos.xz;
        vec3 base = vec3(0.045, 0.015, 0.11);

        float major = gridLine(xz, 20.0, 1.35);
        float minor = gridLine(xz, 5.0, 0.85) * 0.28;

        float dist = length(xz);
        float distFade = smoothstep(520.0, 40.0, dist);
        float wave = smoothstep(0.86, 1.0, sin(dist * 0.055 - uTime * 2.2) * 0.5 + 0.5);

        vec3 gridCol = mix(vec3(1.0, 0.18, 0.56), vec3(0.05, 0.95, 1.0), smoothstep(45.0, 260.0, dist));
        vec3 col = base + gridCol * (major * 1.08 + minor * 0.42) * distFade;
        col += vec3(0.10, 0.96, 1.0) * wave * (0.38 + uPulse * 0.75) * major * distFade;

        // Grand coastal boulevard carpet & wet-asphalt reflection sheen
        float avenue = smoothstep(20.0, 15.5, abs(xz.x)) * smoothstep(60.0, -295.0, xz.y);
        float wetStreak = sin(xz.x * 1.2 + sin(xz.y * 0.08)) * 0.5 + 0.5;
        col += mix(vec3(0.18, 0.03, 0.30), vec3(0.32, 0.08, 0.42), wetStreak) * avenue * 0.55;

        // Crisp HDR cyan avenue curbs & dashed magenta center line
        float curb = smoothstep(0.95, 0.0, abs(abs(xz.x) - 18.5)) * smoothstep(60.0, -295.0, xz.y);
        col += vec3(0.08, 0.96, 1.0) * curb * 1.48;

        float centerDash = smoothstep(0.45, 0.0, abs(xz.x))
          * step(0.42, fract(xz.y * 0.075 - uTime * 0.35))
          * smoothstep(-34.0, -290.0, xz.y);
        col += vec3(1.0, 0.28, 0.66) * centerDash * 1.25;

        // Cross-city avenue curbs along z = 0
        float crossCurb = smoothstep(0.95, 0.0, abs(abs(xz.y) - 16.5)) * smoothstep(44.0, 340.0, abs(xz.x));
        col += vec3(1.0, 0.24, 0.64) * crossCurb * 1.18;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createSynthwaveOceanMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vWorldXZ;
      varying float vWave;
      void main() {
        vec3 p = position;
        float w = sin(p.x * 0.042 + uTime * 1.35) * 0.65
                + cos(p.z * 0.065 - uTime * 1.75) * 0.52
                + sin((p.x + p.z) * 0.03 + uTime * 0.9) * 0.32;
        p.y += w;
        vWave = w;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldXZ = wp.xz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vWorldXZ;
      varying float vWave;
      void main() {
        vec3 deep = vec3(0.06, 0.025, 0.18);
        vec3 mid  = vec3(0.20, 0.05, 0.38);
        vec3 col  = mix(deep, mid, clamp(vWave * 0.35 + 0.5, 0.0, 1.0));

        // Shimmering sunset reflection path
        float sunBand = exp(-abs(vWorldXZ.x) * 0.0085);
        float sparkle = sin(vWorldXZ.y * 0.24 - uTime * 3.0 + sin(vWorldXZ.x * 0.11)) * 0.5 + 0.5;
        col += vec3(0.95, 0.38, 0.56) * sunBand * (0.36 + 0.55 * pow(sparkle, 3.0));
        col += vec3(1.0, 0.80, 0.42) * sunBand * pow(sparkle, 7.0) * 0.58;

        // Subtle cyan synthwave grid ripples
        float gx = abs(fract(vWorldXZ.x * 0.032) - 0.5);
        float gz = abs(fract(vWorldXZ.y * 0.032 - uTime * 0.07) - 0.5);
        float grid = smoothstep(0.472, 0.5, max(gx, gz));
        col += vec3(0.06, 0.85, 0.98) * grid * 0.18;

        // Animated turquoise shoreline surf near z = -430
        float shoreDist = abs(vWorldXZ.y + 432.0);
        float surfWave = sin(shoreDist * 0.55 - uTime * 2.6 + sin(vWorldXZ.x * 0.05) * 2.0) * 0.5 + 0.5;
        float surf = exp(-shoreDist * 0.055) * smoothstep(0.45, 0.92, surfWave);
        col += vec3(0.32, 0.92, 0.96) * surf * 0.52;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createPearlescentMarbleMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vWorldPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vec4 mvPos = viewMatrix * wp;
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vWorldPos;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        vec3 L1 = normalize(vec3(-0.35, 0.72, -0.6));
        vec3 L2 = normalize(vec3(0.65, 0.45, 0.6));

        float vein = sin(vWorldPos.x * 0.9 + sin(vWorldPos.y * 0.7 + vWorldPos.z * 0.6) * 2.4) * 0.5 + 0.5;
        vec3 marble = mix(vec3(0.84, 0.78, 0.92), vec3(0.64, 0.52, 0.78), smoothstep(0.65, 0.95, vein) * 0.35);

        float d1 = max(dot(N, L1), 0.0);
        float d2 = max(dot(N, L2), 0.0);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.6);

        vec3 irid = mix(vec3(0.96, 0.28, 0.68), vec3(0.10, 0.88, 0.98), 0.5 + 0.5 * sin(vWorldPos.y * 0.25 + uTime * 0.6));
        vec3 col = marble * (0.36 + d1 * 0.48 * vec3(1.0, 0.82, 0.92) + d2 * 0.38 * vec3(0.75, 0.94, 1.0));
        col += irid * fresnel * 0.46;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createSearchlightBeamMaterial(colorHex: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float edge = pow(abs(dot(N, V)), 1.6);
        float fadeY = smoothstep(1.0, 0.12, vUv.y) * smoothstep(0.0, 0.08, vUv.y);
        float shimmer = 0.85 + 0.15 * sin(vUv.y * 14.0 - uTime * 2.0);
        float alpha = edge * fadeY * shimmer * 0.19;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}

export function createGlowingCyanPoolMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec3 p = position;
        p.y += sin(p.x * 0.45 + uTime * 2.2) * 0.08 + cos(p.z * 0.55 - uTime * 1.9) * 0.08;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      float causticPattern(vec2 p, float t) {
        vec2 p1 = p * 0.24 + vec2(t * 0.18, -t * 0.14);
        vec2 p2 = p * 0.31 + vec2(-t * 0.16, t * 0.21);
        float c1 = sin(p1.x * 3.1 + cos(p1.y * 2.7 + t)) * cos(p1.y * 3.3 - sin(p1.x * 2.5 - t));
        float c2 = sin(p2.x * 2.9 - sin(p2.y * 3.1 + t * 0.8)) * cos(p2.y * 2.6 + cos(p2.x * 2.8));
        return pow(clamp(0.5 + 0.5 * (c1 * 0.5 + c2 * 0.5), 0.0, 1.0), 3.0);
      }

      void main() {
        // Underwater porcelain tile grid
        vec2 tile = abs(fract(vWorldPos.xz * 0.32) - 0.5);
        float tileLine = smoothstep(0.45, 0.5, max(tile.x, tile.y));

        float c = causticPattern(vWorldPos.xz, uTime);
        vec3 deepAqua = vec3(0.02, 0.55, 0.78);
        vec3 neonCyan = vec3(0.14, 1.05, 1.25);
        vec3 foamWhite = vec3(0.75, 1.38, 1.48);

        vec3 col = mix(deepAqua, neonCyan, 0.52 + c * 0.48);
        col = mix(col, vec3(0.01, 0.38, 0.56), tileLine * 0.28);
        col += foamWhite * smoothstep(0.55, 0.96, c) * 0.65;

        // Bright HDR edge glow along pool coping walls
        float edgeX = min(vUv.x, 1.0 - vUv.x);
        float edgeY = min(vUv.y, 1.0 - vUv.y);
        float border = 1.0 - smoothstep(0.0, 0.08, min(edgeX, edgeY));
        col += vec3(0.25, 1.25, 1.45) * border * 0.85;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createAnimeStandeePostMaterial(map: THREE.Texture, tintHex = 0xff5ec4): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    uniforms: {
      uMap: { value: map },
      uTime: { value: 0 },
      uTint: { value: new THREE.Color(tintHex) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uTime;
      uniform vec3 uTint;
      varying vec2 vUv;

      void main() {
        // Subtle VHS horizontal glitch jitter
        float glitchBand = smoothstep(0.92, 1.0, sin(vUv.y * 18.0 - uTime * 2.4));
        float jitter = glitchBand * sin(uTime * 32.0 + vUv.y * 80.0) * 0.008;
        vec2 uv = vec2(clamp(vUv.x + jitter, 0.001, 0.999), vUv.y);

        // RGB chromatic aberration split across the 2000s anime standee
        float ca = 0.0055 + glitchBand * 0.006;
        vec4 cCenter = texture2D(uMap, uv);
        float r = texture2D(uMap, vec2(clamp(uv.x + ca, 0.001, 0.999), uv.y)).r;
        float g = cCenter.g;
        float b = texture2D(uMap, vec2(clamp(uv.x - ca, 0.001, 0.999), uv.y)).b;
        float alpha = cCenter.a;

        // Soft alpha outline glow for transparent PNG standees
        float aUp = texture2D(uMap, clamp(uv + vec2(0.0, 0.012), 0.001, 0.999)).a;
        float aDn = texture2D(uMap, clamp(uv - vec2(0.0, 0.012), 0.001, 0.999)).a;
        float aLt = texture2D(uMap, clamp(uv - vec2(0.012, 0.0), 0.001, 0.999)).a;
        float aRt = texture2D(uMap, clamp(uv + vec2(0.012, 0.0), 0.001, 0.999)).a;
        float rim = clamp((aUp + aDn + aLt + aRt) * 0.35 - alpha, 0.0, 1.0);

        if (alpha < 0.06 && rim < 0.05) discard;

        vec3 col = vec3(r, g, b);

        // 2000s Vaporwave pastel duotone wash + CRT scanline overlay
        float luma = dot(col, vec3(0.299, 0.587, 0.114));
        vec3 vaporWash = mix(vec3(0.22, 0.08, 0.42), uTint, luma);
        col = mix(col, vaporWash, 0.24);
        col = mix(vec3(luma), col, 1.18);

        float scan = sin(vUv.y * 240.0 + uTime * 4.0) * 0.5 + 0.5;
        col *= 0.88 + 0.12 * scan;

        // Combine character body + glowing holographic magenta/cyan edge outline
        vec3 finalCol = mix(uTint * 1.25, col * 0.92, clamp(alpha * 1.2, 0.0, 1.0));
        float finalAlpha = max(alpha * 0.96, rim * 0.82);

        gl_FragColor = vec4(finalCol, finalAlpha);
      }
    `,
  });
}

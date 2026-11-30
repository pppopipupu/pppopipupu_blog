import * as THREE from "three";

/**
 * Cinema-grade Vaporwave CRT Monitor & HDR Post-Processing Composite Shader:
 * - Subtle CRT glass barrel curvature with soft corner bezel fade
 * - Radial chromatic aberration with analog VHS horizontal micro-drift
 * - Subtle anamorphic horizontal neon flare on bright HDR highlights
 * - Hue-preserving ACES Filmic highlight roll-off (lush bloom without white clipping)
 * - Authentic CRT horizontal scanlines, RGB phosphor aperture grille & rolling refresh bar
 * - Vaporwave split-tone grading & fine analog film grain
 */
export const VaporwavePostShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1024, 700) },
    uAberration: { value: 0.0023 },
    uPulse: { value: 0.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform vec2 uResolution;
    uniform float uAberration;
    uniform float uPulse;
    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    vec3 acesFilm(vec3 x) {
      const float a = 2.51;
      const float b = 0.03;
      const float c = 2.43;
      const float d = 0.59;
      const float e = 0.14;
      return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
    }

    vec2 crtCurve(vec2 uv) {
      vec2 dc = uv * 2.0 - 1.0;
      vec2 offset = abs(dc.yx) / vec2(7.5, 6.2);
      dc = dc + dc * offset * offset;
      return dc * 0.5 + 0.5;
    }

    void main() {
      vec2 uv = crtCurve(vUv);

      // Soft dark CRT monitor glass bezel at outer curved corners
      if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
        gl_FragColor = vec4(0.02, 0.005, 0.05, 1.0);
        return;
      }

      vec2 centered = uv - 0.5;
      float dist = length(centered);
      vec2 dir = dist > 0.0001 ? centered / dist : vec2(1.0, 0.0);

      // 1. Radial chromatic aberration + subtle VHS line shimmer
      float caAmount = (uAberration + uPulse * 0.0042) * (0.42 + dist * 1.48);
      float microWave = sin(uv.y * 46.0 + uTime * 2.1) * 0.00022 * (1.0 + uPulse * 3.0);
      vec2 offset = dir * caAmount + vec2(microWave, 0.0);

      float r = texture2D(tDiffuse, clamp(uv + offset, 0.001, 0.999)).r;
      float g = texture2D(tDiffuse, uv).g;
      float b = texture2D(tDiffuse, clamp(uv - offset, 0.001, 0.999)).b;
      vec3 col = vec3(r, g, b);

      // 2. Subtle anamorphic horizontal neon streak on bright HDR highlights
      vec3 streak = vec3(0.0);
      float texelX = 1.0 / max(1.0, uResolution.x);
      for (int i = -3; i <= 3; i++) {
        float fi = float(i);
        vec2 suv = clamp(uv + vec2(fi * texelX * 7.5, 0.0), 0.001, 0.999);
        vec3 s = texture2D(tDiffuse, suv).rgb;
        float luma = dot(s, vec3(0.2126, 0.7152, 0.0722));
        float w = exp(-abs(fi) * 0.55) * smoothstep(0.74, 1.48, luma);
        streak += s * w;
      }
      col += streak * vec3(0.22, 0.14, 0.28) * 0.18;

      // 3. Hue-preserving ACES Filmic highlight roll-off
      float maxC = max(col.r, max(col.g, col.b));
      if (maxC > 0.95) {
        vec3 mapped = acesFilm(col * 0.96);
        col = mix(col, mapped, smoothstep(0.95, 1.55, maxC));
      }

      // 4. Vaporwave split-tone grading
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      vec3 shadowTint = vec3(0.04, 0.01, 0.09);
      col += shadowTint * (1.0 - smoothstep(0.0, 0.30, luma)) * 0.42;
      col = mix(vec3(luma), col, 1.12);

      // 5. Authentic CRT Monitor Scanlines + RGB Aperture Grille Phosphor Mask
      float scanPhase = uv.y * uResolution.y * 0.95;
      float scanWave = 0.5 + 0.5 * sin(scanPhase * 3.14159);
      float scanMask = mix(0.80, 1.04, pow(scanWave, 0.75));
      col *= scanMask;

      // Subtle RGB phosphor triad columns
      float sub = mod(floor(gl_FragCoord.x), 3.0);
      vec3 grille = vec3(
        sub < 0.5 ? 1.05 : 0.95,
        (sub > 0.5 && sub < 1.5) ? 1.05 : 0.95,
        sub > 1.5 ? 1.05 : 0.95
      );
      col *= mix(vec3(1.0), grille, 0.34);

      // Slow rolling CRT refresh sweep bar
      float sweepY = fract(1.0 - uTime * 0.11);
      float sweepBar = exp(-abs(uv.y - sweepY) * 26.0);
      col += vec3(0.08, 0.14, 0.20) * sweepBar * 0.18;

      // Fine analog grain
      float grain = (hash12(uv * uResolution + fract(uTime * 17.3) * 100.0) - 0.5) * 0.024;
      col += grain;

      // 6. CRT edge vignette
      vec2 edgeD = min(uv, 1.0 - uv);
      float bezelFade = smoothstep(0.0, 0.025, edgeD.x) * smoothstep(0.0, 0.025, edgeD.y);
      float vig = smoothstep(1.10, 0.34, dist);
      col *= mix(0.74, 1.0, vig) * bezelFade;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `,
};

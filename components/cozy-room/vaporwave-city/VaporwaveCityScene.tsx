"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import SceneErrorBoundary from "../SceneErrorBoundary";
import { checkWebGL } from "../webgl";
import { VAPOR_PALETTE } from "./vaporwavePalette";
import { VaporwavePostShader } from "./vaporwavePostShader";
import { createVaporwaveTextures } from "./vaporwaveTextures";
import { createRetroSkyWindows } from "./vaporwaveRetroWindows";
import { createAnimePixelArtBundle } from "./vaporwavePixelArt";
import { createVaporwaveSkyElements } from "./vaporwaveSkyElements";
import { createVaporwaveCoastAndBeach } from "./vaporwaveCoastAndBeach";
import { createVaporwaveArchitecture } from "./vaporwaveArchitecture";
import { createVaporwavePropsAndSculptures } from "./vaporwavePropsAndSculptures";
import { createVaporwaveMotionAndLife } from "./vaporwaveMotionAndLife";
import { createVaporwaveHardwareAndGalgame } from "./vaporwaveHardwareAndGalgame";

const MAX_CONTEXT_RETRIES = 3;

export default function VaporwaveCityScene({
  frameloop = "always",
}: {
  frameloop?: "always" | "never";
}) {
  const [webglSupported] = useState(() =>
    typeof window !== "undefined" ? checkWebGL() : true
  );
  const [generation, setGeneration] = useState(0);
  const [contextLost, setContextLost] = useState(false);

  const hostRef = useRef<HTMLDivElement>(null);
  const frameloopRef = useRef(frameloop);

  useEffect(() => {
    frameloopRef.current = frameloop;
  }, [frameloop]);

  useEffect(() => {
    if (!webglSupported) return;
    const host = hostRef.current;
    if (!host) return;

    const initW = Math.max(1, host.clientWidth || 960);
    const initH = Math.max(1, host.clientHeight || 700);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    /* ---- Renderer (Tuned ACES Filmic Exposure to Prevent Bloom Blowout) ---- */
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
      alpha: false,
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(initW, initH, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.outline = "none";
    renderer.domElement.tabIndex = 0;
    host.appendChild(renderer.domElement);

    /* ---- Camera & Unlocked OrbitControls (Full Sky-Gazing Freedom) ---- */
    const camera = new THREE.PerspectiveCamera(52, initW / initH, 1.0, 4800);
    camera.position.set(0, 38, 152);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 36, -60);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.minDistance = 12;
    controls.maxDistance = 1280;
    controls.minPolarAngle = 0.04;
    controls.maxPolarAngle = Math.PI - 0.06;
    controls.panSpeed = 1.2;
    controls.update();

    /* ---- Scene & Balanced Lighting ---- */
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(VAPOR_PALETTE.skyZenith);
    scene.fog = new THREE.FogExp2(VAPOR_PALETTE.fogColor, 0.00072);

    const hemiLight = new THREE.HemisphereLight(0xffaee8, 0x26104a, 1.32);
    const dirSunset = new THREE.DirectionalLight(0xff84b0, 1.42);
    dirSunset.position.set(-45, 90, -200);
    const dirCyan = new THREE.DirectionalLight(0x38ecff, 1.12);
    dirCyan.position.set(95, 65, 115);
    const centerPoint = new THREE.PointLight(0xff2a85, 3.2, 150, 1.45);
    centerPoint.position.set(0, 26, 14);
    const plazaCyanPoint = new THREE.PointLight(0x00f5ff, 2.6, 140, 1.45);
    plazaCyanPoint.position.set(0, 16, -26);
    scene.add(hemiLight, dirSunset, dirCyan, centerPoint, plazaCyanPoint);

    /* ---- Modular World Assembly ---- */
    const textures = createVaporwaveTextures();
    const retroWindows = createRetroSkyWindows();
    const pixelArt = createAnimePixelArtBundle();
    const skyElements = createVaporwaveSkyElements(textures, retroWindows);
    const coast = createVaporwaveCoastAndBeach();
    const architecture = createVaporwaveArchitecture(textures, pixelArt.textures);
    const props = createVaporwavePropsAndSculptures(textures, pixelArt.textures);
    const hardwareAndGalgame = createVaporwaveHardwareAndGalgame();
    const motion = createVaporwaveMotionAndLife(
      architecture.monorailTrackRadiusX,
      architecture.monorailTrackRadiusZ,
      architecture.monorailHeight
    );

    scene.add(
      skyElements.group,
      coast.group,
      architecture.group,
      props.group,
      hardwareAndGalgame.group,
      motion.group
    );

    // Ensure Maple Mono NL / Comic Sans MS redraw cleanly once fonts finish loading
    let fontsCancelled = false;
    if (typeof document !== "undefined" && document.fonts) {
      Promise.all([
        document.fonts.load('500 32px "Maple Mono NL"').catch(() => []),
        document.fonts.ready,
      ]).then(() => {
        if (!fontsCancelled) {
          textures.redrawAllText();
          retroWindows.redrawText();
          pixelArt.redrawText();
          hardwareAndGalgame.redrawText();
        }
      });
    }

    /* ---- Post-Processing (True 16-bit HalfFloat HDR Bloom + Vaporwave Composite) ---- */
    const hdrTarget = new THREE.WebGLRenderTarget(
      Math.max(1, Math.floor(initW * dpr)),
      Math.max(1, Math.floor(initH * dpr)),
      {
        type: THREE.HalfFloatType,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
      }
    );
    const composer = new EffectComposer(renderer, hdrTarget);
    composer.setPixelRatio(dpr);
    composer.setSize(initW, initH);

    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(initW, initH),
      0.64,
      0.62,
      0.72
    );
    const vaporPostPass = new ShaderPass(VaporwavePostShader);
    vaporPostPass.uniforms.uResolution.value.set(
      Math.max(1, Math.floor(initW * dpr)),
      Math.max(1, Math.floor(initH * dpr))
    );

    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(vaporPostPass);

    (window as unknown as Record<string, unknown>).__COZYROOM__ = {
      scene,
      camera,
      controls,
      gl: renderer,
    };

    /* ---- Subtle Click Interaction (No DOM Overlay, Drag-Guarded) ---- */
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let pulseBoost = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(
        [props.centerMonument, skyElements.saturnGroup],
        true
      );
      if (hits.length > 0) {
        pulseBoost = 0.85;
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    /* ---- WASD + Q/E Free Roaming Navigation ---- */
    const keysDown = new Set<string>();
    const moveVelocity = new THREE.Vector3();
    const moveInput = new THREE.Vector3();
    const camForward = new THREE.Vector3();
    const camRight = new THREE.Vector3();
    const worldUp = new THREE.Vector3(0, 1, 0);

    const isEditableTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return;
      const code = e.code;
      if (
        code === "KeyW" ||
        code === "KeyA" ||
        code === "KeyS" ||
        code === "KeyD" ||
        code === "KeyQ" ||
        code === "KeyE" ||
        code === "ShiftLeft" ||
        code === "ShiftRight"
      ) {
        keysDown.add(code);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => keysDown.delete(e.code);
    const onWindowBlur = () => keysDown.clear();

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onWindowBlur);

    /* ---- WebGL Context Recovery ---- */
    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
      setGeneration((g) => (g < MAX_CONTEXT_RETRIES ? g + 1 : g));
    };
    const onRestored = () => setContextLost(false);
    renderer.domElement.addEventListener("webglcontextlost", onLost, false);
    renderer.domElement.addEventListener("webglcontextrestored", onRestored, false);

    /* ---- Responsive ResizeObserver ---- */
    const handleResize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      const curDpr = Math.min(window.devicePixelRatio || 1, 1.75);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(curDpr);
      renderer.setSize(w, h, false);
      composer.setPixelRatio(curDpr);
      composer.setSize(w, h);
      bloomPass.resolution.set(w, h);
      vaporPostPass.uniforms.uResolution.value.set(
        Math.max(1, Math.floor(w * curDpr)),
        Math.max(1, Math.floor(h * curDpr))
      );
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(host);

    /* ---- Animation Loop ---- */
    let rafId = 0;
    let lastTime = performance.now();
    let simTime = 0;
    let disposed = false;

    const animate = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);

      const rawDelta = (now - lastTime) * 0.001;
      lastTime = now;
      if (frameloopRef.current === "never") return;

      const delta = Math.min(Math.max(rawDelta, 0.001), 0.05);
      simTime += delta;
      const t = simTime;

      moveInput.set(0, 0, 0);
      if (keysDown.has("KeyW")) moveInput.z += 1;
      if (keysDown.has("KeyS")) moveInput.z -= 1;
      if (keysDown.has("KeyD")) moveInput.x += 1;
      if (keysDown.has("KeyA")) moveInput.x -= 1;
      if (keysDown.has("KeyE")) moveInput.y += 1;
      if (keysDown.has("KeyQ")) moveInput.y -= 1;

      if (moveInput.lengthSq() > 0) {
        moveInput.normalize();
        camera.getWorldDirection(camForward);
        camForward.y = 0;
        if (camForward.lengthSq() > 1e-6) {
          camForward.normalize();
        } else {
          camForward.set(0, 0, -1);
        }
        camRight.crossVectors(camForward, worldUp).normalize();

        const speed = keysDown.has("ShiftLeft") || keysDown.has("ShiftRight") ? 275 : 115;
        const targetVx = (camForward.x * moveInput.z + camRight.x * moveInput.x) * speed;
        const targetVz = (camForward.z * moveInput.z + camRight.z * moveInput.x) * speed;
        const targetVy = moveInput.y * speed * 0.65;
        const accel = 1 - Math.exp(-delta * 10);
        moveVelocity.x += (targetVx - moveVelocity.x) * accel;
        moveVelocity.y += (targetVy - moveVelocity.y) * accel;
        moveVelocity.z += (targetVz - moveVelocity.z) * accel;
      } else {
        const decel = Math.exp(-delta * 9);
        moveVelocity.multiplyScalar(decel);
        if (moveVelocity.lengthSq() < 1e-4) moveVelocity.set(0, 0, 0);
      }

      if (moveVelocity.lengthSq() > 0) {
        const dx = moveVelocity.x * delta;
        const dy = moveVelocity.y * delta;
        const dz = moveVelocity.z * delta;

        const nextTargetX = THREE.MathUtils.clamp(controls.target.x + dx, -620, 620);
        const nextTargetZ = THREE.MathUtils.clamp(controls.target.z + dz, -640, 480);
        const nextTargetY = THREE.MathUtils.clamp(controls.target.y + dy, 3.0, 340);

        const appliedDx = nextTargetX - controls.target.x;
        const appliedDy = nextTargetY - controls.target.y;
        const appliedDz = nextTargetZ - controls.target.z;

        controls.target.set(nextTargetX, nextTargetY, nextTargetZ);
        camera.position.x += appliedDx;
        camera.position.z += appliedDz;
        camera.position.y = Math.max(2.5, camera.position.y + appliedDy);
      }

      controls.update();
      if (camera.position.y < 2.2) {
        camera.position.y = 2.2;
      }

      pulseBoost = Math.max(0, pulseBoost - delta * 1.15);
      bloomPass.strength = 0.64 + pulseBoost * 0.28;
      vaporPostPass.uniforms.uTime.value = t;
      vaporPostPass.uniforms.uPulse.value = pulseBoost;

      skyElements.update(t);
      coast.update(t);
      architecture.update(t);
      props.update(t, pulseBoost);
      hardwareAndGalgame.update(t);
      motion.update(t, delta);

      composer.render();
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      fontsCancelled = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onWindowBlur);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("webglcontextlost", onLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onRestored);
      controls.dispose();
      composer.dispose();
      hdrTarget.dispose();
      bloomPass.dispose();
      motion.dispose();
      hardwareAndGalgame.dispose();
      props.dispose();
      architecture.dispose();
      coast.dispose();
      skyElements.dispose();
      pixelArt.dispose();
      retroWindows.dispose();
      textures.dispose();
      renderer.dispose();
      try {
        renderer.forceContextLoss();
      } catch {
        // ignore
      }
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [webglSupported, generation]);

  if (!webglSupported) {
    return (
      <div
        style={{
          width: "100%",
          height: "700px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#120428",
          color: "#ff3ea5",
          fontFamily: '"Maple Mono NL", monospace',
        }}
      >
        当前浏览器不支持 WebGL2，无法渲染蒸汽波 3D 城市。
      </div>
    );
  }

  return (
    <SceneErrorBoundary>
      <div
        ref={hostRef}
        style={{
          position: "relative",
          width: "100%",
          height: "700px",
          backgroundColor: "#0b0220",
          overflow: "hidden",
          userSelect: "none",
        }}
      >
        {contextLost && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(11, 2, 32, 0.8)",
              color: "#00f5ff",
              fontFamily: '"Maple Mono NL", monospace',
            }}
          >
            WebGL 上下文正在恢复中...
          </div>
        )}
      </div>
    </SceneErrorBoundary>
  );
}

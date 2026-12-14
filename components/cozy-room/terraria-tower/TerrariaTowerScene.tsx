"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import SceneErrorBoundary from "../SceneErrorBoundary";
import { checkWebGL } from "../webgl";
import { createTerrariaTextures } from "./terrariaTextures";
import { createTerrariaTower } from "./terrariaTowerBuilder";

const MAX_CONTEXT_RETRIES = 3;

export default function TerrariaTowerScene({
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

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
      alpha: false,
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(initW, initH, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.outline = "none";
    renderer.domElement.tabIndex = 0;
    host.appendChild(renderer.domElement);

    /* ---- Camera & Unlocked OrbitControls (Full Cutaway Inspection) ---- */
    const camera = new THREE.PerspectiveCamera(46, initW / initH, 0.6, 1200);
    camera.position.set(4, 58, 152);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(6, 55, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.068;
    controls.minDistance = 10;
    controls.maxDistance = 340;
    controls.minPolarAngle = 0.06;
    controls.maxPolarAngle = Math.PI - 0.08;
    controls.panSpeed = 1.1;
    controls.update();

    /* ---- Scene & Cozy Dusk-Torch Lighting ---- */
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x52425c);
    scene.fog = new THREE.FogExp2(0x5a4860, 0.0018);

    const hemiLight = new THREE.HemisphereLight(0xf5d6d0, 0x2e2336, 1.35);
    const dirWarm = new THREE.DirectionalLight(0xffdfb8, 1.45);
    dirWarm.position.set(45, 95, 85);
    const dirFill = new THREE.DirectionalLight(0x9ab8e8, 0.72);
    dirFill.position.set(-60, 45, 55);

    // Warm interior point lights along the tower spine so every cutaway room is clearly lit
    const lowerGlow = new THREE.PointLight(0xffaa52, 2.5, 95, 1.35);
    lowerGlow.position.set(12, 18, 16);
    const midGlow = new THREE.PointLight(0xffbd6b, 2.5, 100, 1.35);
    midGlow.position.set(12, 54, 16);
    const upperGlow = new THREE.PointLight(0xffd28a, 2.3, 100, 1.35);
    upperGlow.position.set(12, 92, 16);
    const pylonGlow = new THREE.PointLight(0x52ffb8, 2.4, 34, 1.5);
    pylonGlow.position.set(30, 24, 3);

    scene.add(hemiLight, dirWarm, dirFill, lowerGlow, midGlow, upperGlow, pylonGlow);

    /* ---- Build 14-Story Cutaway Terraria Tower ---- */
    const textures = createTerrariaTextures();
    const tower = createTerrariaTower(textures);
    scene.add(tower.group);

    /* ---- Selective HDR Bloom for Torches, Campfires & Forest Pylon ---- */
    const hdrTarget = new THREE.WebGLRenderTarget(
      Math.max(1, Math.floor(initW * dpr)),
      Math.max(1, Math.floor(initH * dpr)),
      { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }
    );
    const composer = new EffectComposer(renderer, hdrTarget);
    composer.setPixelRatio(dpr);
    composer.setSize(initW, initH);

    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(initW, initH), 0.34, 0.42, 0.85);
    composer.addPass(renderPass);
    composer.addPass(bloomPass);

    (window as unknown as Record<string, unknown>).__COZYROOM__ = {
      scene,
      camera,
      controls,
      gl: renderer,
    };

    /* ---- WASD + Q/E Vertical/Horizontal Inspection Controls ---- */
    const keysDown = new Set<string>();
    const moveVelocity = new THREE.Vector3();
    const moveInput = new THREE.Vector3();
    const camForward = new THREE.Vector3();
    const camRight = new THREE.Vector3();
    const worldUp = new THREE.Vector3(0, 1, 0);

    const isEditable = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      return ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditable(e.target)) return;
      if (
        ["KeyW", "KeyA", "KeyS", "KeyD", "KeyQ", "KeyE", "ShiftLeft", "ShiftRight"].includes(e.code)
      ) {
        keysDown.add(e.code);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => keysDown.delete(e.code);
    const onBlur = () => keysDown.clear();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    /* ---- WebGL Context Recovery ---- */
    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
      setGeneration((g) => (g < MAX_CONTEXT_RETRIES ? g + 1 : g));
    };
    const onRestored = () => setContextLost(false);
    renderer.domElement.addEventListener("webglcontextlost", onLost, false);
    renderer.domElement.addEventListener("webglcontextrestored", onRestored, false);

    /* ---- ResizeObserver ---- */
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
        if (camForward.lengthSq() > 1e-6) camForward.normalize();
        else camForward.set(0, 0, -1);
        camRight.crossVectors(camForward, worldUp).normalize();

        const speed = keysDown.has("ShiftLeft") || keysDown.has("ShiftRight") ? 95 : 42;
        const accel = 1 - Math.exp(-delta * 10);
        moveVelocity.x += ((camForward.x * moveInput.z + camRight.x * moveInput.x) * speed - moveVelocity.x) * accel;
        moveVelocity.y += (moveInput.y * speed * 0.85 - moveVelocity.y) * accel;
        moveVelocity.z += ((camForward.z * moveInput.z + camRight.z * moveInput.x) * speed - moveVelocity.z) * accel;
      } else {
        moveVelocity.multiplyScalar(Math.exp(-delta * 9));
        if (moveVelocity.lengthSq() < 1e-4) moveVelocity.set(0, 0, 0);
      }

      if (moveVelocity.lengthSq() > 0) {
        const dx = moveVelocity.x * delta;
        const dy = moveVelocity.y * delta;
        const dz = moveVelocity.z * delta;
        const nx = THREE.MathUtils.clamp(controls.target.x + dx, -100, 100);
        const ny = THREE.MathUtils.clamp(controls.target.y + dy, 2, 130);
        const nz = THREE.MathUtils.clamp(controls.target.z + dz, -60, 80);
        camera.position.x += nx - controls.target.x;
        camera.position.y += ny - controls.target.y;
        camera.position.z += nz - controls.target.z;
        controls.target.set(nx, ny, nz);
      }

      controls.update();

      // Gentle warm torchlight pulse
      lowerGlow.intensity = 2.3 + Math.sin(t * 7.2) * 0.18;
      midGlow.intensity = 2.3 + Math.cos(t * 6.5) * 0.16;
      tower.update(t);
      composer.render();
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      renderer.domElement.removeEventListener("webglcontextlost", onLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onRestored);
      controls.dispose();
      composer.dispose();
      hdrTarget.dispose();
      bloomPass.dispose();
      tower.dispose();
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
          backgroundColor: "#2c2233",
          color: "#ffd966",
          fontFamily: '"Maple Mono NL", monospace',
        }}
      >
        当前浏览器不支持 WebGL2，无法渲染 3D 泰拉瑞亚建筑高塔。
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
          backgroundColor: "#463850",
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
              backgroundColor: "rgba(30, 20, 40, 0.8)",
              color: "#ffd966",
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

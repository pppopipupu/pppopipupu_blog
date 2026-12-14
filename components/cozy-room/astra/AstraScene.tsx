"use client";

import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import SceneErrorBoundary from "../SceneErrorBoundary";
import { checkWebGL } from "../webgl";
import { cottage } from "./cottage";
import { village } from "./village";
import { city } from "./city";
import { roam } from "./roam";
import { World } from "./world";

const labels = { cottage: "雪岭山庄", village: "河湾小镇", city: "落日湾" };
const builders = { cottage, village, city };
type Props = { scene: keyof typeof builders; frameloop: "always" | "never" };

function Stage({ scene, frameloop }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [supported] = useState(checkWebGL);
  const [generation, rebuild] = useState(0);
  const [failed, fail] = useState(false);
  const navigation = useRef<ReturnType<typeof roam> | null>(null);
  const draw = useRef<FrameRequestCallback | null>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el || !supported || failed) return;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: el, antialias: true, alpha: false });
    } catch {
      fail(true);
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    const lost = (e: Event) => {
      e.preventDefault();
      if (generation < 2) rebuild(generation + 1);
      else fail(true);
    };
    el.addEventListener("webglcontextlost", lost);
    const camera = new T.PerspectiveCamera(43, 1, 0.08, 900);
    const controls = new OrbitControls(camera, el);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI * 0.88;
    controls.minDistance = scene === "cottage" ? 2 : 4;
    controls.maxDistance = scene === "cottage" ? 65 : 240;
    const w = new World(scene === "village");
    renderer.localClippingEnabled = scene === "village";
    renderer.shadowMap.enabled = scene === "cottage";
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    const resize = () => {
      const { clientWidth: width, clientHeight: height } = el;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.zoom = Math.min(1, Math.max(0.38, camera.aspect / 1.5));
      controls.zoom0 = camera.zoom;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const observer = new ResizeObserver(resize);
    try {
      builders[scene](w);
      w.flush();
      resize();
      observer.observe(el);
      camera.position.set(...w.eye);
      controls.target.set(...w.focus);
      controls.update();
      controls.saveState();
      navigation.current = roam(el, controls, scene === "cottage" ? 30 : 80);
      let last = 0,
        t = 0;
      draw.current = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        t += dt;
        navigation.current?.step(dt);
        controls.update();
        for (const tick of w.ticks) tick(t, dt);

        renderer.render(w.scene, camera);
        last = now;
      };
    } catch (error) {
      console.error(error);
      fail(true);
    }
    return () => {
      draw.current = null;
      observer.disconnect();
      el.removeEventListener("webglcontextlost", lost);
      navigation.current?.dispose();
      navigation.current = null;
      controls.dispose();
      w.dispose();
      // The next renderer reuses the canvas and its GL blending state.
      renderer.resetState();
      renderer.dispose();
    };
  }, [scene, supported, failed, generation]);

  useEffect(() => {
    if (frameloop === "never" || !supported || failed) {
      navigation.current?.pause();
      return;
    }
    const render = (now: number) => {
      try {
        draw.current?.(now);
        frame = requestAnimationFrame(render);
      } catch (error) {
        console.error(error);
        fail(true);
      }
    };
    let frame = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frame);
  }, [frameloop, supported, failed]);

  return (
    <div
      style={{
        height: "clamp(450px, 78vw, 700px)",
        position: "relative",
        background: "#15142f",
        color: "#fff",
        display: "grid",
        placeItems: "center",
      }}
    >
      {!supported || failed ? (
        "无法启动 3D 场景，请检查 WebGL2 支持。"
      ) : (
        <canvas
          key={generation}
          ref={canvas}
          tabIndex={0}
          aria-label={labels[scene]}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        />
      )}
    </div>
  );
}

export default function AstraScene(props: Props) {
  return (
    <SceneErrorBoundary>
      <Stage {...props} />
    </SceneErrorBoundary>
  );
}

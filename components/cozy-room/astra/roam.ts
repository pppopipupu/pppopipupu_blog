import * as T from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const codes = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "Space", "ControlLeft", "ControlRight", "Home"]);

// Translate the orbit pivot together with the eye, so moving doesn't alter the zoom.
export function roam(canvas: HTMLCanvasElement, controls: OrbitControls, radius: number) {
  const held = new Set<string>();
  const clear = () => held.clear();
  const focus = () => canvas.focus({ preventScroll: true });
  const down = (event: KeyboardEvent) => {
    if (!codes.has(event.code) || event.altKey || event.metaKey || event.isComposing) return;
    event.preventDefault();
    if (event.code === "Home") {
      clear();
      controls.reset();
    } else held.add(event.code);
  };
  const up = (event: KeyboardEvent) => held.delete(event.code);
  canvas.addEventListener("pointerdown", focus);
  canvas.addEventListener("blur", clear);
  canvas.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  window.addEventListener("blur", clear);
  const delta = new T.Vector3();
  return {
    pause() {
      clear();
      canvas.blur();
    },
    step(dt: number) {
      if (!held.size) return;
      const forward = Number(held.has("KeyW")) - Number(held.has("KeyS"));
      const right = Number(held.has("KeyD")) - Number(held.has("KeyA"));
      const climb = Number(held.has("Space")) - Number(held.has("ControlLeft") || held.has("ControlRight"));
      const a = controls.getAzimuthalAngle(),
        c = Math.cos(a),
        s = Math.sin(a);
      const speed = T.MathUtils.clamp(controls.getDistance() * 0.55, radius * 0.09, radius * 0.48);
      delta
        .set(right * c - forward * s, climb, -forward * c - right * s)
        .normalize()
        .multiplyScalar(speed * dt);
      const p = controls.object.position;
      delta.y = Math.max(0.35 - p.y, delta.y);
      controls.target.add(delta);
      p.add(delta);
    },
    dispose() {
      canvas.removeEventListener("pointerdown", focus);
      canvas.removeEventListener("blur", clear);
      canvas.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    },
  };
}

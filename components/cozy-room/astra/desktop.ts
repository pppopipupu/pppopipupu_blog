import * as T from "three";
import { World, sin, PI } from "./world";

// World-space windows share the same depth buffer and planar reflections as the skyline.
export function desktop(w: World) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const loader = new T.ImageLoader().setPath(base + "/vaporwave/");
  let active = true;
  w.cleanups.push(() => {
    active = false;
  });
  function frame(title: string, x: number, y: number, z: number, width: number, ry: number, accent: string) {
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 552;
    const ctx = canvas.getContext("2d")!;
    function rect(c: string, x: number, y: number, b: number, h: number) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, b, h);
    }
    function text(str: string, x: number, y: number, size: number, c = "#241737") {
      ctx.font = "bold " + size + "px monospace";
      ctx.fillStyle = c;
      ctx.fillText(str, x, y);
    }
    rect("#200d46", 0, 0, 800, 552);
    rect("#fffafe", 0, 0, 794, 546);
    rect("#c3bddd", 6, 6, 783, 535);
    const grad = ctx.createLinearGradient(0, 0, 780, 0);
    grad.addColorStop(0, "#28189b");
    grad.addColorStop(1, accent);
    ctx.fillStyle = grad;
    ctx.fillRect(12, 12, 771, 62);
    text("✦  " + title, 25, 55, 34, "white");
    for (let i = 0; i < 3; i++) {
      const x = 624 + i * 51;
      rect("#322056", x, 23, 47, 44);
      rect("#fff", x, 23, 43, 40);
      rect("#dcdbea", x + 3, 26, 40, 37);
      text(["_", "□", "×"][i], x + 9, 55, 32);
    }
    text("File    Edit    View    Options    Help", 25, 111, 26);
    rect("#655e87", 15, 127, 769, 367);
    rect("#171038", 19, 131, 761, 359);
    rect("#f5eaff", 14, 502, 768, 30);
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    w.cleanups.push(() => texture.dispose());
    const group = new T.Group();
    group.position.set(x, y, z);
    group.rotation.y = ry;
    const screen = new T.Mesh(
      new T.PlaneGeometry(width, width * 0.69),
      new T.MeshBasicMaterial({ map: texture, side: T.DoubleSide, fog: false }),
    );
    group.add(screen);
    w.scene.add(group);
    w.ticks.push((t) => {
      group.position.y = y + 0.36 * sin(t * 0.74 + x);
      group.rotation.z = 0.046 * sin(t * 0.37 + z);
    });
    function image(file: string, draw: (data: HTMLImageElement) => void) {
      loader.load(
        file,
        (img) => {
          if (!active) return;
          ctx.save();
          ctx.beginPath();
          ctx.rect(19, 131, 761, 359);
          ctx.clip();
          draw(img);
          ctx.restore();
          texture.needsUpdate = true;
        },
        undefined,
        () => {
          if (active) {
            text("NO SIGNAL", 260, 312, 48, "#fff");
            texture.needsUpdate = true;
          }
        },
      );
    }
    return { rect, text, image, group, ctx };
  }
  // NASA Scientific Visualization Studio, Earthrise in 4K, frame 2814.
  // https://science.nasa.gov/svs/earthrise-in-4k/
  const photo = frame("Earthrise.jpg", -17.7, 20.92, 21, 10.14, 0.29, "#ff68cc");
  photo.text("NASA  /  APOLLO 8      1968.12.24      100%", 24, 525, 22);
  photo.image("earthrise.jpg", (img) => {
    const ctx = photo.ctx;
    ctx.drawImage(img, -320, -30, 1440, 810);
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = "#371375";
    ctx.fillRect(19, 131, 761, 359);
    ctx.globalCompositeOperation = "source-over";
    for (let i = 0; i < 360; i += 5) photo.rect("#00ffff16", 19, 131 + i, 761, 2);
    photo.text("REC ●", 45, 184, 31, "#ff8caf");
  });
  const chat = frame("Midnight IM", 17.7, 19.21, 21, 10.5, -0.31, "#47cfff");
  chat.rect("#fff3fb", 19, 131, 761, 358);
  chat.rect("#fdb5dc", 30, 145, 242, 330);
  chat.image("astra-fm.svg", (img) => {
    chat.ctx.drawImage(img, 30, 145, 242, 330);
  });
  chat.text("● FM_CAT", 304, 199, 44, "#7533a2");
  chat.text("23:58   ONLINE", 307, 249, 29, "#dc3393");
  chat.text("Sky Ray leaves", 307, 331, 41);
  chat.text("at midnight!", 307, 384, 41);
  chat.text("1 new message       |      56k connected", 24, 525, 22);
  const player = frame("AUDIO.EXE", -29, 14, 42, 13, 0.86, "#ff47d5");
  player.text("03  /  NEON AFTERGLOW", 58, 212, 47, "#49fff5");
  player.text("44.1 KHz    192 kbps    STEREO", 24, 525, 22);
  player.text("◀◀    ▶    Ⅱ    ■    ▶▶", 83, 458, 46, "#fff");
  const bars = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 34);
  const matrix = new T.Matrix4();
  const color = new T.Color();
  for (let i = 0; i < bars.count; i++) bars.setColorAt(i, color.setHSL(0.54 + i * 0.011, 0.9, 0.63));
  bars.instanceMatrix.setUsage(T.DynamicDrawUsage);
  bars.boundingSphere = new T.Sphere(new T.Vector3(), 7);
  player.group.add(bars);
  w.ticks.push((t) => {
    for (let i = 0; i < bars.count; i++) {
      const h = 0.38 + 1.86 * Math.abs(sin(3 * t + i * 0.42) * sin(2 * t + i * 0.21));
      matrix.makeScale(0.26, h, 0.11).setPosition((i - 16.5) * 0.34, -1.63 + h / 2, 0.1);
      bars.setMatrixAt(i, matrix);
    }
    bars.instanceMatrix.needsUpdate = true;
  });
  const gallery = frame("Sky Ray Airlines", 29, 14, 42, 13, -0.86, "#30e4ff");
  gallery.text("DEPARTURES  /  GATE 03        00:00", 24, 525, 22);
  gallery.image("sky-ray.svg", (img) => {
    gallery.ctx.drawImage(img, 19, 131, 761, 359);
  });
  const mail = frame("Postcard.txt", 0, 14, 82, 19, PI, "#ff75b9");
  mail.text("Greetings from", 89, 252, 53, "#94fff7");
  mail.text("TIDAL BAY", 85, 363, 99, "#ff98ce");
  mail.text("01 JAN 2000  /  MEMORIES.ZIP", 25, 525, 22);
}

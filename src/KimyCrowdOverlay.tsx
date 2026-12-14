import { useEffect, useRef } from "react";
import LabCrowd from "./LabCrowd";

const layers = [
  { scale: 0.58, alpha: 0.44, floor: 126 },
  { scale: 0.68, alpha: 0.58, floor: 165 },
  { scale: 0.8, alpha: 0.76, floor: 200 },
  { scale: 0.92, alpha: 0.93, floor: 242 },
  { scale: 1.06, alpha: 1, floor: 280 },
];
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const assembleTime = 4.4;
const front = layers.length - 1;
// Cast assignments follow the order in LabCrowd, with the mascot counted separately.
const women = new Set([1, 2, 5, 7, 10, 11, 14, 16, 18, 20]);

type Sprite = {
  open: HTMLCanvasElement;
  soft: HTMLCanvasElement;
  width: number;
  height: number;
  prop?: string;
  doctor: boolean;
  woman: boolean;
};

function loadArt(markup: string) {
  return new Promise<HTMLCanvasElement>((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));
    image.onload = () => {
      URL.revokeObjectURL(url);
      const raster = document.createElement("canvas");
      raster.width = image.naturalWidth;
      raster.height = image.naturalHeight;
      const paint = raster.getContext("2d");
      if (!paint) {
        reject(new Error("Kanvas ilustrasi tidak tersedia."));
        return;
      }
      paint.drawImage(image, 0, 0);
      resolve(raster);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Ilustrasi tidak dapat dimuat."));
    };
    image.src = url;
  });
}

async function prepareSprites(source: HTMLElement): Promise<Sprite[]> {
  const serializer = new XMLSerializer();
  const definitions = source.querySelector("defs");
  const defs = definitions ? serializer.serializeToString(definitions) : "";
  return Promise.all(
    [...source.querySelectorAll<SVGGElement>(".crowd-person")].map(async (figure, index) => {
      const mascot = figure.classList.contains("crowd-mascot");
      const width = mascot ? 253 : 154;
      const height = mascot ? 242 : 197;
      const art = figure.cloneNode(true) as SVGGElement;
      for (const coat of art.querySelectorAll('[fill="var(--coat)"]')) {
        coat.setAttribute("fill", "url(#coat-shade)");
      }
      const prop = figure.dataset.prop;
      const drawing = serializer.serializeToString(art);
      const svg = (blurred: boolean) =>
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 2}" height="${height * 2}" viewBox="-6 -5 ${width} ${height}" fill="none">${defs}<defs><filter id="depth-softness" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.1 2.3"/></filter></defs><g${blurred ? ' filter="url(#depth-softness)"' : ""}>${drawing}</g></svg>`;
      const [open, soft] = await Promise.all([loadArt(svg(false)), loadArt(svg(true))]);
      return {
        open,
        soft,
        width,
        height,
        prop,
        doctor: figure.dataset.doctor === "true",
        woman: women.has(index),
      };
    }),
  );
}

export default function KimyCrowdOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const artRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const source = artRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !source || !ctx) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    let disposed = false;
    let finished = false;
    let raf = 0;
    let width = 0;
    let height = 270;
    let density = 1;
    let last = 0;
    let time = 0;
    let exitAt = Infinity;
    let sprites: Sprite[] = [];
    let subjects: Sprite[] = [];
    let cast: [Sprite[], Sprite[]] = [[], []];

    function wake() {
      if (!disposed && !finished && !document.hidden && !raf && sprites.length) {
        raf = requestAnimationFrame(draw);
      }
    }

    function draw(now: number) {
      raf = 0;
      time += last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      ctx!.setTransform(density, 0, 0, density, 0, 0);
      ctx!.clearRect(0, 0, width, height);
      const out = clamp((time - exitAt) / 0.95);
      if (out === 1 || motion.matches) {
        finished = true;
        return;
      }

      const gatherTime = Math.min(time, exitAt);
      const gather = smooth(gatherTime / assembleTime);
      const pull = clamp((out * 1.35) ** 1.7);
      const trail = Math.sin(Math.PI * out) ** 0.75;
      const fade = 1 - smooth((out - 0.12) / 0.82);
      const compact = Math.min(1, 0.65 + width / 3900);
      const center = width / 2;
      const span = Math.max(430, width * 0.52);
      const count = Math.min(6, Math.max(3, Math.floor((width / 2 + 100) / (120 * compact))));

      for (const [depth, layer] of layers.entries()) {
        // Depth rows assemble in sequence; neighbors stay at a fixed pitch in each row.
        const arrival = depth === front ? 1 : smooth((gatherTime - (front - depth) * 0.28) / 1.75);
        const pitch = Math.max((141 - (front - depth) * 12) * compact, span / count);
        for (const side of [-1, 1]) {
          for (let slot = count - 1; slot >= 0; slot--) {
            const pool = cast[(depth + slot + (side === 1 ? 1 : 0)) % 2];
            const sprite =
              depth === front && slot < 2
                ? subjects[(side === -1 ? 0 : 2) + slot]
                : depth === 1 && slot === 0
                  ? sprites[sprites.length - 1]
                  : pool[(depth * 7 + slot + (side === 1 ? 2 : 0)) % pool.length];
            const mascot = sprite.width > 200;
            const scale = layer.scale * compact * (mascot ? 0.76 : 1);
            const space = (1 - gather) * Math.min(width * 0.45, 330);
            const stagger = depth % 2 ? pitch * 0.31 : 0;
            const drift = (1 - arrival) * (175 + slot * 12);
            const x =
              center +
              side *
                (pitch * (slot + 0.54) +
                  stagger +
                  space +
                  drift +
                  pull * (center + 180 + depth * 27 + slot * 8));
            const stride = Math.sin(time * 4.1 + slot * 0.8 + depth) * (1 - gather) * 3;
            const pose = depth === front && slot < 2 ? Math.sin(time * 2.2 + slot) * 2 * gather : 0;
            const y =
              height -
              (270 - layer.floor) * compact +
              out * (15 + depth * 5) -
              Math.abs(stride) -
              pose;
            const alpha = layer.alpha * arrival * fade;
            if (alpha < 0.01 || x < -240 || x > width + 240) continue;
            ctx!.save();
            ctx!.globalAlpha = alpha;
            ctx!.translate(x, y);
            ctx!.rotate(side * out * 0.14 + stride * 0.003);
            ctx!.scale(-side * scale * (1 + trail * 0.12), scale);
            // The lingered copies sit behind the direction of travel, as in a fast exposure.
            for (let ghost = 3; ghost > 0 && trail > 0.02; ghost--) {
              ctx!.globalAlpha = alpha * trail * (0.28 - ghost * 0.048);
              ctx!.drawImage(
                sprite.soft,
                -sprite.width / 2 + ghost * trail * 17,
                -sprite.height,
                sprite.width,
                sprite.height,
              );
            }
            ctx!.globalAlpha = alpha;
            ctx!.drawImage(
              depth < 3 || out > 0.14 ? sprite.soft : sprite.open,
              -sprite.width / 2,
              -sprite.height,
              sprite.width,
              sprite.height,
            );
            if (!out && depth === front && slot < 2) {
              const photo = sprite.prop === "camera";
              const flash = photo ? Math.max(0, 1 - Math.abs(time - 3.65) / 0.17) : 0;
              if (flash > 0) {
                ctx!.globalAlpha = flash * 0.85;
                ctx!.fillStyle = "#f3fbff";
                ctx!.beginPath();
                ctx!.arc(52, -95, 4 + flash * 10, 0, Math.PI * 2);
                ctx!.fill();
              } else if (sprite.prop === "flask" || sprite.prop === "tube") {
                for (let bubble = 0; bubble < 4; bubble++) {
                  const age = (time * 1.1 + bubble * 0.27) % 1;
                  ctx!.globalAlpha = alpha * gather * Math.sin(age * Math.PI) * 0.64;
                  ctx!.strokeStyle = bubble % 2 ? "#b4a6fd" : "#79e2ea";
                  ctx!.lineWidth = 1.5;
                  ctx!.beginPath();
                  ctx!.arc(
                    45 + Math.sin(bubble * 2 + age * 3) * 9,
                    -129 - age * 38,
                    2 + bubble,
                    0,
                    Math.PI * 2,
                  );
                  ctx!.stroke();
                }
              }
            }
            ctx!.restore();
          }
        }
      }

      if (trail > 0.02) {
        for (const side of [-1, 1]) {
          for (let i = 0; i < 9; i++) {
            const x = center + side * (width * (0.08 + i * 0.038) + pull * (width * 0.36 + i * 13));
            const y = height * (0.4 + ((i * 7) % 11) * 0.04) + out * 27;
            const radius = 5 + (i % 4) * 4;
            const halo = ctx!.createRadialGradient(x, y, 0, x, y, radius * 1.6);
            halo.addColorStop(0, i % 2 ? "#b4a6fd" : "#79e2ea");
            halo.addColorStop(1, "transparent");
            ctx!.globalAlpha = trail * fade * (0.13 + (i % 3) * 0.05);
            ctx!.fillStyle = halo;
            ctx!.fillRect(x - radius * 2, y - radius * 2, radius * 4, radius * 4);
          }
        }
        ctx!.globalAlpha = 1;
      }
      wake();
    }

    function onResize() {
      width = canvas!.clientWidth;
      height = canvas!.clientHeight;
      density = Math.min(window.devicePixelRatio || 1, 3);
      canvas!.width = Math.round(width * density);
      canvas!.height = Math.round(height * density);
      wake();
    }
    function onScroll() {
      if (finished || window.scrollY < 64) return;
      // Once cued, let both sides finish gathering before pulling them apart.
      exitAt = Math.min(exitAt, Math.max(assembleTime, time));
    }
    function onVisibility() {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      } else wake();
    }

    onResize();
    if (window.scrollY >= 64) return;
    void prepareSprites(source)
      .then((art) => {
        if (disposed || !art.length) return;
        sprites = art;
        const humans = art.slice(0, -1);
        cast = [humans.filter((sprite) => !sprite.woman), humans.filter((sprite) => sprite.woman)];
        subjects = [
          cast[0].find((sprite) => sprite.prop === "camera") ?? cast[0][0],
          cast[1].find((sprite) => sprite.prop === "wave") ?? cast[1][0],
          cast[1].find((sprite) => sprite.doctor) ?? cast[1][0],
          cast[0].find((sprite) => sprite.doctor) ?? cast[0][0],
        ];
        wake();
      })
      .catch(() => {
        // The page remains usable if a decorative sprite cannot be decoded.
      });

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div className="kimy-crowd-overlay" aria-hidden="true">
      <div ref={artRef} hidden>
        <LabCrowd />
      </div>
      <canvas ref={canvasRef} />
    </div>
  );
}

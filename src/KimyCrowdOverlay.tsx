import { useEffect, useRef } from "react";
import LabCrowd from "./LabCrowd";

const layers = [
  { scale: 0.68, alpha: 0.65, min: 0.45, max: 0.75, floor: 167 },
  { scale: 0.8, alpha: 0.82, min: 0.75, max: 1.1, floor: 207 },
  { scale: 0.92, alpha: 0.94, min: 1.1, max: 1.55, floor: 246 },
  { scale: 1.06, alpha: 1, min: 1.45, max: 2, floor: 280 },
];
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
const frameTime = 1000 / 60;
const gutter = 140;
const randomSpeed = ({ min, max }: (typeof layers)[number]) => min + Math.random() * (max - min);

type Sprite = {
  open: HTMLCanvasElement;
  blink: HTMLCanvasElement;
  width: number;
  height: number;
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
    [...source.querySelectorAll<SVGGElement>(".crowd-person")].map(async (figure) => {
      const mascot = figure.classList.contains("crowd-mascot");
      const width = mascot ? 253 : 154;
      const height = mascot ? 242 : 197;
      const art = figure.cloneNode(true) as SVGGElement;
      for (const coat of art.querySelectorAll('[fill="var(--coat)"]')) {
        coat.setAttribute("fill", "url(#coat-shade)");
      }
      const svg = () =>
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 2.5}" height="${height * 2.5}" viewBox="-6 -5 ${width} ${height}" fill="none">${defs}${serializer.serializeToString(art)}</svg>`;
      const open = loadArt(svg());
      for (const eye of art.querySelectorAll(".crowd-eyes ellipse")) {
        eye.setAttribute("ry", "0.65");
      }
      const [normal, blink] = await Promise.all([open, loadArt(svg())]);
      return { open: normal, blink, width, height };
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
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
    const theme = new MutationObserver(() => {
      light = document.documentElement.dataset.theme === "light";
      wake();
    });
    let light = document.documentElement.dataset.theme === "light";
    let disposed = false;
    let ready = false;
    let raf = 0;
    let last = 0;
    let clock = 0;
    let width = 0;
    let height = 270;
    let density = 1;
    let compact = 1;
    let target = 0;
    let exit = 0;
    let tiltTarget = 0;
    let tilt = 0;
    let split = false;

    const strideBoost = () => 1 + exit * 2.4 * (1 - exit ** 8);

    function wake() {
      if (ready && !disposed && !raf && !document.hidden) raf = requestAnimationFrame(draw);
    }

    // Share decoded illustrations between walkers and only composite rasters in the loop.
    let walkers: ReturnType<typeof makeWalkers> = [];
    function makeWalkers(sprites: Sprite[]) {
      const mascot = sprites[sprites.length - 1];
      const humans = sprites.slice(0, -1);
      return layers.flatMap((layer, depth) => {
        const directions = [1, -1, 1, -1, 1, -1, 1, -1];
        for (let i = directions.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [directions[i], directions[j]] = [directions[j], directions[i]];
        }
        return directions.map((dir, i) => ({
          layer,
          depth,
          dir,
          sprite:
            (depth === 2 && i === 2) || (depth === 3 && i === 5)
              ? mascot
              : humans[(depth * 8 + i) % humans.length],
          x: width * ((i + 0.15 + depth * 0.17 + Math.random() * 0.22) / 8),
          side: 0,
          speed: randomSpeed(layer),
          phase: Math.random() * Math.PI * 2,
          blinkOffset: Math.random() * 6,
          stride: 5 + Math.random() * 3,
          bounce: 3 + Math.random() * 3,
          blink: 3 + Math.random() * 5,
          stagger: Math.random() * 14 - 7,
        }));
      });
    }

    function draw(now: number) {
      raf = 0;
      const frames = last ? Math.min((now - last) / frameTime, 3) : 1;
      last = now;
      const still = motion.matches;
      const damping = 1 - Math.pow(0.88, frames);
      exit = still ? target : exit + (target - exit) * damping;
      if (Math.abs(target - exit) < 0.001) exit = target;

      ctx!.setTransform(density, 0, 0, density, 0, 0);
      ctx!.clearRect(0, 0, width, height);
      if (exit > 0.99 && target > 0.99) {
        last = 0;
        return;
      }

      if (exit > 0 && !split) {
        // Lock the exit side until fully returned so no walker switches sides mid-glide.
        split = true;
        for (const walker of walkers) walker.side = walker.x < width / 2 ? -1 : 1;
      } else if (exit === 0) {
        split = false;
      }
      tilt += (tiltTarget - tilt) * damping;
      const seconds = (frames * frameTime) / 1000;
      if (!still) clock += seconds;
      const fade = Math.max(0, 1 - exit ** 0.85);
      const boost = strideBoost();

      for (const walker of walkers) {
        if (!still) {
          walker.x += walker.dir * walker.speed * frames * boost;
          walker.phase += seconds * walker.stride * (1 + exit * 0.65);
        }
        if (!split && (walker.x < -gutter || walker.x > width + gutter)) {
          const span = width + gutter * 2;
          walker.x = ((((walker.x + gutter) % span) + span) % span) - gutter;
          walker.speed = randomSpeed(walker.layer);
        }
        const { depth, layer, sprite } = walker;
        const depthFactor = depth / (layers.length - 1);
        const step = still ? 0 : Math.sin(walker.phase);
        const isMascot = sprite.width > 200;
        const scale = layer.scale * compact * (1 - exit * 0.08) * (isMascot ? 0.88 : 1);
        const x =
          walker.x +
          walker.side * exit * (260 + depthFactor * 220) +
          (still ? 0 : tilt * (0.3 + depthFactor * 0.7));
        const y =
          height -
          (270 - layer.floor) * compact +
          walker.stagger +
          exit * (75 + depth * 28) -
          Math.abs(step) * walker.bounce;
        if (x < -gutter || x > width + gutter) continue;
        const blink = !still && (clock + walker.blinkOffset) % walker.blink < 0.105;

        ctx!.save();
        ctx!.globalAlpha = fade * (light && depth === 0 ? 0.72 : layer.alpha);
        ctx!.translate(x, y);
        ctx!.rotate(step * 0.035 + (still ? 0 : tilt * 0.0014 * depthFactor));
        ctx!.scale(walker.dir * scale, scale);
        ctx!.drawImage(
          blink ? sprite.blink : sprite.open,
          -sprite.width / 2,
          -sprite.height,
          sprite.width,
          sprite.height,
        );
        ctx!.restore();
      }

      if (!still || exit !== target) wake();
      else last = 0;
    }

    function onScroll() {
      target = easeOutExpo(clamp((window.scrollY - 40) / 300));
      if (target <= 0.99 || exit <= 0.99) wake();
    }
    function onResize() {
      const next = canvas!.clientWidth;
      if (width && width !== next) {
        for (const walker of walkers) walker.x = (walker.x / width) * next;
      }
      width = next;
      height = canvas!.clientHeight;
      density = Math.min(window.devicePixelRatio || 1, 3);
      compact = Math.min(1, 0.76 + width / 3200);
      canvas!.width = Math.round(width * density);
      canvas!.height = Math.round(height * density);
      onScroll();
    }
    function onPointer(event: PointerEvent) {
      if (!motion.matches && finePointer.matches && event.pointerType === "mouse") {
        tiltTarget =
          event.clientY >= window.innerHeight - height
            ? (clamp(event.clientX / width) * 2 - 1) * 6
            : 0;
      }
    }
    function resetPointer() {
      tiltTarget = 0;
    }
    function onVisibility() {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      } else onScroll();
    }
    function onMotionChange() {
      resetPointer();
      onScroll();
    }

    onResize();
    exit = target;
    void prepareSprites(source)
      .then((sprites) => {
        if (disposed) return;
        walkers = makeWalkers(sprites);
        ready = true;
        wake();
      })
      .catch(() => {
        // The decorative overlay must not interfere with the page if image decoding fails.
      });

    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    document.addEventListener("visibilitychange", onVisibility);
    document.documentElement.addEventListener("pointerleave", resetPointer);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    motion.addEventListener("change", onMotionChange);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      theme.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.documentElement.removeEventListener("pointerleave", resetPointer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      motion.removeEventListener("change", onMotionChange);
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

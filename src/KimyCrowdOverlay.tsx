import { useEffect, useRef } from "react";
import LabCrowd from "./LabCrowd";

const layers = [0.88, 0.98, 1.1, 1.19];
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const women = new Set([1, 2, 5, 7, 10, 11, 14, 16, 18, 20, 21]);

type Sprite = {
  open: HTMLCanvasElement;
  soft: HTMLCanvasElement;
  width: number;
  height: number;
  woman: boolean;
};

function tone(hex: string, target: number[], amount: number) {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${rgb.map((value, i) => Math.round(value + (target[i] - value) * amount)).join(",")})`;
}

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
      const width = mascot ? 172 : 154;
      const height = mascot ? 242 : 197;
      const art = figure.cloneNode(true) as SVGGElement;
      for (const coat of art.querySelectorAll('[fill="var(--coat)"]')) {
        coat.setAttribute("fill", "url(#coat-shade)");
      }
      const palette = new Map<string, string>();
      for (const element of art.querySelectorAll("[fill]")) {
        const fill = element.getAttribute("fill") ?? "";
        if (!/^#[0-9a-f]{6}$/i.test(fill)) continue;
        if (!palette.has(fill)) palette.set(fill, `shade-${palette.size}`);
        element.setAttribute("fill", `url(#${palette.get(fill)})`);
      }
      const shades = [...palette]
        .map(
          ([fill, id]) =>
            `<linearGradient id="${id}" x1="10%" y1="0%" x2="92%" y2="100%">
          <stop stop-color="${tone(fill, [226, 239, 246], 0.19)}"/>
          <stop offset="52%" stop-color="${fill}"/>
          <stop offset="100%" stop-color="${tone(fill, [58, 65, 87], 0.25)}"/>
        </linearGradient>`,
        )
        .join("");
      const drawing = serializer.serializeToString(art);
      const svg = (blurred: boolean) =>
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 2}" height="${height * 2}" viewBox="${mascot ? 18 : -6} -5 ${width} ${height}" fill="none">${defs}<defs>${shades}<filter id="depth-softness" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.1 2.3"/></filter></defs><g${blurred ? ' filter="url(#depth-softness)"' : ""}>${drawing}</g></svg>`;
      const [open, soft] = await Promise.all([loadArt(svg(false)), loadArt(svg(true))]);
      return {
        open,
        soft,
        width,
        height,
        woman: women.has(index % 22),
      };
    }),
  );
}

export default function KimyCrowdOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const replayRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const source = artRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !source || !ctx) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");

    let disposed = false;
    let raf = 0;
    let width = 0;
    let height = 270;
    let density = 1;
    let last = 0;
    let time = 0;
    let exitAt = Infinity;
    let sprites: Sprite[] = [];
    let lanes: Sprite[][] = [];
    const overlay = canvas.parentElement!;
    let finished = motion.matches || overlay.getBoundingClientRect().bottom <= 0;
    let startingScroll = window.scrollY;
    let replaying = false;

    replayRef.current = () => {
      if (!finished && exitAt === Infinity) return;
      finished = false;
      startingScroll = window.scrollY;
      replaying = !motion.matches;
      exitAt = Infinity;
      time = 0;
      last = 0;
      wake();
    };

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
      if (out === 1) {
        finished = true;
        return;
      }

      const pull = clamp((out * 1.35) ** 1.7);
      const trail = Math.sin(Math.PI * out) ** 0.75;
      const fade = (replaying ? smooth(time / 0.45) : 1) * (1 - smooth((out - 0.12) / 0.82));
      const compact = Math.min(1, 0.68 + width / 3900);
      const center = width / 2;

      function paint(
        sprite: Sprite,
        depth: number,
        x: number,
        y: number,
        size: number,
        direction: number,
        side: number,
        presence = 1,
      ) {
        x += side * pull * (center + 220);
        y += out * 25;
        if (x < -190 || x > width + 190) return;
        const alpha = fade * presence * (depth === 0 ? 0.76 : depth === 1 ? 0.88 : 1);
        ctx!.save();
        ctx!.translate(x, y);
        ctx!.rotate(side * out * 0.13);
        ctx!.scale(direction * size * (depth === 4 ? 1 : 0.91) * (1 + trail * 0.12), size);
        for (let ghost = 3; ghost > 0 && trail > 0.02; ghost--) {
          ctx!.globalAlpha = alpha * trail * (0.27 - ghost * 0.045);
          ctx!.drawImage(
            sprite.soft,
            -sprite.width / 2 - direction * side * ghost * trail * 19,
            -sprite.height,
            sprite.width,
            sprite.height,
          );
        }
        ctx!.globalAlpha = alpha;
        ctx!.drawImage(
          depth === 0 || out > 0.14 ? sprite.soft : sprite.open,
          -sprite.width / 2,
          -sprite.height,
          sprite.width,
          sprite.height,
        );
        ctx!.restore();
      }

      const walkTime = Math.min(time, exitAt);
      for (const [depth, scale] of layers.entries()) {
        const track = center + 110;
        const speed = 21 + depth * 8;
        const size = scale * compact;
        const lane = lanes[depth].slice(
          0,
          Math.min(lanes[depth].length, 2 * Math.max(2, Math.round(track / (112 * size)))),
        );
        for (const [slot, sprite] of lane.entries()) {
          const side = slot % 2 ? 1 : -1;
          const phase =
            ((Math.floor(slot / 2) + 0.42 + depth * 0.19) / (lane.length / 2) +
              (walkTime * speed) / track) %
            1;
          const x = center + side * (34 + (1 - phase) * track);
          const presence = 1 - smooth((phase - 0.87) / 0.13);
          const bounce = Math.sin(walkTime * 3.3 + slot * 1.6 + depth) ** 2 * 3;
          // Pin each row by its face line, not its feet, so heads remain readable across lanes.
          const faceY = 58 + depth * Math.min(49 * compact, height * 0.14);
          const y = faceY + (sprite.height - 73) * size - bounce;
          paint(sprite, depth, x, y, size, -side, side, presence);
        }
      }
      const mascot = sprites[sprites.length - 1];
      const mascotSize = 0.92 * compact;
      const mascotY = Math.min(
        height + 12,
        105 + 3 * Math.min(49 * compact, height * 0.14) + (mascot.height - 121) * mascotSize,
      );
      paint(mascot, 4, center, mascotY + Math.sin(walkTime * 1.65) * 2, mascotSize, 1, 1);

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
      if (!motion.matches) wake();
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
      if (
        motion.matches ||
        finished ||
        window.scrollY - startingScroll < 64 ||
        overlay.getBoundingClientRect().bottom > window.innerHeight - 16
      )
        return;
      exitAt = Math.min(exitAt, time);
    }
    function onVisibility() {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      } else wake();
    }

    onResize();
    void prepareSprites(source)
      .then((art) => {
        if (disposed || !art.length) return;
        sprites = art;
        const humans = art.slice(0, -1);
        const male = humans.filter((sprite) => !sprite.woman);
        const female = humans.filter((sprite) => sprite.woman);
        const pairs = Math.min(male.length, female.length);
        const ordered = male.slice(0, pairs).flatMap((sprite, i) => [sprite, female[i]]);
        lanes = [0, 1, 2, 3].map((lane) =>
          ordered.filter((_, i) => Math.floor(i / 2) % 4 === lane),
        );
        wake();
      })
      .catch(() => {
        // The page remains usable if a decorative sprite cannot be decoded.
      });

    const layout = new ResizeObserver(onResize);
    layout.observe(overlay);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      disposed = true;
      replayRef.current = null;
      layout.disconnect();
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div className="kimy-crowd-overlay">
      <div ref={artRef} hidden>
        <LabCrowd />
      </div>
      <canvas ref={canvasRef} aria-hidden="true" />
      <button
        type="button"
        className="crowd-replay"
        aria-label="Tampilkan kembali tim KimyLab"
        onClick={() => replayRef.current?.()}
      />
    </div>
  );
}

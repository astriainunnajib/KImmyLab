import { useEffect, useRef, useState, type RefObject } from "react";
import * as T from "three";
import type { Effect, Mode } from "./lab-data";

export type XRLaunch = (mode: "vr" | "ar") => Promise<void>;
type Props = {
  mode: Mode;
  effect: Effect;
  reacted: boolean;
  amount: number;
  turned: () => void;
  launch: RefObject<XRLaunch | null>;
  liveCamera: boolean;
  onSession: (running: boolean) => void;
};

const colors: Record<Effect, number> = {
  violet: 0xf053ea,
  crystal: 0xe3faff,
  fizz: 0x24eaf7,
  orbit: 0x9874ff,
  spark: 0xffb84f,
  rose: 0xff61a1,
};

function ScenePlaceholder({
  effect,
  reacted,
  angle,
}: {
  effect: Effect;
  reacted: boolean;
  angle: number;
}) {
  const tint = reacted ? `#${colors[effect].toString(16).padStart(6, "0")}` : "#6cfef7";
  return (
    <svg className="scene-placeholder" viewBox="0 0 560 300" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="fallback-liquid" x2="0" y2="1">
          <stop stopColor={tint} stopOpacity=".86" />
          <stop offset="1" stopColor={tint} stopOpacity=".35" />
        </linearGradient>
      </defs>
      <path d="M22 238 164 183H399L542 238 451 288H111Z" fill="#102641" stroke="#286081" />
      {effect !== "orbit" && (
        <g>
          <ellipse cx="213" cy="224" rx="80" ry="13" fill="#53eeff" opacity=".13" />
          <path
            d="M190 76H235V126L282 198Q289 215 261 225Q210 241 161 222Q140 212 149 194L190 127Z"
            fill="#3d8fb7"
            fillOpacity=".19"
            stroke="#9cdbf5"
            strokeWidth="2"
          />
          <path
            d="M172 163Q213 149 257 167L278 201Q283 216 250 222Q194 232 158 215Q149 211 154 199Z"
            fill="url(#fallback-liquid)"
          />
          <ellipse
            cx="213"
            cy="76"
            rx="24"
            ry="5"
            fill="#173751"
            stroke="#aceeff"
            strokeWidth="2"
          />
          <path
            d="M196 88V120L174 156M169 190 163 201"
            stroke="#e0f7ff"
            strokeOpacity=".66"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {reacted && effect === "crystal" && (
            <path d="m193 196 6-6 5 6-5 7zm40 11 7-8 5 7-6 6zm14-12 6-8 6 7-6 7z" fill="#f5ffff" />
          )}
          {reacted && effect === "fizz" && (
            <g stroke="#aafdff">
              <circle cx="206" cy="51" r="7" />
              <circle cx="230" cy="35" r="5" />
              <circle cx="215" cy="18" r="4" />
              <circle cx="201" cy="188" r="5" />
              <circle cx="230" cy="175" r="4" />
            </g>
          )}
        </g>
      )}
      {effect === "orbit" ? (
        <g transform={`translate(280 132) rotate(${angle})`}>
          {[0, 60, 120].map((rotation) => (
            <ellipse
              key={rotation}
              rx="67"
              ry="25"
              transform={`rotate(${rotation})`}
              stroke="#78e9ff"
              strokeWidth="2"
            />
          ))}
          <circle r="16" fill="#9783ff" />
          <circle cx="53" cy="16" r="6" fill="#c5f9ff" />
        </g>
      ) : (
        <>
          <g transform={`rotate(${angle} 374 125)`}>
            <path d="m374 125-43 47m43-47 45 45m-45-45 39-32" stroke="#78e9ff" strokeWidth="4" />
            <circle cx="374" cy="125" r="23" fill="#37caeb" />
            <circle cx="331" cy="172" r="14" fill="#b5f7ff" />
            <circle cx="419" cy="170" r="14" fill="#a4bafb" />
            <circle cx="413" cy="93" r="14" fill="#9f91fa" />
          </g>
          <ellipse cx="377" cy="207" rx="66" ry="14" stroke="#4de7fd" strokeOpacity=".45" />
        </>
      )}
    </svg>
  );
}

export default function LabScene(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const current = useRef(props);
  current.current = props;
  const [failed, setFailed] = useState(false);
  const [fallbackAngle, setFallbackAngle] = useState(0);
  const fallbackX = useRef<number | null>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
    renderer.setClearColor(0x000000, 0);
    renderer.xr.enabled = true;
    renderer.outputColorSpace = T.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(42, 1, 0.05, 110);
    const lab = new T.Group();
    scene.add(lab);
    scene.add(new T.HemisphereLight(0xd9f7ff, 0x495eb1, 2.25));
    const light = new T.DirectionalLight(0xe4faff, 2.8);
    light.position.set(-2, 4, 5);
    scene.add(light);
    const rim = new T.DirectionalLight(0x538aff, 2.6);
    rim.position.set(3, 1, -2);
    scene.add(rim);

    const bench = new T.Group();
    lab.add(bench);
    const addBox = (
      parent: T.Group,
      size: [number, number, number],
      pos: [number, number, number],
      color: number,
    ) => {
      const mesh = new T.Mesh(
        new T.BoxGeometry(...size),
        new T.MeshStandardMaterial({ color, roughness: 0.46, metalness: 0.35 }),
      );
      mesh.position.set(...pos);
      parent.add(mesh);
      return mesh;
    };
    addBox(bench, [5.9, 0.16, 2.5], [0, -0.12, 0.02], 0x203655);
    addBox(bench, [5.72, 0.18, 2.3], [0, -0.27, 0.02], 0x14243c);
    addBox(bench, [5.8, 0.018, 0.025], [0, -0.126, 1.287], 0x72d5fa);
    const grid = new T.GridHelper(5.8, 30, 0x35738a, 0x35738a);
    grid.scale.z = 0.415;
    grid.position.y = -0.037;
    const gridMat = grid.material as T.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.33;
    bench.add(grid);

    const flask = new T.Group();
    flask.position.set(-0.99, 0, 0.09);
    lab.add(flask);
    const shape = [
      [0, 0.025],
      [0.53, 0.025],
      [0.66, 0.05],
      [0.72, 0.105],
      [0.72, 0.16],
      [0.66, 0.27],
      [0.36, 0.77],
      [0.24, 0.98],
      [0.22, 1.13],
      [0.22, 1.63],
    ].map(([x, y]) => new T.Vector2(x, y));
    const shell = new T.LatheGeometry(shape, 56);
    const glass = new T.ShaderMaterial({
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      uniforms: { tint: { value: new T.Color(0x8bdcff) } },
      vertexShader: `
        varying vec3 angle; varying vec3 viewPos; varying vec3 p;
        void main(){ p=position; angle=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); viewPos=-mv.xyz; gl_Position=projectionMatrix*mv; }
      `,
      fragmentShader: `
        uniform vec3 tint; varying vec3 angle; varying vec3 viewPos; varying vec3 p;
        void main(){
          float edge=pow(1.0-abs(dot(normalize(angle),normalize(viewPos))),2.7);
          float theta=atan(p.z,p.x);
          float streak=pow(max(0.0,sin(theta*2.0+1.5)),22.0)*0.27 + pow(max(0.0,sin(theta+3.4)),50.0)*0.4;
          float alpha=0.055+0.51*edge+streak;
          gl_FragColor=vec4(mix(tint,vec3(0.91,0.98,1.0),edge*0.65+streak),alpha);
        }
      `,
    });
    const flaskMesh = new T.Mesh(shell, glass);
    flaskMesh.renderOrder = 4;
    flask.add(flaskMesh);
    const ring = (
      parent: T.Group,
      radius: number,
      width: number,
      y: number,
      color: number,
      opacity = 0.9,
    ) => {
      const mesh = new T.Mesh(
        new T.TorusGeometry(radius, width, 10, 64),
        new T.MeshBasicMaterial({ color, transparent: true, opacity }),
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = y;
      parent.add(mesh);
      return mesh;
    };
    ring(flask, 0.228, 0.027, 1.63, 0xa9e9ff, 0.85);
    ring(flask, 0.65, 0.012, 0.046, 0x77cdef, 0.64);
    const marks = new T.Group();
    flask.add(marks);
    for (let i = 0; i < 4; i++) {
      const mark = addBox(
        marks,
        [i % 2 ? 0.1 : 0.16, 0.012, 0.013],
        [0.14, 0.22 + 0.135 * i, 0.685 - 0.084 * i],
        0x80afc1,
      );
      mark.renderOrder = 5;
    }

    const liquidHeight = 0.65;
    const liquidRadius = 0.427;
    const liquidGeometry = new T.LatheGeometry(
      [
        new T.Vector2(0, 0.06),
        new T.Vector2(0.61, 0.06),
        new T.Vector2(0.679, 0.12),
        new T.Vector2(0.66, 0.23),
        new T.Vector2(liquidRadius, liquidHeight),
        new T.Vector2(0, liquidHeight),
      ],
      64,
    );
    const liquidMat = new T.MeshPhysicalMaterial({
      color: 0x20bad2,
      emissive: 0x117b9b,
      emissiveIntensity: 0.55,
      roughness: 0.2,
      metalness: 0.18,
      transparent: true,
      opacity: 0.86,
      side: T.DoubleSide,
    });
    const liquid = new T.Mesh(liquidGeometry, liquidMat);
    liquid.renderOrder = 2;
    flask.add(liquid);
    const surface = ring(flask, liquidRadius, 0.013, liquidHeight, 0x69ffff, 0.84);
    surface.renderOrder = 3;
    const basePositions = (liquidGeometry.attributes.position.array as Float32Array).slice();
    const display = new T.Group();
    display.position.set(1.22, 0, 0.05);
    lab.add(display);
    const projection = new T.Group();
    display.add(projection);
    ring(projection, 0.7, 0.008, 0.021, 0x49dafa, 0.67);
    ring(projection, 0.57, 0.009, 0.025, 0x49dafa, 0.36);
    ring(projection, 0.43, 0.006, 0.028, 0x49dafa, 0.28);
    const cone = new T.Mesh(
      new T.CylinderGeometry(0.09, 0.62, 1.24, 48, 1, true),
      new T.MeshBasicMaterial({
        color: 0x34c9ff,
        transparent: true,
        opacity: 0.07,
        side: T.DoubleSide,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    cone.position.y = 0.64;
    projection.add(cone);
    const molecule = new T.Group();
    display.add(molecule);
    const orb = (position: T.Vector3, radius: number, color: number) => {
      const mesh = new T.Mesh(
        new T.SphereGeometry(radius, 28, 18),
        new T.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.16,
          roughness: 0.24,
          metalness: 0.19,
        }),
      );
      mesh.position.copy(position);
      molecule.add(mesh);
    };
    orb(new T.Vector3(), 0.245, 0x36c7f3);
    const ends = [
      new T.Vector3(-0.53, -0.28, 0.22),
      new T.Vector3(0.47, -0.35, 0.25),
      new T.Vector3(0.11, 0.53, -0.27),
    ];
    for (const [i, end] of ends.entries()) {
      orb(end, 0.137, i === 2 ? 0x9685ff : 0x94eafa);
      const link = new T.Mesh(
        new T.CylinderGeometry(0.037, 0.037, end.length(), 12),
        new T.MeshStandardMaterial({
          color: 0x75d3ea,
          emissive: 0x247ea2,
          emissiveIntensity: 0.35,
        }),
      );
      link.position.copy(end).multiplyScalar(0.5);
      link.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), end.clone().normalize());
      molecule.add(link);
    }
    const atom = new T.Group();
    display.add(atom);
    atom.add(
      new T.Mesh(
        new T.SphereGeometry(0.23, 28, 18),
        new T.MeshStandardMaterial({
          color: 0x8b78fa,
          emissive: 0x6049e8,
          emissiveIntensity: 0.78,
        }),
      ),
    );
    for (let i = 0; i < 3; i++) {
      const axis = new T.Group();
      axis.rotation.set((i * Math.PI) / 3.2, (i * Math.PI) / 3, 0.4);
      const halo = ring(axis, 0.57, 0.009, 0, 0x68eaff, 0.76);
      halo.scale.y = 0.73;
      const dot = new T.Mesh(
        new T.SphereGeometry(0.049, 12, 10),
        new T.MeshBasicMaterial({ color: 0xd6faff }),
      );
      dot.position.set(0.51, 0, 0.22);
      axis.add(dot);
      atom.add(axis);
    }

    const bubbleGeo = new T.SphereGeometry(1, 9, 8);
    const crystalGeo = new T.OctahedronGeometry(1);
    const particles = Array.from({ length: 54 }, (_, i) => {
      const mat = new T.MeshBasicMaterial({
        color: 0xc2ffff,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      const bubble = new T.Mesh(bubbleGeo, mat);
      const crystal = new T.Mesh(crystalGeo, mat);
      for (const mesh of [bubble, crystal]) {
        mesh.scale.setScalar(0.017 + (i % 7) * 0.006);
        mesh.renderOrder = 6;
        flask.add(mesh);
      }
      return { bubble, crystal, mat };
    });

    let panorama: T.Texture | null = null;
    let panoMesh: T.Mesh<T.SphereGeometry, T.MeshBasicMaterial> | null = null;
    let requestedPanorama = false;
    let disposed = false;
    const loadPanorama = () => {
      requestedPanorama = true;
      new T.TextureLoader().load(
        `${import.meta.env.BASE_URL}ruang-xr.webp`,
        (map) => {
          if (disposed) {
            map.dispose();
            return;
          }
          panorama = map;
          map.colorSpace = T.SRGBColorSpace;
          panoMesh = new T.Mesh(
            new T.SphereGeometry(35, 56, 32),
            new T.MeshBasicMaterial({ map, side: T.BackSide, depthWrite: false }),
          );
          panoMesh.rotation.y = -Math.PI / 2;
          panoMesh.renderOrder = -2;
          scene.add(panoMesh);
        },
        undefined,
        () => {
          /* The CSS background remains available. */
        },
      );
    };

    let yaw = 0;
    let pitch = 0;
    let spin = -0.3;
    let tilt = 0.17;
    let pointer: { x: number; y: number; id: number } | null = null;
    let canvasMode: Mode | null = null;
    const down = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY, id: e.pointerId };
      el.setPointerCapture(e.pointerId);
    };
    const drag = (e: PointerEvent) => {
      if (!pointer || e.pointerId !== pointer.id) return;
      const dx = e.clientX - pointer.x;
      const dy = e.clientY - pointer.y;
      if (current.current.mode === "vr") {
        yaw -= dx * 0.006;
        pitch = T.MathUtils.clamp(pitch - dy * 0.006, -1.13, 1.13);
      } else {
        spin += dx * 0.013;
        tilt += dy * 0.012;
      }
      if (Math.abs(dx) + Math.abs(dy) > 1) current.current.turned();
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const up = () => {
      pointer = null;
    };
    const recenter = () => {
      yaw = 0;
      pitch = 0;
      spin = -0.3;
      tilt = 0.17;
    };
    const key = (event: KeyboardEvent) => {
      const x = event.key === "ArrowLeft" ? -0.2 : event.key === "ArrowRight" ? 0.2 : 0;
      const y = event.key === "ArrowUp" ? -0.2 : event.key === "ArrowDown" ? 0.2 : 0;
      if (event.key === "Home") {
        event.preventDefault();
        recenter();
        return;
      }
      if (!x && !y) return;
      event.preventDefault();
      if (current.current.mode === "vr") {
        yaw += x;
        pitch = T.MathUtils.clamp(pitch + y, -1.13, 1.13);
      } else {
        spin += x;
        tilt += y;
      }
      current.current.turned();
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", drag);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("keydown", key);
    el.addEventListener("dblclick", recenter);

    let visible = true;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(el);
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h || renderer.xr.isPresenting) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(el);
    resize();

    let xrMode: "vr" | "ar" | null = null;
    let xrSession: XRSession | null = null;
    let hitSource: XRHitTestSource | undefined;
    let placement: T.Vector3 | null = null;
    const hitPosition = new T.Vector3();
    let hitFound = false;
    const place = () => {
      if (hitFound) placement = hitPosition.clone();
    };
    const end = () => {
      hitSource?.cancel();
      hitSource = undefined;
      placement = null;
      hitFound = false;
      xrMode = null;
      xrSession = null;
      current.current.onSession(false);
      resize();
    };
    const launch: XRLaunch = async (mode) => {
      if (xrSession) {
        await xrSession.end();
        return;
      }
      if (!navigator.xr) throw new Error("WebXR tidak tersedia");
      const session = await navigator.xr.requestSession(
        mode === "vr" ? "immersive-vr" : "immersive-ar",
        mode === "ar"
          ? { optionalFeatures: ["local-floor", "hit-test"] }
          : { optionalFeatures: ["local-floor"] },
      );
      if (disposed) {
        await session.end();
        return;
      }
      xrSession = session;
      xrMode = mode;
      session.addEventListener("end", end, { once: true });
      if (mode === "ar") session.addEventListener("select", place);
      renderer.xr.setReferenceSpaceType(mode === "ar" ? "local" : "local-floor");
      try {
        await renderer.xr.setSession(session);
      } catch (error) {
        await session.end().catch(() => {});
        throw error;
      }
      current.current.onSession(true);
      if (mode === "ar" && session.requestHitTestSource) {
        void session
          .requestReferenceSpace("viewer")
          .then((space) => session.requestHitTestSource?.({ space }))
          .then((source) => {
            if (xrSession === session) hitSource = source;
            else source?.cancel();
          })
          .catch(() => {});
      }
    };
    props.launch.current = launch;

    const frameColor = new T.Color(0x24bed5);
    const targetColor = new T.Color();
    const viewTarget = new T.Vector3();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setAnimationLoop((time, frame?: XRFrame) => {
      if (!visible && !renderer.xr.isPresenting) return;
      const { mode, reacted, effect, amount, liveCamera } = current.current;
      if (mode !== canvasMode) {
        canvasMode = mode;
        recenter();
      }
      const t = reduced ? 0 : time * 0.001;
      if ((mode === "vr" || xrMode === "vr") && !requestedPanorama) loadPanorama();
      if (panoMesh) panoMesh.visible = xrMode !== "ar" && (mode === "vr" || xrMode === "vr");
      const flatAR = mode === "ar" && liveCamera;
      bench.visible = !flatAR && xrMode !== "ar";
      grid.visible = !flatAR;
      if (xrMode === "ar") {
        hitFound = false;
        const space = renderer.xr.getReferenceSpace();
        if (frame && hitSource && space) {
          const pose = frame.getHitTestResults(hitSource)[0]?.getPose(space);
          if (pose) {
            const { x, y, z } = pose.transform.position;
            hitPosition.set(x, y, z);
            hitFound = true;
          }
        }
        lab.scale.setScalar(0.34);
        if (placement || hitFound) lab.position.copy(placement ?? hitPosition);
        else lab.position.set(0, -0.8, -1.9);
      } else if (xrMode === "vr") {
        lab.position.set(0, 0.87, -2.6);
        lab.scale.setScalar(0.72);
      } else {
        lab.position.set(0, 0, 0);
        lab.scale.setScalar(1);
        if (mode === "vr") {
          camera.position.set(0, 2.35, 5.9);
          viewTarget.set(
            Math.sin(yaw) * Math.cos(pitch),
            Math.sin(pitch) - 0.27,
            -Math.cos(yaw) * Math.cos(pitch),
          );
          camera.lookAt(viewTarget.add(camera.position));
        } else {
          camera.position.set(0.1, 3.15, camera.aspect < 1.36 ? 8.25 : 6.35);
          camera.lookAt(0, 0.64, 0);
        }
      }

      targetColor.setHex(reacted ? colors[effect] : 0x25bfd6);
      frameColor.lerp(targetColor, 0.075);
      liquidMat.color.copy(frameColor);
      liquidMat.emissive.copy(frameColor).multiplyScalar(0.42);
      surface.material.color.copy(frameColor).lerp(targetColor.setHex(0xffffff), 0.39);
      const factor = 0.66 + Math.min(amount, 4) * 0.084;
      liquid.scale.y = factor;
      surface.position.y = liquidHeight * factor + 0.017 * Math.sin(t * 2.6);
      surface.rotation.y = Math.sin(t * 2.7) * 0.06;
      surface.rotation.x = -Math.PI / 2 + Math.cos(t * 2.4) * 0.053;
      const pos = liquidGeometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const index = i * 3;
        const baseY = basePositions[index + 1];
        if (baseY >= 0.64)
          pos.setY(
            i,
            baseY +
              0.024 * Math.sin(basePositions[index] * 5 + t * 2.5) +
              0.014 * Math.cos(basePositions[index + 2] * 4 - t * 2.2),
          );
      }
      pos.needsUpdate = true;
      molecule.visible = effect !== "orbit";
      atom.visible = effect === "orbit";
      const model = atom.visible ? atom : molecule;
      model.position.y = 1.07 + Math.sin(t * 1.6) * 0.09;
      model.rotation.set(tilt, spin + t * 0.34, 0.08 + Math.sin(t * 0.8) * 0.07);
      if (atom.visible)
        atom.children.slice(1).forEach((axis, i) => {
          axis.rotation.z = t * (1.1 + i * 0.26);
        });
      flask.visible = effect !== "orbit";

      for (const [i, { bubble, crystal, mat }] of particles.entries()) {
        const fizz = reacted && effect === "fizz";
        const solids = reacted && effect === "crystal";
        const spark = reacted && effect === "spark";
        bubble.visible = (fizz || spark || i < (reacted ? 14 : 5)) && effect !== "orbit";
        crystal.visible = solids;
        const cycle = (t * (fizz ? 0.79 : 0.27) + i * 0.141) % 1;
        const angle = i * 2.4 + t * 0.36;
        const r = Math.min(0.55 - cycle * 0.32, 0.07 + (i % 17) * 0.024);
        bubble.position.set(
          Math.sin(angle) * r,
          0.1 + cycle * (fizz ? 1.87 : spark ? 1.35 : liquidHeight * factor - 0.13),
          Math.cos(angle) * r,
        );
        mat.color.setHex(solids ? 0xf2faff : spark ? 0xffd087 : 0xbdffff);
        mat.opacity = fizz ? Math.min(1, (1 - cycle) * 2) : 0.72;
        crystal.position.set(Math.sin(angle) * r, 0.09 + (1 - cycle) * 0.39, Math.cos(angle) * r);
        crystal.rotation.set(angle, t, i);
      }
      renderer.render(scene, camera);
    });

    return () => {
      disposed = true;
      props.launch.current = null;
      void xrSession?.end().catch(() => {});
      renderer.setAnimationLoop(null);
      observer.disconnect();
      resizeObserver.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", drag);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("keydown", key);
      el.removeEventListener("dblclick", recenter);
      panorama?.dispose();
      const resources = new Set<T.Material | T.BufferGeometry>();
      scene.traverse((object) => {
        if (object instanceof T.Mesh || object instanceof T.LineSegments) {
          resources.add(object.geometry);
          const mats = Array.isArray(object.material) ? object.material : [object.material];
          for (const mat of mats) resources.add(mat);
        }
      });
      resources.forEach((resource) => resource.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [props.launch]);

  return (
    <div className="scene-layer">
      {failed ? (
        <div
          className="scene-host"
          tabIndex={0}
          role="group"
          aria-label="Tampilan cadangan. Seret atau gunakan tombol panah untuk memutar model."
          onPointerDown={(event) => {
            fallbackX.current = event.clientX;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (fallbackX.current === null) return;
            const delta = event.clientX - fallbackX.current;
            fallbackX.current = event.clientX;
            setFallbackAngle((angle) => angle + delta);
            if (delta !== 0) props.turned();
          }}
          onLostPointerCapture={() => {
            fallbackX.current = null;
          }}
          onKeyDown={(event) => {
            if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home"].includes(event.key))
              return;
            event.preventDefault();
            setFallbackAngle((angle) =>
              event.key === "Home"
                ? 0
                : angle + (["ArrowLeft", "ArrowUp"].includes(event.key) ? -12 : 12),
            );
            if (event.key !== "Home") props.turned();
          }}
        >
          <ScenePlaceholder effect={props.effect} reacted={props.reacted} angle={fallbackAngle} />
        </div>
      ) : (
        <div
          ref={host}
          className="scene-host"
          tabIndex={0}
          role="group"
          aria-label="Praktikum interaktif. Seret atau gunakan tombol panah untuk memutar. Tekan Home untuk mengembalikan pandangan."
        />
      )}
    </div>
  );
}

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { FlaskConical, MoveHorizontal, Repeat2 } from "lucide-react";

const founders = [
  {
    name: "Rida Astria, S.Pd",
    role: "CEO",
    focus: "Strategi & kepemimpinan",
    image: "rida",
    color: "#4eaaff",
    dark: "#155695",
  },
  {
    name: "Rahmah Inayah, S.M",
    role: "CFO",
    focus: "Keuangan",
    image: "rahmah",
    color: "#f489c5",
    dark: "#a13573",
  },
  {
    name: "Yasmin Azhara Malik, S.Pd",
    role: "CMO",
    focus: "Pemasaran",
    image: "yasmin",
    color: "#50d6a0",
    dark: "#12674d",
  },
  {
    name: "Astri Ainun Najib, S.Pd",
    role: "CTO",
    focus: "Teknologi",
    image: "astri",
    color: "#ae95ff",
    dark: "#6042ad",
  },
];

function FounderBadge({ founder, index }: { founder: (typeof founders)[number]; index: number }) {
  const { name, role, focus, image, color, dark } = founder;
  const [sketch, setSketch] = useState(false);
  const card = useRef<HTMLLIElement>(null);
  const gesture = useRef({ id: -1, origin: 0, moved: false });
  const source = `${import.meta.env.BASE_URL}pendiri/${image}`;

  function start(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    gesture.current = { id: event.pointerId, origin: event.clientX, moved: false };
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const drag = gesture.current;
    if (drag.id !== event.pointerId || !card.current) return;
    const dx = event.clientX - drag.origin;
    if (!drag.moved && Math.abs(dx) < 7) return;
    if (!drag.moved) event.currentTarget.setPointerCapture(event.pointerId);
    drag.moved = true;
    card.current.dataset.dragging = "true";
    card.current.style.setProperty("--pull", `${Math.max(-11, Math.min(11, dx / 8))}deg`);
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    if (gesture.current.id !== event.pointerId) return;
    gesture.current.id = -1;
    card.current?.removeAttribute("data-dragging");
    card.current?.style.removeProperty("--pull");
  }

  return (
    <li
      className="founder-card"
      ref={card}
      style={
        {
          "--badge-accent": color,
          "--badge-deep": dark,
          "--phase": `${-index * 1.32}s`,
        } as CSSProperties
      }
    >
      <div className="lanyard-swing">
        <div className="lanyard-strap" aria-hidden="true">
          <span>KIMYLAB · XR</span>
        </div>
        <div className="lanyard-clip" aria-hidden="true" />
        <div className="lab-badge" data-sketch={sketch}>
          <div className="badge-meta" aria-hidden="true">
            <span>KIMYLAB / TIM INTI</span>
            <span>0{index + 1}</span>
          </div>
          <div className="badge-stage" aria-hidden="true">
            <span className="badge-role-echo">{role}</span>
            <img
              className="badge-photo"
              src={`${source}-foto.webp`}
              alt=""
              draggable={false}
              loading="lazy"
              decoding="async"
            />
            <img
              className="badge-sketch"
              src={`${source}-sketsa.webp`}
              alt=""
              draggable={false}
              loading="lazy"
              decoding="async"
            />
            <span className="badge-bubbles">
              <i />
              <i />
              <i />
            </span>
          </div>
          <div className="badge-info">
            <span className="badge-mark" aria-hidden="true">
              <FlaskConical size={18} strokeWidth={2} />
            </span>
            <h3>{name}</h3>
            <p>
              <strong>{role}</strong>
              <span>{focus}</span>
            </p>
          </div>
          <button
            type="button"
            className="badge-toggle"
            aria-label={`Tampilan ilustrasi ${name}`}
            aria-pressed={sketch}
            onClick={(event) => {
              if (!gesture.current.moved || event.detail === 0) setSketch(!sketch);
            }}
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={release}
            onPointerCancel={release}
            onLostPointerCapture={release}
            onPointerLeave={(event) => {
              if (!gesture.current.moved) release(event);
            }}
          >
            <span>
              <Repeat2 size={14} aria-hidden="true" /> {sketch ? "Lihat foto" : "Lihat sketsa"}
            </span>
          </button>
        </div>
      </div>
    </li>
  );
}

export default function Founders() {
  const grid = useRef<HTMLOListElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const target = grid.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.15,
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="pendiri" className="wrap page-section founders" aria-labelledby="founders-title">
      <header className="section-title">
        <span className="eyebrow">05 / PERKENALAN PEMBUATNYA</span>
        <h2 id="founders-title" lang="en">
          Meet our <span>Founder</span>
        </h2>
        <p>Kenali empat pendiri yang membangun KimyLab.</p>
      </header>
      <div className="founder-display">
        <div className="founder-guide">
          <span>
            <FlaskConical size={15} /> Tim di balik KimyLab
          </span>
          <span>
            <MoveHorizontal size={15} /> Geser untuk mengayun · Ketuk untuk ganti tampilan
          </span>
        </div>
        <ol className="founder-grid" data-in-view={inView} ref={grid}>
          {founders.map((founder, index) => (
            <FounderBadge key={founder.role} founder={founder} index={index} />
          ))}
        </ol>
      </div>
    </section>
  );
}

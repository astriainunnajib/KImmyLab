'use client'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Html, OrbitControls } from '@react-three/drei'
import { useEffect, useMemo, useRef, type ComponentRef } from 'react'
import { CanvasTexture, SRGBColorSpace, Vector2, Vector3, type Group } from 'three'
import { books, stations, type StationId } from '@/data/classroom'

type Props = {
  book: number
  onBook: (n: number) => void
  id: StationId | null
  target: number
  onAction: (n: number) => void
  counts: number[]
  progress: number
  inspect: boolean
  cameraMode: boolean
}
function Sign({
  lines,
  width,
  height,
  color,
  position,
}: {
  lines: string[]
  width: number
  height: number
  color: string
  position: [number, number, number]
}) {
  const text = lines.join('\n')
  const texture = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 1024
    c.height = Math.round((1024 * height) / width)
    const ctx = c.getContext('2d')!
    ctx.fillStyle = color
    ctx.fillRect(0, 0, c.width, c.height)
    for (const [n, line] of text.split('\n').entries()) {
      ctx.font = `${n === 0 ? '800 66' : '600 40'}px system-ui`
      ctx.fillStyle = n === 0 ? '#e4fff4' : '#cae5de'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(line, 512, (c.height * (n + 1)) / (text.split('\n').length + 1), 940)
    }
    const t = new CanvasTexture(c)
    t.colorSpace = SRGBColorSpace
    return t
  }, [color, height, text, width])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh position={position}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} />
    </mesh>
  )
}
const profile = [
  [0, 0.04],
  [0.55, 0.04],
  [0.58, 0.13],
  [0.25, 0.91],
  [0.19, 1.05],
  [0.19, 1.35],
  [0.23, 1.39],
  [0.195, 1.39],
  [0.155, 1.35],
  [0.155, 1.05],
  [0.215, 0.91],
  [0.545, 0.14],
  [0, 0.09],
].map(([r, y]) => new Vector2(r, y))
function Flask({ fill = true }: { fill?: boolean }) {
  return (
    <group>
      <mesh>
        <latheGeometry args={[profile, 64]} />
        <meshPhysicalMaterial
          color="#eafaFF"
          transmission={0.94}
          roughness={0.04}
          thickness={0.35}
          clearcoat={1}
          ior={1.47}
          side={2}
        />
      </mesh>
      {fill && (
        <mesh position-y={0.18}>
          <cylinderGeometry args={[0.45, 0.53, 0.21, 36]} />
          <meshPhysicalMaterial color="#9ed7e6" roughness={0.16} transmission={0.48} />
        </mesh>
      )}
    </group>
  )
}
function Guide() {
  const ref = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = 1.75 + Math.sin(clock.elapsedTime * 3) * 0.12
  })
  return (
    <group ref={ref}>
      <mesh rotation-z={Math.PI}>
        <coneGeometry args={[0.16, 0.26, 5]} />
        <meshStandardMaterial color="#f4bd50" emissive="#995e10" />
      </mesh>
      <mesh position-y={0.21}>
        <boxGeometry args={[0.115, 0.23, 0.11]} />
        <meshStandardMaterial color="#f4bd50" emissive="#995e10" />
      </mesh>
    </group>
  )
}
function Bubbles({ amount }: { amount: number }) {
  const ref = useRef<Group>(null)
  useFrame(({ clock }) =>
    ref.current?.children.forEach((m, i) => {
      m.position.set(
        0.19 * Math.sin(i * 2.4),
        0.22 + ((clock.elapsedTime * (0.6 + i * 0.07) + i * 0.31) % (0.28 + amount * 0.91)),
        0.19 * Math.cos(i * 2.4),
      )
      m.scale.setScalar(amount > 0 ? 1 : 0)
    }),
  )
  return (
    <group ref={ref}>
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.033, 8, 6]} />
          <meshStandardMaterial color="#e3faff" transparent opacity={0.65} />
        </mesh>
      ))}
    </group>
  )
}
function View({
  book,
  id,
  inspect,
  cameraMode,
}: {
  book: number
  id: StationId | null
  inspect: boolean
  cameraMode: boolean
}) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)
  const previous = useRef('')
  const moving = useRef(false)
  const [offset, aim] = useMemo(() => [new Vector3(), new Vector3()], [])
  useFrame(({ camera }, dt) => {
    const key = `${book}/${id}/${inspect}/${cameraMode}`
    const c = controls.current
    if (!c) return
    if (previous.current !== key) {
      previous.current = key
      const x = id ? 0 : (book - 2) * 1.15
      aim.set(x, id ? 1.55 : 2.05, 0)
      offset.set(
        x + (id ? (inspect ? 1.4 : 2.4) : 1.4),
        inspect ? 2.25 : id ? 3.35 : 3.1,
        inspect ? 2.5 : id ? 6.7 : 6.8,
      )
      moving.current = true
    }
    if (moving.current) {
      const t = 1 - Math.exp(-dt * 5)
      c.target.lerp(aim, t)
      camera.position.lerp(offset, t)
      c.update()
      if (camera.position.distanceTo(offset) < 0.02) moving.current = false
    }
  })
  return (
    <OrbitControls
      ref={controls}
      enableDamping
      enablePan={false}
      minDistance={1.5}
      maxDistance={13}
      maxPolarAngle={inspect ? Math.PI - 0.1 : 1.53}
    />
  )
}
function Room(p: Props) {
  const { id, book, inspect, counts, progress, target, cameraMode } = p
  const s = id ? stations[id] : null
  const backdrop = !cameraMode && !inspect
  return (
    <>
      <ambientLight intensity={1.35} />
      <directionalLight position={[-4, 7, 4]} intensity={2.2} />
      <Environment resolution={64}>
        <color attach="background" args={['#e3eef7']} />
        <mesh position={[0, 4, 0]}>
          <planeGeometry args={[12, 12]} />
          <meshBasicMaterial color={[3, 3.3, 3.6]} />
        </mesh>
        <mesh position={[0, 3, -4]}>
          <planeGeometry args={[9, 4]} />
          <meshBasicMaterial color={[1, 1.2, 1.5]} />
        </mesh>
      </Environment>
      {backdrop && (
        <>
          <color attach="background" args={['#bfcedd']} />
          <mesh position={[0, 2, -2.85]}>
            <boxGeometry args={[16, 5, 0.18]} />
            <meshStandardMaterial color="#dfe9ec" />
          </mesh>
          <mesh rotation-x={-Math.PI / 2}>
            <planeGeometry args={[26, 26]} />
            <meshStandardMaterial color="#98a7b4" />
          </mesh>
          <mesh position={[0, 0.83, 0]}>
            <boxGeometry args={[8, 0.2, 2.3]} />
            <meshStandardMaterial color="#263446" roughness={0.68} />
          </mesh>
          {[-2.8, 0, 2.8].map((x) => (
            <mesh key={x} position={[x, 0.43, 0]}>
              <boxGeometry args={[2.18, 0.72, 1.6]} />
              <meshStandardMaterial color="#536983" />
            </mesh>
          ))}
          <ContactShadows
            position={[0, 0.015, 0]}
            opacity={0.38}
            scale={12}
            blur={2.5}
            far={4}
            resolution={128}
          />
          <Sign
            lines={
              s
                ? [s.title, s.board]
                : [
                    'KimyLab XR Studio',
                    'Pahami di buku pop-up. Buktikan di meja lab.',
                    '01  BACA    →    02  PRAKTIKUM    →    03  BINTANG',
                    '2Mg + O₂ → 2MgO   ·   H₂O',
                  ]
            }
            width={7.6}
            height={1.95}
            color={s ? '#294964' : '#17483e'}
            position={[0, 2.85, -2.72]}
          />
          {!s && (
            <Sign
              lines={[
                'KESELAMATAN LAB',
                'Gunakan kacamata',
                'Jangan mencicipi',
                'Matikan pembakar',
              ]}
              width={2}
              height={1.7}
              color="#354b68"
              position={[5, 2.8, -2.72]}
            />
          )}
        </>
      )}
      {!s ? (
        books.map((b, i) => (
          <group
            key={b.title}
            position={[(i - 2) * 1.15, 0.98, 0.1]}
            rotation-y={(i - 2) * 0.11}
            onClick={(e) => {
              e.stopPropagation()
              p.onBook(i)
            }}
          >
            <mesh position-y={0.55}>
              <boxGeometry args={[0.86, 1.1, 0.19]} />
              <meshStandardMaterial
                color={b.color}
                emissive={book === i ? b.color : '#000000'}
                emissiveIntensity={0.26}
              />
            </mesh>
            <mesh position={[0, 0.56, 0.025]}>
              <boxGeometry args={[0.81, 1.04, 0.17]} />
              <meshStandardMaterial color="#f5eddb" />
            </mesh>
            <Sign
              lines={[b.level, b.title]}
              color={b.color}
              width={0.865}
              height={1.1}
              position={[0, 0.55, 0.115]}
            />
          </group>
        ))
      ) : inspect ? (
        <group position={[0, 0.92, 0]}>
          <Flask />
          <Bubbles amount={progress} />
        </group>
      ) : (
        <>
          {s.objects.map((label, i) => (
            <group
              key={label}
              position={[(i - (s.objects.length - 1) / 2) * 1.68, 0.95, 0.2]}
              onClick={(e) => {
                e.stopPropagation()
                p.onAction(i)
              }}
            >
              {id === 'atom' ? (
                <>
                  <mesh position-y={0.04}>
                    <cylinderGeometry args={[0.5, 0.5, 0.08, 32]} />
                    <meshStandardMaterial color="#68889e" />
                  </mesh>
                  {[-0.22, 0, 0.22].map((x) => (
                    <mesh key={x} position={[x, 0.19, 0.02]}>
                      <sphereGeometry args={[0.13, 16, 12]} />
                      <meshStandardMaterial color={['#fb615b', '#f6f7ff', '#49bcff'][i]} />
                    </mesh>
                  ))}
                </>
              ) : id === 'rate' && i === 1 ? (
                <>
                  <mesh position-y={0.19}>
                    <cylinderGeometry args={[0.48, 0.33, 0.34, 32]} />
                    <meshStandardMaterial color="#f2ecdf" />
                  </mesh>
                  <mesh position-y={0.42} rotation-z={0.6 + counts[1] * 0.5}>
                    <capsuleGeometry args={[0.095, 0.61]} />
                    <meshStandardMaterial color="#cebfb0" />
                  </mesh>
                </>
              ) : (
                <>
                  <Flask />
                  {id === 'mass' && i === 2 && (
                    <mesh
                      position-y={1.53}
                      scale={[
                        0.24 + progress * 0.31,
                        0.22 + progress * 0.44,
                        0.24 + progress * 0.31,
                      ]}
                    >
                      <sphereGeometry args={[1, 24, 16]} />
                      <meshPhysicalMaterial color="#df404a" roughness={0.29} clearcoat={0.5} />
                    </mesh>
                  )}
                  <Bubbles amount={counts[i] > 0 && id !== 'heat' ? progress : 0} />
                </>
              )}
              {target === i && <Guide />}
              <Html
                position={[0, 0.07, 0.62]}
                center
                distanceFactor={7}
                style={{ pointerEvents: 'none' }}
              >
                <span className="block w-max rounded-md bg-slate-950/90 px-2 py-1 text-[10px] font-bold text-white">
                  {label}
                </span>
              </Html>
            </group>
          ))}
          {id === 'atom' && (
            <group position={[0, 2.05, -0.75]}>
              {counts.flatMap((n, i) =>
                Array.from({ length: n }, (_, j) => (
                  <mesh
                    key={`${i}-${j}`}
                    position={[
                      i === 2 ? (j ? -0.63 : 0.63) : j ? -0.11 : 0.11,
                      i === 0 ? 0.08 : i === 1 ? -0.1 : j ? 0.23 : -0.23,
                      0,
                    ]}
                  >
                    <sphereGeometry args={[i === 2 ? 0.09 : 0.125, 16, 12]} />
                    <meshStandardMaterial color={['#fb615b', '#f6f7ff', '#49bcff'][i]} />
                  </mesh>
                )),
              )}
              <Html position={[0, 0.55, 0]} center distanceFactor={8}>
                <span className="block w-max rounded-md bg-slate-950 px-2 py-1 text-xs font-bold text-white">
                  {counts[0] === 2
                    ? 'He · Helium'
                    : counts[0] === 1
                      ? 'H · Hidrogen'
                      : 'Unsur belum terbentuk'}
                </span>
              </Html>
            </group>
          )}
        </>
      )}
      <View book={book} id={id} inspect={inspect} cameraMode={cameraMode} />
    </>
  )
}
export default function ClassroomScene(props: Props) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [1.4, 3.1, 7.5], fov: 45 }}
      gl={{ alpha: true, antialias: true }}
      fallback={
        <p className="p-4 text-sm">
          WebGL tidak tersedia. Gunakan kontrol di bawah untuk melanjutkan.
        </p>
      }
    >
      <Room {...props} />
    </Canvas>
  )
}

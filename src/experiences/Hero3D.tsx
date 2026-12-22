import { Canvas, useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import * as THREE from 'three'

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const rim = new THREE.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => {
  const a = (i / 48) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a)
  return v(Math.sign(c) * Math.abs(c) ** 0.7 * 1.05, Math.sign(s) * Math.abs(s) ** 0.75 * (s > 0 ? 0.7 : 0.82), 0)
}), true)
const lens = new THREE.ShapeGeometry(new THREE.Shape(rim.getPoints(80).map(p => new THREE.Vector2(p.x, p.y))))
const temple = new THREE.CatmullRomCurve3([v(0, 0, 0), v(0.1, 0.02, -1.6), v(0.05, -0.1, -2.5), v(-0.05, -0.65, -3)])
const bridge = new THREE.CatmullRomCurve3([v(-0.3, 0.3, 0), v(0, 0.48, 0.08), v(0.3, 0.3, 0)])

function Glasses({ frame, tint }: { frame: string; tint: string }) {
  const g = useRef<THREE.Group>(null)
  const drag = useRef({ on: false, x: 0, extra: 0 })
  useFrame(({ pointer, clock }) => {
    if (!g.current) return
    g.current.rotation.y = -0.45 + pointer.x * 0.3 + drag.current.extra
    g.current.rotation.x = 0.08 - pointer.y * 0.15
    g.current.position.y = Math.sin(clock.elapsedTime) * 0.06
  })
  const acetate = <meshPhysicalMaterial color={frame} roughness={0.18} clearcoat={1} metalness={0.25} />
  return (
    <group ref={g} scale={0.92}
      onPointerDown={e => { drag.current.on = true; drag.current.x = e.clientX }}
      onPointerUp={() => (drag.current.on = false)} onPointerLeave={() => (drag.current.on = false)}
      onPointerMove={e => { const d = drag.current; if (d.on) { d.extra += (e.clientX - d.x) * 0.01; d.x = e.clientX } }}>
      {[-1, 1].map(s => <group key={s} position={[s * 1.3, 0, 0]}>
        <mesh><tubeGeometry args={[rim, 120, 0.085, 16, true]} />{acetate}</mesh>
        <mesh geometry={lens}><meshPhysicalMaterial color={tint} transparent opacity={0.72} roughness={0.03} metalness={0.5} side={THREE.DoubleSide} /></mesh>
        <mesh position={[s * 1.07, 0.3, 0]}><boxGeometry args={[0.22, 0.16, 0.16]} /><meshStandardMaterial color="#d9dee8" metalness={1} roughness={0.2} /></mesh>
        <mesh position={[s * 1.08, 0.3, 0]} scale={[s, 1, 1]}><tubeGeometry args={[temple, 60, 0.055, 12]} />{acetate}</mesh>
      </group>)}
      <mesh><tubeGeometry args={[bridge, 30, 0.06, 12]} />{acetate}</mesh>
    </group>
  )
}

export default function Hero3D() {
  const [frame, setFrame] = useState('#0B1739'), [tint, setTint] = useState('#1649D8')
  const swatches = (list: string[], set: (c: string) => void, label: string) =>
    <div className="sw">{label}{list.map(c => <button key={c} aria-label={`${label} ${c}`} style={{ background: c }} onClick={() => set(c)} />)}</div>
  return (
    <div className="three">
      <Canvas camera={{ position: [0, 0.4, 7.5], fov: 40 }} dpr={[1, 1.6]}>
        <hemisphereLight args={['#ffffff', '#8fa8d8', 1.6]} />
        <directionalLight position={[3, 4, 5]} intensity={2.5} />
        <directionalLight position={[-5, 1, 2]} intensity={1.5} />
        <Glasses frame={frame} tint={tint} />
      </Canvas>
      {swatches(['#0B1739', '#171717', '#7a3e1d', '#b8bcc6'], setFrame, 'Frame')}
      {swatches(['#1649D8', '#222222', '#6b4a2b', '#2e6b52'], setTint, 'Lens')}
    </div>
  )
}

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

/* ═══════════════════ CONSTANTS ═══════════════════ */
const W = 3.6    // width
const H = 0.9    // height
const D = 0.72   // depth
const R = 0.18   // corner radius

const MODE_COLORS = {
  cool: '#00aaff',
  heat: '#ff6633',
  dry: '#f5c842',
  fan: '#22dd88',
  auto: '#aa66ff',
}

/* ═══════════════════ AIRFLOW PARTICLES ═══════════════════ */
function AirflowParticles({ mode, isOn }) {
  const ref = useRef()
  const count = 250

  const [positions, velocities] = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const vel = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * (W * 0.75)
      pos[i * 3 + 1] = 0
      pos[i * 3 + 2] = Math.random() * 0.15
      vel[i * 3]     = (Math.random() - 0.5) * 0.002
      vel[i * 3 + 1] = -(Math.random() * 0.01 + 0.005)
      vel[i * 3 + 2] = Math.random() * 0.006 + 0.002
    }
    return [pos, vel]
  }, [])

  useFrame(() => {
    if (!ref.current || !isOn) return
    const arr = ref.current.geometry.attributes.position.array
    for (let i = 0; i < count; i++) {
      arr[i * 3]     += velocities[i * 3]
      arr[i * 3 + 1] += velocities[i * 3 + 1]
      arr[i * 3 + 2] += velocities[i * 3 + 2]
      if (arr[i * 3 + 1] < -2.2 || arr[i * 3 + 2] > 2) {
        arr[i * 3]     = (Math.random() - 0.5) * (W * 0.75)
        arr[i * 3 + 1] = 0
        arr[i * 3 + 2] = Math.random() * 0.08
      }
    }
    ref.current.geometry.attributes.position.needsUpdate = true
  })

  if (!isOn) return null
  const color = MODE_COLORS[mode] || '#ffffff'

  return (
    <points ref={ref} position={[0, -H / 2 - 0.06, D / 2 - 0.06]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.02} color={color} transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  )
}

/* ═══════════════════ ANIMATED LOUVER ═══════════════════ */
function Louver({ isOn, swing }) {
  const ref = useRef()
  const timeRef = useRef(0)

  useFrame((_, delta) => {
    if (!ref.current) return
    timeRef.current += delta
    let target = 0
    if (isOn) {
      target = swing
        ? -0.3 + Math.sin(timeRef.current * 1.5) * 0.5
        : -0.6
    }
    ref.current.rotation.x += (target - ref.current.rotation.x) * 0.05
  })

  return (
    <group position={[0, -H / 2 + 0.01, D / 2 + 0.04]}>
      <mesh ref={ref}>
        <boxGeometry args={[W - 0.25, 0.035, 0.22]} />
        <meshPhysicalMaterial
          color="#f8f8f8"
          roughness={0.2}
          metalness={0.02}
          clearcoat={0.5}
          clearcoatRoughness={0.15}
        />
      </mesh>
    </group>
  )
}

/* ═══════════════════ DISPLAY PANEL ═══════════════════ */
function DisplayPanel({ isOn, temperature, mode }) {
  const modeColor = MODE_COLORS[mode] || '#00aaff'
  const glowRef = useRef()

  useFrame((state) => {
    if (glowRef.current && isOn) {
      glowRef.current.material.opacity = 0.06 + Math.sin(state.clock.elapsedTime * 2) * 0.02
    }
  })

  return (
    <group position={[0, 0.08, D / 2 + 0.003]}>
      {/* Black display bezel */}
      <mesh>
        <boxGeometry args={[0.42, 0.52, 0.015]} />
        <meshPhysicalMaterial
          color="#0a0a0a"
          roughness={0.05}
          metalness={0.15}
          clearcoat={0.9}
          clearcoatRoughness={0.05}
        />
      </mesh>

      {/* Inner dark glass */}
      <mesh position={[0, 0, 0.009]}>
        <boxGeometry args={[0.36, 0.44, 0.002]} />
        <meshPhysicalMaterial
          color="#111118"
          roughness={0.02}
          metalness={0.1}
          transmission={0.15}
          thickness={0.3}
        />
      </mesh>

      {/* Temperature display — only when ON */}
      {isOn && (
        <>
          <Text
            position={[0, 0.04, 0.012]}
            fontSize={0.13}
            color={modeColor}
            anchorX="center"
            anchorY="middle"
          >
            {temperature}°C
          </Text>

          {/* Mode icon text */}
          <Text
            position={[0, -0.1, 0.012]}
            fontSize={0.055}
            color={modeColor}
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.15}
          >
            {mode.toUpperCase()}
          </Text>

          {/* Glow plane */}
          <mesh ref={glowRef} position={[0, 0.02, 0.005]}>
            <planeGeometry args={[0.32, 0.38]} />
            <meshBasicMaterial color={modeColor} transparent opacity={0.06} />
          </mesh>

          {/* Status indicator LED */}
          <mesh position={[0.14, 0.18, 0.012]}>
            <sphereGeometry args={[0.012, 16, 16]} />
            <meshStandardMaterial color={modeColor} emissive={modeColor} emissiveIntensity={3} />
          </mesh>
          <pointLight position={[0.14, 0.18, 0.04]} color={modeColor} intensity={0.15} distance={0.4} />
        </>
      )}
    </group>
  )
}

/* ═══════════════════ INTAKE GRILLE ═══════════════════ */
function IntakeGrille() {
  const slats = useMemo(() => {
    const items = []
    const count = 28
    const totalW = W - 0.7
    const gap = totalW / count
    for (let i = 0; i < count; i++) {
      items.push(-totalW / 2 + i * gap + gap / 2)
    }
    return items
  }, [])

  return (
    <>
      {slats.map((x, i) => (
        <mesh key={i} position={[x, H / 2 + 0.002, -0.02]}>
          <boxGeometry args={[0.06, 0.004, 0.1]} />
          <meshStandardMaterial color="#e8e8e8" roughness={0.5} />
        </mesh>
      ))}
    </>
  )
}

/* ═══════════════════ BOTTOM VENT SLOT ═══════════════════ */
function VentSlot() {
  const fins = useMemo(() => {
    const items = []
    for (let i = 0; i < 20; i++) {
      items.push(-W / 2 + 0.3 + i * ((W - 0.6) / 20))
    }
    return items
  }, [])

  return (
    <group position={[0, -H / 2 + 0.02, D / 2 - 0.05]}>
      {/* Dark slot */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[W - 0.2, 0.05, 0.15]} />
        <meshStandardMaterial color="#1a1a20" roughness={0.85} />
      </mesh>
      {/* Vertical fins */}
      {fins.map((x, i) => (
        <mesh key={i} position={[x, 0, 0.03]}>
          <boxGeometry args={[0.012, 0.04, 0.08]} />
          <meshStandardMaterial color="#252530" roughness={0.6} />
        </mesh>
      ))}
    </group>
  )
}

/* ═══════════════════ ARTEL LOGO ═══════════════════ */
function ArtelLogo() {
  return (
    <Text
      position={[0, -0.16, D / 2 + 0.01]}
      fontSize={0.065}
      color="#999"
      anchorX="center"
      anchorY="middle"
      letterSpacing={0.18}
    >
      artel
    </Text>
  )
}

/* ═══════════════════ DECORATIVE SIDE RING ═══════════════════ */
function SideRing() {
  return (
    <group position={[W / 2 - 0.02, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      {/* Outer ring */}
      <mesh>
        <torusGeometry args={[0.28, 0.015, 8, 32]} />
        <meshPhysicalMaterial color="#eee" roughness={0.15} metalness={0.1} clearcoat={0.6} />
      </mesh>
      {/* Inner concentric rings */}
      {[0.22, 0.16, 0.1].map((r, i) => (
        <mesh key={i}>
          <torusGeometry args={[r, 0.006, 8, 32]} />
          <meshStandardMaterial color="#ddd" roughness={0.3} />
        </mesh>
      ))}
      {/* Center cap */}
      <mesh>
        <circleGeometry args={[0.06, 24]} />
        <meshPhysicalMaterial color="#f0f0f0" roughness={0.2} clearcoat={0.4} />
      </mesh>
    </group>
  )
}

/* ═══════════════════════════════════════════════════════════
   MAIN AC MODEL
   ═══════════════════════════════════════════════════════════ */
export default function ACModel({ mode, isOn, temperature, swing }) {
  const groupRef = useRef()

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.06
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.02
    }
  })

  return (
    <group ref={groupRef}>
      {/* ── Main Body ── */}
      <RoundedBox args={[W, H, D]} radius={R} smoothness={6}>
        <meshPhysicalMaterial
          color="#f5f5f5"
          roughness={0.25}
          metalness={0.01}
          clearcoat={0.55}
          clearcoatRoughness={0.12}
          envMapIntensity={0.7}
        />
      </RoundedBox>

      {/* ── Bottom panel (slightly recessed) ── */}
      <mesh position={[0, -H / 2 + 0.06, D / 2 - 0.02]}>
        <boxGeometry args={[W - 0.12, 0.12, 0.04]} />
        <meshPhysicalMaterial color="#ededed" roughness={0.3} clearcoat={0.3} />
      </mesh>

      {/* ── Decorative side ring (right side, Artel style) ── */}
      <SideRing />

      {/* ── Front display panel (black) ── */}
      <DisplayPanel isOn={isOn} temperature={temperature} mode={mode} />

      {/* ── Artel logo ── */}
      <ArtelLogo />

      {/* ── Top air intake grille ── */}
      <IntakeGrille />

      {/* ── Bottom vent slot with fins ── */}
      <VentSlot />

      {/* ── Animated bottom louver ── */}
      <Louver isOn={isOn} swing={swing} />

      {/* ── Ambient light from display ── */}
      {isOn && (
        <pointLight
          position={[0, 0, D / 2 + 0.2]}
          color={MODE_COLORS[mode] || '#00aaff'}
          intensity={0.25}
          distance={2}
        />
      )}

      {/* ── Airflow particles ── */}
      <AirflowParticles mode={mode} isOn={isOn} />
    </group>
  )
}

import { useState, useEffect, useCallback, Suspense } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei'
import { motion } from 'framer-motion'
import ACModel from './components/ACModel'
import RemoteSidebar from './components/RemoteSidebar'
import LeftPanel from './components/LeftPanel'
import UserManualModal from './components/UserManualModal'
import {
  acDeviceRef,
  updateACDevice,
  initACDeviceIfNeeded,
  registerDevice,
  cleanupLegacyData,
  onValue,
  DEVICE_DEFAULTS,
  DEVICE_ID,
  DEVICE_SERIAL,
} from './firebase'

const MODES = ['cool', 'heat', 'dry']
const FAN_SPEEDS = ['Auto', 'Low', 'Mid', 'High']

const ACCENT_COLORS = {
  cool: '#00aaff',
  heat: '#ff6633',
  dry: '#f5c842',
  fan: '#22dd88',
  auto: '#aa66ff',
}

export default function App() {
  /* ── AC state (synced with Firebase) ── */
  const [isOn, setIsOn] = useState(DEVICE_DEFAULTS.power)
  const [temperature, setTemperature] = useState(DEVICE_DEFAULTS.temperature)
  const [mode, setMode] = useState(DEVICE_DEFAULTS.mode)
  const [fanSpeed, setFanSpeed] = useState(DEVICE_DEFAULTS.fanSpeed)
  const [swing, setSwing] = useState(DEVICE_DEFAULTS.swing)
  const [turbo, setTurbo] = useState(DEVICE_DEFAULTS.turbo)
  const [eco, setEco] = useState(false)
  const [sleep, setSleep] = useState(false)
  const [fbConnected, setFbConnected] = useState(false)

  const [manualOpen, setManualOpen] = useState(false)

  /* ── Simulated sensor data (local only) ── */
  const [roomTemp, setRoomTemp] = useState(26.4)
  const [humidity, setHumidity] = useState(58)
  const [energy, setEnergy] = useState(0.0)

  const accentColor = ACCENT_COLORS[mode] || ACCENT_COLORS.cool

  /* ═══════════════════════════════════════════════════
     1) On mount: create Firebase node if it doesn't exist
     2) Listen to Firebase changes → update local state
     ═══════════════════════════════════════════════════ */
  useEffect(() => {
    // Register device identity in /devices/ node
    registerDevice()
    // Create state node with defaults if it doesn't exist yet
    initACDeviceIfNeeded()
    // Clean up any legacy data structures
    cleanupLegacyData()

    // Real-time listener — whenever data changes in Firebase, update UI
    const unsubscribe = onValue(
      acDeviceRef,
      (snapshot) => {
        const data = snapshot.val()
        if (data) {
          if (data.power !== undefined) setIsOn(data.power)
          if (data.temperature !== undefined) setTemperature(data.temperature)
          if (data.mode !== undefined) setMode(data.mode)
          if (data.fanSpeed !== undefined) setFanSpeed(data.fanSpeed)
          if (data.swing !== undefined) setSwing(data.swing)
          if (data.turbo !== undefined) setTurbo(data.turbo)
          if (data.eco !== undefined) setEco(data.eco)
          if (data.sleep !== undefined) setSleep(data.sleep)
        }
        setFbConnected(true)
      },
      (error) => {
        console.error('Firebase listener error:', error)
        setFbConnected(false)
      }
    )

    return () => unsubscribe()
  }, [])

  /* ── Live sensor simulation ── */
  useEffect(() => {
    const interval = setInterval(() => {
      setRoomTemp((prev) => {
        const d = (Math.random() - 0.5) * 0.3
        if (isOn) {
          if (mode === 'cool') return Math.max(temperature, +(prev - 0.1 + d).toFixed(1))
          if (mode === 'heat') return Math.min(temperature, +(prev + 0.1 + d).toFixed(1))
        }
        const newRoomTemp = +(prev + d).toFixed(1)
        updateACDevice({ roomTemp: newRoomTemp })
        return newRoomTemp
      })
      setHumidity((prev) => {
        const d = (Math.random() - 0.5) * 2
        const target = mode === 'dry' && isOn ? 40 : 55
        const newHumidity = Math.max(30, Math.min(80, Math.round(prev + (target - prev) * 0.05 + d)))
        updateACDevice({ humidity: newHumidity })
        return newHumidity
      })
      setEnergy((prev) => {
        let newEnergy;
        if (!isOn) {
          newEnergy = +(Math.max(0, prev * 0.97)).toFixed(1)
        } else {
          const base = turbo ? 0.12 : mode === 'heat' ? 0.08 : mode === 'cool' ? 0.06 : 0.03
          newEnergy = +Math.min(15, (prev + base + (Math.random() - 0.3) * 0.02)).toFixed(1)
        }
        updateACDevice({ energy: newEnergy })
        return newEnergy
      })
    }, 2000)
    return () => clearInterval(interval)
  }, [isOn, mode, temperature, turbo])

  /* ═══════════════════════════════════════════════════
     CALLBACKS: Optimistic local update + Firebase write
     ─ setState first (instant UI response)
     ─ then updateACDevice (persist to Firebase)
     ─ onValue listener keeps things in sync
     ═══════════════════════════════════════════════════ */
  const handleTogglePower = useCallback(() => {
    const next = !isOn
    setIsOn(next)
    updateACDevice({ power: next })
  }, [isOn])

  const handleTempUp = useCallback(() => {
    if (temperature < 30) {
      const next = temperature + 1
      setTemperature(next)
      updateACDevice({ temperature: next })
    }
  }, [temperature])

  const handleTempDown = useCallback(() => {
    if (temperature > 16) {
      const next = temperature - 1
      setTemperature(next)
      updateACDevice({ temperature: next })
    }
  }, [temperature])

  const handleModeChange = useCallback(() => {
    const next = MODES[(MODES.indexOf(mode) + 1) % MODES.length]
    setMode(next)
    updateACDevice({ mode: next })
  }, [mode])

  const handleFanSpeedChange = useCallback(() => {
    const next = FAN_SPEEDS[(FAN_SPEEDS.indexOf(fanSpeed) + 1) % FAN_SPEEDS.length]
    setFanSpeed(next)
    updateACDevice({ fanSpeed: next })
  }, [fanSpeed])

  const handleToggleSwing = useCallback(() => {
    const next = !swing
    setSwing(next)
    updateACDevice({ swing: next })
  }, [swing])

  const handleToggleTurbo = useCallback(() => {
    const next = !turbo
    setTurbo(next)
    updateACDevice({ turbo: next })
  }, [turbo])

  const handleToggleEco = useCallback(() => {
    const next = !eco
    setEco(next)
    updateACDevice({ eco: next })
  }, [eco])

  const handleToggleSleep = useCallback(() => {
    const next = !sleep
    setSleep(next)
    updateACDevice({ sleep: next })
  }, [sleep])

  /* ═══════════════════════════════════════════════════
     RENDER — Layout unchanged
     ═══════════════════════════════════════════════════ */
  return (
    <div className="w-screen h-screen bg-dark-900 bg-grid flex flex-col overflow-hidden relative">
      {/* ── Background glow ── */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-1000"
        style={{
          background: isOn
            ? `radial-gradient(ellipse at 45% 40%, ${accentColor}06 0%, transparent 55%)`
            : 'none',
        }}
      />

      {/* ── Header ── */}
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 flex items-center justify-between px-6 py-3"
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-lg font-bold font-[Outfit]"
            style={{
              background: `linear-gradient(135deg, ${accentColor}30, ${accentColor}10)`,
              border: `1px solid ${accentColor}30`,
              color: accentColor,
            }}
          >
            A
          </div>
          <div>
            <h1 className="text-base font-bold font-[Outfit] tracking-wide text-white/90">Al-Muas</h1>
            <p className="text-[10px] text-white/30 uppercase tracking-widest">Smart Home · Artel</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Firebase status */}
          <div className="glass rounded-lg px-3 py-1.5 flex items-center gap-2">
            <div
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: fbConnected ? '#00ff88' : '#ffaa00' }}
            />
            <span className="text-[10px] text-white/40 uppercase tracking-widest">
              {fbConnected ? 'Firebase ✓' : 'Offline'}
            </span>
          </div>
          {/* Power status */}
          <div className="glass rounded-lg px-3 py-1.5 flex items-center gap-2">
            <div
              className="w-1.5 h-1.5 rounded-full animate-pulse-glow"
              style={{ background: isOn ? '#00ff88' : '#ff4444' }}
            />
            <span className="text-[10px] text-white/40 uppercase tracking-widest">
              {isOn ? 'Running' : 'Standby'}
            </span>
          </div>
        </div>
      </motion.header>

      {/* ── Main 3-Column Layout ── */}
      <div className="flex-1 flex gap-4 px-6 pb-4 relative z-10 min-h-0">

        {/* ── Left Panel ── */}
        <LeftPanel
          roomTemp={roomTemp}
          humidity={humidity}
          energy={energy}
          accentColor={accentColor}
          onOpenManual={() => setManualOpen(true)}
          deviceId={DEVICE_ID}
          serialNumber={DEVICE_SERIAL}
        />

        {/* ── Center: 3D Canvas ── */}
        <div className="flex-1 glass rounded-2xl overflow-hidden relative min-w-0">

          {/* Mode badge */}
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
            <div
              className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest"
              style={{
                background: `${accentColor}15`,
                color: accentColor,
                border: `1px solid ${accentColor}25`,
              }}
            >
              {mode} Mode
            </div>
            {turbo && (
              <div
                className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest"
                style={{ background: 'rgba(255,165,0,0.12)', color: '#ffa500', border: '1px solid rgba(255,165,0,0.2)' }}
              >
                Turbo
              </div>
            )}
          </div>

          {/* Temperature overlay */}
          <div className="absolute bottom-4 left-4 z-10">
            <motion.div
              key={temperature}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-5xl font-bold font-[Outfit]"
              style={{ color: accentColor }}
            >
              {temperature}°
            </motion.div>
            <div className="text-xs text-white/30 mt-0.5">Target Temperature</div>
          </div>

          <Canvas
            camera={{ position: [0, 0.3, 4.2], fov: 42 }}
            gl={{
              antialias: true,
              alpha: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.1,
            }}
            style={{ background: 'transparent' }}
          >
            <ambientLight intensity={0.7} />
            <directionalLight position={[5, 6, 5]} intensity={0.9} color="#ffffff" />
            <directionalLight position={[-4, 4, -2]} intensity={0.3} color="#ffeedd" />
            <directionalLight position={[0, -2, 4]} intensity={0.15} color="#aaccff" />

            <Suspense fallback={null}>
              <ACModel
                mode={mode}
                isOn={isOn}
                temperature={temperature}
                swing={swing}
              />
            </Suspense>

            <ContactShadows
              position={[0, -1.0, 0]}
              opacity={0.3}
              scale={8}
              blur={2.5}
              far={2.5}
              color="#000022"
            />

            <OrbitControls
              enableZoom={false}
              enablePan={false}
              maxPolarAngle={Math.PI / 1.8}
              minPolarAngle={Math.PI / 3}
            />
            <Environment preset="apartment" />
          </Canvas>
        </div>

        {/* ── Right: Remote Control ── */}
        <div className="flex items-center">
          <RemoteSidebar
            isOn={isOn}
            onTogglePower={handleTogglePower}
            temperature={temperature}
            onTempUp={handleTempUp}
            onTempDown={handleTempDown}
            mode={mode}
            onModeChange={handleModeChange}
            fanSpeed={fanSpeed}
            onFanSpeedChange={handleFanSpeedChange}
            swing={swing}
            onToggleSwing={handleToggleSwing}
            turbo={turbo}
            onToggleTurbo={handleToggleTurbo}
            eco={eco}
            onToggleEco={handleToggleEco}
            sleep={sleep}
            onToggleSleep={handleToggleSleep}
          />
        </div>
      </div>

      {/* ── User Manual Modal ── */}
      <UserManualModal
        isOpen={manualOpen}
        onClose={() => setManualOpen(false)}
        accentColor={accentColor}
      />
    </div>
  )
}

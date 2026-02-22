import { useState } from 'react'
import { motion } from 'framer-motion'

/* ═══════════════════ CONSTANTS ═══════════════════ */
const MODES = ['cool', 'heat', 'dry']
const MODE_LABELS = { cool: '❄️ Qish', heat: '🔥 Yoz', dry: '💧 Blutli' }
const FAN_SPEEDS = ['Auto', 'Low', 'Mid', 'High']

/* ═══════════════════ REMOTE BUTTON ═══════════════════ */
function RemoteButton({ label, icon, onClick, className = '', variant = 'normal', isActive = false }) {
  const base = 'relative select-none cursor-pointer transition-all duration-150 font-medium text-center'

  const variants = {
    normal: `${base} bg-gradient-to-b from-[#f0ede8] to-[#ddd8d0] text-[#444] text-xs
      rounded-[20px] px-4 py-2.5 border border-[#c8c4bc]
      shadow-[0_2px_4px_rgba(0,0,0,0.15),inset_0_1px_0_rgba(255,255,255,0.6)]
      hover:from-[#e8e5e0] hover:to-[#d4d0c8]
      active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)] active:translate-y-[1px]`,
    power: `${base} bg-gradient-to-b from-[#5cb85c] to-[#449d44] text-white text-sm font-bold
      rounded-full w-14 h-14 flex items-center justify-center
      border-2 border-[#3d8b3d]
      shadow-[0_3px_8px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.3)]
      hover:from-[#4cae4c] hover:to-[#398439]
      active:shadow-[inset_0_3px_6px_rgba(0,0,0,0.3)] active:translate-y-[1px]`,
    arrow: `${base} bg-gradient-to-b from-[#f0ede8] to-[#ddd8d0] text-[#444] text-lg font-bold
      rounded-[14px] px-5 py-2 border border-[#c8c4bc]
      shadow-[0_2px_4px_rgba(0,0,0,0.15),inset_0_1px_0_rgba(255,255,255,0.6)]
      hover:from-[#e8e5e0] hover:to-[#d4d0c8]
      active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)] active:translate-y-[1px]`,
  }

  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.95 }}
      className={`${variants[variant]} ${className} ${isActive ? 'ring-2 ring-cyan-400/50' : ''}`}
    >
      {icon && <span className="mr-1">{icon}</span>}
      {label}
    </motion.button>
  )
}

/* ═══════════════════ LCD SCREEN ═══════════════════ */
function LCDScreen({ isOn, temperature, mode, fanSpeed, swing, turbo, eco, sleep }) {
  return (
    <div className="mx-4 mt-4 mb-5 rounded-lg overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #3a4a50, #2d3a3f)',
        border: '3px solid #5a6a70',
        boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.1)',
      }}
    >
      <div className="px-4 py-5 min-h-[120px] flex flex-col justify-center"
        style={{
          background: isOn
            ? 'linear-gradient(180deg, rgba(180,210,190,0.15), rgba(160,195,175,0.08))'
            : 'transparent',
        }}
      >
        {isOn ? (
          <>
            {/* Temperature */}
            <div className="flex items-baseline gap-1 mb-2">
              <span className="text-4xl font-bold tabular-nums"
                style={{
                  color: 'rgba(40,70,55,0.85)',
                  textShadow: '0 0 8px rgba(100,180,130,0.3)',
                  fontFamily: "'Outfit', sans-serif",
                }}
              >
                {temperature}
              </span>
              <span className="text-lg" style={{ color: 'rgba(40,70,55,0.6)' }}>°C</span>
            </div>

            {/* Mode & Info Row */}
            <div className="flex items-center justify-between text-[10px] uppercase tracking-widest"
              style={{ color: 'rgba(40,70,55,0.55)' }}
            >
              <span>{MODE_LABELS[mode]}</span>
              <div className="flex gap-1.5 items-center">
                {turbo && <span className="text-amber-700/60">TURBO</span>}
                {eco && <span className="text-green-700/60 font-bold">ECO</span>}
                {sleep && <span className="text-blue-700/60">SLEEP</span>}
              </div>
            </div>

            {/* Bottom indicators */}
            <div className="flex items-center gap-3 mt-2 text-[9px] uppercase tracking-wider"
              style={{ color: 'rgba(40,70,55,0.45)' }}
            >
              <span>Fan: {fanSpeed}</span>
              {swing && <span>↕ Swing</span>}
            </div>
          </>
        ) : (
          <div className="text-center text-sm uppercase tracking-[0.25em]"
            style={{ color: 'rgba(40,70,55,0.2)' }}
          >
            — OFF —
          </div>
        )}
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════
   MAIN REMOTE SIDEBAR
   ═══════════════════════════════════════════════════════ */
export default function RemoteSidebar({
  isOn,
  onTogglePower,
  temperature,
  onTempUp,
  onTempDown,
  mode,
  onModeChange,
  fanSpeed,
  onFanSpeedChange,
  swing,
  onToggleSwing,
  turbo,
  onToggleTurbo,
  eco,
  onToggleEco,
  sleep,
  onToggleSleep,
}) {
  return (
    <motion.div
      initial={{ x: 80, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="flex flex-col items-center select-none"
      style={{
        width: '200px',
        minHeight: '520px',
        background: 'linear-gradient(180deg, #f2efea 0%, #e8e4de 40%, #ddd9d2 100%)',
        borderRadius: '28px',
        boxShadow: `
          8px 12px 30px rgba(0,0,0,0.35),
          -2px -2px 8px rgba(255,255,255,0.15),
          inset 0 1px 0 rgba(255,255,255,0.5),
          inset 0 -1px 2px rgba(0,0,0,0.05)
        `,
        border: '1px solid rgba(255,255,255,0.3)',
      }}
    >
      {/* ── LCD Screen ── */}
        <LCDScreen
          isOn={isOn}
          temperature={temperature}
          mode={mode}
          fanSpeed={fanSpeed}
          swing={swing}
          turbo={turbo}
          eco={eco}
          sleep={sleep}
        />

      {/* ── Buttons ── */}
      <div className="flex flex-col items-center gap-2.5 px-5 w-full">

        {/* Mode */}
        <RemoteButton
          label="Mode"
          onClick={onModeChange}
          className="w-full"
        />

        {/* Temp Up / Down row */}
        <div className="flex gap-2 w-full">
          <RemoteButton
            label="▲"
            variant="arrow"
            onClick={onTempUp}
            className="flex-1"
          />
          <RemoteButton
            label="▼"
            variant="arrow"
            onClick={onTempDown}
            className="flex-1"
          />
        </div>

        {/* Turbo */}
        <RemoteButton
          label="Turbo"
          icon="😤"
          onClick={onToggleTurbo}
          className="w-full"
          isActive={turbo}
        />

        {/* Eco / Sleep row */}
        <div className="flex gap-2 w-full">
          <RemoteButton
            label="Eco"
            icon="🍃"
            onClick={onToggleEco}
            className="flex-1"
            isActive={eco}
          />
          <RemoteButton
            label="Sleep"
            icon="🌙"
            onClick={onToggleSleep}
            className="flex-1"
            isActive={sleep}
          />
        </div>

        {/* Fan Speed */}
        <RemoteButton
          label={`Fan: ${fanSpeed}`}
          icon="🌬️"
          onClick={onFanSpeedChange}
          className="w-full"
        />

        {/* Swing */}
        <RemoteButton
          label="Swing"
          icon="↕"
          onClick={onToggleSwing}
          className="w-full"
          isActive={swing}
        />
      </div>

      {/* ── Power Button ── */}
      <div className="mt-auto mb-5 pt-4 flex flex-col items-center gap-1">
        <RemoteButton
          label="⏻"
          variant="power"
          onClick={onTogglePower}
        />
        <span className="text-[8px] uppercase tracking-[0.2em] mt-1"
          style={{ color: 'rgba(100,95,88,0.5)' }}
        >
          Set / Cancel
        </span>
      </div>

      {/* ── 5 Way Label ── */}
      <div className="mb-4 px-4 py-1 rounded-full text-[9px] uppercase tracking-[0.15em]"
        style={{
          background: 'rgba(0,0,0,0.04)',
          color: 'rgba(100,95,88,0.45)',
          border: '1px solid rgba(0,0,0,0.06)',
        }}
      >
        5 Way
      </div>
    </motion.div>
  )
}

import { motion, AnimatePresence } from 'framer-motion'

const modes = [
  { id: 'cool', label: 'Cool', icon: '❄️', color: '#00d4ff' },
  { id: 'heat', label: 'Heat', icon: '🔥', color: '#ff6b35' },
  { id: 'dry', label: 'Dry', icon: '💧', color: '#fbbf24' },
  { id: 'fan', label: 'Fan', icon: '🌀', color: '#00ff88' },
]

function PowerToggle({ isOn, onToggle }) {
  return (
    <div className="mb-6">
      <label className="text-xs font-semibold uppercase tracking-widest text-white/50 mb-3 block">
        Power
      </label>
      <button
        onClick={onToggle}
        className="relative flex items-center gap-3 w-full p-3 rounded-xl transition-all duration-300"
        style={{
          background: isOn ? 'rgba(0,255,136,0.08)' : 'rgba(255,68,68,0.08)',
          border: `1px solid ${isOn ? 'rgba(0,255,136,0.2)' : 'rgba(255,68,68,0.2)'}`,
        }}
      >
        <div
          className="w-12 h-6 rounded-full relative transition-all duration-300"
          style={{
            background: isOn
              ? 'linear-gradient(135deg, #00ff88, #00d4ff)'
              : 'rgba(255,255,255,0.1)',
            boxShadow: isOn ? '0 0 15px rgba(0,255,136,0.4)' : 'none',
          }}
        >
          <motion.div
            className="absolute top-0.5 w-5 h-5 rounded-full bg-white"
            animate={{ left: isOn ? '26px' : '2px' }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            style={{
              boxShadow: isOn ? '0 0 8px rgba(0,255,136,0.5)' : 'none',
            }}
          />
        </div>
        <span className="font-semibold text-sm" style={{ color: isOn ? '#00ff88' : '#ff4444' }}>
          {isOn ? 'ON' : 'OFF'}
        </span>
        <div
          className="ml-auto w-2.5 h-2.5 rounded-full animate-pulse-glow"
          style={{ background: isOn ? '#00ff88' : '#ff4444' }}
        />
      </button>
    </div>
  )
}

function TemperatureSlider({ temperature, onChange, accentColor }) {
  return (
    <div className="mb-6">
      <label className="text-xs font-semibold uppercase tracking-widest text-white/50 mb-3 block">
        Temperature
      </label>
      <div className="glass rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-3xl font-bold font-[Outfit]" style={{ color: accentColor }}>
            {temperature}°C
          </span>
          <div className="text-right">
            <div className="text-xs text-white/40">Range</div>
            <div className="text-xs text-white/60">16°C — 30°C</div>
          </div>
        </div>
        <input
          type="range"
          min="16"
          max="30"
          value={temperature}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full"
          style={{
            accentColor: accentColor,
          }}
        />
        <div className="flex justify-between mt-1 text-[10px] text-white/30">
          <span>16°C</span>
          <span>23°C</span>
          <span>30°C</span>
        </div>
      </div>
    </div>
  )
}

function ModeSelector({ mode, onChange, isOn }) {
  return (
    <div className="mb-6">
      <label className="text-xs font-semibold uppercase tracking-widest text-white/50 mb-3 block">
        Mode
      </label>
      <div className="grid grid-cols-4 gap-2">
        {modes.map((m) => (
          <motion.button
            key={m.id}
            onClick={() => onChange(m.id)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex flex-col items-center gap-1.5 p-3 rounded-xl transition-all duration-300"
            style={{
              background: mode === m.id && isOn
                ? `${m.color}15`
                : 'rgba(255,255,255,0.03)',
              border: `1px solid ${mode === m.id && isOn ? `${m.color}40` : 'rgba(255,255,255,0.06)'}`,
              boxShadow: mode === m.id && isOn ? `0 0 15px ${m.color}20` : 'none',
            }}
          >
            <span className="text-xl">{m.icon}</span>
            <span
              className="text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: mode === m.id && isOn ? m.color : 'rgba(255,255,255,0.4)' }}
            >
              {m.label}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  )
}

function FuzzyLogicToggle({ fuzzyLogic, onToggle, accentColor }) {
  return (
    <div className="mb-2">
      <label className="text-xs font-semibold uppercase tracking-widest text-white/50 mb-3 block">
        Smart AI — Fuzzy Logic
      </label>
      <button
        onClick={onToggle}
        className="w-full p-3 rounded-xl transition-all duration-300 flex items-center gap-3"
        style={{
          background: fuzzyLogic ? `${accentColor}10` : 'rgba(255,255,255,0.03)',
          border: `1px solid ${fuzzyLogic ? `${accentColor}30` : 'rgba(255,255,255,0.06)'}`,
        }}
      >
        <div
          className="w-10 h-5 rounded-full relative transition-all duration-300"
          style={{
            background: fuzzyLogic ? accentColor : 'rgba(255,255,255,0.1)',
            boxShadow: fuzzyLogic ? `0 0 12px ${accentColor}50` : 'none',
          }}
        >
          <motion.div
            className="absolute top-0.5 w-4 h-4 rounded-full bg-white"
            animate={{ left: fuzzyLogic ? '22px' : '2px' }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          />
        </div>
        <div className="flex-1 text-left">
          <div className="text-sm font-semibold" style={{ color: fuzzyLogic ? accentColor : 'rgba(255,255,255,0.5)' }}>
            {fuzzyLogic ? 'Auto-Optimizing' : 'Manual Mode'}
          </div>
          <div className="text-[10px] text-white/30">
            {fuzzyLogic ? 'AI adjusts settings for optimal comfort' : 'You control all parameters'}
          </div>
        </div>
        {fuzzyLogic && (
          <motion.div
            className="w-2 h-2 rounded-full"
            style={{ background: accentColor }}
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          />
        )}
      </button>
    </div>
  )
}

export default function Sidebar({
  isOn,
  onTogglePower,
  temperature,
  onTemperatureChange,
  mode,
  onModeChange,
  fuzzyLogic,
  onToggleFuzzy,
  accentColor,
}) {
  return (
    <motion.aside
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="w-80 h-full glass-strong rounded-2xl p-5 flex flex-col overflow-y-auto"
      style={{
        boxShadow: isOn ? `0 0 40px ${accentColor}10, inset 0 0 30px rgba(0,0,0,0.3)` : 'inset 0 0 30px rgba(0,0,0,0.3)',
      }}
    >
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-lg font-bold font-[Outfit] tracking-wide text-white/90">Control Panel</h2>
        <div className="w-10 h-0.5 mt-1 rounded-full" style={{ background: accentColor }} />
      </div>

      <AnimatePresence>
        <motion.div
          key="controls"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <PowerToggle isOn={isOn} onToggle={onTogglePower} />
          <TemperatureSlider
            temperature={temperature}
            onChange={onTemperatureChange}
            accentColor={accentColor}
          />
          <ModeSelector mode={mode} onChange={onModeChange} isOn={isOn} />
          <FuzzyLogicToggle
            fuzzyLogic={fuzzyLogic}
            onToggle={onToggleFuzzy}
            accentColor={accentColor}
          />
        </motion.div>
      </AnimatePresence>

      {/* Footer */}
      <div className="mt-auto pt-4 border-t border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full" style={{ background: isOn ? '#00ff88' : '#ff4444' }} />
          <span className="text-[10px] text-white/30 uppercase tracking-widest">
            System {isOn ? 'Active' : 'Standby'}
          </span>
        </div>
      </div>
    </motion.aside>
  )
}

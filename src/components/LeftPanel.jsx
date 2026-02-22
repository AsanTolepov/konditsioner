import { motion } from 'framer-motion'

/* ═══════════════════ STAT CARD ═══════════════════ */
function StatItem({ icon, label, value, unit, accentColor, trend }) {
  return (
    <div
      className="glass rounded-xl p-3.5 group relative overflow-hidden"
      style={{ borderColor: `${accentColor}10` }}
    >
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ background: `radial-gradient(circle at 50% 50%, ${accentColor}06, transparent 70%)` }}
      />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <span className="text-sm">{icon}</span>
            <span className="text-[9px] font-semibold uppercase tracking-widest text-white/35">{label}</span>
          </div>
          {trend && (
            <span
              className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
              style={{
                color: trend > 0 ? '#ff6b35' : '#00ff88',
                background: trend > 0 ? 'rgba(255,107,53,0.1)' : 'rgba(0,255,136,0.1)',
              }}
            >
              {trend > 0 ? '↑' : '↓'}{Math.abs(trend)}%
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-1">
          <motion.span
            key={value}
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xl font-bold font-[Outfit]"
            style={{ color: accentColor }}
          >
            {value}
          </motion.span>
          <span className="text-[11px] text-white/25">{unit}</span>
        </div>
      </div>
      <div
        className="absolute bottom-0 left-0 right-0 h-[1.5px]"
        style={{ background: `linear-gradient(90deg, transparent, ${accentColor}30, transparent)` }}
      />
    </div>
  )
}

/* ═══════════════════ DEVICE INFO ═══════════════════ */
function DeviceInfo({ accentColor, deviceId, serialNumber }) {
  const rows = [
    { label: 'Brand', value: 'Artel' },
    { label: 'Model', value: 'Smart Inverter Pro' },
    { label: 'Device ID', value: deviceId || '—' },
    { label: 'Serial No', value: serialNumber || '—' },
  ]

  return (
    <div className="glass rounded-xl p-3.5">
      <div className="flex items-center gap-1.5 mb-3">
        <span className="text-sm">🔧</span>
        <span className="text-[9px] font-semibold uppercase tracking-widest text-white/35">Device Identity</span>
      </div>
      <div className="space-y-2">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between">
            <span className="text-[10px] text-white/30 uppercase tracking-wider">{r.label}</span>
            <span className="text-[11px] font-medium text-white/65 font-mono">{r.value}</span>
          </div>
        ))}
      </div>
      <div
        className="mt-3 pt-2 border-t flex items-center gap-1.5"
        style={{ borderColor: `${accentColor}10` }}
      >
        <div className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse-glow" />
        <span className="text-[9px] text-white/25 uppercase tracking-widest">Firmware v3.2.1</span>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════
   MAIN LEFT PANEL
   ═══════════════════════════════════════════════════ */
export default function LeftPanel({
  roomTemp,
  humidity,
  energy,
  accentColor,
  onOpenManual,
  deviceId,
  serialNumber,
}) {
  return (
    <motion.aside
      initial={{ x: -80, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="w-56 h-full flex flex-col gap-2.5 overflow-y-auto pr-1"
    >
      {/* ── Section: Environment ── */}
      <div className="mb-1">
        <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/25 block mb-2 px-1">
          Environment
        </span>
        <div className="flex flex-col gap-2">
          <StatItem icon="🌡️" label="Room Temp" value={roomTemp.toFixed(1)} unit="°C" accentColor={accentColor} trend={1.2} />
          <StatItem icon="💧" label="Humidity" value={humidity.toFixed(0)} unit="%" accentColor={accentColor} trend={-0.8} />
          <StatItem icon="⚡" label="Energy" value={energy.toFixed(1)} unit="kWh" accentColor={accentColor} trend={2.1} />
        </div>
      </div>

      {/* ── Section: Device Identity ── */}
      <div className="mb-1">
        <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/25 block mb-2 px-1">
          Device
        </span>
        <DeviceInfo accentColor={accentColor} deviceId={deviceId} serialNumber={serialNumber} />
      </div>

      {/* ── User Manual Button ── */}
      <div className="mt-auto pt-2">
        <button
          onClick={onOpenManual}
          className="w-full glass rounded-xl px-3.5 py-3 flex items-center gap-2.5 transition-all duration-200 hover:bg-white/[0.06] group"
          style={{ borderColor: `${accentColor}12` }}
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-base transition-all duration-300 group-hover:scale-110"
            style={{
              background: `${accentColor}12`,
              color: accentColor,
            }}
          >
            📖
          </div>
          <div className="text-left">
            <div className="text-xs font-semibold text-white/70">User Manual</div>
            <div className="text-[9px] text-white/25">Instructions & Specs</div>
          </div>
          <span className="ml-auto text-white/15 text-xs">→</span>
        </button>
      </div>
    </motion.aside>
  )
}

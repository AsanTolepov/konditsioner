import { motion } from 'framer-motion'

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.5, ease: 'easeOut' },
  }),
}

function StatCard({ icon, label, value, unit, accentColor, index, trend }) {
  return (
    <motion.div
      custom={index}
      initial="hidden"
      animate="visible"
      variants={cardVariants}
      className="glass rounded-xl p-4 flex-1 min-w-[180px] relative overflow-hidden group"
      style={{
        borderColor: `${accentColor}15`,
      }}
    >
      {/* Background glow */}
      <div
        className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${accentColor}08, transparent 70%)`,
        }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">{icon}</span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-white/40">
              {label}
            </span>
          </div>
          {trend && (
            <span
              className="text-[10px] font-bold px-2 py-0.5 rounded-full"
              style={{
                color: trend > 0 ? '#ff6b35' : '#00ff88',
                background: trend > 0 ? 'rgba(255,107,53,0.1)' : 'rgba(0,255,136,0.1)',
              }}
            >
              {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-1">
          <motion.span
            key={value}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-bold font-[Outfit]"
            style={{ color: accentColor }}
          >
            {value}
          </motion.span>
          <span className="text-sm text-white/30">{unit}</span>
        </div>
      </div>

      {/* Bottom accent line */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[2px]"
        style={{
          background: `linear-gradient(90deg, transparent, ${accentColor}40, transparent)`,
        }}
      />
    </motion.div>
  )
}

export default function StatsCards({ roomTemp, humidity, energy, accentColor }) {
  return (
    <div className="flex gap-3 flex-wrap">
      <StatCard
        icon="🌡️"
        label="Room Temp"
        value={roomTemp.toFixed(1)}
        unit="°C"
        accentColor={accentColor}
        index={0}
        trend={1.2}
      />
      <StatCard
        icon="💧"
        label="Humidity"
        value={humidity.toFixed(0)}
        unit="%"
        accentColor={accentColor}
        index={1}
        trend={-0.8}
      />
      <StatCard
        icon="⚡"
        label="Energy"
        value={energy.toFixed(1)}
        unit="kWh"
        accentColor={accentColor}
        index={2}
        trend={2.1}
      />
    </div>
  )
}

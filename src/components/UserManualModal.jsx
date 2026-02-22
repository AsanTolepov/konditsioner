import { motion, AnimatePresence } from 'framer-motion'

const SPECS = [
  { label: 'Cooling Capacity', value: '12,000 BTU/h' },
  { label: 'Heating Capacity', value: '13,000 BTU/h' },
  { label: 'Energy Rating', value: 'A+++ Inverter' },
  { label: 'Refrigerant', value: 'R-32 Eco' },
  { label: 'Noise Level', value: '22 dB (indoor)' },
  { label: 'Power Supply', value: '220–240V / 50Hz' },
  { label: 'Coverage Area', value: '20–35 m²' },
  { label: 'Wi-Fi', value: 'Built-in 2.4GHz' },
]

const INSTRUCTIONS = [
  { icon: '⏻', text: 'Press the green power button on the remote to turn the unit on/off.' },
  { icon: '▲▼', text: 'Use the arrow buttons to set target temperature (16°C – 30°C).' },
  { icon: '🔄', text: 'Press Mode to cycle: Cool → Heat → Dry → Fan → Auto.' },
  { icon: '↕', text: 'Toggle Swing to enable automatic louver oscillation.' },
  { icon: '😤', text: 'Turbo mode maximizes fan speed for rapid cooling/heating.' },
  { icon: '🌬️', text: 'Fan Speed cycles through Auto, Low, Mid, and High.' },
]

export default function UserManualModal({ isOpen, onClose, accentColor }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          >
            <div
              className="pointer-events-auto glass-strong rounded-2xl w-full max-w-lg max-h-[80vh] overflow-y-auto"
              style={{
                boxShadow: `0 0 60px ${accentColor}10, 0 25px 50px rgba(0,0,0,0.5)`,
              }}
            >
              {/* Header */}
              <div className="sticky top-0 z-10 p-5 pb-4 border-b border-white/5"
                style={{ background: 'rgba(18,18,26,0.95)', backdropFilter: 'blur(20px)' }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
                      style={{ background: `${accentColor}15` }}
                    >
                      📖
                    </div>
                    <div>
                      <h2 className="text-base font-bold font-[Outfit] text-white/90">User Manual</h2>
                      <p className="text-[10px] text-white/30 uppercase tracking-widest">Artel Smart Inverter Pro</p>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="w-8 h-8 rounded-lg glass flex items-center justify-center text-white/40 hover:text-white/70 hover:bg-white/10 transition-all"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="p-5 space-y-5">
                {/* Instructions */}
                <div>
                  <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30 mb-3">
                    Quick Start Guide
                  </h3>
                  <div className="space-y-2">
                    {INSTRUCTIONS.map((item, i) => (
                      <div key={i} className="flex items-start gap-3 glass rounded-lg px-3 py-2.5">
                        <span className="text-sm mt-0.5 w-6 text-center shrink-0">{item.icon}</span>
                        <p className="text-xs text-white/55 leading-relaxed">{item.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Technical Specs */}
                <div>
                  <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30 mb-3">
                    Technical Specifications
                  </h3>
                  <div className="glass rounded-xl overflow-hidden">
                    {SPECS.map((spec, i) => (
                      <div
                        key={i}
                        className={`flex items-center justify-between px-3.5 py-2.5 ${i < SPECS.length - 1 ? 'border-b border-white/[0.04]' : ''}`}
                      >
                        <span className="text-[10px] text-white/35 uppercase tracking-wider">{spec.label}</span>
                        <span className="text-[11px] font-medium text-white/60 font-mono">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer */}
                <div className="text-center pt-2 pb-1">
                  <p className="text-[9px] text-white/20 uppercase tracking-widest">
                    © 2026 Artel · Al-Muas Smart Home System · v3.2.1
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

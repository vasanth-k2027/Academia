import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export default function StatCard({ title, value, icon: Icon, trend, trendLabel, color = '#FF8C00', subtitle, suffix = '' }) {
  const isPositive = trend > 0
  const isNeutral = trend === 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -3 }}
      className="rounded-2xl p-5 relative overflow-hidden"
      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}>
      
      {/* Subtle background glow */}
      <div className="absolute top-0 right-0 w-32 h-32 rounded-full pointer-events-none opacity-10"
        style={{ background: color, filter: 'blur(40px)', transform: 'translate(20%, -20%)' }} />

      <div className="relative">
        {/* Header row */}
        <div className="flex items-start justify-between mb-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: `${color}22`, border: `1px solid ${color}33` }}>
            {Icon && <Icon size={18} style={{ color }} />}
          </div>
          {trend !== undefined && (
            <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
              isNeutral ? 'text-white/50 bg-white/5'
              : isPositive ? 'text-emerald-400 bg-emerald-400/10' : 'text-red-400 bg-red-400/10'}`}>
              {isNeutral ? <Minus size={12} /> : isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {Math.abs(trend)}%
            </div>
          )}
        </div>

        {/* Value */}
        <div className="mb-1">
          <span className="text-3xl font-bold text-white">{value}</span>
          {suffix && <span className="text-lg text-white/50 ml-1">{suffix}</span>}
        </div>

        {/* Title */}
        <p className="text-sm font-medium text-white/60">{title}</p>
        {subtitle && <p className="text-xs text-white/35 mt-0.5">{subtitle}</p>}
        {trendLabel && <p className="text-xs mt-2" style={{ color: isPositive ? '#4ade80' : '#f87171' }}>{trendLabel}</p>}
      </div>
    </motion.div>
  )
}

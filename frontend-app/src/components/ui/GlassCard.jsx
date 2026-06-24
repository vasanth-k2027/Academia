import { motion } from 'framer-motion'

export default function GlassCard({ children, className = '', hover = false, glow = false, style = {} }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`rounded-2xl transition-all duration-300 ${hover ? 'hover:bg-white/10 hover:border-white/20 cursor-pointer' : ''} ${className}`}
      style={{
        background: 'rgba(255,255,255,0.05)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: glow ? '0 0 30px rgba(255,140,0,0.12)' : '0 4px 24px rgba(0,0,0,0.3)',
        ...style
      }}>
      {children}
    </motion.div>
  )
}

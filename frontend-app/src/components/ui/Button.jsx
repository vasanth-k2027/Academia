export default function Button({ children, variant = 'primary', size = 'md', onClick, disabled = false, className = '', icon: Icon }) {
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-5 py-2.5 text-sm', lg: 'px-7 py-3.5 text-base' }
  const variants = {
    primary: { background: 'linear-gradient(135deg,#FF8C00,#FFB347)', color: '#000', fontWeight: 600, border: 'none' },
    secondary: { background: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid rgba(255,255,255,0.15)' },
    outline: { background: 'transparent', color: '#FF8C00', border: '1px solid #FF8C00' },
    ghost: { background: 'transparent', color: 'rgba(255,255,255,0.7)', border: 'none' },
    danger: { background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }
  }
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-2 rounded-xl font-medium transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${sizes[size]} ${className}`}
      style={variants[variant]}>
      {Icon && <Icon size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} />}
      {children}
    </button>
  )
}

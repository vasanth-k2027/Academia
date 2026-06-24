export default function Input({ label, type = 'text', value, onChange, placeholder, icon: Icon, error, className = '', ...props }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && <label className="text-sm font-medium text-white/60">{label}</label>}
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30">
            <Icon size={16} />
          </div>
        )}
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full rounded-xl bg-white/5 border text-white placeholder-white/30 text-sm transition-all outline-none"
          style={{
            border: error ? '1px solid rgba(239,68,68,0.5)' : '1px solid rgba(255,255,255,0.1)',
            padding: Icon ? '10px 14px 10px 38px' : '10px 14px',
          }}
          onFocus={e => { e.target.style.borderColor = '#FF8C00'; e.target.style.boxShadow = '0 0 0 3px rgba(255,140,0,0.12)' }}
          onBlur={e => { e.target.style.borderColor = error ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none' }}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}

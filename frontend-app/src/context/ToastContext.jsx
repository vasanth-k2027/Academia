import { createContext, useContext, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'success', duration = 4000) => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, duration)
  }, [])

  const removeToast = useCallback(id => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const icons = {
    success: <CheckCircle className="text-emerald-400 flex-shrink-0" size={18} />,
    error: <XCircle className="text-red-400 flex-shrink-0" size={18} />,
    warning: <AlertCircle className="text-amber-400 flex-shrink-0" size={18} />,
    info: <Info className="text-blue-400 flex-shrink-0" size={18} />,
  }

  const borderColors = {
    success: 'rgba(52, 211, 153, 0.25)',
    error: 'rgba(248, 113, 113, 0.25)',
    warning: 'rgba(251, 191, 36, 0.25)',
    info: 'rgba(96, 165, 250, 0.25)',
  }

  return (
    <ToastContext.Provider value={{ showToast: addToast }}>
      {children}
      {/* Toast container */}
      <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
              className="flex items-center gap-3 p-4 rounded-xl shadow-2xl backdrop-blur-xl border"
              style={{
                background: 'rgba(15, 15, 15, 0.95)',
                borderColor: borderColors[t.type],
                boxShadow: `0 4px 20px -2px ${borderColors[t.type] || 'rgba(0,0,0,0.5)'}`,
              }}
            >
              {icons[t.type]}
              <p className="text-xs font-medium text-white/90 flex-1 leading-snug">{t.message}</p>
              <button
                onClick={() => removeToast(t.id)}
                className="text-white/30 hover:text-white/70 transition-colors p-0.5 rounded-lg hover:bg-white/5"
              >
                <X size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}

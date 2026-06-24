import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { GraduationCap, Menu, X, Bell, Search } from 'lucide-react'

// All menu items for the mobile sheet
const allMenuItems = [
  { to: '/',            label: 'Home' },
  { to: '/dashboard',  label: 'Dashboard' },
  { to: '/attendance', label: 'Attendance' },
  { to: '/marks',      label: 'Marks' },
  { to: '/performance',label: 'Performance' },
  { to: '/labs',       label: 'Labs' },
  { to: '/placement',  label: 'Placement' },
  { to: '/predictions',    label: 'Predictions' },
  { to: '/weak-subjects',  label: 'Weak Subjects' },
  { to: '/recommendations',label: 'Recommendations' },
  { to: '/students',   label: 'Students' },
  { to: '/reports',    label: 'Reports' },
  { to: '/help',       label: 'Help' },
  { to: '/settings',   label: 'Settings' },
]

export default function Navbar({ collapsed, onToggle }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header
      className="flex-shrink-0 h-14 flex items-center gap-3 px-4 sm:px-5 z-30"
      style={{
        background: 'rgba(10,10,10,0.9)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      {/* Mobile: hamburger + logo */}
      <button
        className="lg:hidden p-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-all"
        onClick={() => setMobileOpen(o => !o)}
      >
        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      <Link to="/" className="flex items-center gap-2 lg:hidden flex-shrink-0">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#FF8C00,#FFB347)' }}
        >
          <GraduationCap size={14} color="#000" />
        </div>
        <span
          className="font-bold text-sm"
          style={{
            background: 'linear-gradient(135deg,#FF8C00,#FFB347)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          APAS
        </span>
      </Link>

      {/* Page search bar — center area */}
      <div className="flex-1 max-w-md hidden sm:flex relative ml-2">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
        <input
          placeholder="Search pages, students, reports..."
          className="w-full pl-8 pr-4 py-1.5 rounded-xl text-xs text-white/70 placeholder-white/25 outline-none transition-all"
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
          onFocus={e => {
            e.target.style.borderColor = 'rgba(255,140,0,0.4)'
            e.target.style.background = 'rgba(255,255,255,0.07)'
          }}
          onBlur={e => {
            e.target.style.borderColor = 'rgba(255,255,255,0.08)'
            e.target.style.background = 'rgba(255,255,255,0.05)'
          }}
        />
      </div>

      {/* Right: notification + user */}
      <div className="flex items-center gap-2 ml-auto">
        {/* Notification bell */}
        <button
          className="relative p-1.5 rounded-lg text-white/40 hover:text-white/80 hover:bg-white/5 transition-all"
        >
          <Bell size={16} />
          <span
            className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full"
            style={{ background: '#FF8C00' }}
          />
        </button>

        {/* Separator */}
        <div className="hidden sm:block w-px h-5 bg-white/10" />

        {/* User avatar */}
        <div className="hidden sm:flex items-center gap-2 pl-1 cursor-pointer group">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-black flex-shrink-0 transition-transform group-hover:scale-105"
            style={{ background: 'linear-gradient(135deg,#FF8C00,#FFB347)' }}
          >
            A
          </div>
          <div className="hidden md:block">
            <p className="text-xs font-semibold text-white/80 leading-tight">Admin</p>
            <p className="text-[10px] text-white/35 leading-tight">Student</p>
          </div>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="absolute top-14 left-0 right-0 flex flex-col lg:hidden z-50 overflow-y-auto max-h-[80vh]"
            style={{
              background: 'rgba(14,14,14,0.99)',
              borderBottom: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            {/* Search inside mobile menu */}
            <div className="px-4 pt-3 pb-2">
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
                <input
                  placeholder="Search..."
                  className="w-full pl-8 pr-4 py-2 rounded-xl text-xs text-white placeholder-white/25 outline-none"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1 px-3 pb-3">
              {allMenuItems.map(link => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-center
                     ${isActive
                      ? 'text-[#FF8C00] bg-[#FF8C00]/10'
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </div>

            <div className="flex gap-2 px-3 py-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 py-2 text-center rounded-xl text-sm font-medium text-white/70 border border-white/10 hover:bg-white/5"
              >
                Login
              </Link>
              <Link
                to="/signup"
                onClick={() => setMobileOpen(false)}
                className="flex-1 py-2 text-center rounded-xl text-sm font-semibold text-black"
                style={{ background: 'linear-gradient(135deg,#FF8C00,#FFB347)' }}
              >
                Sign Up
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Home, LayoutDashboard, ClipboardCheck, FileText, BarChart3,
  FlaskConical, Briefcase, FileSpreadsheet, HelpCircle, Users, User,
  Brain, AlertTriangle, Lightbulb, Settings, ChevronLeft, GraduationCap
} from 'lucide-react'

const menuGroups = [
  {
    label: 'Main',
    items: [
      { to: '/',           icon: Home,           label: 'Home' },
      { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
    ],
  },
  {
    label: 'Academic',
    items: [
      { to: '/attendance', icon: ClipboardCheck, label: 'Attendance' },
      { to: '/marks',      icon: FileText,       label: 'Marks' },
      { to: '/performance',icon: BarChart3,       label: 'Performance' },
      { to: '/labs',       icon: FlaskConical,   label: 'Labs' },
      { to: '/placement',  icon: Briefcase,      label: 'Placement' },
    ],
  },
  {
    label: 'AI & Insights',
    items: [
      { to: '/predictions',    icon: Brain,         label: 'Predictions' },
      { to: '/weak-subjects',  icon: AlertTriangle, label: 'Weak Subjects' },
      { to: '/recommendations',icon: Lightbulb,     label: 'Recommendations' },
    ],
  },
  {
    label: 'Manage',
    items: [
      { to: '/students', icon: Users,          label: 'Students' },
      { to: '/student-profile', icon: User,     label: 'Student Profile' },
      { to: '/reports',  icon: FileSpreadsheet,label: 'Reports' },
      { to: '/help',     icon: HelpCircle,     label: 'Help' },
      { to: '/settings', icon: Settings,       label: 'Settings' },
    ],
  },
]

export default function Sidebar({ collapsed, onToggle }) {
  const w = collapsed ? 64 : 220

  return (
    <aside
      className="hidden lg:flex flex-col flex-shrink-0 h-screen overflow-hidden transition-all duration-300 z-40 relative"
      style={{
        width: w,
        background: 'rgba(14,14,14,0.98)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* Brand */}
      <div
        className="flex items-center h-14 px-3 flex-shrink-0 border-b"
        style={{ borderColor: 'rgba(255,255,255,0.06)' }}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg,#FF8C00,#FFB347)' }}
        >
          <GraduationCap size={16} color="#000" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              className="ml-2.5 font-bold text-base overflow-hidden whitespace-nowrap"
              style={{
                background: 'linear-gradient(135deg,#FF8C00,#FFB347)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              APAS
            </motion.span>
          )}
        </AnimatePresence>

        {/* Collapse toggle */}
        <button
          onClick={onToggle}
          className="ml-auto p-1 rounded-lg text-white/30 hover:text-white/70 hover:bg-white/5 transition-all flex-shrink-0"
        >
          <motion.div animate={{ rotate: collapsed ? 180 : 0 }} transition={{ duration: 0.3 }}>
            <ChevronLeft size={15} />
          </motion.div>
        </button>
      </div>

      {/* Nav groups */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2 space-y-4">
        {menuGroups.map((group) => (
          <div key={group.label}>
            {/* Group label */}
            {!collapsed && (
              <p className="px-2 mb-1 text-[10px] font-semibold uppercase tracking-widest text-white/25">
                {group.label}
              </p>
            )}
            {collapsed && (
              <div className="w-full h-px bg-white/10 my-2" />
            )}
            <div className="space-y-0.5">
              {group.items.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  title={collapsed ? label : undefined}
                  className={({ isActive }) =>
                    `flex items-center rounded-xl text-sm font-medium transition-all duration-200 group relative
                     ${collapsed ? 'justify-center px-0 py-2.5 mx-0' : 'gap-2.5 px-3 py-2 mx-0'}
                     ${isActive
                      ? 'text-[#FF8C00] bg-[#FF8C00]/12'
                      : 'text-white/45 hover:text-white/90 hover:bg-white/5'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        size={16}
                        className={`flex-shrink-0 transition-colors ${isActive ? 'text-[#FF8C00]' : 'text-white/35 group-hover:text-white/65'}`}
                      />
                      {!collapsed && (
                        <span className="truncate leading-none">{label}</span>
                      )}
                      {/* Active indicator */}
                      {isActive && (
                        <span
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full"
                          style={{ background: '#FF8C00' }}
                        />
                      )}
                      {/* Tooltip for collapsed mode */}
                      {collapsed && (
                        <span
                          className="absolute left-full ml-2 px-2 py-1 rounded-lg text-xs font-medium text-white whitespace-nowrap
                                     opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 z-50"
                          style={{
                            background: '#1E1E1E',
                            border: '1px solid rgba(255,255,255,0.1)',
                            boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
                          }}
                        >
                          {label}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* User section */}
      <div
        className="flex-shrink-0 border-t p-2"
        style={{ borderColor: 'rgba(255,255,255,0.06)' }}
      >
        <div
          className={`flex items-center rounded-xl p-2 gap-2 hover:bg-white/5 transition-all cursor-pointer ${collapsed ? 'justify-center' : ''}`}
        >
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-black flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#FF8C00,#FFB347)' }}
          >
            A
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white/80 truncate leading-tight">Admin User</p>
              <p className="text-[10px] text-white/35 truncate leading-tight">admin@apas.edu</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}

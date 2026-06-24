import { useState } from 'react'
import { motion } from 'framer-motion'
import { Settings as SettingsIcon, User, Bell, Shield, Info, Moon, Sun } from 'lucide-react'

const DEPTS = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT']

export default function Settings() {
  const [profile, setProfile] = useState({ name: 'Arjun Kumar', email: 'arjun.kumar@college.edu', student_id: '21CS001', department: 'CSE', phone: '9876543210' })
  const [notifications, setNotifications] = useState({ email: true, marks: true, attendance: true, predictions: false })
  const [darkMode] = useState(true)
  const [saved, setSaved] = useState(false)

  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000) }

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <SettingsIcon size={22} className="text-[#FF8C00]" /> Settings
        </h1>
        <p className="text-white/50 text-sm mt-1">Manage your profile, notifications, and preferences</p>
      </div>

      {saved && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="px-4 py-3 rounded-xl text-sm font-medium text-emerald-400"
          style={{ background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.2)' }}>
          ✓ Settings saved successfully
        </motion.div>
      )}

      {/* Profile Section */}
      <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="flex items-center gap-2 mb-5">
          <User size={16} className="text-[#FF8C00]" />
          <h3 className="text-sm font-semibold text-white">Profile Information</h3>
        </div>
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-black"
            style={{ background: 'linear-gradient(135deg,#FF8C00,#FFB347)' }}>
            {profile.name.charAt(0)}
          </div>
          <div>
            <p className="text-base font-semibold text-white">{profile.name}</p>
            <p className="text-sm text-white/50">{profile.student_id} · {profile.department}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[['Full Name', 'name'], ['Email', 'email'], ['Student ID', 'student_id'], ['Phone', 'phone']].map(([label, key]) => (
            <div key={key}>
              <label className="text-xs font-medium text-white/50 block mb-1">{label}</label>
              <input value={profile[key]} onChange={e => setProfile(p => ({ ...p, [key]: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl text-sm text-white outline-none"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
            </div>
          ))}
          <div>
            <label className="text-xs font-medium text-white/50 block mb-1">Department</label>
            <select value={profile.department} onChange={e => setProfile(p => ({ ...p, department: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl text-sm text-white outline-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
              {DEPTS.map(d => <option key={d} value={d} style={{ background: '#161616' }}>{d}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="flex items-center gap-2 mb-5">
          <Bell size={16} className="text-[#FF8C00]" />
          <h3 className="text-sm font-semibold text-white">Notification Preferences</h3>
        </div>
        {[
          { key: 'email', label: 'Email Notifications', desc: 'Receive updates via email' },
          { key: 'marks', label: 'Marks Updates', desc: 'Get notified when marks are uploaded' },
          { key: 'attendance', label: 'Attendance Alerts', desc: 'Get alerts for low attendance' },
          { key: 'predictions', label: 'AI Predictions', desc: 'Receive risk prediction notifications' },
        ].map(({ key, label, desc }) => (
          <div key={key} className="flex items-center justify-between py-3 border-b last:border-0" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
            <div>
              <p className="text-sm font-medium text-white">{label}</p>
              <p className="text-xs text-white/40">{desc}</p>
            </div>
            <button onClick={() => setNotifications(n => ({ ...n, [key]: !n[key] }))}
              className="w-10 h-6 rounded-full transition-all relative flex-shrink-0"
              style={{ background: notifications[key] ? 'linear-gradient(135deg,#FF8C00,#FFB347)' : 'rgba(255,255,255,0.1)' }}>
              <div className="absolute top-1 w-4 h-4 rounded-full bg-white transition-all"
                style={{ left: notifications[key] ? '22px' : '2px' }} />
            </button>
          </div>
        ))}
      </div>

      {/* Security */}
      <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="flex items-center gap-2 mb-5">
          <Shield size={16} className="text-[#FF8C00]" />
          <h3 className="text-sm font-semibold text-white">Security</h3>
        </div>
        <div className="flex flex-col gap-3">
          {['Current Password', 'New Password', 'Confirm New Password'].map(ph => (
            <input key={ph} type="password" placeholder={ph}
              className="w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-white/30 outline-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
          ))}
          <button onClick={() => alert('Password updated!')} className="py-2.5 rounded-xl text-sm font-semibold text-black w-full"
            style={{ background: 'linear-gradient(135deg,#FF8C00,#FFB347)' }}>
            Update Password
          </button>
        </div>
      </div>

      {/* About */}
      <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="flex items-center gap-2 mb-3">
          <Info size={16} className="text-[#FF8C00]" />
          <h3 className="text-sm font-semibold text-white">About APAS</h3>
        </div>
        <div className="grid grid-cols-2 gap-y-2 text-sm">
          {[['Version', 'v1.0.0'], ['Build', '2024.06.14'], ['License', 'Educational'], ['AI Model', 'APAS-ML v2.1']].map(([k, v]) => (
            <div key={k} className="flex gap-2">
              <span className="text-white/40 w-28">{k}:</span>
              <span className="text-white/70 font-medium">{v}</span>
            </div>
          ))}
        </div>
      </div>

      <button onClick={save} className="py-3 rounded-xl text-sm font-semibold text-black"
        style={{ background: 'linear-gradient(135deg,#FF8C00,#FFB347)' }}>
        Save All Settings
      </button>
    </div>
  )
}

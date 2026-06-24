import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import {
  TrendingUp, TrendingDown, BookOpen, Users, Clock, FlaskConical,
  Briefcase, ShieldAlert, Brain, Lightbulb, Target, ChevronRight
} from 'lucide-react'

const COLORS = {
  primary: '#FF8C00', secondary: '#FFB347', cream: '#EDE9DD',
  beige: '#DCC9A9', green: '#22c55e', red: '#ef4444',
  yellow: '#eab308', purple: '#a855f7', blue: '#3b82f6',
}

const subjectData = [
  { subject: 'Maths', marks: 85 }, { subject: 'Physics', marks: 72 },
  { subject: 'DSA', marks: 91 },   { subject: 'DBMS', marks: 78 },
  { subject: 'OS', marks: 68 },    { subject: 'ML', marks: 63 },
]

const gradeData = [
  { name: 'A', value: 35, color: '#22c55e' }, { name: 'B', value: 30, color: '#FF8C00' },
  { name: 'C', value: 20, color: '#FFB347' }, { name: 'D', value: 10, color: '#eab308' },
  { name: 'F', value: 5,  color: '#ef4444' },
]

const semesterData = [
  { sem: 'S1', cgpa: 7.8 }, { sem: 'S2', cgpa: 8.0 }, { sem: 'S3', cgpa: 7.5 },
  { sem: 'S4', cgpa: 8.2 }, { sem: 'S5', cgpa: 8.5 }, { sem: 'S6', cgpa: 8.8 },
]

const attendanceData = [
  { month: 'Jan', attendance: 88 }, { month: 'Feb', attendance: 82 },
  { month: 'Mar', attendance: 90 }, { month: 'Apr', attendance: 85 },
  { month: 'May', attendance: 78 }, { month: 'Jun', attendance: 92 },
]

const recentActivity = [
  { id: 1, action: 'Internal Marks Updated',     subject: 'Data Structures', time: '2h ago',  type: 'marks' },
  { id: 2, action: 'Attendance Recorded',         subject: 'Database Systems', time: '4h ago', type: 'attendance' },
  { id: 3, action: 'Lab Report Submitted',        subject: 'OS Lab',           time: '6h ago', type: 'lab' },
  { id: 4, action: 'Placement Test Completed',    subject: 'Aptitude Round',   time: '1d ago', type: 'placement' },
  { id: 5, action: 'Semester Results Published',  subject: 'Semester 5',       time: '2d ago', type: 'results' },
]

const topPerformers = [
  { rank: 1, name: 'Ananya Sharma', dept: 'CSE', cgpa: 9.8 },
  { rank: 2, name: 'Rahul Verma',   dept: 'ECE', cgpa: 9.6 },
  { rank: 3, name: 'Priya Patel',   dept: 'IT',  cgpa: 9.5 },
  { rank: 4, name: 'Vikram Singh',  dept: 'CSE', cgpa: 9.4 },
  { rank: 5, name: 'Sneha Reddy',   dept: 'EEE', cgpa: 9.3 },
]

const aiInsights = [
  { icon: Lightbulb, title: 'Improve Physics', desc: 'Scores dropped 12% over 2 months. Join peer study group on Tuesdays.', priority: 'High' },
  { icon: Target,    title: 'Attendance Goal', desc: 'Maintained 85%+ attendance this month. Keep it up!', priority: 'Low' },
  { icon: Brain,     title: 'Placement Prep',  desc: 'Coding score 82%. Solve 2 more daily to reach top 10%.', priority: 'Medium' },
]

function useAnimatedCounter(end, duration = 1400) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let start = 0
    const step = end / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= end) { setCount(end); clearInterval(timer) }
      else setCount(Math.floor(start * 10) / 10)
    }, 16)
    return () => clearInterval(timer)
  }, [end, duration])
  return count
}

const summaryCards = [
  { icon: BookOpen,    title: 'Internal Marks', value: 78,    suffix: '%',  trend: 'up',   trendValue: '+5.2%', color: COLORS.primary },
  { icon: Clock,       title: 'Attendance',     value: 85,    suffix: '%',  trend: 'up',   trendValue: '+2.1%', color: COLORS.green },
  { icon: TrendingUp,  title: 'Semester CGPA',  value: 8.2,   suffix: '',   trend: 'up',   trendValue: '+0.3',  color: COLORS.blue },
  { icon: FlaskConical,title: 'Lab Score',       value: 82,    suffix: '%',  trend: 'up',   trendValue: '+4.8%', color: COLORS.purple },
  { icon: Briefcase,   title: 'Placement Score', value: 74,    suffix: '/100',trend: 'up',  trendValue: '+8',    color: COLORS.secondary },
  { icon: ShieldAlert, title: 'Risk Level',      value: null,  label: 'Low', trend: 'up',   trendValue: 'Safe',  color: COLORS.green },
]

function SummaryCard({ icon: Icon, title, value, suffix, label, trend, trendValue, color, delay }) {
  const animated = useAnimatedCounter(typeof value === 'number' ? value : 0)
  const isUp = trend === 'up'
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      whileHover={{ y: -3 }}
      className="rounded-2xl p-5 flex flex-col gap-3"
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 2px 16px rgba(0,0,0,0.25)',
      }}
    >
      <div className="flex items-center justify-between">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: `${color}18` }}>
          <Icon size={18} style={{ color }} />
        </div>
        <span className={`text-xs font-medium flex items-center gap-0.5 ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
          {isUp ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
          {trendValue}
        </span>
      </div>
      <div>
        <p className="text-[11px] text-white/45 mb-0.5 font-medium uppercase tracking-wide">{title}</p>
        <p className="text-2xl font-bold text-white leading-none">
          {label ?? (Number.isInteger(value) ? Math.floor(animated) : animated.toFixed(1))}
          {suffix && <span className="text-sm text-white/40 ml-1 font-normal">{suffix}</span>}
        </p>
      </div>
      <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
        <motion.div className="h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${typeof value === 'number' ? Math.min(value, 100) : 75}%` }}
          transition={{ duration: 1.2, delay: delay + 0.3 }}
          style={{ background: color }} />
      </div>
    </motion.div>
  )
}

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl px-3 py-2 text-sm shadow-xl"
      style={{ background: '#161616', border: '1px solid rgba(255,255,255,0.1)' }}>
      <p className="text-white/60 mb-1 text-xs">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || '#FF8C00' }}>{p.name}: <strong>{p.value}</strong></p>
      ))}
    </div>
  )
}

const dotColors = {
  marks: '#FF8C00', attendance: '#22c55e', lab: '#a855f7',
  placement: '#3b82f6', results: '#FFB347',
}

import { analyticsAPI } from '../services/api'

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null)
  const [performers, setPerformers] = useState([])

  useEffect(() => {
    async function loadData() {
      try {
        const dRes = await analyticsAPI.getDashboard()
        if (dRes.success) {
          setDashboardData(dRes.data)
        }
        const rRes = await analyticsAPI.getRankings()
        if (rRes.success) {
          setPerformers(rRes.data)
        }
      } catch (err) {
        console.error('Failed to fetch dashboard data', err)
      }
    }
    loadData()
  }, [])

  const activeSummaryCards = [
    { icon: BookOpen,    title: 'Internal Marks', value: dashboardData ? dashboardData.summary.avg_internal_marks : 78,    suffix: '%',  trend: 'up',   trendValue: '+5.2%', color: COLORS.primary },
    { icon: Clock,       title: 'Attendance',     value: dashboardData ? dashboardData.summary.avg_attendance : 85,    suffix: '%',  trend: 'up',   trendValue: '+2.1%', color: COLORS.green },
    { icon: TrendingUp,  title: 'Semester CGPA',  value: dashboardData ? dashboardData.summary.avg_cgpa : 8.2,   suffix: '',   trend: 'up',   trendValue: '+0.3',  color: COLORS.blue },
    { icon: FlaskConical,title: 'Lab Score',       value: dashboardData ? dashboardData.summary.avg_lab_performance : 82,    suffix: '%',  trend: 'up',   trendValue: '+4.8%', color: COLORS.purple },
    { icon: Briefcase,   title: 'Total Students', value: dashboardData ? dashboardData.summary.total_students : 100, suffix: '', trend: 'up',  trendValue: '+5',    color: COLORS.secondary },
    { icon: ShieldAlert, title: 'Risk Level',      value: null,  label: dashboardData ? dashboardData.summary.risk_level : 'Low', trend: 'up',   trendValue: 'Safe',  color: COLORS.green },
  ]

  const activeSubjectData = dashboardData ? dashboardData.subject_performance.map(s => ({ subject: s.subject, marks: s.avg })) : subjectData
  const activeGradeData = dashboardData ? dashboardData.grade_distribution.map((g, idx) => ({
    name: g.grade,
    value: g.count,
    color: [COLORS.green, COLORS.primary, COLORS.secondary, COLORS.yellow, COLORS.red][idx % 5]
  })) : gradeData

  const activeSemesterData = dashboardData ? dashboardData.semester_trends.map(s => ({ sem: s.semester, cgpa: s.cgpa })) : semesterData
  const activeAttendanceData = dashboardData ? dashboardData.attendance_trend.map(a => ({ month: a.month, attendance: a.percentage })) : attendanceData

  return (
    <div className="flex flex-col gap-6">

      {/* ── Header ── */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-white/45 text-sm mt-0.5">Welcome back — here's your academic overview.</p>
      </div>

      {/* ── Summary Cards ── 2 cols mobile → 3 tablet → 6 desktop */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
        {activeSummaryCards.map((c, i) => (
          <SummaryCard key={i} {...c} delay={i * 0.06} />
        ))}
      </div>

      {/* ── Charts 2×2 ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Bar: Subject Performance */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="rounded-2xl p-5"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-sm font-semibold text-white mb-4">Subject-wise Performance</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={activeSubjectData} margin={{ top: 0, right: 0, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="marks" name="Marks" radius={[5, 5, 0, 0]}>
                {activeSubjectData.map((e, i) => (
                  <Cell key={i} fill={e.marks >= 80 ? COLORS.green : e.marks >= 65 ? COLORS.primary : COLORS.red} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pie: Grade Distribution */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="rounded-2xl p-5"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-sm font-semibold text-white mb-4">Grade Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={activeGradeData} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                paddingAngle={3} dataKey="value">
                {activeGradeData.map((e, i) => <Cell key={i} fill={e.color} stroke="none" />)}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
              <Legend iconType="circle" iconSize={8}
                formatter={v => <span style={{ color: '#9ca3af', fontSize: 11 }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Line: CGPA Trend */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="rounded-2xl p-5"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-sm font-semibold text-white mb-4">Semester CGPA Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={activeSemesterData} margin={{ top: 0, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="sem" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} domain={[5, 10]} />
              <Tooltip content={<ChartTooltip />} />
              <Line type="monotone" dataKey="cgpa" name="CGPA" stroke={COLORS.primary} strokeWidth={2.5}
                dot={{ fill: COLORS.primary, r: 4, strokeWidth: 0 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Area: Attendance Trend */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="rounded-2xl p-5"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-sm font-semibold text-white mb-4">Attendance Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={activeAttendanceData} margin={{ top: 0, right: 8, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="attGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={COLORS.green} stopOpacity={0.25} />
                  <stop offset="95%" stopColor={COLORS.green} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} domain={[50, 100]} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="attendance" name="Attendance %" stroke={COLORS.green}
                strokeWidth={2} fill="url(#attGrad)" dot={false} activeDot={{ r: 5, fill: COLORS.green }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* ── Bottom 3-col: Activity | Rankings | AI Insights ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

        {/* Recent Activity */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="rounded-2xl p-5"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-sm font-semibold text-white mb-4">Recent Activity</h3>
          <div className="flex flex-col gap-2">
            {recentActivity.map(item => (
              <div key={item.id}
                className="flex items-start gap-3 p-3 rounded-xl transition-colors hover:bg-white/5">
                <span className="w-2 h-2 mt-1.5 rounded-full flex-shrink-0"
                  style={{ background: dotColors[item.type] ?? '#FF8C00' }} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-white/85 truncate">{item.action}</p>
                  <p className="text-[11px] text-white/40">{item.subject}</p>
                </div>
                <span className="text-[11px] text-white/35 whitespace-nowrap ml-2">{item.time}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Top Performers */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="rounded-2xl p-5"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-sm font-semibold text-white mb-4">Top Performers</h3>
          <div className="flex flex-col gap-1">
            {(performers.length > 0 ? performers.slice(0, 5) : topPerformers).map((s, idx) => (
              <div key={s.id || idx}
                className="flex items-center gap-3 px-2 py-2.5 rounded-xl hover:bg-white/5 transition-colors">
                <span
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                  style={idx < 3
                    ? { background: 'rgba(255,140,0,0.15)', color: '#FF8C00' }
                    : { background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.45)' }}>
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-white/85 truncate">{s.name}</p>
                  <p className="text-[11px] text-white/40">{s.department || s.dept}</p>
                </div>
                <span className="text-sm font-bold" style={{ color: '#FF8C00' }}>{s.cgpa}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* AI Insights */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="rounded-2xl p-5"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="flex items-center gap-2 mb-4">
            <Brain size={16} className="text-[#FF8C00]" />
            <h3 className="text-sm font-semibold text-white">AI Insights</h3>
          </div>
          <div className="flex flex-col gap-2.5">
            {aiInsights.map((insight, i) => (
              <motion.div key={i} whileHover={{ x: 3 }}
                className="p-3.5 rounded-xl cursor-pointer transition-colors"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="flex items-center gap-2 mb-1.5">
                  <insight.icon size={13} className="text-[#FFB347] flex-shrink-0" />
                  <span className="text-xs font-semibold text-white truncate">{insight.title}</span>
                  <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded-full font-medium flex-shrink-0
                    ${insight.priority === 'High' ? 'bg-red-500/15 text-red-400'
                    : insight.priority === 'Medium' ? 'bg-yellow-500/15 text-yellow-400'
                    : 'bg-green-500/15 text-green-400'}`}>
                    {insight.priority}
                  </span>
                </div>
                <p className="text-[11px] text-white/50 leading-relaxed">{insight.desc}</p>
                <div className="flex items-center gap-1 mt-2 text-[#FF8C00] text-[11px] font-medium">
                  View details <ChevronRight size={11} />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

      </div>
    </div>
  )
}

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Brain, Shield, AlertTriangle } from 'lucide-react'
import { predictionsAPI } from '../services/api'
import StatCard from '../components/ui/StatCard'
import PieChartWidget from '../components/charts/PieChartWidget'
import BarChartWidget from '../components/charts/BarChartWidget'
import Badge from '../components/ui/Badge'

const initialStudents = [
  { name: 'Rahul Sharma', id: '21CS012', dept: 'CSE', risk: 'High', confidence: 92, attendance: 58, internal: 35, cgpa: 5.2, factors: ['Attendance 58% (below 75%)', 'Internal avg 35 (below 40)'] },
  { name: 'Priya Nair', id: '21ECE045', dept: 'ECE', risk: 'High', confidence: 88, attendance: 62, internal: 38, cgpa: 5.8, factors: ['Attendance 62% (low)'] },
  { name: 'Naveen Kumar', id: '22IT021', dept: 'IT', risk: 'Medium', confidence: 74, attendance: 70, internal: 45, cgpa: 6.4, factors: ['Attendance 70%'] },
  { name: 'Vikram Patel', id: '21MECH008', dept: 'MECH', risk: 'Medium', confidence: 71, attendance: 72, internal: 48, cgpa: 6.8, factors: ['Attendance 72%'] },
  { name: 'Arjun Kumar', id: '21CS001', dept: 'CSE', risk: 'Low', confidence: 96, attendance: 92, internal: 82, cgpa: 9.1, factors: [] },
]

const initialDistribution = [
  { name: 'Low Risk', count: 35 },
  { name: 'Medium Risk', count: 12 },
  { name: 'High Risk', count: 5 }
]

const riskColors = { Low: '#4ade80', Medium: '#fbbf24', High: '#ef4444' }
const riskVariant = { Low: 'success', Medium: 'warning', High: 'danger' }

const factorData = [
  { factor: 'Low Attendance', count: 18 }, { factor: 'Low Internal', count: 14 },
  { factor: 'Low CGPA', count: 12 }, { factor: 'Lab Deficit', count: 8 }, { factor: 'Multiple Fails', count: 6 }
]

export default function Predictions() {
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(false)
  
  const [students, setStudents] = useState(initialStudents)
  const [distribution, setDistribution] = useState(initialDistribution)

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await predictionsAPI.getRiskOverview()
      if (res.success && res.data) {
        if (res.data.distribution) {
          setDistribution(res.data.distribution.map(d => ({
            name: `${d.risk} Risk`,
            count: d.count
          })))
        }
        if (res.data.students) {
          setStudents(res.data.students.map(s => ({
            name: s.name,
            id: s.student_id,
            dept: s.department,
            risk: s.risk_level,
            confidence: s.confidence,
            attendance: s.attendance,
            internal: s.internal_avg,
            cgpa: s.cgpa || 7.5,
            factors: s.attendance < 75 ? [`Attendance ${s.attendance}% is below 75%`] : []
          })))
        }
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const filtered = filter === 'All' ? students : students.filter(s => s.risk === filter)

  const lowCount = students.filter(s => s.risk === 'Low').length
  const medCount = students.filter(s => s.risk === 'Medium').length
  const highCount = students.filter(s => s.risk === 'High').length

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <Brain className="text-[#FF8C00]" /> AI Risk Predictions
        </h1>
        <p className="text-white/50 text-sm mt-1">AI-driven predictive analysis for cohort academic failure risk</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total At-Risk" value={medCount + highCount} icon={AlertTriangle} color="#f87171" subtitle="Requires attention" />
        <StatCard title="High Risk Students" value={highCount} icon={AlertTriangle} color="#ef4444" subtitle="Critical priority" />
        <StatCard title="Medium Risk Students" value={medCount} icon={AlertTriangle} color="#fbbf24" subtitle="Moderate priority" />
        <StatCard title="Safe / Low Risk" value={lowCount} icon={Shield} color="#4ade80" subtitle="On track" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-base font-semibold text-white mb-4">Risk Distribution Overview</h3>
          <PieChartWidget data={distribution.map((d, i) => ({
            name: d.name,
            value: d.count,
            color: d.name.includes('Low') ? riskColors.Low : d.name.includes('Medium') ? riskColors.Medium : riskColors.High
          }))} height={220} />
        </div>
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-base font-semibold text-white mb-4">Primary Risk Factors</h3>
          <BarChartWidget data={factorData} dataKey="count" xAxisKey="factor" color="#FF8C00" height={220} />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {['All', 'High', 'Medium', 'Low'].map(r => (
          <button key={r} onClick={() => setFilter(r)}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all"
            style={filter === r
              ? { background: 'linear-gradient(135deg,#FF8C00,#FFB347)', color: '#000', borderColor: 'transparent' }
              : { background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)', borderColor: 'rgba(255,255,255,0.1)' }}>
            {r} {r !== 'All' ? 'Risk' : ''}
          </button>
        ))}
      </div>

      {/* Student List */}
      <div className="flex flex-col gap-4">
        {filtered.map((s, idx) => (
          <motion.div key={s.id || idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}
            className="rounded-2xl p-5 border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all hover:bg-white/[0.02]"
            style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'rgba(255,255,255,0.06)' }}>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold text-white">{s.name}</h4>
                <span className="text-[10px] font-mono text-white/40">{s.id} · {s.dept}</span>
                <Badge variant={riskVariant[s.risk]}>{s.risk} Risk</Badge>
              </div>
              <p className="text-xs text-white/50 mt-1">
                Attendance: <strong className="text-white">{s.attendance}%</strong> · Internal Score: <strong className="text-white">{s.internal}%</strong> · CGPA: <strong className="text-white">{s.cgpa}</strong>
              </p>
              {s.factors.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {s.factors.map((f, i) => (
                    <span key={i} className="text-[9px] px-2 py-0.5 rounded-md bg-red-500/10 text-red-400 border border-red-500/10">{f}</span>
                  ))}
                </div>
              )}
            </div>
            <div className="text-right flex-shrink-0 self-end sm:self-center">
              <p className="text-[10px] text-white/40">AI Diagnosis Confidence</p>
              <p className="text-lg font-mono font-bold text-white mt-0.5">{s.confidence}%</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

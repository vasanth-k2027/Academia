import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Brain, AlertTriangle, TrendingDown } from 'lucide-react'
import { analyticsAPI, predictionsAPI } from '../services/api'
import StatCard from '../components/ui/StatCard'
import BarChartWidget from '../components/charts/BarChartWidget'
import Badge from '../components/ui/Badge'

const initialWeakSubjects = [
  { subject: 'Machine Learning', avg: 52, failRate: 28, students: 80, risk: 'High',
    suggestions: ['Extra lab sessions', 'Python programming workshops', 'Weekly doubt clearing'] },
  { subject: 'Operating Systems', avg: 58, failRate: 22, students: 80, risk: 'Medium',
    suggestions: ['Process scheduling practice', 'Memory management exercises', 'Lab assignments'] },
  { subject: 'Signals & Systems', avg: 55, failRate: 25, students: 45, risk: 'High',
    suggestions: ['Signal processing tutorials', 'MATLAB workshops', 'More examples in class'] },
  { subject: 'Fluid Mechanics', avg: 61, failRate: 18, students: 30, risk: 'Medium',
    suggestions: ['Lab demonstrations', 'Numerical problem solving'] },
]

const initialAtRiskStudents = [
  { name: 'Rahul Sharma', id: '21CS012', dept: 'CSE', weakCount: 3, risk: 'High' },
  { name: 'Priya Nair', id: '21ECE045', dept: 'ECE', weakCount: 2, risk: 'Medium' },
  { name: 'Naveen Kumar', id: '22IT021', dept: 'IT', weakCount: 4, risk: 'High' },
]

export default function WeakSubjects() {
  const [expanded, setExpanded] = useState(null)
  const [loading, setLoading] = useState(false)

  const [weakSubjects, setWeakSubjects] = useState(initialWeakSubjects)
  const [atRiskStudents, setAtRiskStudents] = useState(initialAtRiskStudents)

  const loadData = async () => {
    setLoading(true)
    try {
      const wRes = await analyticsAPI.getWeakSubjects()
      if (wRes.success && wRes.data.length > 0) {
        setWeakSubjects(wRes.data.map(w => ({
          subject: w.subject,
          avg: w.avg_marks,
          failRate: w.fail_rate,
          students: w.total_students,
          risk: w.risk,
          suggestions: w.risk === 'High'
            ? ['Additional remedial classes', 'Peer learning group studies', 'Consult course coordinator']
            : ['More solved examples', 'Practical lab exercise revisions']
        })))
      }

      const rRes = await predictionsAPI.getRiskOverview()
      if (rRes.success && rRes.data.students) {
        setAtRiskStudents(rRes.data.students
          .filter(s => s.risk_level !== 'Low')
          .map(s => ({
            name: s.name,
            id: s.student_id,
            dept: s.department,
            weakCount: s.attendance < 75 ? 3 : 2,
            risk: s.risk_level
          }))
        )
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

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <Brain size={24} className="text-[#FF8C00]" /> AI-Powered Weak Subject Detection
        </h1>
        <p className="text-white/50 text-sm mt-1">AI identifies subjects needing attention and provides improvement strategies</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Weak Subjects Identified" value={weakSubjects.length} icon={AlertTriangle} color="#f87171" />
        <StatCard title="Highest Failure Rate" value={`${Math.max(...weakSubjects.map(s=>s.failRate))}%`} icon={TrendingDown} color="#ef4444" />
        <StatCard title="Avg Failure Rate" value={`${Math.round(weakSubjects.reduce((a,b)=>a+b.failRate,0)/weakSubjects.length)}%`} icon={TrendingDown} color="#fbbf24" />
        <StatCard title="Students Needing Support" value={atRiskStudents.length} icon={AlertTriangle} color="#60a5fa" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-base font-semibold text-white mb-4">Subject-wise Average Marks</h3>
          <BarChartWidget data={weakSubjects.map(s=>({ subject: s.subject.split(' ')[0], avg: s.avg }))} dataKey="avg" xAxisKey="subject" color="#f87171" height={220} />
        </div>
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-base font-semibold text-white mb-4">Subject-wise Failure Rates</h3>
          <BarChartWidget data={weakSubjects.map(s=>({ subject: s.subject.split(' ')[0], failRate: s.failRate }))} dataKey="failRate" xAxisKey="subject" color="#ef4444" height={220} />
        </div>
      </div>

      {/* Weak Subjects Accordion */}
      <div className="rounded-2xl p-5 flex flex-col gap-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <h3 className="text-base font-semibold text-white mb-2">Detailed Analysis & Recommendations</h3>
        <div className="flex flex-col gap-3">
          {weakSubjects.map((s, idx) => (
            <div key={idx} className="rounded-xl border" style={{ borderColor: 'rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
              <div onClick={() => setExpanded(expanded === idx ? null : idx)}
                className="flex items-center justify-between p-4 cursor-pointer">
                <div>
                  <h4 className="text-sm font-semibold text-white">{s.subject}</h4>
                  <p className="text-xs text-white/50 mt-0.5">Average: {s.avg}% · Failure Rate: {s.failRate}%</p>
                </div>
                <Badge variant={s.risk === 'High' ? 'danger' : 'warning'}>{s.risk} Action Required</Badge>
              </div>
              {expanded === idx && (
                <div className="p-4 border-t border-white/5 flex flex-col gap-3">
                  <div>
                    <h5 className="text-xs font-semibold text-white/70 mb-2">Improvement Action Items</h5>
                    <ul className="list-disc list-inside text-xs text-white/60 space-y-1">
                      {s.suggestions.map((sug, i) => (
                        <li key={i}>{sug}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

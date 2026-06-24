import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Briefcase, Code, Brain, MessageSquare, Wrench, TrendingUp, Building, Search, X } from 'lucide-react'
import { predictionsAPI, studentsAPI } from '../services/api'
import { useToast } from '../context/ToastContext'
import StatCard from '../components/ui/StatCard'
import ProgressCircle from '../components/ui/ProgressCircle'
import BarChartWidget from '../components/charts/BarChartWidget'
import Badge from '../components/ui/Badge'

const initialSkills = [
  { label: 'Coding', score: 72, icon: Code, color: '#FF8C00', tip: 'Practice DSA daily on LeetCode' },
  { label: 'Aptitude', score: 68, icon: Brain, color: '#FFB347', tip: 'Solve quantitative aptitude sets' },
  { label: 'Communication', score: 80, icon: MessageSquare, color: '#4ade80', tip: 'Join debate/communication clubs' },
  { label: 'Technical', score: 65, icon: Wrench, color: '#60a5fa', tip: 'Work on real-world projects' },
]

const initialReadinessData = [
  { skill: 'Coding', score: 72 }, { skill: 'Aptitude', score: 68 },
  { skill: 'Communication', score: 80 }, { skill: 'Technical', score: 65 },
]

const initialSuggestions = [
  { area: 'Coding Skills', action: 'Solve 2 DSA problems daily on LeetCode', priority: 'high' },
  { area: 'Technical Skills', action: 'Complete at least 1 project this semester', priority: 'high' },
  { area: 'Aptitude', action: 'Solve 20 quantitative problems per week', priority: 'medium' },
]

export default function Placement() {
  const { showToast } = useToast()

  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState(null)
  
  const [loading, setLoading] = useState(false)
  const [skills, setSkills] = useState(initialSkills)
  const [readinessData, setReadinessData] = useState(initialReadinessData)
  const [suggestions, setSuggestions] = useState(initialSuggestions)
  const [statusInfo, setStatusInfo] = useState({ status: 'Not Placed', company: '', package: 0 })

  // Search students
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([])
      return
    }
    const delayDebounce = setTimeout(async () => {
      try {
        const res = await studentsAPI.getAll({ search: searchQuery })
        if (res.success) setSearchResults(res.data)
      } catch (err) {
        console.error(err)
      }
    }, 200)
    return () => clearTimeout(delayDebounce)
  }, [searchQuery])

  // Load student placement readiness
  const loadPlacementData = async (studentId) => {
    setLoading(true)
    try {
      const res = await predictionsAPI.getPlacementReadiness(studentId)
      if (res.success && res.data) {
        const d = res.data
        const updatedSkills = [
          { label: 'Coding', score: d.coding_score, icon: Code, color: '#FF8C00', tip: d.coding_score < 60 ? 'Practice DSA daily on LeetCode' : 'Keep practicing advanced DSA' },
          { label: 'Aptitude', score: d.aptitude_score, icon: Brain, color: '#FFB347', tip: d.aptitude_score < 60 ? 'Solve quantitative aptitude sets' : 'Good score' },
          { label: 'Communication', score: d.communication_score, icon: MessageSquare, color: '#4ade80', tip: d.communication_score < 60 ? 'Join public speaking clubs' : 'Excellent speech markers' },
          { label: 'Technical', score: d.technical_score, icon: Wrench, color: '#60a5fa', tip: d.technical_score < 60 ? 'Work on real-world projects' : 'Good technical fundamentals' },
        ]

        setSkills(updatedSkills)
        setReadinessData(updatedSkills.map(s => ({ skill: s.label, score: s.score })))
        setStatusInfo({
          status: d.placement_status || 'Not Placed',
          company: d.company_placed || '',
          package: d.package_lpa || 0
        })

        if (d.improvement_suggestions) {
          setSuggestions(d.improvement_suggestions.map(s => ({
            area: s.area,
            action: s.tip,
            priority: s.tip.includes('DSA') || s.tip.includes('CGPA') ? 'high' : 'medium'
          })))
        } else {
          setSuggestions([])
        }
      }
    } catch (err) {
      showToast('Error loading placement readiness', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (selectedStudent) {
      loadPlacementData(selectedStudent.id)
    } else {
      setSkills(initialSkills)
      setReadinessData(initialReadinessData)
      setSuggestions(initialSuggestions)
      setStatusInfo({ status: 'Not Placed', company: '', package: 0 })
    }
  }, [selectedStudent])

  const overallScore = Math.round(skills.reduce((a, b) => a + b.score, 0) / skills.length)

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Placement Readiness</h1>
          <p className="text-white/50 text-sm mt-1">Analyze student placement readiness scores and skill gaps</p>
        </div>

        {/* Student Selector */}
        <div className="relative w-full sm:w-72">
          {!selectedStudent ? (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 w-full">
              <Search size={14} className="text-white/40" />
              <input
                type="text"
                placeholder="Search student placement score..."
                value={searchQuery}
                onChange={e => { setSearchQuery(e.target.value); setShowSuggestions(true) }}
                onFocus={() => setShowSuggestions(true)}
                className="w-full bg-transparent text-xs text-white outline-none"
              />
            </div>
          ) : (
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#FF8C00]/10 border border-[#FF8C00]/20 text-xs text-[#FF8C00]">
              <span className="truncate">Selected: <strong>{selectedStudent.name}</strong></span>
              <button onClick={() => setSelectedStudent(null)} className="text-[#FF8C00] hover:text-white font-bold ml-2">Clear</button>
            </div>
          )}

          {/* Suggestions Dropdown */}
          <AnimatePresence>
            {showSuggestions && searchResults.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                className="absolute top-full left-0 right-0 mt-1 z-50 rounded-xl bg-[#121212] border border-white/10 max-h-40 overflow-y-auto"
              >
                {searchResults.map(s => (
                  <div
                    key={s.id}
                    onClick={() => {
                      setSelectedStudent(s)
                      setSearchQuery('')
                      setShowSuggestions(false)
                    }}
                    className="px-3 py-2 text-xs text-white/80 hover:bg-white/5 cursor-pointer border-b border-white/5"
                  >
                    {s.name} ({s.student_id})
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-[#FF8C00]/30 border-t-[#FF8C00] rounded-full animate-spin" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard title="Overall Readiness" value={`${overallScore}/100`} icon={Briefcase} color="#FF8C00" subtitle="Skills index score" />
            <StatCard title="Placement Status" value={statusInfo.status} label={statusInfo.status} icon={Building} color="#4ade80" subtitle={statusInfo.company ? `Company: ${statusInfo.company}` : 'Awaiting Offers'} />
            <StatCard title="Package Offered" value={statusInfo.package > 0 ? `${statusInfo.package} LPA` : '0 LPA'} label={statusInfo.package > 0 ? `${statusInfo.package} LPA` : '0 LPA'} icon={TrendingUp} color="#60a5fa" subtitle={statusInfo.company || 'Not Placed'} />
            <StatCard title="Tracked Skill Vectors" value={skills.length} icon={Wrench} color="#a855f7" subtitle="Primary key attributes" />
          </div>

          {/* Skill Rings */}
          <div className="rounded-2xl p-6 shadow-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <h3 className="text-base font-semibold text-white mb-6">Skill Index Profile</h3>
            <div className="flex flex-wrap gap-8 justify-center">
              {skills.map((s, i) => (
                <ProgressCircle key={i} percentage={s.score} size={110} label={s.label} color={s.color} />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Chart */}
            <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <h3 className="text-base font-semibold text-white mb-4">Readiness Profile</h3>
              <BarChartWidget data={readinessData} dataKey="score" xAxisKey="skill" color="#FF8C00" height={220} />
            </div>

            {/* Suggestions */}
            <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <h3 className="text-base font-semibold text-white mb-4">AI Recommended Career Action Plan</h3>
              <div className="flex flex-col gap-3">
                {suggestions.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/5">
                    <div>
                      <h4 className="text-xs font-semibold text-white">{item.area}</h4>
                      <p className="text-[11px] text-white/50 mt-1">{item.action}</p>
                    </div>
                    <Badge variant={item.priority === 'high' ? 'danger' : 'warning'}>{item.priority}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

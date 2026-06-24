import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FlaskConical, CheckCircle, XCircle, Search } from 'lucide-react'
import { analyticsAPI, studentsAPI } from '../services/api'
import { useToast } from '../context/ToastContext'
import StatCard from '../components/ui/StatCard'
import BarChartWidget from '../components/charts/BarChartWidget'
import ProgressCircle from '../components/ui/ProgressCircle'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'

const initialLabData = [
  { id: 1, subject: 'DS Lab', experiment: 'Binary Tree Traversal', practical: 28, viva: 16, max: 50, status: 'Completed' },
  { id: 2, subject: 'DBMS Lab', experiment: 'SQL Joins & Views', practical: 25, viva: 14, max: 50, status: 'Completed' },
  { id: 3, subject: 'OS Lab', experiment: 'Process Scheduling', practical: 22, viva: 11, max: 50, status: 'Completed' },
  { id: 4, subject: 'DS Lab', experiment: 'Graph Algorithms', practical: 30, viva: 18, max: 50, status: 'Completed' },
  { id: 5, subject: 'DBMS Lab', experiment: 'Triggers & Procedures', practical: 18, viva: 9, max: 50, status: 'Incomplete' },
  { id: 6, subject: 'Networks Lab', experiment: 'Socket Programming', practical: 24, viva: 13, max: 50, status: 'Completed' },
  { id: 7, subject: 'ML Lab', experiment: 'Linear Regression', practical: 20, viva: 10, max: 50, status: 'Completed' },
  { id: 8, subject: 'OS Lab', experiment: 'Memory Management', practical: 15, viva: 8, max: 50, status: 'Incomplete' },
]

const initialSubjectAvg = [
  { subject: 'DS Lab', avg: 78 }, { subject: 'DBMS Lab', avg: 72 },
  { subject: 'OS Lab', avg: 66 }, { subject: 'Networks Lab', avg: 74 },
  { subject: 'ML Lab', avg: 60 },
]

export default function Labs() {
  const { showToast } = useToast()

  const [loading, setLoading] = useState(false)
  const [labsSummary, setLabsSummary] = useState(initialLabData)
  const [subjectAverages, setSubjectAverages] = useState(initialSubjectAvg)

  // Overall metrics
  const [overallScore, setOverallScore] = useState(78)
  const [completedCount, setCompletedCount] = useState(6)

  // Add lab score modal states
  const [showAddModal, setShowAddModal] = useState(false)
  const [studentsList, setStudentsList] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStudent, setSelectedStudent] = useState(null)
  
  const [recordForm, setRecordForm] = useState({
    subject: '',
    experiment_name: '',
    marks_obtained: 0,
    max_marks: 50,
    completion_status: 'Completed',
    viva_marks: 0,
    practical_marks: 0,
    semester: 1
  })

  const loadData = async () => {
    setLoading(true)
    try {
      const dRes = await analyticsAPI.getDashboard()
      if (dRes.success) {
        setOverallScore(dRes.data.summary.avg_lab_performance)
        // Set realistic subject averages if dashboard returns subject performance
        if (dRes.data.subject_performance) {
          const filtered = dRes.data.subject_performance.map(s => ({
            subject: `${s.subject.split(' ')[0]} Lab`,
            avg: Math.round(s.avg * 0.95)
          }))
          setSubjectAverages(filtered.length > 0 ? filtered : initialSubjectAvg)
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

  // Student search for modal
  useEffect(() => {
    if (!searchQuery.trim()) {
      setStudentsList([])
      return
    }
    const delayDebounce = setTimeout(async () => {
      try {
        const res = await studentsAPI.getAll({ search: searchQuery })
        if (res.success) setStudentsList(res.data)
      } catch (err) {
        console.error(err)
      }
    }, 200)
    return () => clearTimeout(delayDebounce)
  }, [searchQuery])

  const handleRecordSubmit = async (e) => {
    e.preventDefault()
    if (!selectedStudent) {
      showToast('Please select a student', 'warning')
      return
    }
    if (!recordForm.subject) {
      showToast('Please enter a lab subject', 'warning')
      return
    }

    try {
      // Obtained marks should be sum of viva and practical
      const totalObtained = parseFloat(recordForm.viva_marks) + parseFloat(recordForm.practical_marks)
      const dataPayload = {
        ...recordForm,
        marks_obtained: totalObtained
      }

      const res = await studentsAPI.addLab(selectedStudent.id, dataPayload)
      if (res.success) {
        showToast('Lab score recorded successfully', 'success')
        setShowAddModal(false)
        setSelectedStudent(null)
        setSearchQuery('')
        setRecordForm({
          subject: '',
          experiment_name: '',
          marks_obtained: 0,
          max_marks: 50,
          completion_status: 'Completed',
          viva_marks: 0,
          practical_marks: 0,
          semester: 1
        })
        loadData()
      }
    } catch (err) {
      showToast(err.message || 'Failed to record lab score', 'error')
    }
  }

  const completed = labsSummary.filter(l => l.status === 'Completed').length
  const practicalAvg = Math.round(labsSummary.reduce((a, b) => a + b.practical, 0) / labsSummary.length)
  const vivaAvg = Math.round(labsSummary.reduce((a, b) => a + b.viva, 0) / labsSummary.length)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Lab Performance</h1>
          <p className="text-white/50 text-sm mt-1">Practical scores, experiments, and lab progress tracking</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl text-sm font-semibold text-black flex items-center gap-1.5"
          style={{ background: 'linear-gradient(135deg,#FF8C00,#FFB347)' }}
        >
          + Add Lab Record
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Overall Lab Score" value={`${overallScore}%`} icon={FlaskConical} trend={3.5} color="#FF8C00" />
        <StatCard title="Experiments Completed" value={`${completed}/${labsSummary.length}`} icon={CheckCircle} color="#4ade80" />
        <StatCard title="Avg Practical Score" value={`${practicalAvg}/30`} icon={FlaskConical} color="#60a5fa" />
        <StatCard title="Avg Viva Score" value={`${vivaAvg}/20`} icon={FlaskConical} color="#a855f7" />
      </div>

      {/* Progress Circles */}
      <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <h3 className="text-base font-semibold text-white mb-6">Lab Completion Overview</h3>
        <div className="flex flex-wrap gap-8 justify-center">
          <ProgressCircle percentage={overallScore} size={130} label="Overall" sublabel="All Labs" color="#FF8C00" />
          <ProgressCircle percentage={Math.round(practicalAvg/30*100)} size={130} label="Practical" sublabel="Hands-on" color="#FFB347" />
          <ProgressCircle percentage={Math.round(vivaAvg/20*100)} size={130} label="Viva" sublabel="Oral Exam" color="#4ade80" />
          <ProgressCircle percentage={Math.round(completed/labsSummary.length*100)} size={130} label="Completion" sublabel="Experiments" color="#60a5fa" />
        </div>
      </div>

      {/* Charts */}
      <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <h3 className="text-base font-semibold text-white mb-4">Subject-wise Lab Performance</h3>
        <BarChartWidget data={subjectAverages} dataKey="avg" xAxisKey="subject" color="#FF8C00" height={240} />
      </div>

      {/* Experiments Table */}
      <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <h3 className="text-base font-semibold text-white mb-4">Experiment Records</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.04)' }}>
                {['Subject', 'Experiment', 'Practical', 'Viva', 'Total', 'Status'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-white/50">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {labsSummary.map((row, i) => (
                <motion.tr key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                  className="border-t" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                  <td className="px-4 py-3 text-sm text-white/80">{row.subject}</td>
                  <td className="px-4 py-3 text-sm text-white/70">{row.experiment}</td>
                  <td className="px-4 py-3 text-sm text-white/80">{row.practical}/30</td>
                  <td className="px-4 py-3 text-sm text-white/80">{row.viva}/20</td>
                  <td className="px-4 py-3 text-sm font-semibold text-white">{row.practical + row.viva}/50</td>
                  <td className="px-4 py-3">
                    <Badge variant={row.status === 'Completed' ? 'success' : 'warning'}>{row.status}</Badge>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Lab Score Modal */}
      <Modal isOpen={showAddModal} onClose={() => { setShowAddModal(false); setSelectedStudent(null) }} title="Record Lab Score">
        <form onSubmit={handleRecordSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-semibold text-white/60 mb-1.5 block">Search Student</label>
            {!selectedStudent ? (
              <div className="relative">
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                  <Search size={14} className="text-white/40" />
                  <input
                    type="text"
                    placeholder="Type student name or roll number..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent text-xs text-white outline-none"
                  />
                </div>
                {studentsList.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 z-50 rounded-xl bg-[#121212] border border-white/10 max-h-40 overflow-y-auto">
                    {studentsList.map(s => (
                      <div
                        key={s.id}
                        onClick={() => {
                          setSelectedStudent(s)
                          setRecordForm(f => ({ ...f, semester: s.semester }))
                        }}
                        className="px-3 py-2 text-xs text-white/80 hover:bg-white/5 cursor-pointer border-b border-white/5"
                      >
                        {s.name} ({s.student_id})
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400">
                <span>Selected: <strong>{selectedStudent.name}</strong> ({selectedStudent.student_id})</span>
                <button type="button" onClick={() => setSelectedStudent(null)} className="text-emerald-400 hover:text-white font-bold">Clear</button>
              </div>
            )}
          </div>

          <div>
            <label className="text-xs font-semibold text-white/60 mb-1.5 block">Lab Subject Name</label>
            <input
              type="text"
              placeholder="e.g. Operating Systems Lab"
              value={recordForm.subject}
              onChange={e => setRecordForm(f => ({ ...f, subject: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-white/60 mb-1.5 block">Experiment Name</label>
            <input
              type="text"
              placeholder="e.g. CPU Scheduling Algorithms"
              value={recordForm.experiment_name}
              onChange={e => setRecordForm(f => ({ ...f, experiment_name: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-white/60 mb-1.5 block">Semester</label>
              <select
                value={recordForm.semester}
                onChange={e => setRecordForm(f => ({ ...f, semester: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s} className="bg-[#121212]">Semester {s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-white/60 mb-1.5 block">Status</label>
              <select
                value={recordForm.completion_status}
                onChange={e => setRecordForm(f => ({ ...f, completion_status: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
              >
                <option value="Completed" className="bg-[#121212]">Completed</option>
                <option value="Pending" className="bg-[#121212]">Pending</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-white/60 mb-1.5 block">Practical (30)</label>
              <input
                type="number"
                min="0" max="30"
                value={recordForm.practical_marks}
                onChange={e => setRecordForm(f => ({ ...f, practical_marks: parseFloat(e.target.value) }))}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-white/60 mb-1.5 block">Viva (20)</label>
              <input
                type="number"
                min="0" max="20"
                value={recordForm.viva_marks}
                onChange={e => setRecordForm(f => ({ ...f, viva_marks: parseFloat(e.target.value) }))}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-white/60 mb-1.5 block">Max Score</label>
              <input
                type="number"
                value={recordForm.max_marks}
                onChange={e => setRecordForm(f => ({ ...f, max_marks: parseFloat(e.target.value) }))}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="py-2.5 rounded-xl text-xs font-semibold text-black bg-gradient-to-r from-[#FF8C00] to-[#FFB347]"
          >
            Record Lab Score
          </button>
        </form>
      </Modal>
    </div>
  )
}

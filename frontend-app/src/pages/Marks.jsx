import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FileText, Plus, Edit3, Search, Award } from 'lucide-react'
import { marksAPI, analyticsAPI, studentsAPI } from '../services/api'
import { useToast } from '../context/ToastContext'
import StatCard from '../components/ui/StatCard'
import DataTable from '../components/ui/DataTable'
import BarChartWidget from '../components/charts/BarChartWidget'
import PieChartWidget from '../components/charts/PieChartWidget'
import LineChartWidget from '../components/charts/LineChartWidget'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'

const initialMarksData = [
  { id: 1, subject: 'Data Structures', internal: 42, mid: 26, semester: 78, assignment: 18, total: 82, grade: 'A', semester_no: 3 },
  { id: 2, subject: 'DBMS', internal: 38, mid: 22, semester: 71, assignment: 16, total: 75, grade: 'B+', semester_no: 3 },
  { id: 3, subject: 'Operating Systems', internal: 31, mid: 19, semester: 62, assignment: 14, total: 66, grade: 'B', semester_no: 3 },
  { id: 4, subject: 'Computer Networks', internal: 44, mid: 27, semester: 84, assignment: 19, total: 88, grade: 'A+', semester_no: 3 },
  { id: 5, subject: 'Software Engineering', internal: 36, mid: 21, semester: 68, assignment: 15, total: 72, grade: 'A', semester_no: 3 },
  { id: 6, subject: 'Machine Learning', internal: 28, mid: 17, semester: 55, assignment: 12, total: 59, grade: 'B', semester_no: 3 },
]

const initialCgpaData = [
  { semester: 'Sem 1', sgpa: 7.8, cgpa: 7.8 },
  { semester: 'Sem 2', sgpa: 8.1, cgpa: 7.95 },
  { semester: 'Sem 3', sgpa: 7.6, cgpa: 7.83 },
  { semester: 'Sem 4', sgpa: 8.4, cgpa: 7.98 },
  { semester: 'Sem 5', sgpa: 8.2, cgpa: 8.02 },
  { semester: 'Sem 6', sgpa: 8.7, cgpa: 8.13 },
]

const initialGradeData = [
  { name: 'O (≥90)', count: 12 }, { name: 'A+ (80-89)', count: 28 },
  { name: 'A (70-79)', count: 35 }, { name: 'B+ (60-69)', count: 20 },
  { name: 'B (50-59)', count: 15 }, { name: 'C (40-49)', count: 8 }, { name: 'F (<40)', count: 4 }
]

const tabs = ['Subject Averages', 'CGPA Trends', 'Grade Distribution']
const gradeVariant = { 'O': 'success', 'A+': 'success', 'A': 'info', 'B+': 'info', 'B': 'neutral', 'C': 'warning', 'F': 'danger' }
const EXAM_TYPES = ['Regular', 'Supplementary', 'Revaluation']

export default function Marks() {
  const { showToast } = useToast()
  
  const [activeTab, setActiveTab] = useState('Subject Averages')
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState({ avgCGPA: 8.1, avgMarks: 76, failRate: 4 })

  // Data states
  const [subjectAverages, setSubjectAverages] = useState(initialMarksData)
  const [cgpaTrends, setCgpaTrends] = useState(initialCgpaData)
  const [gradesDistribution, setGradesDistribution] = useState(initialGradeData)

  // Add marks modal states
  const [showAddModal, setShowAddModal] = useState(false)
  const [studentsList, setStudentsList] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [recordForm, setRecordForm] = useState({
    subject: '',
    internal_marks: 0,
    mid_marks: 0,
    assignment_marks: 0,
    semester_marks: 0,
    semester: 1,
    exam_type: 'Regular'
  })

  const loadData = async () => {
    setLoading(true)
    try {
      const dRes = await analyticsAPI.getDashboard()
      if (dRes.success) {
        setStats({
          avgCGPA: dRes.data.summary.avg_cgpa,
          avgMarks: dRes.data.summary.avg_internal_marks,
          failRate: dRes.data.grade_distribution.find(g => g.grade === 'F')?.percentage || 2
        })
        if (dRes.data.semester_trends) {
          setCgpaTrends(dRes.data.semester_trends.map(s => ({ semester: s.semester, sgpa: s.cgpa - 0.2, cgpa: s.cgpa })))
        }
      }

      const mRes = await marksAPI.getSubjectPerformance()
      if (mRes.success && mRes.data.length > 0) {
        setSubjectAverages(mRes.data.map((s, i) => ({
          id: i,
          subject: s.subject,
          internal: Math.round(s.avg_marks * 0.4),
          mid: Math.round(s.avg_marks * 0.3),
          semester: Math.round(s.avg_marks * 0.8),
          assignment: Math.round(s.avg_marks * 0.15),
          total: s.avg_marks,
          grade: s.avg_marks >= 90 ? 'O' : s.avg_marks >= 80 ? 'A+' : s.avg_marks >= 70 ? 'A' : s.avg_marks >= 60 ? 'B+' : 'B',
          semester_no: 3
        })))
      }

      const gRes = await marksAPI.getGradeDistribution()
      if (gRes.success && gRes.data.length > 0) {
        setGradesDistribution(gRes.data.map(g => ({ name: g.grade, count: g.count })))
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
      showToast('Please enter a subject', 'warning')
      return
    }

    try {
      const res = await studentsAPI.addMarks(selectedStudent.id, recordForm)
      if (res.success) {
        showToast('Marks recorded successfully', 'success')
        setShowAddModal(false)
        setSelectedStudent(null)
        setSearchQuery('')
        setRecordForm({ subject: '', internal_marks: 0, mid_marks: 0, assignment_marks: 0, semester_marks: 0, semester: 1, exam_type: 'Regular' })
        loadData()
      }
    } catch (err) {
      showToast(err.message || 'Failed to record marks', 'error')
    }
  }

  const columns = [
    { key: 'subject', label: 'Subject' },
    { key: 'internal', label: 'Internal Avg' },
    { key: 'mid', label: 'Mid Exam Avg' },
    { key: 'assignment', label: 'Assignment Avg' },
    { key: 'semester', label: 'Semester Exam Avg' },
    { key: 'total', label: 'Overall Average', render: v => <strong>{v}</strong> },
    { key: 'grade', label: 'Expected Grade', render: v => <Badge variant={gradeVariant[v] || 'neutral'}>{v}</Badge> },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Marks & Results</h1>
          <p className="text-white/50 text-sm mt-1">Analyze and enter subject marks and semester results</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl text-sm font-semibold text-black flex items-center gap-1.5"
          style={{ background: 'linear-gradient(135deg,#FF8C00,#FFB347)' }}
        >
          + Add Student Marks
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Average CGPA" value={stats.avgCGPA.toFixed(2)} icon={Award} color="#FF8C00" subtitle="Cohort overall" />
        <StatCard title="Average Subject Score" value={`${stats.avgMarks.toFixed(1)}%`} icon={FileText} color="#4ade80" subtitle="Across all exams" />
        <StatCard title="Cohort Fail Rate" value={`${stats.failRate.toFixed(1)}%`} icon={FileText} color="#f87171" subtitle="Grade F percentage" />
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5 gap-2">
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 -mb-px transition-all
              ${activeTab === t ? 'border-[#FF8C00] text-[#FF8C00] bg-[#FF8C00]/5' : 'border-transparent text-white/50 hover:text-white/80'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === 'Subject Averages' && (
          <div className="flex flex-col gap-5">
            <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <h3 className="text-base font-semibold text-white mb-4">Subject-wise Average Marks</h3>
              <BarChartWidget data={subjectAverages.map(s => ({ subject: s.subject.split(' ')[0], marks: s.total }))}
                dataKey="marks" xAxisKey="subject" color="#FF8C00" height={220} />
            </div>

            <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <h3 className="text-base font-semibold text-white mb-4">Detailed Roster Metrics</h3>
              <DataTable columns={columns} data={subjectAverages} loading={loading} searchable={false} pageSize={6} />
            </div>
          </div>
        )}

        {activeTab === 'CGPA Trends' && (
          <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <h3 className="text-base font-semibold text-white mb-4">Semester Cohort CGPA Progression</h3>
            <LineChartWidget data={cgpaTrends} dataKey="cgpa" xAxisKey="semester" color="#3b82f6" height={260} />
          </div>
        )}

        {activeTab === 'Grade Distribution' && (
          <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <h3 className="text-base font-semibold text-white mb-4">Cohort Grade Frequencies</h3>
            <PieChartWidget data={gradesDistribution.map((g, i) => ({
              name: g.name,
              value: g.count,
              color: ['#FF8C00', '#FFB347', '#3b82f6', '#a855f7', '#eab308', '#22c55e', '#ef4444'][i % 7]
            }))} height={260} />
          </div>
        )}
      </div>

      {/* Record Marks Modal */}
      <Modal isOpen={showAddModal} onClose={() => { setShowAddModal(false); setSelectedStudent(null) }} title="Record Subject Marks">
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
            <label className="text-xs font-semibold text-white/60 mb-1.5 block">Subject Name</label>
            <input
              type="text"
              placeholder="e.g. Operating Systems"
              value={recordForm.subject}
              onChange={e => setRecordForm(f => ({ ...f, subject: e.target.value }))}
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
              <label className="text-xs font-semibold text-white/60 mb-1.5 block">Exam Type</label>
              <select
                value={recordForm.exam_type}
                onChange={e => setRecordForm(f => ({ ...f, exam_type: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
              >
                {EXAM_TYPES.map(et => <option key={et} value={et} className="bg-[#121212]">{et}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-white/60 mb-1.5 block">Internal Marks (Max 20)</label>
              <input
                type="number"
                min="0" max="20"
                value={recordForm.internal_marks}
                onChange={e => setRecordForm(f => ({ ...f, internal_marks: parseFloat(e.target.value) }))}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-white/60 mb-1.5 block">Mid Exam Marks (Max 20)</label>
              <input
                type="number"
                min="0" max="20"
                value={recordForm.mid_marks}
                onChange={e => setRecordForm(f => ({ ...f, mid_marks: parseFloat(e.target.value) }))}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-white/60 mb-1.5 block">Assignment Marks (Max 10)</label>
              <input
                type="number"
                min="0" max="10"
                value={recordForm.assignment_marks}
                onChange={e => setRecordForm(f => ({ ...f, assignment_marks: parseFloat(e.target.value) }))}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-white/60 mb-1.5 block">Semester Exam Marks (Max 50)</label>
              <input
                type="number"
                min="0" max="50"
                value={recordForm.semester_marks}
                onChange={e => setRecordForm(f => ({ ...f, semester_marks: parseFloat(e.target.value) }))}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="py-2.5 rounded-xl text-xs font-semibold text-black bg-gradient-to-r from-[#FF8C00] to-[#FFB347]"
          >
            Record Marks
          </button>
        </form>
      </Modal>
    </div>
  )
}

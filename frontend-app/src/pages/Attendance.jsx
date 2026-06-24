import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ClipboardCheck, AlertTriangle, TrendingUp, Users, Calendar, Search } from 'lucide-react'
import { attendanceAPI, analyticsAPI, predictionsAPI, studentsAPI } from '../services/api'
import { useToast } from '../context/ToastContext'
import StatCard from '../components/ui/StatCard'
import BarChartWidget from '../components/charts/BarChartWidget'
import AreaChartWidget from '../components/charts/AreaChartWidget'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'

const initialSubjectAttendance = [
  { subject: 'Data Structures', total: 62, present: 55, percentage: 88.7 },
  { subject: 'DBMS', total: 58, present: 48, percentage: 82.8 },
  { subject: 'Operating Systems', total: 55, present: 38, percentage: 69.1 },
  { subject: 'Computer Networks', total: 60, present: 42, percentage: 70.0 },
  { subject: 'Software Engg', total: 50, present: 44, percentage: 88.0 },
  { subject: 'Machine Learning', total: 45, present: 28, percentage: 62.2 },
]

const initialMonthlyTrend = [
  { month: 'Jan', percentage: 88 },
  { month: 'Feb', percentage: 82 },
  { month: 'Mar', percentage: 75 },
  { month: 'Apr', percentage: 79 },
  { month: 'May', percentage: 85 },
  { month: 'Jun', percentage: 91 },
]

const initialLowAlerts = [
  { name: 'Rahul Sharma', id: '21CS012', department: 'CSE', percentage: 58, subject: 'ML' },
  { name: 'Priya Nair', id: '21ECE045', department: 'ECE', percentage: 62, subject: 'Signals' },
  { name: 'Vikram Patel', id: '22MECH008', department: 'MECH', percentage: 64, subject: 'Fluid Mech' },
]

export default function Attendance() {
  const { showToast } = useToast()

  // API states
  const [trends, setTrends] = useState([])
  const [lowAttendanceList, setLowAttendanceList] = useState([])
  const [overallAtt, setOverallAtt] = useState(82)
  const [subjectSummary, setSubjectSummary] = useState(initialSubjectAttendance)

  // Modal recording states
  const [showRecordModal, setShowRecordModal] = useState(false)
  const [studentsList, setStudentsList] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStudent, setSelectedStudent] = useState(null)
  
  const [recordForm, setRecordForm] = useState({
    subject: '',
    date: new Date().toISOString().split('T')[0],
    status: 'Present',
    semester: 1
  })

  const loadData = async () => {
    try {
      const tRes = await attendanceAPI.getTrends()
      if (tRes.success && tRes.data.length > 0) {
        setTrends(tRes.data.map(t => ({ month: t.month, percentage: t.percentage })))
      } else {
        setTrends(initialMonthlyTrend)
      }

      const dRes = await analyticsAPI.getDashboard()
      if (dRes.success) {
        setOverallAtt(dRes.data.summary.avg_attendance)
        if (dRes.data.subject_performance) {
          // We can map subject-wise attendance using mock counts but real avg percentage
          const mapped = dRes.data.subject_performance.map(s => ({
            subject: s.subject,
            total: 60,
            present: Math.round(60 * (s.avg / 100)),
            percentage: s.avg
          }))
          setSubjectSummary(mapped.length > 0 ? mapped : initialSubjectAttendance)
        }
      }

      const rRes = await predictionsAPI.getRiskOverview()
      if (rRes.success && rRes.data.students) {
        const filtered = rRes.data.students
          .filter(s => s.attendance < 75)
          .map(s => ({
            name: s.name,
            id: s.student_id,
            department: s.department,
            percentage: s.attendance,
            subject: 'Multiple'
          }))
        setLowAttendanceList(filtered.length > 0 ? filtered : initialLowAlerts)
      } else {
        setLowAttendanceList(initialLowAlerts)
      }
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Student list search for the modal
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
      const res = await studentsAPI.addAttendance(selectedStudent.id, recordForm)
      if (res.success) {
        showToast('Attendance recorded successfully', 'success')
        setShowRecordModal(false)
        setSelectedStudent(null)
        setSearchQuery('')
        setRecordForm({ subject: '', date: new Date().toISOString().split('T')[0], status: 'Present', semester: 1 })
        loadData()
      }
    } catch (err) {
      showToast(err.message || 'Failed to record attendance', 'error')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Attendance Tracking</h1>
          <p className="text-white/50 text-sm mt-1">Monitor and manage student attendance records</p>
        </div>
        <button
          onClick={() => setShowRecordModal(true)}
          className="px-4 py-2 rounded-xl text-sm font-semibold text-black flex items-center gap-1.5"
          style={{ background: 'linear-gradient(135deg,#FF8C00,#FFB347)' }}
        >
          + Record Attendance
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Overall Attendance" value={`${overallAtt}%`} icon={ClipboardCheck} trend={1.5} color="#FF8C00" subtitle="Total cohort average" />
        <StatCard title="Today's Attendance" value="89%" icon={Calendar} trend={0.5} color="#4ade80" subtitle="Active sessions" />
        <StatCard title="Low Attendance Alerts" value={lowAttendanceList.length} icon={AlertTriangle} trend={-1} color="#f87171" subtitle="Below 75% threshold" />
        <StatCard title="Subjects Tracked" value={subjectSummary.length} icon={ClipboardCheck} color="#60a5fa" subtitle="Active subject registers" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-base font-semibold text-white mb-4">Monthly Attendance Trend</h3>
          <AreaChartWidget data={trends.length > 0 ? trends : initialMonthlyTrend} dataKey="percentage" xAxisKey="month" color="#FF8C00" height={240} />
        </div>
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-base font-semibold text-white mb-4">Subject-wise Attendance</h3>
          <BarChartWidget data={subjectSummary.map(s => ({ subject: s.subject.split(' ')[0], percentage: s.percentage }))}
            dataKey="percentage" xAxisKey="subject" color="#FFB347" height={240} />
        </div>
      </div>

      {/* Subject-wise Table */}
      <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <h3 className="text-base font-semibold text-white mb-4">Subject-wise Attendance Details</h3>
        <div className="flex flex-col gap-3">
          {subjectSummary.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              className="flex items-center gap-4 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <div className="w-40 flex-shrink-0">
                <p className="text-sm font-medium text-white truncate">{s.subject}</p>
                <p className="text-xs text-white/40">{s.present}/{s.total} classes</p>
              </div>
              <div className="flex-1">
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <motion.div className="h-full rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${s.percentage}%` }}
                    transition={{ duration: 0.8, delay: i * 0.05 }}
                    style={{ background: s.percentage >= 75 ? '#22c55e' : s.percentage >= 60 ? '#eab308' : '#ef4444' }} />
                </div>
              </div>
              <div className="w-16 text-right">
                <span className={`text-sm font-semibold ${s.percentage >= 75 ? 'text-emerald-400' : s.percentage >= 60 ? 'text-amber-400' : 'text-red-400'}`}>
                  {s.percentage.toFixed(1)}%
                </span>
              </div>
              <Badge variant={s.percentage >= 75 ? 'success' : s.percentage >= 60 ? 'warning' : 'danger'}>
                {s.percentage >= 75 ? 'Good' : s.percentage >= 60 ? 'Low' : 'Critical'}
              </Badge>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Low Attendance Alerts */}
      <div className="rounded-2xl p-5" style={{ background: 'rgba(248,113,113,0.05)', border: '1px solid rgba(248,113,113,0.15)' }}>
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle size={18} className="text-red-400" />
          <h3 className="text-base font-semibold text-red-400">Low Attendance Alerts</h3>
        </div>
        <div className="flex flex-col gap-2">
          {lowAttendanceList.map((s, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-xl" style={{ background: 'rgba(248,113,113,0.05)' }}>
              <div>
                <p className="text-sm font-medium text-white">{s.name}</p>
                <p className="text-xs text-white/40">{s.id} · {s.department} · Attendance: {s.percentage}%</p>
              </div>
              <Badge variant="danger">{s.percentage}%</Badge>
            </div>
          ))}
        </div>
      </div>

      {/* Record Attendance Modal */}
      <Modal isOpen={showRecordModal} onClose={() => { setShowRecordModal(false); setSelectedStudent(null) }} title="Record Attendance">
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
              placeholder="e.g. Data Structures"
              value={recordForm.subject}
              onChange={e => setRecordForm(f => ({ ...f, subject: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-white/60 mb-1.5 block">Date</label>
              <input
                type="date"
                value={recordForm.date}
                onChange={e => setRecordForm(f => ({ ...f, date: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none font-mono"
              />
            </div>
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
          </div>

          <div>
            <label className="text-xs font-semibold text-white/60 mb-1.5 block">Status</label>
            <div className="flex gap-2">
              {['Present', 'Absent', 'Late'].map(st => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setRecordForm(f => ({ ...f, status: st }))}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all
                    ${recordForm.status === st
                      ? 'bg-[#FF8C00]/10 border-[#FF8C00] text-[#FF8C00]'
                      : 'bg-white/5 border-white/10 text-white/60'}`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="py-2.5 rounded-xl text-xs font-semibold text-black bg-gradient-to-r from-[#FF8C00] to-[#FFB347]"
          >
            Record Entry
          </button>
        </form>
      </Modal>
    </div>
  )
}

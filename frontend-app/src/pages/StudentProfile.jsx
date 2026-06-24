import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, User, Mail, Phone, BookOpen, Clock, FlaskConical, Briefcase,
  AlertTriangle, Brain, Lightbulb, TrendingUp, Edit3, Trash2, Plus, Eye,
  Award, ShieldCheck, Check, Calendar, BarChart3, ChevronRight, X
} from 'lucide-react'
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts'
import { studentsAPI, predictionsAPI, attendanceAPI } from '../services/api'
import { useToast } from '../context/ToastContext'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import GlassCard from '../components/ui/GlassCard'
import StatCard from '../components/ui/StatCard'

const DEPTS = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT']
const STATUS_OPTIONS = ['Active', 'At Risk', 'Graduated']
const EXAM_TYPES = ['Regular', 'Supply', 'Re-evaluation']

export default function StudentProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()

  // State for search / student selector
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)

  // Selected student state
  const [student, setStudent] = useState(null)
  const [loading, setLoading] = useState(false)

  // Data states
  const [attendance, setAttendance] = useState([])
  const [attSummary, setAttSummary] = useState({ overall_percentage: 0, total_classes: 0, present: 0, absent: 0 })
  const [marks, setMarks] = useState([])
  const [labs, setLabs] = useState([])
  const [cgpaRecords, setCgpaRecords] = useState([])
  const [placement, setPlacement] = useState(null)
  const [risk, setRisk] = useState(null)
  const [recs, setRecs] = useState([])

  // Active tab state
  const [activeTab, setActiveTab] = useState('overview')

  // Modals state
  const [showEditStudent, setShowEditStudent] = useState(false)
  const [studentForm, setStudentForm] = useState({})

  // Generic modal states for CRUD
  const [crudModal, setCrudModal] = useState({ open: false, type: '', action: 'add', record: null })
  const [crudForm, setCrudForm] = useState({})

  // Fetch search results
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([])
      return
    }
    const delayDebounce = setTimeout(async () => {
      try {
        const res = await studentsAPI.getAll({ search: searchQuery })
        if (res.success) {
          setSearchResults(res.data)
        }
      } catch (err) {
        console.error(err)
      }
    }, 300)
    return () => clearTimeout(delayDebounce)
  }, [searchQuery])

  // Load all student details
  const loadStudentData = async (studentId) => {
    setLoading(true)
    try {
      // Basic student info
      const sRes = await studentsAPI.getById(studentId)
      if (sRes.success) {
        setStudent(sRes.data)
        setStudentForm(sRes.data)
      }

      // Attendance
      const attRes = await studentsAPI.getAttendance(studentId)
      if (attRes.success) setAttendance(attRes.data)

      const attSumRes = await attendanceAPI.getSummary(studentId)
      if (attSumRes.success) setAttSummary(attSumRes.data)

      // Marks
      const marksRes = await studentsAPI.getMarks(studentId)
      if (marksRes.success) setMarks(marksRes.data)

      // Labs
      const labsRes = await studentsAPI.getLabs(studentId)
      if (labsRes.success) setLabs(labsRes.data)

      // CGPA
      const cgpaRes = await studentsAPI.getCGPA(studentId)
      if (cgpaRes.success) setCgpaRecords(cgpaRes.data)

      // Placement
      const pRes = await studentsAPI.getPlacement(studentId)
      if (pRes.success) setPlacement(pRes.data)

      // Predictions
      const rRes = await predictionsAPI.getRisk(studentId)
      if (rRes.success) setRisk(rRes.data)

      const recRes = await predictionsAPI.getRecommendations(studentId)
      if (recRes.success) setRecs(recRes.data)

    } catch (err) {
      showToast(err.message || 'Error loading student data', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (id) {
      loadStudentData(id)
    } else {
      setStudent(null)
    }
  }, [id])

  // Student CRUD Operations
  const handleUpdateStudent = async () => {
    try {
      const res = await studentsAPI.update(student.id, studentForm)
      if (res.success) {
        showToast('Student details updated successfully', 'success')
        setShowEditStudent(false)
        loadStudentData(student.id)
      }
    } catch (err) {
      showToast(err.message || 'Failed to update student', 'error')
    }
  }

  const handleDeleteStudent = async () => {
    if (window.confirm('Are you sure you want to delete this student profile? This cannot be undone.')) {
      try {
        const res = await studentsAPI.delete(student.id)
        if (res.success) {
          showToast('Student profile deleted successfully', 'success')
          navigate('/students')
        }
      } catch (err) {
        showToast(err.message || 'Failed to delete student', 'error')
      }
    }
  }

  // Generic CRUD Handlers for sub-resources
  const openCrudModal = (type, action, record = null) => {
    setCrudModal({ open: true, type, action, record })
    if (action === 'edit' && record) {
      setCrudForm({ ...record })
    } else {
      // Default blank templates
      if (type === 'attendance') {
        setCrudForm({ subject: '', date: new Date().toISOString().split('T')[0], status: 'Present', semester: student?.semester || 1 })
      } else if (type === 'marks') {
        setCrudForm({ subject: '', internal_marks: 0, mid_marks: 0, semester_marks: 0, assignment_marks: 0, semester: student?.semester || 1, exam_type: 'Regular' })
      } else if (type === 'labs') {
        setCrudForm({ subject: '', experiment_name: '', marks_obtained: 0, max_marks: 50, completion_status: 'Completed', semester: student?.semester || 1, viva_marks: 0, practical_marks: 0 })
      } else if (type === 'cgpa') {
        setCrudForm({ semester: (cgpaRecords.length + 1), sgpa: 0, cgpa: 0 })
      }
    }
  }

  const handleCrudSubmit = async () => {
    const { type, action, record } = crudModal
    try {
      let res
      if (type === 'attendance') {
        if (action === 'add') res = await studentsAPI.addAttendance(student.id, crudForm)
        else res = await studentsAPI.updateAttendance(student.id, record.id, crudForm)
      } else if (type === 'marks') {
        if (action === 'add') res = await studentsAPI.addMarks(student.id, crudForm)
        else res = await studentsAPI.updateMarks(student.id, record.id, crudForm)
      } else if (type === 'labs') {
        if (action === 'add') res = await studentsAPI.addLab(student.id, crudForm)
        else res = await studentsAPI.updateLab(student.id, record.id, crudForm)
      } else if (type === 'cgpa') {
        if (action === 'add') res = await studentsAPI.addCGPA(student.id, crudForm)
        else res = await studentsAPI.updateCGPA(student.id, record.id, crudForm)
      }

      if (res.success) {
        showToast(res.message || `${type} record saved successfully`, 'success')
        setCrudModal({ open: false, type: '', action: 'add', record: null })
        loadStudentData(student.id)
      }
    } catch (err) {
      showToast(err.message || 'Error saving record', 'error')
    }
  }

  const handleCrudDelete = async (type, recordId) => {
    if (window.confirm(`Are you sure you want to delete this ${type} record?`)) {
      try {
        let res
        if (type === 'attendance') res = await studentsAPI.deleteAttendance(student.id, recordId)
        else if (type === 'marks') res = await studentsAPI.deleteMarks(student.id, recordId)
        else if (type === 'labs') res = await studentsAPI.deleteLab(student.id, recordId)
        else if (type === 'cgpa') res = await studentsAPI.deleteCGPA(student.id, recordId)

        if (res.success) {
          showToast(res.message || `${type} record deleted`, 'success')
          loadStudentData(student.id)
        }
      } catch (err) {
        showToast(err.message || 'Error deleting record', 'error')
      }
    }
  }

  // Update placement details
  const handlePlacementSubmit = async (e) => {
    e.preventDefault()
    try {
      const res = await studentsAPI.updatePlacement(student.id, placement)
      if (res.success) {
        showToast('Placement readiness records updated', 'success')
        loadStudentData(student.id)
      }
    } catch (err) {
      showToast(err.message || 'Failed to update placement details', 'error')
    }
  }

  // Quick stats computed
  const latestCGPA = cgpaRecords.length > 0 ? cgpaRecords[cgpaRecords.length - 1].cgpa : 0.0
  const latestSGPA = cgpaRecords.length > 0 ? cgpaRecords[cgpaRecords.length - 1].sgpa : 0.0

  return (
    <div className="flex flex-col gap-6">
      {/* ── SEARCH BAR ── */}
      <div className="relative w-full max-w-xl mx-auto md:mx-0">
        <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 shadow-lg backdrop-blur-md">
          <Search size={18} className="text-white/40" />
          <input
            type="text"
            placeholder="Search student profile by Name or ID..."
            value={searchQuery}
            onChange={e => { setSearchQuery(e.target.value); setShowSuggestions(true) }}
            onFocus={() => setShowSuggestions(true)}
            className="w-full bg-transparent text-sm text-white placeholder-white/30 outline-none"
          />
          {searchQuery && (
            <button onClick={() => { setSearchQuery(''); setSearchResults([]) }}>
              <X size={16} className="text-white/40 hover:text-white/80" />
            </button>
          )}
        </div>

        {/* Suggestion Dropdown */}
        <AnimatePresence>
          {showSuggestions && searchResults.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute top-full left-0 right-0 mt-2 z-50 rounded-2xl border bg-[#121212]/95 border-white/10 shadow-2xl backdrop-blur-xl max-h-60 overflow-y-auto"
            >
              {searchResults.map(s => (
                <div
                  key={s.id}
                  onClick={() => {
                    navigate(`/student-profile/${s.id}`)
                    setSearchQuery('')
                    setShowSuggestions(false)
                  }}
                  className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-white/5 transition-colors border-b border-white/5 last:border-0"
                >
                  <div>
                    <p className="text-xs font-semibold text-white">{s.name}</p>
                    <p className="text-[10px] text-white/45">{s.student_id} · {s.department} · Year {s.year}</p>
                  </div>
                  <ChevronRight size={14} className="text-white/30" />
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-[#FF8C00]/30 border-t-[#FF8C00] rounded-full animate-spin" />
        </div>
      )}

      {/* ── NOT SELECTED STATE ── */}
      {!loading && !student && (
        <div className="flex flex-col items-center justify-center text-center py-20 rounded-2xl bg-white/[0.02] border border-white/5">
          <User size={48} className="text-white/20 mb-4" />
          <h3 className="text-lg font-bold text-white mb-1">No Student Selected</h3>
          <p className="text-xs text-white/40 max-w-sm">Use the search box above to lookup a student profile, or check student rosters in the Student Management tab.</p>
        </div>
      )}

      {/* ── PROFILE DASHBOARD CONTENT ── */}
      {!loading && student && (
        <div className="flex flex-col gap-6">
          {/* Header Panel */}
          <div className="flex flex-col lg:flex-row gap-5 items-start lg:items-center justify-between p-6 rounded-2xl bg-white/[0.03] border border-white/10">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-lg text-black bg-gradient-to-br from-[#FF8C00] to-[#FFB347] flex-shrink-0">
                {student.name.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl font-bold text-white">{student.name}</h1>
                  <Badge variant={risk?.risk_level === 'Low' ? 'success' : risk?.risk_level === 'Medium' ? 'warning' : 'danger'}>
                    {risk?.risk_level || 'Low'} Risk
                  </Badge>
                </div>
                <p className="text-xs text-white/50 mt-1">
                  ID: <span className="text-white font-mono">{student.student_id}</span> · Dept: <span className="text-white">{student.department}</span> · Year {student.year} · Sem {student.semester}
                </p>
                <div className="flex gap-4 mt-2.5 flex-wrap">
                  <span className="flex items-center gap-1.5 text-[11px] text-white/40"><Mail size={12} /> {student.email}</span>
                  {student.phone && <span className="flex items-center gap-1.5 text-[11px] text-white/40"><Phone size={12} /> {student.phone}</span>}
                </div>
              </div>
            </div>
            <div className="flex gap-2.5 w-full sm:w-auto">
              <button
                onClick={() => setShowEditStudent(true)}
                className="flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-semibold border border-white/10 text-white/70 hover:bg-white/5 transition-all flex items-center justify-center gap-2"
              >
                <Edit3 size={12} /> Edit Profile
              </button>
              <button
                onClick={handleDeleteStudent}
                className="flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all flex items-center justify-center gap-2"
              >
                <Trash2 size={12} /> Delete Student
              </button>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <StatCard title="CGPA" value={latestCGPA.toFixed(2)} icon={Award} color="#FF8C00" subtitle={`SGPA: ${latestSGPA.toFixed(2)}`} />
            <StatCard title="Attendance" value={`${attSummary.overall_percentage}%`} icon={Clock} color="#4ade80" subtitle={`${attSummary.present}/${attSummary.total_classes} classes`} />
            <StatCard title="Placement Prep" value={placement?.readiness_score ? `${placement.readiness_score}/100` : '0/100'} icon={Briefcase} color="#3b82f6" subtitle={placement?.placement_status || 'Not Placed'} />
            <StatCard title="At-Risk Confidence" value={risk?.confidence ? `${risk.confidence}%` : '0%'} icon={AlertTriangle} color="#f87171" subtitle={`Factors: ${risk?.risk_factors?.length || 0}`} />
            <StatCard title="ML Predictions" value={risk?.risk_level || 'Low'} icon={Brain} color="#a855f7" subtitle="Dynamically Updated" />
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b border-white/5 overflow-x-auto whitespace-nowrap scrollbar-none gap-2">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'academics', label: 'Academics & CGPA', icon: TrendingUp },
              { id: 'marks', label: 'Subject Marks', icon: BookOpen },
              { id: 'attendance', label: 'Attendance', icon: Clock },
              { id: 'labs', label: 'Lab Scores', icon: FlaskConical },
              { id: 'placement', label: 'Placement Readiness', icon: Briefcase },
              { id: 'ai', label: 'AI Risk & Recs', icon: Brain },
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold transition-all border-b-2 -mb-px
                  ${activeTab === t.id ? 'border-[#FF8C00] text-[#FF8C00] bg-[#FF8C00]/5' : 'border-transparent text-white/50 hover:text-white/80'}`}
              >
                <t.icon size={13} /> {t.label}
              </button>
            ))}
          </div>

          {/* Tab Content Panels */}
          <div className="min-h-[300px]">
            {/* ── TAB: OVERVIEW ── */}
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="lg:col-span-2 flex flex-col gap-5">
                  {/* CGPA Semester Chart */}
                  <GlassCard className="p-5">
                    <h3 className="text-sm font-semibold text-white mb-4">Academic CGPA Performance Trend</h3>
                    {cgpaRecords.length > 0 ? (
                      <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={cgpaRecords} margin={{ left: -25, right: 10 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                          <XAxis dataKey="semester" tickFormatter={v => `Sem ${v}`} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                          <YAxis domain={[0, 10]} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                          <Tooltip contentStyle={{ background: '#121212', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px' }} />
                          <Line type="monotone" dataKey="cgpa" name="CGPA" stroke="#FF8C00" strokeWidth={2} dot={{ fill: '#FF8C00' }} />
                          <Line type="monotone" dataKey="sgpa" name="SGPA" stroke="#3b82f6" strokeWidth={1.5} strokeDasharray="3 3" dot={{ fill: '#3b82f6' }} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-40 flex items-center justify-center text-xs text-white/30">No CGPA history. Click "Academics" tab to add records.</div>
                    )}
                  </GlassCard>

                  {/* Subject Marks overview */}
                  <GlassCard className="p-5">
                    <h3 className="text-sm font-semibold text-white mb-4">Subject Total Score Distribution</h3>
                    {marks.length > 0 ? (
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={marks} margin={{ left: -25, right: 10 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                          <XAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                          <YAxis domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                          <Tooltip contentStyle={{ background: '#121212', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px' }} />
                          <Bar dataKey="total" name="Total Marks" fill="#FFB347" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-40 flex items-center justify-center text-xs text-white/30">No marks entered. Click "Subject Marks" tab to add records.</div>
                    )}
                  </GlassCard>
                </div>

                {/* Right side overview cards */}
                <div className="flex flex-col gap-5">
                  {/* AI Risk Indicator */}
                  <GlassCard className="p-5 flex flex-col gap-4">
                    <div className="flex items-center gap-2 text-white">
                      <Brain size={16} className="text-[#FF8C00]" />
                      <h4 className="text-sm font-semibold">AI Prediction Center</h4>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/50">Risk Level</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full
                        ${risk?.risk_level === 'Low' ? 'bg-emerald-500/10 text-emerald-400'
                        : risk?.risk_level === 'Medium' ? 'bg-amber-500/10 text-amber-400'
                        : 'bg-red-500/10 text-red-400'}`}>
                        {risk?.risk_level || 'Low'}
                      </span>
                    </div>
                    {risk?.risk_factors && risk.risk_factors.length > 0 ? (
                      <div className="flex flex-col gap-2">
                        <span className="text-[10px] uppercase font-semibold tracking-wider text-white/30">Risk Factors</span>
                        {risk.risk_factors.map((f, i) => (
                          <div key={i} className="flex gap-2 items-start p-2 rounded-lg bg-red-500/5 border border-red-500/10 text-[10px] text-red-300">
                            <AlertTriangle size={12} className="flex-shrink-0 mt-0.5" />
                            <span>{f}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex gap-2 items-start p-2 rounded-lg bg-emerald-500/5 border border-emerald-500/10 text-[10px] text-emerald-300">
                        <ShieldCheck size={12} className="flex-shrink-0 mt-0.5" />
                        <span>No academic risk factors detected. Student is on track.</span>
                      </div>
                    )}
                  </GlassCard>

                  {/* Top Recommendations */}
                  <GlassCard className="p-5 flex flex-col gap-4">
                    <div className="flex items-center gap-2 text-white">
                      <Lightbulb size={16} className="text-[#FFB347]" />
                      <h4 className="text-sm font-semibold">AI Recommendations</h4>
                    </div>
                    <div className="flex flex-col gap-2.5 max-h-60 overflow-y-auto">
                      {recs.length > 0 ? (
                        recs.slice(0, 2).map((r, i) => (
                          <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/5">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-semibold text-white truncate">{r.title}</span>
                              <span className={`text-[8px] font-bold uppercase px-1.5 py-0.5 rounded-full
                                ${r.priority === 'high' ? 'bg-red-500/15 text-red-400'
                                : r.priority === 'medium' ? 'bg-amber-500/15 text-amber-400'
                                : 'bg-green-500/15 text-green-400'}`}>
                                {r.priority}
                              </span>
                            </div>
                            <p className="text-[10px] text-white/50 leading-relaxed">{r.description}</p>
                          </div>
                        ))
                      ) : (
                        <span className="text-xs text-white/30">No recommendations available.</span>
                      )}
                    </div>
                  </GlassCard>
                </div>
              </div>
            )}

            {/* ── TAB: ACADEMICS / CGPA ── */}
            {activeTab === 'academics' && (
              <GlassCard className="p-5 flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Semester GPA & CGPA Log</h3>
                  <button
                    onClick={() => openCrudModal('cgpa', 'add')}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-black bg-gradient-to-r from-[#FF8C00] to-[#FFB347] flex items-center gap-1"
                  >
                    <Plus size={12} /> Add Result
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/5 text-white/40 uppercase text-[10px]">
                        <th className="py-2.5 px-3">Semester</th>
                        <th className="py-2.5 px-3">SGPA</th>
                        <th className="py-2.5 px-3">CGPA</th>
                        <th className="py-2.5 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cgpaRecords.length > 0 ? (
                        cgpaRecords.map((r, idx) => (
                          <tr key={r.id || idx} className="border-b border-white/5 hover:bg-white/[0.02]">
                            <td className="py-3 px-3 text-white font-medium">Semester {r.semester}</td>
                            <td className="py-3 px-3 text-white/80 font-mono">{r.sgpa.toFixed(2)}</td>
                            <td className="py-3 px-3 text-[#FFB347] font-bold font-mono">{r.cgpa.toFixed(2)}</td>
                            <td className="py-3 px-3 text-right flex justify-end gap-1.5">
                              <button
                                onClick={() => openCrudModal('cgpa', 'edit', r)}
                                className="p-1 rounded text-white/45 hover:text-[#3b82f6] hover:bg-[#3b82f6]/10"
                              >
                                <Edit3 size={12} />
                              </button>
                              <button
                                onClick={() => handleCrudDelete('cgpa', r.id)}
                                className="p-1 rounded text-white/45 hover:text-red-400 hover:bg-red-400/10"
                              >
                                <Trash2 size={12} />
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="py-10 text-center text-white/30">No semester CGPA history records found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </GlassCard>
            )}

            {/* ── TAB: SUBJECT MARKS ── */}
            {activeTab === 'marks' && (
              <GlassCard className="p-5 flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Subject Marks Log</h3>
                  <button
                    onClick={() => openCrudModal('marks', 'add')}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-black bg-gradient-to-r from-[#FF8C00] to-[#FFB347] flex items-center gap-1"
                  >
                    <Plus size={12} /> Add Marks
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/5 text-white/40 uppercase text-[10px]">
                        <th className="py-2.5 px-3">Subject</th>
                        <th className="py-2.5 px-3">Sem</th>
                        <th className="py-2.5 px-3">Internal</th>
                        <th className="py-2.5 px-3">Mid Exam</th>
                        <th className="py-2.5 px-3">Assignment</th>
                        <th className="py-2.5 px-3">Semester Exam</th>
                        <th className="py-2.5 px-3">Total</th>
                        <th className="py-2.5 px-3">Grade</th>
                        <th className="py-2.5 px-3">Type</th>
                        <th className="py-2.5 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {marks.length > 0 ? (
                        marks.map((m, idx) => (
                          <tr key={m.id || idx} className="border-b border-white/5 hover:bg-white/[0.02]">
                            <td className="py-3 px-3 text-white font-medium">{m.subject}</td>
                            <td className="py-3 px-3 text-white/50">Sem {m.semester}</td>
                            <td className="py-3 px-3 text-white/70">{m.internal_marks}</td>
                            <td className="py-3 px-3 text-white/70">{m.mid_marks}</td>
                            <td className="py-3 px-3 text-white/70">{m.assignment_marks}</td>
                            <td className="py-3 px-3 text-white/70">{m.semester_marks}</td>
                            <td className="py-3 px-3 text-white font-bold">{m.total}</td>
                            <td className="py-3 px-3">
                              <Badge variant={m.grade === 'F' ? 'danger' : ['O','A+','A'].includes(m.grade) ? 'success' : 'warning'}>
                                {m.grade}
                              </Badge>
                            </td>
                            <td className="py-3 px-3 text-white/50">{m.exam_type}</td>
                            <td className="py-3 px-3 text-right flex justify-end gap-1.5">
                              <button
                                onClick={() => openCrudModal('marks', 'edit', m)}
                                className="p-1 rounded text-white/45 hover:text-[#3b82f6] hover:bg-[#3b82f6]/10"
                              >
                                <Edit3 size={12} />
                              </button>
                              <button
                                onClick={() => handleCrudDelete('marks', m.id)}
                                className="p-1 rounded text-white/45 hover:text-red-400 hover:bg-red-400/10"
                              >
                                <Trash2 size={12} />
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="10" className="py-10 text-center text-white/30">No subject marks records found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </GlassCard>
            )}

            {/* ── TAB: ATTENDANCE ── */}
            {activeTab === 'attendance' && (
              <GlassCard className="p-5 flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Daily Attendance Log</h3>
                  <button
                    onClick={() => openCrudModal('attendance', 'add')}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-black bg-gradient-to-r from-[#FF8C00] to-[#FFB347] flex items-center gap-1"
                  >
                    <Plus size={12} /> Record Entry
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/5 text-white/40 uppercase text-[10px]">
                        <th className="py-2.5 px-3">Date</th>
                        <th className="py-2.5 px-3">Subject</th>
                        <th className="py-2.5 px-3">Sem</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendance.length > 0 ? (
                        attendance.map((a, idx) => (
                          <tr key={a.id || idx} className="border-b border-white/5 hover:bg-white/[0.02]">
                            <td className="py-3 px-3 text-white font-medium">{a.date}</td>
                            <td className="py-3 px-3 text-white/80">{a.subject}</td>
                            <td className="py-3 px-3 text-white/40">Sem {a.semester}</td>
                            <td className="py-3 px-3">
                              <Badge variant={a.status === 'Present' ? 'success' : a.status === 'Late' ? 'warning' : 'danger'}>
                                {a.status}
                              </Badge>
                            </td>
                            <td className="py-3 px-3 text-right flex justify-end gap-1.5">
                              <button
                                onClick={() => openCrudModal('attendance', 'edit', a)}
                                className="p-1 rounded text-white/45 hover:text-[#3b82f6] hover:bg-[#3b82f6]/10"
                              >
                                <Edit3 size={12} />
                              </button>
                              <button
                                onClick={() => handleCrudDelete('attendance', a.id)}
                                className="p-1 rounded text-white/45 hover:text-red-400 hover:bg-red-400/10"
                              >
                                <Trash2 size={12} />
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="py-10 text-center text-white/30">No attendance entries recorded.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </GlassCard>
            )}

            {/* ── TAB: LAB PERFORMANCE ── */}
            {activeTab === 'labs' && (
              <GlassCard className="p-5 flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Lab Experiment Scores</h3>
                  <button
                    onClick={() => openCrudModal('labs', 'add')}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-black bg-gradient-to-r from-[#FF8C00] to-[#FFB347] flex items-center gap-1"
                  >
                    <Plus size={12} /> Add Lab Score
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/5 text-white/40 uppercase text-[10px]">
                        <th className="py-2.5 px-3">Lab Subject</th>
                        <th className="py-2.5 px-3">Experiment</th>
                        <th className="py-2.5 px-3">Sem</th>
                        <th className="py-2.5 px-3">Obtained</th>
                        <th className="py-2.5 px-3">Max</th>
                        <th className="py-2.5 px-3">Viva</th>
                        <th className="py-2.5 px-3">Practical</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {labs.length > 0 ? (
                        labs.map((l, idx) => (
                          <tr key={l.id || idx} className="border-b border-white/5 hover:bg-white/[0.02]">
                            <td className="py-3 px-3 text-white font-medium">{l.subject}</td>
                            <td className="py-3 px-3 text-white/80 truncate max-w-[120px]">{l.experiment_name}</td>
                            <td className="py-3 px-3 text-white/40">Sem {l.semester}</td>
                            <td className="py-3 px-3 text-white font-bold">{l.marks_obtained}</td>
                            <td className="py-3 px-3 text-white/50">{l.max_marks}</td>
                            <td className="py-3 px-3 text-white/70">{l.viva_marks}</td>
                            <td className="py-3 px-3 text-white/70">{l.practical_marks}</td>
                            <td className="py-3 px-3">
                              <Badge variant={l.completion_status === 'Completed' ? 'success' : 'warning'}>
                                {l.completion_status}
                              </Badge>
                            </td>
                            <td className="py-3 px-3 text-right flex justify-end gap-1.5">
                              <button
                                onClick={() => openCrudModal('labs', 'edit', l)}
                                className="p-1 rounded text-white/45 hover:text-[#3b82f6] hover:bg-[#3b82f6]/10"
                              >
                                <Edit3 size={12} />
                              </button>
                              <button
                                onClick={() => handleCrudDelete('labs', l.id)}
                                className="p-1 rounded text-white/45 hover:text-red-400 hover:bg-red-400/10"
                              >
                                <Trash2 size={12} />
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="9" className="py-10 text-center text-white/30">No lab experiment scores found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </GlassCard>
            )}

            {/* ── TAB: PLACEMENT READINESS ── */}
            {activeTab === 'placement' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="lg:col-span-2">
                  <GlassCard className="p-5 flex flex-col gap-4">
                    <h3 className="text-sm font-semibold text-white">Update Placement Statistics</h3>
                    <form onSubmit={handlePlacementSubmit} className="flex flex-col gap-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[10px] font-medium text-white/60 mb-1 block">Coding Score (DSA)</label>
                          <input
                            type="number"
                            min="0" max="100"
                            value={placement?.coding_score || 0}
                            onChange={e => setPlacement(p => ({ ...p, coding_score: parseFloat(e.target.value) }))}
                            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-medium text-white/60 mb-1 block">Aptitude Score</label>
                          <input
                            type="number"
                            min="0" max="100"
                            value={placement?.aptitude_score || 0}
                            onChange={e => setPlacement(p => ({ ...p, aptitude_score: parseFloat(e.target.value) }))}
                            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-medium text-white/60 mb-1 block">Technical Interview Score</label>
                          <input
                            type="number"
                            min="0" max="100"
                            value={placement?.technical_score || 0}
                            onChange={e => setPlacement(p => ({ ...p, technical_score: parseFloat(e.target.value) }))}
                            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-medium text-white/60 mb-1 block">Communication Score</label>
                          <input
                            type="number"
                            min="0" max="100"
                            value={placement?.communication_score || 0}
                            onChange={e => setPlacement(p => ({ ...p, communication_score: parseFloat(e.target.value) }))}
                            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-medium text-white/60 mb-1 block">Projects Completed</label>
                          <input
                            type="number"
                            value={placement?.projects_count || 0}
                            onChange={e => setPlacement(p => ({ ...p, projects_count: parseInt(e.target.value) }))}
                            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-medium text-white/60 mb-1 block">Internships Completed</label>
                          <input
                            type="number"
                            value={placement?.internships_count || 0}
                            onChange={e => setPlacement(p => ({ ...p, internships_count: parseInt(e.target.value) }))}
                            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                          />
                        </div>
                      </div>

                      <div className="h-px bg-white/5 my-1" />

                      <div className="grid grid-cols-3 gap-3">
                        <div className="col-span-3 sm:col-span-1">
                          <label className="text-[10px] font-medium text-white/60 mb-1 block">Status</label>
                          <select
                            value={placement?.placement_status || 'Not Placed'}
                            onChange={e => setPlacement(p => ({ ...p, placement_status: e.target.value }))}
                            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                          >
                            <option value="Not Placed" className="bg-[#121212]">Not Placed</option>
                            <option value="Placed" className="bg-[#121212]">Placed</option>
                          </select>
                        </div>
                        <div className="col-span-3 sm:col-span-1">
                          <label className="text-[10px] font-medium text-white/60 mb-1 block">Placed Company</label>
                          <input
                            type="text"
                            placeholder="e.g. Google"
                            value={placement?.company_placed || ''}
                            onChange={e => setPlacement(p => ({ ...p, company_placed: e.target.value }))}
                            disabled={placement?.placement_status !== 'Placed'}
                            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none disabled:opacity-50"
                          />
                        </div>
                        <div className="col-span-3 sm:col-span-1">
                          <label className="text-[10px] font-medium text-white/60 mb-1 block">Package (LPA)</label>
                          <input
                            type="number"
                            step="0.1"
                            value={placement?.package_lpa || 0}
                            onChange={e => setPlacement(p => ({ ...p, package_lpa: parseFloat(e.target.value) }))}
                            disabled={placement?.placement_status !== 'Placed'}
                            className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none disabled:opacity-50"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="py-2.5 rounded-xl text-xs font-semibold text-black bg-gradient-to-r from-[#FF8C00] to-[#FFB347]"
                      >
                        Save Placement Metrics
                      </button>
                    </form>
                  </GlassCard>
                </div>

                {/* Placement skill spider/radar chart */}
                <div>
                  <GlassCard className="p-5 flex flex-col gap-4">
                    <h3 className="text-sm font-semibold text-white">Placement Skill Index</h3>
                    {placement ? (
                      <ResponsiveContainer width="100%" height={220}>
                        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={[
                          { name: 'Coding', value: placement.coding_score },
                          { name: 'Aptitude', value: placement.aptitude_score },
                          { name: 'Technical', value: placement.technical_score },
                          { name: 'Comm', value: placement.communication_score },
                        ]}>
                          <PolarGrid stroke="rgba(255,255,255,0.05)" />
                          <PolarAngleAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10 }} />
                          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                          <Radar name="Student" dataKey="value" stroke="#FF8C00" fill="#FF8C00" fillOpacity={0.2} />
                        </RadarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-40 flex items-center justify-center text-xs text-white/30">No placement metrics recorded.</div>
                    )}
                  </GlassCard>
                </div>
              </div>
            )}

            {/* ── TAB: AI RISK & RECOMMENDATIONS ── */}
            {activeTab === 'ai' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Risk Predictor Card */}
                <GlassCard className="p-5 flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-white">
                    <Brain size={16} className="text-[#FF8C00]" />
                    <h3 className="text-sm font-semibold">AI Risk Diagnosis</h3>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                    <div>
                      <p className="text-xs text-white/50">Overall Risk Level</p>
                      <h4 className={`text-xl font-bold mt-1
                        ${risk?.risk_level === 'Low' ? 'text-emerald-400'
                        : risk?.risk_level === 'Medium' ? 'text-amber-400'
                        : 'text-red-400'}`}>
                        {risk?.risk_level || 'Low'} Risk
                      </h4>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-white/50">Diagnosis Confidence</p>
                      <h4 className="text-xl font-mono font-bold text-white mt-1">{risk?.confidence || 90}%</h4>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-white/60 mb-2">Diagnosed Causes & Risk Factors</h4>
                    <div className="flex flex-col gap-2">
                      {risk?.risk_factors && risk.risk_factors.length > 0 ? (
                        risk.risk_factors.map((f, i) => (
                          <div key={i} className="flex gap-2 items-start p-3 rounded-xl bg-red-500/5 border border-red-500/10 text-xs text-red-300">
                            <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" />
                            <span>{f}</span>
                          </div>
                        ))
                      ) : (
                        <div className="flex gap-2 items-start p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-xs text-emerald-300">
                          <ShieldCheck size={14} className="flex-shrink-0 mt-0.5" />
                          <span>Student academic markers are fully aligned with college targets. Risk is negligible.</span>
                        </div>
                      )}
                    </div>
                  </div>
                </GlassCard>

                {/* AI Recommendations */}
                <GlassCard className="p-5 flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-white">
                    <Lightbulb size={16} className="text-[#FFB347]" />
                    <h3 className="text-sm font-semibold">Personalized AI Action Plan</h3>
                  </div>

                  <div className="flex flex-col gap-3 max-h-[380px] overflow-y-auto pr-1">
                    {recs.length > 0 ? (
                      recs.map((r, i) => (
                        <div key={i} className="p-3.5 rounded-2xl bg-white/5 border border-white/5 flex flex-col gap-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white">{r.title}</span>
                            <span className={`text-[8px] uppercase font-bold px-2 py-0.5 rounded-full
                              ${r.priority === 'high' ? 'bg-red-500/15 text-red-400'
                              : r.priority === 'medium' ? 'bg-amber-500/15 text-amber-400'
                              : 'bg-green-500/15 text-green-400'}`}>
                              {r.priority} Priority
                            </span>
                          </div>
                          <p className="text-[11px] text-white/50 leading-relaxed">{r.description}</p>
                          {r.actions && (
                            <div className="flex flex-col gap-1 mt-1 pl-1 border-l border-white/10">
                              <span className="text-[9px] uppercase font-bold text-white/30 mb-0.5">Recommended Actions:</span>
                              {r.actions.map((act, idx) => (
                                <div key={idx} className="flex items-center gap-1.5 text-[10px] text-white/70">
                                  <Check size={10} className="text-[#FF8C00]" />
                                  <span>{act}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <span className="text-xs text-white/30 text-center py-10">No AI actions recommended at this time.</span>
                    )}
                  </div>
                </GlassCard>
              </div>
            )}
          </div>

          {/* Edit Student Info Modal */}
          <Modal isOpen={showEditStudent} onClose={() => setShowEditStudent(false)} title="Edit Student Profile">
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-[10px] font-medium text-white/60 mb-1 block">Full Name</label>
                <input
                  type="text"
                  value={studentForm.name || ''}
                  onChange={e => setStudentForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-medium text-white/60 mb-1 block">Student ID (Roll Number)</label>
                <input
                  type="text"
                  value={studentForm.student_id || ''}
                  onChange={e => setStudentForm(f => ({ ...f, student_id: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-medium text-white/60 mb-1 block">Department</label>
                  <select
                    value={studentForm.department || ''}
                    onChange={e => setStudentForm(f => ({ ...f, department: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                  >
                    {DEPTS.map(d => <option key={d} value={d} className="bg-[#121212]">{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-medium text-white/60 mb-1 block">Year</label>
                  <select
                    value={studentForm.year || 1}
                    onChange={e => setStudentForm(f => ({ ...f, year: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                  >
                    {[1, 2, 3, 4].map(y => <option key={y} value={y} className="bg-[#121212]">Year {y}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-medium text-white/60 mb-1 block">Semester</label>
                  <select
                    value={studentForm.semester || 1}
                    onChange={e => setStudentForm(f => ({ ...f, semester: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s} className="bg-[#121212]">Semester {s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-medium text-white/60 mb-1 block">Phone</label>
                  <input
                    type="text"
                    value={studentForm.phone || ''}
                    onChange={e => setStudentForm(f => ({ ...f, phone: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-medium text-white/60 mb-1 block">Email Address</label>
                <input
                  type="email"
                  value={studentForm.email || ''}
                  onChange={e => setStudentForm(f => ({ ...f, email: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                />
              </div>
              <button
                onClick={handleUpdateStudent}
                className="py-2.5 rounded-xl text-xs font-semibold text-black bg-gradient-to-r from-[#FF8C00] to-[#FFB347]"
              >
                Update Profile
              </button>
            </div>
          </Modal>

          {/* Sub-resource CRUD Modal */}
          <Modal
            isOpen={crudModal.open}
            onClose={() => setCrudModal({ open: false, type: '', action: 'add', record: null })}
            title={`${crudModal.action === 'add' ? 'Add New' : 'Edit'} ${crudModal.type === 'cgpa' ? 'Semester Result' : crudModal.type}`}
          >
            <div className="flex flex-col gap-4">
              {/* Type: ATTENDANCE */}
              {crudModal.type === 'attendance' && (
                <>
                  <div>
                    <label className="text-[10px] font-medium text-white/60 mb-1 block">Subject Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Data Structures"
                      value={crudForm.subject || ''}
                      onChange={e => setCrudForm(f => ({ ...f, subject: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-medium text-white/60 mb-1 block">Date</label>
                      <input
                        type="date"
                        value={crudForm.date || ''}
                        onChange={e => setCrudForm(f => ({ ...f, date: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium text-white/60 mb-1 block">Semester</label>
                      <select
                        value={crudForm.semester || 1}
                        onChange={e => setCrudForm(f => ({ ...f, semester: parseInt(e.target.value) }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s} className="bg-[#121212]">Semester {s}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-medium text-white/60 mb-1 block">Attendance Status</label>
                    <div className="flex gap-2">
                      {['Present', 'Absent', 'Late'].map(st => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setCrudForm(f => ({ ...f, status: st }))}
                          className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all
                            ${crudForm.status === st
                              ? 'bg-[#FF8C00]/10 border-[#FF8C00] text-[#FF8C00]'
                              : 'bg-white/5 border-white/10 text-white/60'}`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Type: MARKS */}
              {crudModal.type === 'marks' && (
                <>
                  <div>
                    <label className="text-[10px] font-medium text-white/60 mb-1 block">Subject Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Machine Learning"
                      value={crudForm.subject || ''}
                      onChange={e => setCrudForm(f => ({ ...f, subject: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-medium text-white/60 mb-1 block">Semester</label>
                      <select
                        value={crudForm.semester || 1}
                        onChange={e => setCrudForm(f => ({ ...f, semester: parseInt(e.target.value) }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s} className="bg-[#121212]">Semester {s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-medium text-white/60 mb-1 block">Exam Type</label>
                      <select
                        value={crudForm.exam_type || 'Regular'}
                        onChange={e => setCrudForm(f => ({ ...f, exam_type: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                      >
                        {EXAM_TYPES.map(et => <option key={et} value={et} className="bg-[#121212]">{et}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-medium text-white/60 mb-1 block">Internal Marks (Max 20)</label>
                      <input
                        type="number"
                        min="0" max="20"
                        value={crudForm.internal_marks || 0}
                        onChange={e => setCrudForm(f => ({ ...f, internal_marks: parseFloat(e.target.value) }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium text-white/60 mb-1 block">Mid Exam Marks (Max 20)</label>
                      <input
                        type="number"
                        min="0" max="20"
                        value={crudForm.mid_marks || 0}
                        onChange={e => setCrudForm(f => ({ ...f, mid_marks: parseFloat(e.target.value) }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium text-white/60 mb-1 block">Assignment Marks (Max 10)</label>
                      <input
                        type="number"
                        min="0" max="10"
                        value={crudForm.assignment_marks || 0}
                        onChange={e => setCrudForm(f => ({ ...f, assignment_marks: parseFloat(e.target.value) }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium text-white/60 mb-1 block">Semester Exam Marks (Max 50)</label>
                      <input
                        type="number"
                        min="0" max="50"
                        value={crudForm.semester_marks || 0}
                        onChange={e => setCrudForm(f => ({ ...f, semester_marks: parseFloat(e.target.value) }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Type: LABS */}
              {crudModal.type === 'labs' && (
                <>
                  <div>
                    <label className="text-[10px] font-medium text-white/60 mb-1 block">Lab Subject Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Data Structures Lab"
                      value={crudForm.subject || ''}
                      onChange={e => setCrudForm(f => ({ ...f, subject: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-medium text-white/60 mb-1 block">Experiment Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Binary Search Tree Implementation"
                      value={crudForm.experiment_name || ''}
                      onChange={e => setCrudForm(f => ({ ...f, experiment_name: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-medium text-white/60 mb-1 block">Marks Obtained</label>
                      <input
                        type="number"
                        value={crudForm.marks_obtained || 0}
                        onChange={e => setCrudForm(f => ({ ...f, marks_obtained: parseFloat(e.target.value) }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium text-white/60 mb-1 block">Max Marks</label>
                      <input
                        type="number"
                        value={crudForm.max_marks || 50}
                        onChange={e => setCrudForm(f => ({ ...f, max_marks: parseFloat(e.target.value) }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium text-white/60 mb-1 block">Viva Marks</label>
                      <input
                        type="number"
                        value={crudForm.viva_marks || 0}
                        onChange={e => setCrudForm(f => ({ ...f, viva_marks: parseFloat(e.target.value) }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium text-white/60 mb-1 block">Practical Exam Marks</label>
                      <input
                        type="number"
                        value={crudForm.practical_marks || 0}
                        onChange={e => setCrudForm(f => ({ ...f, practical_marks: parseFloat(e.target.value) }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-medium text-white/60 mb-1 block">Semester</label>
                      <select
                        value={crudForm.semester || 1}
                        onChange={e => setCrudForm(f => ({ ...f, semester: parseInt(e.target.value) }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s} className="bg-[#121212]">Semester {s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-medium text-white/60 mb-1 block">Status</label>
                      <select
                        value={crudForm.completion_status || 'Completed'}
                        onChange={e => setCrudForm(f => ({ ...f, completion_status: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                      >
                        <option value="Completed" className="bg-[#121212]">Completed</option>
                        <option value="Pending" className="bg-[#121212]">Pending</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              {/* Type: CGPA */}
              {crudModal.type === 'cgpa' && (
                <>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] font-medium text-white/60 mb-1 block">Semester</label>
                      <input
                        type="number"
                        min="1" max="8"
                        value={crudForm.semester || 1}
                        onChange={e => setCrudForm(f => ({ ...f, semester: parseInt(e.target.value) }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium text-white/60 mb-1 block">SGPA</label>
                      <input
                        type="number"
                        step="0.01" min="0" max="10"
                        value={crudForm.sgpa || 0}
                        onChange={e => setCrudForm(f => ({ ...f, sgpa: parseFloat(e.target.value) }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-medium text-white/60 mb-1 block">CGPA</label>
                      <input
                        type="number"
                        step="0.01" min="0" max="10"
                        value={crudForm.cgpa || 0}
                        onChange={e => setCrudForm(f => ({ ...f, cgpa: parseFloat(e.target.value) }))}
                        className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none font-mono"
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                onClick={handleCrudSubmit}
                className="py-2.5 rounded-xl text-xs font-semibold text-black bg-gradient-to-r from-[#FF8C00] to-[#FFB347] mt-2"
              >
                Save Changes
              </button>
            </div>
          </Modal>
        </div>
      )}
    </div>
  )
}

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Users, Plus, Edit3, Trash2, Eye, Search, Filter } from 'lucide-react'
import { studentsAPI, predictionsAPI } from '../services/api'
import { useToast } from '../context/ToastContext'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import DataTable from '../components/ui/DataTable'
import StatCard from '../components/ui/StatCard'

const DEPTS = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT']
const blank = { student_id: '', name: '', email: '', department: 'CSE', year: 1, semester: 1, phone: '' }

export default function StudentManagement() {
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [form, setForm] = useState(blank)
  const [deptFilter, setDeptFilter] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [deleteId, setDeleteId] = useState(null)

  // Statistics from backend
  const [stats, setStats] = useState({ total: 0, active: 0, atRisk: 0 })

  // Load students list
  const loadStudents = async () => {
    setLoading(true)
    try {
      const res = await studentsAPI.getAll({
        search: searchQuery,
        department: deptFilter
      })
      if (res.success) {
        setStudents(res.data)
      }
    } catch (err) {
      showToast(err.message || 'Failed to fetch student records', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Load stats
  const loadStats = async () => {
    try {
      const sRes = await studentsAPI.getStats()
      const rRes = await predictionsAPI.getRiskOverview()
      
      let activeCount = 0
      let atRiskCount = 0
      if (rRes.success && rRes.data?.distribution) {
        rRes.data.distribution.forEach(d => {
          if (d.risk === 'Low') activeCount += d.count
          else atRiskCount += d.count
        })
      }

      setStats({
        total: sRes.success ? sRes.data.total : 0,
        active: activeCount,
        atRisk: atRiskCount
      })
    } catch (err) {
      console.error('Stats loading error', err)
    }
  }

  useEffect(() => {
    loadStudents()
  }, [deptFilter, searchQuery])

  useEffect(() => {
    loadStats()
  }, [students])

  const save = async () => {
    // Validation
    if (!form.student_id || !form.name || !form.email) {
      showToast('Please fill in student ID, Name, and Email', 'warning')
      return
    }

    try {
      if (editTarget) {
        const res = await studentsAPI.update(editTarget.id, form)
        if (res.success) {
          showToast('Student record updated successfully', 'success')
          setShowAdd(false)
          setEditTarget(null)
          setForm(blank)
          loadStudents()
        }
      } else {
        const res = await studentsAPI.create(form)
        if (res.success) {
          showToast('Student profile created successfully', 'success')
          setShowAdd(false)
          setForm(blank)
          loadStudents()
        }
      }
    } catch (err) {
      showToast(err.message || 'Failed to save student record', 'error')
    }
  }

  const handleDelete = async () => {
    try {
      const res = await studentsAPI.delete(deleteId)
      if (res.success) {
        showToast('Student deleted successfully', 'success')
        setDeleteId(null)
        loadStudents()
      }
    } catch (err) {
      showToast(err.message || 'Failed to delete student', 'error')
    }
  }

  const columns = [
    { key: 'student_id', label: 'Student ID' },
    { key: 'name', label: 'Name' },
    { key: 'department', label: 'Dept' },
    { key: 'year', label: 'Year', render: v => `Year ${v}` },
    { key: 'semester', label: 'Semester', render: v => `Sem ${v}` },
    { key: 'id', label: 'Actions', render: (id, row) => (
      <div className="flex gap-2">
        <button className="p-1.5 rounded-lg text-white/40 hover:text-emerald-400 hover:bg-emerald-400/10 transition-all"
          title="View Student Profile"
          onClick={e => { e.stopPropagation(); navigate(`/student-profile/${row.id}`) }}>
          <Eye size={14} />
        </button>
        <button className="p-1.5 rounded-lg text-white/40 hover:text-blue-400 hover:bg-blue-400/10 transition-all"
          title="Edit Details"
          onClick={e => { e.stopPropagation(); setEditTarget(row); setForm({ ...row }); setShowAdd(true) }}>
          <Edit3 size={14} />
        </button>
        <button className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-400/10 transition-all"
          title="Delete Student"
          onClick={e => { e.stopPropagation(); setDeleteId(row.id) }}>
          <Trash2 size={14} />
        </button>
      </div>
    )}
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Student Management</h1>
          <p className="text-white/50 text-sm mt-1">Add, update, and manage student profiles</p>
        </div>
        <button onClick={() => { setEditTarget(null); setForm(blank); setShowAdd(true) }}
          className="px-4 py-2 rounded-xl text-sm font-semibold text-black flex items-center gap-2"
          style={{ background: 'linear-gradient(135deg,#FF8C00,#FFB347)' }}>
          <Plus size={16} /> Add Student
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total Students" value={stats.total} icon={Users} color="#FF8C00" />
        <StatCard title="Active Status" value={stats.active} icon={Users} color="#4ade80" />
        <StatCard title="At Risk Status" value={stats.atRisk} icon={Users} color="#ef4444" />
        <StatCard title="Departments" value={DEPTS.length} icon={Users} color="#60a5fa" />
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setDeptFilter('')}
            className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
            style={!deptFilter ? { background: 'linear-gradient(135deg,#FF8C00,#FFB347)', color: '#000' } : { background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.5)' }}>
            All
          </button>
          {DEPTS.map(d => (
            <button key={d} onClick={() => setDeptFilter(d)}
              className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
              style={deptFilter === d ? { background: 'linear-gradient(135deg,#FF8C00,#FFB347)', color: '#000' } : { background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.5)' }}>
              {d}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 w-full sm:w-60">
          <Search size={14} className="text-white/40" />
          <input
            type="text"
            placeholder="Search students..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-xs text-white placeholder-white/30 outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <DataTable columns={columns} data={students} loading={loading} searchable={false} pageSize={8} />
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={showAdd} onClose={() => { setShowAdd(false); setEditTarget(null) }} title={editTarget ? 'Edit Student' : 'Add Student'}>
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-medium text-white/60 capitalize mb-1 block">Student ID (Roll Number)</label>
            <input value={form.student_id || ''} onChange={e => setForm(f => ({ ...f, student_id: e.target.value }))}
              placeholder="e.g. 21CS001"
              className="w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-white/30 outline-none"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }} />
          </div>
          <div>
            <label className="text-xs font-medium text-white/60 capitalize mb-1 block">Name</label>
            <input value={form.name || ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Arjun Kumar"
              className="w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-white/30 outline-none"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }} />
          </div>
          <div>
            <label className="text-xs font-medium text-white/60 capitalize mb-1 block">Email</label>
            <input value={form.email || ''} type="email" onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="e.g. arjun@college.edu"
              className="w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-white/30 outline-none"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }} />
          </div>
          <div>
            <label className="text-xs font-medium text-white/60 capitalize mb-1 block">Phone</label>
            <input value={form.phone || ''} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              placeholder="e.g. 9876543210"
              className="w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-white/30 outline-none"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-white/60 mb-1 block">Department</label>
              <select value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl text-sm text-white outline-none"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                {DEPTS.map(d => <option key={d} value={d} style={{ background: '#161616' }}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-white/60 mb-1 block">Year</label>
              <select value={form.year} onChange={e => setForm(f => ({ ...f, year: Number(e.target.value) }))}
                className="w-full px-4 py-2.5 rounded-xl text-sm text-white outline-none"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                {[1,2,3,4].map(y => <option key={y} value={y} style={{ background: '#161616' }}>Year {y}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-white/60 mb-1 block">Semester</label>
              <select value={form.semester} onChange={e => setForm(f => ({ ...f, semester: Number(e.target.value) }))}
                className="w-full px-4 py-2.5 rounded-xl text-sm text-white outline-none"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s} style={{ background: '#161616' }}>Sem {s}</option>)}
              </select>
            </div>
          </div>
          <button onClick={save} className="py-2.5 rounded-xl text-sm font-semibold text-black"
            style={{ background: 'linear-gradient(135deg,#FF8C00,#FFB347)' }}>
            {editTarget ? 'Update Student' : 'Add Student'}
          </button>
        </div>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Confirm Delete" size="sm">
        <p className="text-sm text-white/70 mb-5">Are you sure you want to delete this student? This action cannot be undone.</p>
        <div className="flex gap-3">
          <button onClick={() => setDeleteId(null)} className="flex-1 py-2 rounded-xl text-sm border border-white/10 text-white/70 hover:bg-white/5">Cancel</button>
          <button onClick={handleDelete}
            className="flex-1 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: 'rgba(239,68,68,0.8)' }}>Delete</button>
        </div>
      </Modal>
    </div>
  )
}

import { useState } from 'react'
import { motion } from 'framer-motion'
import { FileSpreadsheet, Download, FileText, Users, ClipboardCheck, BookOpen, Briefcase } from 'lucide-react'

const reportTypes = [
  { id: 'student', icon: Users, title: 'Student Report', description: 'Complete academic profile with marks, attendance, and CGPA', color: '#FF8C00' },
  { id: 'subject', icon: BookOpen, title: 'Subject Report', description: 'Subject-wise performance analysis and grade distribution', color: '#60a5fa' },
  { id: 'attendance', icon: ClipboardCheck, title: 'Attendance Report', description: 'Detailed attendance records and low attendance alerts', color: '#4ade80' },
  { id: 'semester', icon: FileText, title: 'Semester Report', description: 'Semester-wise CGPA trends and academic progress', color: '#FFB347' },
  { id: 'placement', icon: Briefcase, title: 'Placement Report', description: 'Placement readiness, placed students, and company analysis', color: '#a855f7' },
]

const mockReport = {
  student: { title: 'Student Report', rows: [
    ['Student ID', '21CS001'], ['Name', 'Arjun Kumar'], ['Department', 'CSE'],
    ['Semester', '6'], ['CGPA', '8.42'], ['Attendance', '88.5%'],
    ['Lab Score', '82%'], ['Placement Status', 'Not Placed'], ['Risk Level', 'Low']
  ]},
  attendance: { title: 'Attendance Report', rows: [
    ['Total Students', '80'], ['Average Attendance', '79.2%'], ['Below 75%', '14'],
    ['Critical (<60%)', '3'], ['Perfect Attendance', '8'], ['Highest Subject', 'DS Lab (92%)']
  ]},
}

export default function Reports() {
  const [selected, setSelected] = useState(null)
  const [generated, setGenerated] = useState(null)

  const generate = (id) => {
    setSelected(id)
    setTimeout(() => setGenerated(mockReport[id] || mockReport['student']), 500)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Reports & Analytics</h1>
        <p className="text-white/50 text-sm mt-1">Generate comprehensive academic reports and export data</p>
      </div>

      {/* Report Type Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {reportTypes.map((r, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            whileHover={{ y: -3 }}
            className="rounded-2xl p-5 cursor-pointer transition-all"
            style={{
              background: selected === r.id ? `${r.color}15` : 'rgba(255,255,255,0.04)',
              border: selected === r.id ? `1px solid ${r.color}40` : '1px solid rgba(255,255,255,0.08)'
            }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
              style={{ background: `${r.color}20` }}>
              <r.icon size={20} style={{ color: r.color }} />
            </div>
            <h3 className="text-sm font-semibold text-white mb-1">{r.title}</h3>
            <p className="text-xs text-white/50 mb-4">{r.description}</p>
            <button onClick={() => generate(r.id)}
              className="w-full py-2 rounded-xl text-xs font-semibold transition-all"
              style={{ background: 'linear-gradient(135deg,#FF8C00,#FFB347)', color: '#000' }}>
              Generate Report
            </button>
          </motion.div>
        ))}
      </div>

      {/* Generated Report Preview */}
      {generated && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <FileSpreadsheet size={18} className="text-[#FF8C00]" />
              {generated.title}
            </h3>
            <div className="flex gap-2">
              <button onClick={() => alert('PDF export coming soon!')}
                className="px-4 py-1.5 rounded-xl text-xs font-medium text-white border border-white/10 hover:bg-white/5 flex items-center gap-1">
                <Download size={13} /> PDF
              </button>
              <button onClick={() => alert('Excel export coming soon!')}
                className="px-4 py-1.5 rounded-xl text-xs font-semibold text-black flex items-center gap-1"
                style={{ background: 'linear-gradient(135deg,#FF8C00,#FFB347)' }}>
                <Download size={13} /> Excel
              </button>
            </div>
          </div>
          <div className="overflow-hidden rounded-xl" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
            <table className="w-full">
              <tbody>
                {generated.rows.map(([label, value], i) => (
                  <tr key={i} className="border-b" style={{ borderColor: 'rgba(255,255,255,0.05)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
                    <td className="px-4 py-3 text-sm font-medium text-white/50 w-48">{label}</td>
                    <td className="px-4 py-3 text-sm text-white font-medium">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-white/30 mt-3">Generated on {new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })}</p>
        </motion.div>
      )}
    </div>
  )
}

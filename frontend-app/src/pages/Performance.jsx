import { motion } from 'framer-motion'
import { BarChart3, TrendingUp, Award, Star } from 'lucide-react'
import StatCard from '../components/ui/StatCard'
import BarChartWidget from '../components/charts/BarChartWidget'
import PieChartWidget from '../components/charts/PieChartWidget'
import LineChartWidget from '../components/charts/LineChartWidget'
import HeatmapWidget from '../components/charts/HeatmapWidget'
import Badge from '../components/ui/Badge'

const subjectPerf = [
  { subject: 'Maths', avg: 82 }, { subject: 'Physics', avg: 71 },
  { subject: 'DSA', avg: 88 }, { subject: 'DBMS', avg: 76 },
  { subject: 'OS', avg: 65 }, { subject: 'CN', avg: 74 },
  { subject: 'SE', avg: 79 }, { subject: 'ML', avg: 61 },
]

const gradeData = [
  { name: 'O', count: 42 }, { name: 'A+', count: 85 },
  { name: 'A', count: 120 }, { name: 'B+', count: 95 },
  { name: 'B', count: 60 }, { name: 'C', count: 30 }, { name: 'F', count: 18 }
]

const semTrend = [
  { semester: 'Sem 1', cgpa: 7.2 }, { semester: 'Sem 2', cgpa: 7.6 },
  { semester: 'Sem 3', cgpa: 7.8 }, { semester: 'Sem 4', cgpa: 8.1 },
  { semester: 'Sem 5', cgpa: 8.0 }, { semester: 'Sem 6', cgpa: 8.3 },
]

const heatData = []
const subjects = ['DSA','DBMS','OS','CN','SE','ML']
const semesters = ['Sem 1','Sem 2','Sem 3','Sem 4','Sem 5','Sem 6']
subjects.forEach(subj => semesters.forEach(sem => {
  heatData.push({ x: sem, y: subj, semester: sem, subject: subj, value: Math.round(55 + Math.random() * 40) })
}))

const rankings = [
  { rank: 1, name: 'Arjun Kumar', id: '21CS001', dept: 'CSE', cgpa: 9.4 },
  { rank: 2, name: 'Priya Sharma', id: '21CS015', dept: 'CSE', cgpa: 9.2 },
  { rank: 3, name: 'Ananya Reddy', id: '21ECE002', dept: 'ECE', cgpa: 9.1 },
  { rank: 4, name: 'Vikram Nair', id: '22IT003', dept: 'IT', cgpa: 8.9 },
  { rank: 5, name: 'Divya Patel', id: '21CSE008', dept: 'CSE', cgpa: 8.8 },
  { rank: 6, name: 'Karthik Rao', id: '22ECE012', dept: 'ECE', cgpa: 8.7 },
  { rank: 7, name: 'Sneha Iyer', id: '21IT007', dept: 'IT', cgpa: 8.6 },
  { rank: 8, name: 'Rahul Singh', id: '22CSE019', dept: 'CSE', cgpa: 8.5 },
]

const medalColors = ['#FFD700', '#C0C0C0', '#CD7F32']

export default function Performance() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Performance Analytics</h1>
        <p className="text-white/50 text-sm mt-1">Comprehensive academic performance analysis and insights</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Average CGPA" value="7.94" icon={BarChart3} trend={2.8} color="#FF8C00" />
        <StatCard title="Highest CGPA" value="9.4" icon={Award} color="#fbbf24" />
        <StatCard title="Pass Rate" value="96.8%" icon={TrendingUp} trend={1.2} color="#4ade80" />
        <StatCard title="Top Grade (O)" value="42" icon={Star} color="#a855f7" suffix=" students" />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-base font-semibold text-white mb-4">Subject-wise Performance</h3>
          <BarChartWidget data={subjectPerf} dataKey="avg" xAxisKey="subject" color="#FF8C00" height={260}
            gradientColors={subjectPerf.map(s => s.avg >= 75 ? '#22c55e' : s.avg >= 60 ? '#FF8C00' : '#ef4444')} />
        </div>
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-base font-semibold text-white mb-4">Grade Distribution</h3>
          <PieChartWidget data={gradeData} dataKey="count" nameKey="name" height={260} />
        </div>
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-base font-semibold text-white mb-4">Semester CGPA Trend</h3>
          <LineChartWidget data={semTrend} xAxisKey="semester"
            lines={[{ dataKey: 'cgpa', color: '#FF8C00', name: 'Avg CGPA' }]} height={260} />
        </div>
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-base font-semibold text-white mb-4">Performance Heatmap</h3>
          <HeatmapWidget data={heatData} xLabels={semesters} yLabels={subjects} />
        </div>
      </div>

      {/* Student Rankings */}
      <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="flex items-center gap-2 mb-5">
          <Award size={18} className="text-[#FF8C00]" />
          <h3 className="text-base font-semibold text-white">Top Performers</h3>
        </div>
        <div className="flex flex-col gap-2">
          {rankings.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              className="flex items-center gap-4 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
                style={{ background: i < 3 ? `${medalColors[i]}20` : 'rgba(255,255,255,0.06)', color: i < 3 ? medalColors[i] : 'rgba(255,255,255,0.5)' }}>
                {s.rank}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{s.name}</p>
                <p className="text-xs text-white/40">{s.id} · {s.dept}</p>
              </div>
              <span className="text-lg font-bold" style={{ color: '#FF8C00' }}>{s.cgpa}</span>
              <Badge variant={s.cgpa >= 9 ? 'success' : s.cgpa >= 8 ? 'info' : 'neutral'}>CGPA</Badge>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

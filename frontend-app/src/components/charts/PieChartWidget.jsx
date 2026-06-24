import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const COLORS = ['#FF8C00', '#FFB347', '#EDE9DD', '#DCC9A9', '#4ECDC4', '#FF6B6B', '#95E1D3', '#F38181']

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="px-3 py-2 rounded-xl text-sm" style={{ background: '#1E1E1E', border: '1px solid rgba(255,255,255,0.1)' }}>
        <p style={{ color: payload[0].payload.fill }}>{payload[0].name}: <strong>{payload[0].value}</strong></p>
        {payload[0].payload.percentage && <p className="text-white/50">{payload[0].payload.percentage}%</p>}
      </div>
    )
  }
  return null
}

export default function PieChartWidget({ data = [], dataKey = 'count', nameKey = 'name', title, colors = COLORS, height = 280 }) {
  return (
    <div className="flex flex-col gap-3">
      {title && <h4 className="text-sm font-semibold text-white/70">{title}</h4>}
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie data={data} dataKey={dataKey} nameKey={nameKey} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3}>
            {data.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} stroke="none" />)}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend iconType="circle" iconSize={8} formatter={v => <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>{v}</span>} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

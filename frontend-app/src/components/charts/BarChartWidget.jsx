import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="px-3 py-2 rounded-xl text-sm" style={{ background: '#1E1E1E', border: '1px solid rgba(255,255,255,0.1)' }}>
        <p className="text-white/60 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>
        ))}
      </div>
    )
  }
  return null
}

export default function BarChartWidget({ data = [], dataKey = 'value', xAxisKey = 'name', title, color = '#FF8C00', height = 280, gradientColors }) {
  return (
    <div className="flex flex-col gap-3">
      {title && <h4 className="text-sm font-semibold text-white/70">{title}</h4>}
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
          <XAxis dataKey={xAxisKey} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey={dataKey} fill={color} radius={[6, 6, 0, 0]}>
            {(gradientColors || []).length > 0
              ? data.map((_, i) => <Cell key={i} fill={gradientColors[i % gradientColors.length]} />)
              : null}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

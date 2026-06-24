import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="px-3 py-2 rounded-xl text-sm" style={{ background: '#1E1E1E', border: '1px solid rgba(255,255,255,0.1)' }}>
        <p className="text-white/60 mb-1">{label}</p>
        {payload.map((p, i) => <p key={i} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>)}
      </div>
    )
  }
  return null
}

export default function LineChartWidget({ data = [], lines = [{ dataKey: 'value', color: '#FF8C00', name: 'Value' }], xAxisKey = 'name', title, height = 280 }) {
  return (
    <div className="flex flex-col gap-3">
      {title && <h4 className="text-sm font-semibold text-white/70">{title}</h4>}
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis dataKey={xAxisKey} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          {lines.length > 1 && <Legend formatter={v => <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11 }}>{v}</span>} />}
          {lines.map((line, i) => (
            <Line key={i} type="monotone" dataKey={line.dataKey} stroke={line.color} name={line.name}
              strokeWidth={2} dot={{ fill: line.color, r: 4, strokeWidth: 0 }} activeDot={{ r: 6 }} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

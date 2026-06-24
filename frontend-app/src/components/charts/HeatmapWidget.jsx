import { useState } from 'react'

function lerp(a, b, t) { return a + (b - a) * t }

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1,3),16)
  const g = parseInt(hex.slice(3,5),16)
  const b = parseInt(hex.slice(5,7),16)
  return [r,g,b]
}

function getColor(value, min, max) {
  if (max === min) return 'rgba(255,255,255,0.05)'
  const t = (value - min) / (max - min)
  const dark = [30,30,30]
  const accent = [255,140,0]
  const r = Math.round(lerp(dark[0], accent[0], t))
  const g = Math.round(lerp(dark[1], accent[1], t))
  const b = Math.round(lerp(dark[2], accent[2], t))
  return `rgba(${r},${g},${b},${0.3 + t * 0.7})`
}

export default function HeatmapWidget({ data = [], xLabels = [], yLabels = [], title }) {
  const [tooltip, setTooltip] = useState(null)
  const allVals = data.map(d => d.value).filter(v => v > 0)
  const min = Math.min(...allVals)
  const max = Math.max(...allVals)

  return (
    <div className="flex flex-col gap-3">
      {title && <h4 className="text-sm font-semibold text-white/70">{title}</h4>}
      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          {/* X Labels */}
          <div className="flex gap-1 ml-20 mb-1">
            {xLabels.map((xl, i) => (
              <div key={i} className="flex-1 text-center text-xs text-white/40 truncate" style={{ minWidth: 50 }}>{xl}</div>
            ))}
          </div>
          {/* Grid */}
          {yLabels.map((yl, yi) => (
            <div key={yi} className="flex items-center gap-1 mb-1">
              <div className="w-20 text-right text-xs text-white/40 pr-2 truncate flex-shrink-0">{yl}</div>
              {xLabels.map((xl, xi) => {
                const cell = data.find(d => d.x === xl && d.y === yl) || data.find(d => d.semester === xl && d.subject === yl)
                const val = cell?.value ?? 0
                return (
                  <div key={xi} className="flex-1 h-10 rounded-lg cursor-pointer transition-all hover:opacity-80 relative flex items-center justify-center"
                    style={{ minWidth: 50, background: val > 0 ? getColor(val, min, max) : 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.04)' }}
                    onMouseEnter={e => setTooltip({ x: e.clientX, y: e.clientY, label: `${yl} / ${xl}`, val })}
                    onMouseLeave={() => setTooltip(null)}>
                    {val > 0 && <span className="text-xs font-medium" style={{ color: val > (min+max)/2 ? '#000' : '#fff', opacity: 0.8 }}>{val}</span>}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
      {/* Color scale legend */}
      <div className="flex items-center gap-2 text-xs text-white/40">
        <span>Low</span>
        <div className="flex-1 h-2 rounded-full" style={{ background: 'linear-gradient(to right, rgba(30,30,30,0.5), #FF8C00)' }} />
        <span>High</span>
      </div>
    </div>
  )
}

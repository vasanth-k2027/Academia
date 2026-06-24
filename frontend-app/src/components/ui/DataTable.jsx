import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'

const PAGE_SIZE = 10

export default function DataTable({ columns = [], data = [], onRowClick, searchable = false, pageSize = PAGE_SIZE }) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    if (!search) return data
    return data.filter(row =>
      columns.some(col => String(row[col.key] ?? '').toLowerCase().includes(search.toLowerCase()))
    )
  }, [data, search, columns])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  return (
    <div className="flex flex-col gap-4">
      {searchable && (
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search..." className="w-full pl-9 pr-4 py-2 rounded-xl text-sm text-white placeholder-white/30 outline-none"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
        </div>
      )}
      <div className="overflow-x-auto rounded-2xl" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
        <table className="w-full">
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.04)' }}>
              {columns.map(col => (
                <th key={col.key} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgba(237,233,221,0.6)' }}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.length === 0 ? (
              <tr><td colSpan={columns.length} className="px-4 py-12 text-center text-sm text-white/30">No records found</td></tr>
            ) : (
              paged.map((row, i) => (
                <tr key={i} onClick={() => onRowClick?.(row)}
                  className={`border-t transition-all duration-150 ${onRowClick ? 'cursor-pointer hover:bg-white/[0.03]' : ''}`}
                  style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                  {columns.map(col => (
                    <td key={col.key} className="px-4 py-3 text-sm text-white/75">
                      {col.render ? col.render(row[col.key], row) : row[col.key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-white/50">
          <span>Showing {(page-1)*pageSize+1}–{Math.min(page*pageSize, filtered.length)} of {filtered.length}</span>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
              className="p-1.5 rounded-lg hover:bg-white/5 disabled:opacity-30 transition"><ChevronLeft size={14} /></button>
            <span className="px-2">{page} / {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page === totalPages}
              className="p-1.5 rounded-lg hover:bg-white/5 disabled:opacity-30 transition"><ChevronRight size={14} /></button>
          </div>
        </div>
      )}
    </div>
  )
}

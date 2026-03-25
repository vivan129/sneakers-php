import { useState, useEffect } from 'react'
import { Search, ChevronDown, CheckSquare, Square, RefreshCw } from 'lucide-react'
import { apiUrl } from '../../lib/api'

const STATUS_OPTIONS = ['Processing', 'Shipped', 'Delivered', 'Cancelled']

const STATUS_STYLES = {
  Delivered:  'text-green-400 bg-green-400/10 border-green-400/20',
  Shipped:    'text-blue-400 bg-blue-400/10 border-blue-400/20',
  Processing: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  Cancelled:  'text-red-400 bg-red-400/10 border-red-400/20',
}

const DATE_FILTERS = [
  { label: 'All Time', value: 'all' },
  { label: 'Today', value: 'today' },
  { label: 'This Week', value: 'week' },
  { label: 'This Month', value: 'month' },
]

function isInRange(dateStr, range) {
  const d = new Date(dateStr)
  const now = new Date()
  if (range === 'today') {
    return d.toDateString() === now.toDateString()
  }
  if (range === 'week') {
    const start = new Date(now); start.setDate(now.getDate() - now.getDay())
    start.setHours(0, 0, 0, 0)
    return d >= start
  }
  if (range === 'month') {
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }
  return true
}

function StatusBadge({ status }) {
  return (
    <span className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide border ${STATUS_STYLES[status] ?? 'text-white/40 bg-white/5 border-white/10'}`}>
      {status}
    </span>
  )
}

function StatusDropdown({ orderId, current, onUpdate }) {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const select = async (status) => {
    if (status === current) { setOpen(false); return }
    setSaving(true); setOpen(false)
    try {
      await fetch(apiUrl(`/api/orders/${orderId}/status`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      onUpdate(orderId, status)
    } catch { /* ignore */ }
    finally { setSaving(false) }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        disabled={saving}
        className="flex items-center gap-1.5 group"
      >
        <StatusBadge status={current} />
        <ChevronDown size={11} className="text-white/20 group-hover:text-white/50 transition-colors" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-1 z-20 bg-[#1a1a1a] border border-white/10 min-w-[130px] shadow-xl">
            {STATUS_OPTIONS.map(s => (
              <button
                key={s}
                onClick={() => select(s)}
                className={`w-full text-left px-3 py-2 text-xs font-semibold transition-colors hover:bg-white/5 ${s === current ? 'text-white' : 'text-white/50'}`}
              >
                {s === current && <span className="mr-1.5 text-accent">✓</span>}
                {s}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default function DashboardOrders() {
  const [orders, setOrders] = useState([])
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [dateRange, setDateRange] = useState('all')
  const [selected, setSelected] = useState(new Set())
  const [bulkStatus, setBulkStatus] = useState('')
  const [bulkSaving, setBulkSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    fetch(apiUrl('/api/orders'))
      .then(r => r.json())
      .then(data => { setOrders(Array.isArray(data) ? data : []); setSelected(new Set()) })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const filtered = orders
    .filter(o => filterStatus === 'All' || o.status === filterStatus)
    .filter(o => isInRange(o.rawDate ?? o.date, dateRange))
    .filter(o =>
      o.customer.toLowerCase().includes(search.toLowerCase()) ||
      o.id.toLowerCase().includes(search.toLowerCase())
    )

  const allSelected = filtered.length > 0 && filtered.every(o => selected.has(o.id))
  const toggleAll = () => {
    if (allSelected) setSelected(new Set())
    else setSelected(new Set(filtered.map(o => o.id)))
  }
  const toggleOne = (id) => {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const handleStatusUpdate = (id, status) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o))
  }

  const handleBulkUpdate = async () => {
    if (!bulkStatus || selected.size === 0) return
    setBulkSaving(true)
    try {
      await fetch(apiUrl('/api/orders/bulk-status'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [...selected], status: bulkStatus }),
      })
      const s = bulkStatus
      setOrders(prev => prev.map(o => selected.has(o.id) ? { ...o, status: s } : o))
      setSelected(new Set())
      setBulkStatus('')
    } catch { /* ignore */ }
    finally { setBulkSaving(false) }
  }

  // Stats for current date range
  const rangeOrders = orders.filter(o => isInRange(o.rawDate ?? o.date, dateRange))
  const stats = STATUS_OPTIONS.reduce((acc, s) => {
    acc[s] = rangeOrders.filter(o => o.status === s).length
    return acc
  }, {})

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-white font-black text-2xl mb-1">Orders</h1>
          <p className="text-white/30 text-sm">{orders.length} total</p>
        </div>
        <button onClick={load} className="text-white/30 hover:text-white transition-colors p-1" title="Refresh">
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Status summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {STATUS_OPTIONS.map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(filterStatus === s ? 'All' : s)}
            className={`border p-4 text-left transition-all ${filterStatus === s ? 'border-accent bg-accent/5' : 'border-white/5 bg-[#111] hover:border-white/10'}`}
          >
            <p className="text-white/40 text-xs font-semibold uppercase tracking-wide mb-1">{s}</p>
            <p className="text-white font-black text-2xl">{stats[s] ?? 0}</p>
          </button>
        ))}
      </div>

      {/* Filters row */}
      <div className="flex flex-wrap gap-3 items-center mb-4">
        {/* Search */}
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            placeholder="Order ID or customer…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-[#111] border border-white/5 text-white placeholder-white/20 pl-9 pr-4 py-2 text-sm outline-none focus:border-white/20 transition-colors w-52"
          />
        </div>

        {/* Date range */}
        <div className="flex gap-1 bg-[#111] border border-white/5 p-1">
          {DATE_FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => setDateRange(f.value)}
              className={`px-3 py-1 text-xs font-semibold transition-colors ${dateRange === f.value ? 'bg-accent text-white' : 'text-white/40 hover:text-white'}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Status filter */}
        <div className="flex gap-1">
          {['All', ...STATUS_OPTIONS].map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors border ${
                filterStatus === s ? 'bg-accent border-accent text-white' : 'border-white/10 text-white/40 hover:border-white/20 hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="flex items-center gap-4 bg-accent/10 border border-accent/20 px-4 py-3 mb-4">
          <span className="text-white text-sm font-semibold">{selected.size} selected</span>
          <select
            value={bulkStatus}
            onChange={e => setBulkStatus(e.target.value)}
            className="bg-[#111] border border-white/10 text-white text-sm px-3 py-1.5 outline-none"
          >
            <option value="">Set status…</option>
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <button
            onClick={handleBulkUpdate}
            disabled={!bulkStatus || bulkSaving}
            className="btn-primary py-1.5 px-4 text-xs disabled:opacity-40"
          >
            {bulkSaving ? 'Updating…' : 'Apply'}
          </button>
          <button
            onClick={() => setSelected(new Set())}
            className="text-white/30 hover:text-white text-xs ml-auto"
          >
            Clear
          </button>
        </div>
      )}

      {/* Table */}
      <div className="bg-[#111] border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                <th className="px-4 py-3.5 w-10">
                  <button onClick={toggleAll} className="text-white/30 hover:text-white transition-colors">
                    {allSelected ? <CheckSquare size={15} /> : <Square size={15} />}
                  </button>
                </th>
                {['Order ID', 'Customer', 'Items', 'Amount', 'Status', 'Date'].map(h => (
                  <th key={h} className="px-4 py-3.5 text-left text-white/30 text-xs font-semibold uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(order => (
                <tr
                  key={order.id}
                  className={`border-b border-white/5 last:border-0 transition-colors ${selected.has(order.id) ? 'bg-accent/5' : 'hover:bg-white/[0.02]'}`}
                >
                  <td className="px-4 py-4">
                    <button onClick={() => toggleOne(order.id)} className="text-white/30 hover:text-white transition-colors">
                      {selected.has(order.id) ? <CheckSquare size={15} className="text-accent" /> : <Square size={15} />}
                    </button>
                  </td>
                  <td className="px-4 py-4 text-accent font-mono text-xs font-semibold">{order.id}</td>
                  <td className="px-4 py-4 text-white font-medium">{order.customer}</td>
                  <td className="px-4 py-4 text-white/50 text-xs max-w-[160px] truncate">{order.product}</td>
                  <td className="px-4 py-4 text-white font-bold">{order.amount}</td>
                  <td className="px-4 py-4">
                    <StatusDropdown
                      orderId={order.id}
                      current={order.status}
                      onUpdate={handleStatusUpdate}
                    />
                  </td>
                  <td className="px-4 py-4 text-white/30 text-xs whitespace-nowrap">{order.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <p className="text-center text-white/20 py-12 text-sm">
            {loading ? 'Loading…' : 'No orders found'}
          </p>
        )}
      </div>

      <p className="text-white/20 text-xs mt-3">{filtered.length} of {orders.length} orders shown</p>
    </div>
  )
}

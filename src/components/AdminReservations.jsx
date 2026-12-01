import { useEffect, useState } from 'react'
import { RefreshCw, Search } from 'lucide-react'
import { getAuthHeaders } from '../utils/apiAuth'

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-800 border-rose-200'
}

function formatReceived(value) {
  const d = new Date(value)
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}

export default function AdminReservations() {
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [reloadCount, setReloadCount] = useState(0)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [saving, setSaving] = useState(false)
  const [emailEnabled, setEmailEnabled] = useState(null)

  useEffect(() => {
    let cancelled = false
    const params = new URLSearchParams({ page, q: query, status: statusFilter })
    fetch(`/api/reservations?${params}`, { headers: getAuthHeaders({ json: false }) })
      .then((res) => {
        if (!res.ok) throw new Error(res.status === 401 ? 'Session expired — sign in again' : 'Failed to load reservations')
        return res.json()
      })
      .then((data) => {
        if (cancelled) return
        setReservations(data.items)
        setHasMore(data.hasMore)
        setEmailEnabled(data.emailNotificationsEnabled)
        setError('')
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [reloadCount, page, query, statusFilter])

  const load = () => {
    setLoading(true)
    setReloadCount((n) => n + 1)
  }

  const updateStatus = async (id, status) => {
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/reservations/' + id, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status })
      })
      if (!res.ok) throw new Error('Failed to update reservation status')
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-[#5E332E]/15 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-xl text-[#5E332E]">Reservations</h2>
          <p className="text-xs text-[#1E1B18]/70 mt-1">
            Page {page}, newest first
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#1E1B18]/40" />
            <input
              value={query}
              onChange={(e) => { setLoading(true); setQuery(e.target.value); setPage(1) }}
              placeholder="Search name, phone, email, date"
              className="pl-9 pr-3 py-2 rounded-xl border border-[#5E332E]/20 text-sm bg-[#FAF8F5] w-64 max-w-full"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => { setLoading(true); setStatusFilter(e.target.value); setPage(1) }}
            className="px-3 py-2 rounded-xl border border-[#5E332E]/20 text-sm bg-[#FAF8F5]"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button
            onClick={load}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-[#5E332E] text-[#E5E2DC] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

      {emailEnabled === false && (
        <p className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
          Reservation emails are disabled. Check this list for new requests and contact guests directly.
        </p>
      )}

      {!error && !loading && reservations.length === 0 && (
        <div className="bg-white p-10 rounded-3xl border border-[#5E332E]/15 text-center text-sm text-[#1E1B18]/60">
          No reservations match this view.
        </div>
      )}

      {reservations.length > 0 && (
        <div className="bg-white rounded-3xl border border-[#5E332E]/15 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-[11px] uppercase tracking-wider text-[#5E332E] bg-[#FAF8F5]">
              <tr>
                <th className="px-4 py-3">Guest</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Date &amp; time</th>
                <th className="px-4 py-3">Party</th>
                <th className="px-4 py-3">Notes</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Received</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((r) => {
                const status = r.status || 'pending'
                return (
                  <tr key={r._id} className="border-t border-[#5E332E]/10 align-top">
                    <td className="px-4 py-3 font-semibold text-[#1E1B18]">{r.name}</td>
                    <td className="px-4 py-3">
                      <a href={`tel:${r.phone}`} className="block text-[#5E332E] hover:underline">{r.phone}</a>
                      {r.email && <a href={`mailto:${r.email}`} className="block text-xs text-[#1E1B18]/70 hover:underline">{r.email}</a>}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {r.date}
                      <span className="block text-xs text-[#1E1B18]/70">{r.time}</span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {r.guests} {Number(r.guests) === 1 ? 'guest' : 'guests'}
                      {r.seatingPreference && <span className="block text-xs text-[#1E1B18]/70">{r.seatingPreference}</span>}
                    </td>
                    <td className="px-4 py-3 max-w-xs text-[#1E1B18]/80">{r.notes || '—'}</td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={'Status for reservation by ' + r.name}
                        value={status}
                        disabled={loading || saving}
                        onChange={(e) => updateStatus(r._id, e.target.value)}
                        className={'px-2.5 py-1 rounded border text-xs ' + STATUS_STYLES[status]}
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      {r.notificationFailures?.staff && (
                        <p className="mt-1 text-xs text-amber-800">Staff alert failed.</p>
                      )}
                      {r.notificationFailures?.guest && (
                        <p className="mt-1 text-xs text-amber-800">Guest email failed. Please contact the guest directly.</p>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-[#1E1B18]/70">{formatReceived(r.createdAt)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {(page > 1 || hasMore) && (
        <nav aria-label="Reservation pages" className="flex gap-4 text-sm">
          <button type="button" disabled={loading || page === 1} onClick={() => { setLoading(true); setPage(page - 1) }}>Previous</button>
          <button type="button" disabled={loading || !hasMore} onClick={() => { setLoading(true); setPage(page + 1) }}>Next</button>
        </nav>
      )}
    </div>
  )
}

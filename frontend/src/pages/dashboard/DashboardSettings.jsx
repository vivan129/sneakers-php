import { useState, useEffect } from 'react'
import { Save, KeyRound, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react'
import { apiUrl } from '../../lib/api'

export default function DashboardSettings() {
  const [status, setStatus] = useState({ keyId: false, keySecret: false })
  const [form, setForm] = useState({ razorpay_key_id: '', razorpay_key_secret: '' })
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState(null)   // 'ok' | 'error'
  const [showId, setShowId] = useState(false)
  const [showSecret, setShowSecret] = useState(false)

  useEffect(() => {
    fetch(apiUrl('/api/settings'), { credentials: 'include' })
      .then(r => r.json())
      .then(d => setStatus({ keyId: !!d.razorpay_key_id_set, keySecret: !!d.razorpay_key_secret_set }))
      .catch(() => {})
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.razorpay_key_id && !form.razorpay_key_secret) return
    setSaving(true)
    setResult(null)
    try {
      const res = await fetch(apiUrl('/api/settings'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error()
      setResult('ok')
      // Mark as set, clear inputs
      setStatus(s => ({
        keyId: form.razorpay_key_id ? true : s.keyId,
        keySecret: form.razorpay_key_secret ? true : s.keySecret,
      }))
      setForm({ razorpay_key_id: '', razorpay_key_secret: '' })
      setTimeout(() => setResult(null), 4000)
    } catch {
      setResult('error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-white/90 tracking-tight">Settings</h1>
        <p className="text-white/40 text-sm mt-1">Configure payment gateway credentials.</p>
      </div>

      {/* Razorpay card */}
      <div className="bg-[#0f0f0f] border border-white/10 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 bg-accent/10 border border-accent/20 flex items-center justify-center">
            <KeyRound size={16} className="text-accent" />
          </div>
          <div>
            <h2 className="text-white font-semibold text-sm">Razorpay Keys</h2>
            <p className="text-white/35 text-xs">Keys are saved encrypted and cannot be retrieved once set.</p>
          </div>
        </div>

        {/* Status badges */}
        <div className="flex gap-3 mb-6">
          {[
            { label: 'Key ID', set: status.keyId },
            { label: 'Key Secret', set: status.keySecret },
          ].map(({ label, set }) => (
            <div key={label} className={`flex items-center gap-1.5 text-xs px-2.5 py-1 border ${set ? 'border-green-500/30 text-green-400 bg-green-500/5' : 'border-white/10 text-white/30'}`}>
              {set
                ? <CheckCircle size={11} />
                : <AlertCircle size={11} />}
              {label}: {set ? 'Saved' : 'Not set'}
            </div>
          ))}
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Key ID */}
          <div>
            <label className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2">
              {status.keyId ? 'Update Key ID' : 'Key ID'}
            </label>
            <div className="relative">
              <input
                type={showId ? 'text' : 'password'}
                placeholder={status.keyId ? '••••••••••••  (enter new value to update)' : 'rzp_live_xxxxxxxxxxxx'}
                value={form.razorpay_key_id}
                onChange={e => setForm(f => ({ ...f, razorpay_key_id: e.target.value }))}
                className="w-full bg-[#111] border border-white/10 text-white/80 placeholder-white/20 px-4 py-3 pr-10 text-sm outline-none focus:border-white/30 transition-colors font-mono"
              />
              <button
                type="button"
                onClick={() => setShowId(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
              >
                {showId ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          {/* Key Secret */}
          <div>
            <label className="block text-xs font-semibold text-white/50 uppercase tracking-widest mb-2">
              {status.keySecret ? 'Update Key Secret' : 'Key Secret'}
            </label>
            <div className="relative">
              <input
                type={showSecret ? 'text' : 'password'}
                placeholder={status.keySecret ? '••••••••••••  (enter new value to update)' : 'Enter your Razorpay secret key'}
                value={form.razorpay_key_secret}
                onChange={e => setForm(f => ({ ...f, razorpay_key_secret: e.target.value }))}
                className="w-full bg-[#111] border border-white/10 text-white/80 placeholder-white/20 px-4 py-3 pr-10 text-sm outline-none focus:border-white/30 transition-colors font-mono"
              />
              <button
                type="button"
                onClick={() => setShowSecret(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
              >
                {showSecret ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          {result === 'ok' && (
            <p className="flex items-center gap-2 text-green-400 text-sm">
              <CheckCircle size={14} /> Keys saved successfully.
            </p>
          )}
          {result === 'error' && (
            <p className="flex items-center gap-2 text-red-400 text-sm">
              <AlertCircle size={14} /> Failed to save. Try again.
            </p>
          )}

          <button
            type="submit"
            disabled={saving || (!form.razorpay_key_id && !form.razorpay_key_secret)}
            className="btn-primary py-3 disabled:opacity-40"
          >
            <Save size={15} />
            {saving ? 'Saving…' : 'Save Keys'}
          </button>
        </form>
      </div>

      <p className="mt-4 text-white/20 text-xs">
        Once saved, keys are never returned by the API — they can only be overwritten.
        Razorpay dashboard: <span className="font-mono">dashboard.razorpay.com</span>
      </p>
    </div>
  )
}

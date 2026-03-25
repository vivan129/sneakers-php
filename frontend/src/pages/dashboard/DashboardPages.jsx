import { useState, useEffect } from 'react'
import { Save, FileText, CheckCircle } from 'lucide-react'
import { apiUrl } from '../../lib/api'

const PAGE_CONFIGS = {
  about: {
    label: 'About Us',
    fields: [
      { key: 'title', label: 'Story Heading', type: 'text', max: 80 },
      { key: 'body', label: 'Story Body (separate paragraphs with a blank line)', type: 'textarea', max: 1200 },
      { key: 'extra.hero_heading', label: 'Hero Heading', type: 'text', max: 60 },
      { key: 'extra.hero_sub', label: 'Hero Subheading', type: 'text', max: 160 },
    ],
  },
  contact: {
    label: 'Contact',
    fields: [
      { key: 'title', label: 'Page Heading', type: 'text', max: 60 },
      { key: 'subtitle', label: 'Subheading', type: 'text', max: 120 },
      { key: 'extra.email', label: 'Contact Email', type: 'text', max: 80 },
      { key: 'extra.hours', label: 'Business Hours', type: 'text', max: 80 },
      { key: 'extra.note', label: 'Contact Note', type: 'textarea', max: 300 },
    ],
  },
  faq: {
    label: 'FAQ',
    fields: [
      { key: 'title', label: 'Page Heading', type: 'text', max: 80 },
      { key: 'subtitle', label: 'Subheading', type: 'text', max: 160 },
    ],
    hasFaqs: true,
  },
}

function getNestedValue(obj, path) {
  return path.split('.').reduce((o, k) => (o ?? {})[k], obj) ?? ''
}

function setNestedValue(obj, path, value) {
  const keys = path.split('.')
  const result = { ...obj }
  let cursor = result
  for (let i = 0; i < keys.length - 1; i++) {
    cursor[keys[i]] = { ...(cursor[keys[i]] ?? {}) }
    cursor = cursor[keys[i]]
  }
  cursor[keys[keys.length - 1]] = value
  return result
}

function PageEditor({ slug, config }) {
  const [data, setData] = useState({ title: '', subtitle: '', body: '', extra: {} })
  const [faqs, setFaqs] = useState([{ q: '', a: '' }])
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(apiUrl(`/api/pages/${slug}`))
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (d) {
          setData({ title: d.title ?? '', subtitle: d.subtitle ?? '', body: d.body ?? '', extra: d.extra ?? {} })
          if (d.extra?.faqs?.length) setFaqs(d.extra.faqs)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [slug])

  const handleChange = (path, value) => {
    if (path.startsWith('extra.')) {
      setData(prev => ({ ...prev, extra: { ...prev.extra, [path.slice(6)]: value } }))
    } else {
      setData(prev => ({ ...prev, [path]: value }))
    }
  }

  const handleSave = async () => {
    setSaving(true)
    const payload = { ...data }
    if (config.hasFaqs) payload.extra = { ...(payload.extra ?? {}), faqs }
    try {
      await fetch(apiUrl(`/api/pages/${slug}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch { /* ignore */ }
    finally { setSaving(false) }
  }

  if (loading) return <div className="py-10 text-center text-white/30 text-sm animate-pulse">Loading…</div>

  return (
    <div className="space-y-5">
      {config.fields.map(({ key, label, type, max }) => (
        <div key={key}>
          <label className="block text-white/40 text-xs font-semibold uppercase tracking-wide mb-2">
            {label} <span className="text-white/20 normal-case font-normal">({max} chars max)</span>
          </label>
          {type === 'textarea' ? (
            <textarea
              rows={4}
              maxLength={max}
              value={getNestedValue(data, key)}
              onChange={e => handleChange(key, e.target.value)}
              className="w-full bg-black border border-white/10 text-white px-4 py-3 text-sm outline-none focus:border-white/30 transition-colors resize-y"
            />
          ) : (
            <input
              type="text"
              maxLength={max}
              value={getNestedValue(data, key)}
              onChange={e => handleChange(key, e.target.value)}
              className="w-full bg-black border border-white/10 text-white px-4 py-3 text-sm outline-none focus:border-white/30 transition-colors"
            />
          )}
        </div>
      ))}

      {config.hasFaqs && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-white/40 text-xs font-semibold uppercase tracking-wide">FAQ Items</label>
            <button
              type="button"
              onClick={() => setFaqs(f => [...f, { q: '', a: '' }])}
              className="text-accent text-xs font-semibold hover:underline"
            >
              + Add Question
            </button>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="border border-white/10 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-white/30 text-xs">Question {i + 1}</span>
                  {faqs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setFaqs(f => f.filter((_, j) => j !== i))}
                      className="text-red-400/60 hover:text-red-400 text-xs transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  maxLength={120}
                  placeholder="Question…"
                  value={faq.q}
                  onChange={e => setFaqs(f => f.map((item, j) => j === i ? { ...item, q: e.target.value } : item))}
                  className="w-full bg-black border border-white/10 text-white px-4 py-2.5 text-sm outline-none focus:border-white/30 transition-colors"
                />
                <textarea
                  rows={3}
                  maxLength={500}
                  placeholder="Answer…"
                  value={faq.a}
                  onChange={e => setFaqs(f => f.map((item, j) => j === i ? { ...item, a: e.target.value } : item))}
                  className="w-full bg-black border border-white/10 text-white px-4 py-2.5 text-sm outline-none focus:border-white/30 transition-colors resize-none"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-4 pt-2">
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary disabled:opacity-50"
        >
          {saving ? 'Saving…' : <><Save size={14} /> Save Changes</>}
        </button>
        {saved && (
          <span className="flex items-center gap-1.5 text-green-400 text-sm font-medium">
            <CheckCircle size={14} /> Saved
          </span>
        )}
      </div>
    </div>
  )
}

export default function DashboardPages() {
  const [active, setActive] = useState('about')

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-white font-black text-2xl mb-1">Page Content</h1>
        <p className="text-white/30 text-sm">Edit the text displayed on About, Contact, and FAQ pages.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-white/5 mb-8">
        {Object.entries(PAGE_CONFIGS).map(([slug, { label }]) => (
          <button
            key={slug}
            onClick={() => setActive(slug)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
              active === slug
                ? 'border-accent text-white'
                : 'border-transparent text-white/40 hover:text-white'
            }`}
          >
            <FileText size={13} />
            {label}
          </button>
        ))}
      </div>

      {/* Editor */}
      <div className="max-w-2xl">
        {Object.entries(PAGE_CONFIGS).map(([slug, config]) =>
          active === slug ? <PageEditor key={slug} slug={slug} config={config} /> : null
        )}
      </div>
    </div>
  )
}

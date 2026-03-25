import { useState, useEffect } from 'react'
import { Mail, Clock, MessageSquare } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { apiUrl } from '../lib/api'

const DEFAULTS = {
  heading: 'Get In Touch',
  subheading: 'We respond to every message within 24 hours.',
  email: 'support@nologojustvibe.in',
  hours: 'Mon – Sat, 10am – 6pm IST',
  note: 'For order issues, have your order number ready. For authenticity questions, include photos.',
}

export default function Contact() {
  const [content, setContent] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sent, setSent] = useState(false)

  useEffect(() => {
    fetch(apiUrl('/api/pages/contact'))
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) setContent(data) })
      .catch(() => {})
  }, [])

  const c = content?.extra ? { ...DEFAULTS, ...content.extra, heading: content.title ?? DEFAULTS.heading, subheading: content.subtitle ?? DEFAULTS.subheading } : DEFAULTS

  const set = f => e => setForm(prev => ({ ...prev, [f]: e.target.value }))

  const handleSubmit = e => {
    e.preventDefault()
    setSent(true)
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="dark-surface bg-[#0a0a0a] pt-32 pb-16 md:pt-40 md:pb-20">
        <div className="max-w-5xl mx-auto px-6">
          <p className="tag mb-4">Contact</p>
          <h1 className="text-white font-black text-4xl md:text-6xl leading-none tracking-tight mb-4">
            {c.heading}
          </h1>
          <p className="text-white/50 text-lg max-w-md">{c.subheading}</p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 md:py-24 px-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-5 gap-12">
          {/* Info */}
          <div className="md:col-span-2 space-y-8">
            <div>
              <p className="tag mb-4">Reach Us</p>
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 border border-[var(--line)] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Mail size={15} className="text-accent" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-[var(--text-main)] mb-0.5">Email</p>
                    <p className="text-[var(--text-muted)] text-sm">{c.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 border border-[var(--line)] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Clock size={15} className="text-accent" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-[var(--text-main)] mb-0.5">Hours</p>
                    <p className="text-[var(--text-muted)] text-sm">{c.hours}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 border border-[var(--line)] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MessageSquare size={15} className="text-accent" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-[var(--text-main)] mb-0.5">Note</p>
                    <p className="text-[var(--text-muted)] text-sm leading-relaxed">{c.note}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="md:col-span-3">
            {sent ? (
              <div className="border border-[var(--line)] p-10 text-center">
                <div className="w-12 h-12 bg-accent/10 flex items-center justify-center mx-auto mb-4">
                  <Mail size={22} className="text-accent" />
                </div>
                <h3 className="font-black text-xl mb-2 text-[var(--text-main)]">Message Sent</h3>
                <p className="text-[var(--text-muted)] text-sm">We'll get back to you within 24 hours.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-2">Name</label>
                    <input
                      type="text" required value={form.name} onChange={set('name')}
                      placeholder="Alex Rivera"
                      className="w-full border border-[var(--line)] bg-[var(--bg-surface)] text-[var(--text-main)] px-4 py-3 text-sm outline-none focus:border-[var(--line-strong)] transition-colors placeholder-[var(--text-muted)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-2">Email</label>
                    <input
                      type="email" required value={form.email} onChange={set('email')}
                      placeholder="you@email.com"
                      className="w-full border border-[var(--line)] bg-[var(--bg-surface)] text-[var(--text-main)] px-4 py-3 text-sm outline-none focus:border-[var(--line-strong)] transition-colors placeholder-[var(--text-muted)]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-2">Subject</label>
                  <input
                    type="text" required value={form.subject} onChange={set('subject')}
                    placeholder="Order issue, sizing question…"
                    className="w-full border border-[var(--line)] bg-[var(--bg-surface)] text-[var(--text-main)] px-4 py-3 text-sm outline-none focus:border-[var(--line-strong)] transition-colors placeholder-[var(--text-muted)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-2">Message</label>
                  <textarea
                    required rows={5} value={form.message} onChange={set('message')}
                    placeholder="Tell us what's on your mind…"
                    className="w-full border border-[var(--line)] bg-[var(--bg-surface)] text-[var(--text-main)] px-4 py-3 text-sm outline-none focus:border-[var(--line-strong)] transition-colors placeholder-[var(--text-muted)] resize-none"
                  />
                </div>
                <button type="submit" className="btn-primary">Send Message</button>
              </form>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

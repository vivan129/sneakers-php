import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Shield, Zap, Heart, Globe } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { apiUrl } from '../lib/api'

const DEFAULTS = {
  hero_heading: 'Built for the Culture.',
  hero_sub: 'NO LOGO JUST VIBE started as a simple idea: great sneakers don\'t need a billboard. They speak for themselves.',
  story_heading: 'Our Story',
  story_body: 'We launched because we were tired of paying for hype. Every pair we carry is handpicked — not for clout, not for a logo, but for the craft behind it. From limited runs to everyday wearers, we stock what actually moves culture forward.\n\nAuthenticity isn\'t a marketing word here. Every sneaker is verified before it ships. If it doesn\'t pass our inspection, it doesn\'t reach you. Simple.',
  values: [
    { icon: 'Shield', title: 'Authenticity', body: 'Every pair verified. No fakes, no exceptions.' },
    { icon: 'Zap', title: 'Curation', body: 'Handpicked drops — not every hype release, only the ones worth it.' },
    { icon: 'Heart', title: 'Community', body: 'Built by sneakerheads for sneakerheads. The culture drives every decision.' },
    { icon: 'Globe', title: 'Access', body: 'Limited editions, restocks, and exclusive drops — all in one place.' },
  ],
}

const iconMap = { Shield, Zap, Heart, Globe }

export default function About() {
  const [content, setContent] = useState(null)

  useEffect(() => {
    fetch(apiUrl('/api/pages/about'))
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) setContent(data) })
      .catch(() => {})
  }, [])

  const c = content?.extra ? { ...DEFAULTS, ...content.extra, story_heading: content.title ?? DEFAULTS.story_heading, story_body: content.body ?? DEFAULTS.story_body } : DEFAULTS

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="dark-surface bg-[#0a0a0a] pt-32 pb-20 md:pt-40 md:pb-28">
        <div className="max-w-5xl mx-auto px-6">
          <p className="tag mb-4">About Us</p>
          <h1 className="text-white font-black text-4xl md:text-6xl lg:text-7xl leading-none tracking-tight mb-6 max-w-3xl">
            {c.hero_heading}
          </h1>
          <p className="text-white/50 text-lg md:text-xl max-w-xl leading-relaxed">
            {c.hero_sub}
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="py-20 md:py-28 px-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-16 items-start">
          <div>
            <p className="tag mb-3">Who We Are</p>
            <h2 className="section-title mb-6">{c.story_heading}</h2>
          </div>
          <div className="space-y-4">
            {c.story_body.split('\n\n').map((para, i) => (
              <p key={i} className="text-[var(--text-soft)] leading-relaxed">{para}</p>
            ))}
            <div className="pt-4">
              <Link to="/products" className="btn-primary">Shop the Collection</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="dark-surface bg-[#080808] py-20 md:py-28 border-t border-white/5">
        <div className="max-w-5xl mx-auto px-6">
          <div className="mb-14">
            <p className="tag mb-3">What We Stand For</p>
            <h2 className="section-title text-white">Our Values</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {c.values.map(({ icon, title, body }) => {
              const Icon = iconMap[icon] ?? Shield
              return (
                <div key={title}>
                  <div className="w-10 h-10 border border-white/10 flex items-center justify-center text-accent mb-5">
                    <Icon size={18} />
                  </div>
                  <h3 className="text-white font-bold text-base mb-2">{title}</h3>
                  <p className="text-white/45 text-sm leading-relaxed">{body}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

import { useState, useEffect } from 'react'
import { Plus, Minus } from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { apiUrl } from '../lib/api'

const DEFAULT_FAQS = [
  {
    q: 'Are all your sneakers authentic?',
    a: 'Yes — every pair goes through a thorough authenticity check before it ships. We inspect stitching, tags, box details, and sole patterns. If it doesn\'t pass, we don\'t list it.',
  },
  {
    q: 'How long does shipping take?',
    a: 'Standard shipping is 3–5 business days within India. Express 1–2 day options are available at checkout. International orders take 7–14 business days.',
  },
  {
    q: 'What is your return policy?',
    a: 'We accept returns within 7 days of delivery for unworn items in original packaging. Initiate a return from your profile page or contact us directly. Sale items are final sale.',
  },
  {
    q: 'How do I find my size?',
    a: 'We use US sizing for all footwear. Check the brand\'s official size chart if you\'re between sizes — most customers size up 0.5 for comfort. The product page notes any known fit quirks.',
  },
  {
    q: 'Can I cancel or change my order?',
    a: 'Orders can be cancelled within 1 hour of placement. After that, we\'ve likely already processed it. Contact us immediately and we\'ll do our best to help.',
  },
  {
    q: 'Do you restock sold-out items?',
    a: 'Some items restock, most don\'t — that\'s the nature of limited drops. Subscribe to our newsletter to get first access to restocks and new arrivals.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept all major cards (Visa, Mastercard, Amex), UPI, net banking, and wallets via Razorpay. All payments are encrypted and secure.',
  },
  {
    q: 'How do I track my order?',
    a: 'Once shipped, you\'ll get a tracking number via email. You can also view order status in your account under Profile → Orders.',
  },
]

function Item({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b border-[var(--line)] last:border-0">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between py-5 text-left gap-6 group"
      >
        <span className="font-semibold text-[var(--text-main)] text-sm md:text-base group-hover:text-accent transition-colors">{q}</span>
        <span className="flex-shrink-0 text-[var(--text-muted)]">
          {open ? <Minus size={16} /> : <Plus size={16} />}
        </span>
      </button>
      {open && (
        <p className="pb-5 text-[var(--text-soft)] text-sm leading-relaxed pr-8">{a}</p>
      )}
    </div>
  )
}

export default function FAQ() {
  const [content, setContent] = useState(null)

  useEffect(() => {
    fetch(apiUrl('/api/pages/faq'))
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) setContent(data) })
      .catch(() => {})
  }, [])

  const heading = content?.title ?? 'Frequently Asked Questions'
  const subheading = content?.subtitle ?? 'Everything you need to know about ordering, shipping, and returns.'
  const faqs = content?.extra?.faqs ?? DEFAULT_FAQS

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="dark-surface bg-[#0a0a0a] pt-32 pb-16 md:pt-40 md:pb-20">
        <div className="max-w-3xl mx-auto px-6">
          <p className="tag mb-4">Help</p>
          <h1 className="text-white font-black text-4xl md:text-6xl leading-none tracking-tight mb-4">
            {heading}
          </h1>
          <p className="text-white/50 text-lg max-w-md">{subheading}</p>
        </div>
      </section>

      {/* Accordion */}
      <section className="py-16 md:py-24 px-6">
        <div className="max-w-3xl mx-auto">
          {faqs.map((item, i) => (
            <Item key={i} q={item.q} a={item.a} />
          ))}

          <div className="mt-14 border border-[var(--line)] p-8 text-center">
            <p className="font-bold text-[var(--text-main)] mb-2">Still have questions?</p>
            <p className="text-[var(--text-muted)] text-sm mb-6">Our team replies within 24 hours.</p>
            <Link to="/contact" className="btn-primary">Contact Us</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

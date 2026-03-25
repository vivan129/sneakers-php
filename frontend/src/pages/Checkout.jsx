import { useState } from 'react'
import { Link, useNavigate, Navigate } from 'react-router-dom'
import { ShoppingBag, Lock } from 'lucide-react'
import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { apiUrl } from '../lib/api'

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return }
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export default function Checkout() {
  const { user } = useAuth()
  const { items, total, clearCart } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: user?.name ?? '', address: '', city: '', zip: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!user) return <Navigate to="/login?next=checkout" replace />

  if (items.length === 0) return (
    <div className="dark-surface bg-[#0a0a0a] min-h-screen">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 pt-32 pb-20 text-center">
        <ShoppingBag size={48} className="text-white/10 mx-auto mb-6" />
        <p className="text-white/40 text-lg mb-6">Your bag is empty</p>
        <Link to="/products" className="btn-primary">Shop Now</Link>
      </div>
    </div>
  )

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))

  const shipping = 99
  const tax = Math.round(total * 0.18)
  const grandTotal = total + shipping + tax

  const handlePay = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.name || !form.address || !form.city || !form.zip) {
      setError('Please fill in all shipping fields')
      return
    }

    setLoading(true)

    try {
      // Step 1: create Razorpay order on backend
      const orderRes = await fetch(apiUrl('/api/razorpay/create-order'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amountNum: grandTotal }),
      })
      const orderData = await orderRes.json()
      if (!orderRes.ok) { setError(orderData.error || 'Could not initiate payment'); setLoading(false); return }

      // Step 2: load Razorpay JS
      const loaded = await loadRazorpay()
      if (!loaded) { setError('Could not load payment gateway — check your connection'); setLoading(false); return }

      // Step 3: open Razorpay modal
      const rzp = new window.Razorpay({
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        order_id: orderData.razorpay_order_id,
        name: 'NO LOGO JUST VIBE',
        description: `Order · ${items.length} item${items.length > 1 ? 's' : ''}`,
        prefill: {
          name: user.name,
          email: user.email ?? '',
        },
        theme: { color: '#111111' },
        modal: {
          ondismiss: () => setLoading(false),
        },
        handler: async (payment) => {
          // Step 4: verify payment + create DB order
          try {
            const res = await fetch(apiUrl('/api/orders'), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                userId: user.id,
                customer: user.name,
                items: items.map(i => ({ productId: i.productId, name: i.name, price: i.price, qty: i.qty, size: i.size })),
                amountNum: grandTotal,
                shipping: form,
                razorpay_payment_id: payment.razorpay_payment_id,
                razorpay_order_id: payment.razorpay_order_id,
                razorpay_signature: payment.razorpay_signature,
              }),
            })
            const order = await res.json()
            if (!res.ok) { setError(order.error || 'Payment received but order failed — contact support'); setLoading(false); return }
            clearCart()
            navigate(`/order-success?orderId=${encodeURIComponent(order.id)}`)
          } catch {
            setError('Payment received but order failed — contact support')
            setLoading(false)
          }
        },
      })

      rzp.open()
    } catch {
      setError('Could not connect to server')
      setLoading(false)
    }
  }

  return (
    <div className="dark-surface bg-[#0a0a0a] min-h-screen">
      <Navbar />

      <div className="max-w-5xl mx-auto px-6 pt-28 pb-20">
        <h1 className="text-white font-black text-3xl mb-10">Checkout</h1>

        <div className="grid md:grid-cols-5 gap-10">
          {/* Order summary */}
          <div className="md:col-span-2 order-2 md:order-1">
            <div className="bg-[#0f0f0f] border border-white/5 p-6 sticky top-8">
              <h2 className="text-white font-bold text-sm uppercase tracking-wide mb-5">Order Summary</h2>
              <div className="space-y-4 mb-6">
                {items.map(item => (
                  <div key={`${item.productId}-${item.size}`} className="flex gap-3">
                    <div className="relative flex-shrink-0">
                      <img src={item.image} alt={item.name} className="w-14 h-14 object-cover bg-[#1a1a1a]" />
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-accent text-white text-[9px] font-bold flex items-center justify-center rounded-full">{item.qty}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-xs font-semibold truncate">{item.name}</p>
                      <p className="text-white/30 text-[10px]">{item.brand}{item.size ? ` · Size ${item.size}` : ''}</p>
                      <p className="text-white text-xs font-bold mt-1">₹{(item.price * item.qty).toFixed(0)}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-white/5 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-white/40">
                  <span>Subtotal</span><span>₹{total.toFixed(0)}</span>
                </div>
                <div className="flex justify-between text-white/40">
                  <span>Shipping</span><span>₹{shipping}</span>
                </div>
                <div className="flex justify-between text-white/40">
                  <span>GST (18%)</span><span>₹{tax}</span>
                </div>
                <div className="flex justify-between text-white font-black text-base pt-2 border-t border-white/5">
                  <span>Total</span><span>₹{grandTotal}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Shipping form */}
          <form onSubmit={handlePay} className="md:col-span-3 order-1 md:order-2 space-y-6">
            <div>
              <h2 className="text-white font-bold text-sm uppercase tracking-wide mb-5">Shipping Information</h2>
              {error && <p className="text-red-400 text-xs bg-red-400/10 border border-red-400/20 px-4 py-3 mb-4">{error}</p>}

              <div className="space-y-4">
                <div>
                  <label className="text-white/40 text-xs uppercase tracking-wide block mb-1.5">Full Name</label>
                  <input type="text" required value={form.name} onChange={set('name')}
                    className="w-full bg-[#0f0f0f] border border-white/10 text-white px-4 py-3 text-sm outline-none focus:border-white/30 transition-colors" />
                </div>
                <div>
                  <label className="text-white/40 text-xs uppercase tracking-wide block mb-1.5">Street Address</label>
                  <input type="text" required value={form.address} onChange={set('address')}
                    placeholder="Flat / House No., Street, Area"
                    className="w-full bg-[#0f0f0f] border border-white/10 text-white px-4 py-3 text-sm outline-none focus:border-white/30 transition-colors placeholder-white/20" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-white/40 text-xs uppercase tracking-wide block mb-1.5">City</label>
                    <input type="text" required value={form.city} onChange={set('city')}
                      className="w-full bg-[#0f0f0f] border border-white/10 text-white px-4 py-3 text-sm outline-none focus:border-white/30 transition-colors" />
                  </div>
                  <div>
                    <label className="text-white/40 text-xs uppercase tracking-wide block mb-1.5">PIN Code</label>
                    <input type="text" required value={form.zip} onChange={set('zip')}
                      className="w-full bg-[#0f0f0f] border border-white/10 text-white px-4 py-3 text-sm outline-none focus:border-white/30 transition-colors" />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-white font-bold text-sm uppercase tracking-wide mb-5">Payment</h2>
              <div className="bg-[#0f0f0f] border border-white/10 p-5 flex items-center gap-4">
                <div className="w-10 h-10 bg-[#072654] flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-black text-xs tracking-tight">RZP</span>
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">Razorpay Secure Checkout</p>
                  <p className="text-white/40 text-xs mt-0.5">UPI · Cards · Net Banking · Wallets</p>
                </div>
                <Lock size={14} className="text-white/20 ml-auto flex-shrink-0" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary justify-center py-4 text-base disabled:opacity-50"
            >
              {loading ? 'Opening Payment…' : `Pay ₹${grandTotal} via Razorpay`}
            </button>

            <p className="text-white/20 text-xs text-center">
              Secured by Razorpay · By placing your order you agree to our Terms of Service.
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}

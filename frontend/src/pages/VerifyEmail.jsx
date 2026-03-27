import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, RefreshCw, CheckCircle, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { apiUrl } from '../lib/api'

export default function VerifyEmail() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [digits, setDigits] = useState(['', '', '', '', '', ''])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [resent, setResent] = useState(false)
  const [verified, setVerified] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const inputRefs = useRef([])

  // If already verified or not logged in, redirect
  useEffect(() => {
    if (!user) { navigate('/signup', { replace: true }); return }
    if (user.email_verified) { navigate('/', { replace: true }); return }
    // auto-send OTP on mount
    sendOtp(true)
  }, []) // eslint-disable-line

  // Countdown timer for resend
  useEffect(() => {
    if (countdown <= 0) return
    const t = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [countdown])

  const sendOtp = async (silent = false) => {
    if (!silent) setResending(true)
    try {
      await fetch(apiUrl('/api/auth/send-otp'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email }),
      })
      if (!silent) { setResent(true); setCountdown(60); setTimeout(() => setResent(false), 3000) }
    } catch { /* ignore */ }
    finally { if (!silent) setResending(false) }
  }

  const handleDigit = (i, val) => {
    const v = val.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[i] = v
    setDigits(next)
    setError('')
    if (v && i < 5) inputRefs.current[i + 1]?.focus()
  }

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      inputRefs.current[i - 1]?.focus()
    }
    if (e.key === 'ArrowLeft' && i > 0) inputRefs.current[i - 1]?.focus()
    if (e.key === 'ArrowRight' && i < 5) inputRefs.current[i + 1]?.focus()
  }

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!text) return
    e.preventDefault()
    const next = [...digits]
    for (let i = 0; i < 6; i++) next[i] = text[i] ?? ''
    setDigits(next)
    inputRefs.current[Math.min(text.length, 5)]?.focus()
  }

  const handleVerify = async () => {
    const otp = digits.join('')
    if (otp.length < 6) { setError('Enter all 6 digits'); return }
    setLoading(true)
    setError('')
    try {
      const res = await fetch(apiUrl('/api/auth/verify-otp'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, otp }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Verification failed'); return }
      // Update user in context
      login({ ...user, email_verified: 1 })
      setVerified(true)
      setTimeout(() => navigate('/'), 2000)
    } catch {
      setError('Could not connect — try again')
    } finally {
      setLoading(false)
    }
  }

  if (verified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080808]">
        <div className="text-center space-y-5">
          <div className="w-20 h-20 bg-green-500/10 border border-green-500/20 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle size={36} className="text-green-400" />
          </div>
          <h2 className="text-white font-black text-2xl">Email Verified!</h2>
          <p className="text-white/40 text-sm">Redirecting you to the store…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="dark-surface min-h-screen bg-[#080808] flex flex-col">
      {/* Top bar */}
      <div className="px-6 py-5 border-b border-white/5">
        <img src="/logo.svg" alt="NO LOGO JUST VIBE" className="h-7 w-auto invert" />
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Icon */}
          <div className="w-16 h-16 bg-accent/10 border border-accent/20 flex items-center justify-center mb-8">
            <Mail size={28} className="text-accent" />
          </div>

          <h1 className="text-white font-black text-3xl md:text-4xl leading-tight mb-3">
            Verify your email
          </h1>
          <p className="text-white/40 text-sm mb-2">
            We sent a 6-digit code to
          </p>
          <p className="text-white font-semibold text-sm mb-10">
            {user?.email}
          </p>

          {/* OTP inputs */}
          <div className="flex gap-3 mb-4" onPaste={handlePaste}>
            {digits.map((d, i) => (
              <input
                key={i}
                ref={el => { inputRefs.current[i] = el }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={d}
                onChange={e => handleDigit(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
                className={`w-full aspect-square text-center text-2xl font-black text-white outline-none transition-all duration-150 border-2 bg-[#111] ${
                  error
                    ? 'border-red-500/60'
                    : d
                    ? 'border-accent'
                    : 'border-white/10 focus:border-white/30'
                }`}
                autoFocus={i === 0}
              />
            ))}
          </div>

          {error && (
            <p className="text-red-400 text-xs mb-4">{error}</p>
          )}

          <button
            onClick={handleVerify}
            disabled={loading || digits.join('').length < 6}
            className="w-full btn-primary justify-center py-4 text-base mb-6 disabled:opacity-40"
          >
            {loading ? 'Verifying…' : <>Verify Email <ArrowRight size={16} /></>}
          </button>

          {/* Resend */}
          <div className="text-center">
            {resent ? (
              <p className="text-green-400 text-sm flex items-center justify-center gap-2">
                <CheckCircle size={14} /> Code resent
              </p>
            ) : countdown > 0 ? (
              <p className="text-white/30 text-sm">Resend in {countdown}s</p>
            ) : (
              <button
                onClick={() => sendOtp(false)}
                disabled={resending}
                className="text-white/50 hover:text-white text-sm flex items-center gap-2 mx-auto transition-colors disabled:opacity-40"
              >
                <RefreshCw size={13} className={resending ? 'animate-spin' : ''} />
                {resending ? 'Sending…' : 'Resend code'}
              </button>
            )}
          </div>

          <p className="text-white/20 text-xs text-center mt-8">
            Wrong email? <a href="/signup" className="text-accent hover:underline">Start over</a>
          </p>
        </div>
      </div>
    </div>
  )
}

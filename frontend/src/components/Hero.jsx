import { useRef, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown } from 'lucide-react'

export default function Hero() {
  const videoRef = useRef(null)
  const [videoLoaded, setVideoLoaded] = useState(false)
  const [videoError,  setVideoError]  = useState(false)

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const onLoaded = async () => {
      setVideoLoaded(true)
      try { await v.play() } catch { setVideoError(true) }
    }
    v.addEventListener('loadeddata', onLoaded, { once: true })
    v.addEventListener('error', () => setVideoError(true), { once: true })
    v.load()
  }, [])

  return (
    <section className="dark-surface relative w-full h-screen min-h-[620px] flex flex-col overflow-hidden bg-black">

      {/* ── VIDEO ── */}
      <video
        ref={videoRef}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
          videoLoaded && !videoError ? 'opacity-100' : 'opacity-0'
        }`}
        poster="/hero-poster.jpg"
        preload="auto"
        muted loop playsInline
        webkit-playsinline="true" disablePictureInPicture
      >
        <source src="/hero.webm" type="video/webm" />
        <source src="/hero.mp4"  type="video/mp4" />
      </video>

      {/* ── FALLBACK BG (poster shows via CSS, this handles the gradient overlay) ── */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent z-[1]" />

      {/* ── BUTTONS — pinned to bottom, full-width on mobile ── */}
      <div className="absolute bottom-0 left-0 right-0 z-10 px-5 pb-16 pt-8 bg-gradient-to-t from-black/80 to-transparent">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row gap-3 sm:gap-4">
          <Link
            to="/products"
            className="btn-primary flex-1 sm:flex-none justify-center py-4 sm:py-3.5 text-base sm:text-sm"
          >
            Shop Now <ArrowRight size={18} />
          </Link>
          <Link
            to="/products"
            className="btn-outline flex-1 sm:flex-none justify-center py-4 sm:py-3.5 text-base sm:text-sm border-white/50 bg-black/20 backdrop-blur-sm hover:bg-black/35"
          >
            View Collection
          </Link>
        </div>
      </div>

      {/* ── SCROLL ── */}
      <a
        href="#featured"
        className="absolute bottom-5 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/30 hover:text-white/60 transition-colors z-10"
      >
        <ChevronDown size={16} className="animate-scroll-bounce" />
      </a>
    </section>
  )
}

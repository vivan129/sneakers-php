import { useRef, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown } from 'lucide-react'

const EDGE_N = 36

export default function Hero() {
  const videoRef   = useRef(null)
  const coinWrapRef = useRef(null)
  const coinTiltRef = useRef(null)   // written to directly — never triggers re-render

  const [videoLoaded, setVideoLoaded] = useState(false)
  const [videoError,  setVideoError]  = useState(false)
  const [edgeW,       setEdgeW]       = useState(18)

  const target  = useRef({ x: 0, y: 0 })
  const current = useRef({ x: 0, y: 0 })
  const raf     = useRef(null)

  /* ── video — lazy loaded after page is idle so it never blocks first paint ── */
  useEffect(() => {
    const v = videoRef.current
    if (!v) return

    const startLoad = () => {
      const onLoaded = async () => {
        setVideoLoaded(true)
        try { await v.play() } catch { setVideoError(true) }
      }
      const onError = () => setVideoError(true)
      v.addEventListener('loadeddata', onLoaded, { once: true })
      v.addEventListener('error',      onError,  { once: true })
      v.src = '/hero.mp4'
      v.load()
    }

    // Wait until the page is fully loaded, then yield to idle time
    if (document.readyState === 'complete') {
      'requestIdleCallback' in window
        ? requestIdleCallback(startLoad, { timeout: 2500 })
        : setTimeout(startLoad, 300)
    } else {
      window.addEventListener('load', () => {
        'requestIdleCallback' in window
          ? requestIdleCallback(startLoad, { timeout: 2500 })
          : setTimeout(startLoad, 300)
      }, { once: true })
    }
  }, [])

  /* ── spring tilt — continuous RAF, zero React re-renders ── */
  useEffect(() => {
    const loop = () => {
      const t = target.current
      const c = current.current
      c.x += (t.x - c.x) * 0.08
      c.y += (t.y - c.y) * 0.08
      if (coinTiltRef.current) {
        coinTiltRef.current.style.transform =
          `rotateX(${c.x.toFixed(3)}deg) rotateY(${c.y.toFixed(3)}deg)`
      }
      raf.current = requestAnimationFrame(loop)
    }
    raf.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf.current)
  }, [])

  /* ── edge width from rendered size ── */
  useEffect(() => {
    const el = coinWrapRef.current
    if (!el) return
    const update = () => setEdgeW(Math.ceil((Math.PI * el.offsetWidth) / EDGE_N))
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const onMouseMove = (e) => {
    const r  = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width  - 0.5
    const py = (e.clientY - r.top)  / r.height - 0.5
    target.current = { x: py * -20, y: px * 20 }
  }

  const onMouseLeave = () => { target.current = { x: 0, y: 0 } }

  return (
    <section className="dark-surface relative w-full h-screen min-h-[680px] flex items-center justify-center overflow-hidden bg-black">

      {/* ── VIDEO ── */}
      <video
        ref={videoRef}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
          videoLoaded && !videoError ? 'opacity-100' : 'opacity-0'
        }`}
        preload="none"
        muted loop playsInline
        webkit-playsinline="true" disablePictureInPicture
      />

      {/* ── FALLBACK BG ── */}
      <div
        className={`absolute inset-0 transition-opacity duration-1000 ${videoLoaded && !videoError ? 'opacity-0' : 'opacity-100'}`}
        style={{ background: 'radial-gradient(ellipse 80% 60% at 60% 50%, #1a0a00 0%, #0d0d0d 40%, #000 100%)' }}
      />

      {/* Decorative rings */}
      <div className="absolute animate-pulse2 pointer-events-none" style={{
        right: '8%', top: '50%', transform: 'translateY(-50%)',
        width: 'clamp(280px,40vw,560px)', height: 'clamp(280px,40vw,560px)',
        borderRadius: '50%', border: '1.5px solid rgba(255,77,0,0.12)',
        boxShadow: '0 0 80px rgba(255,77,0,0.06) inset',
      }} />
      <div className="absolute animate-pulse2 pointer-events-none" style={{
        right: '10%', top: '50%', transform: 'translateY(-50%)',
        width: 'clamp(200px,28vw,400px)', height: 'clamp(200px,28vw,400px)',
        borderRadius: '50%', border: '1px solid rgba(255,77,0,0.07)',
        animationDelay: '2s',
      }} />

      {/* ── 3D COIN ── */}
      <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
        <div
          ref={coinWrapRef}
          className="coin-wrap pointer-events-auto"
          onMouseMove={onMouseMove}
          onMouseLeave={onMouseLeave}
        >
          {/* tilt layer — written by RAF, NOT React state */}
          <div ref={coinTiltRef} className="coin-tilt">
            {/* spin layer — pure CSS keyframe, never touched by JS */}
            <div className="coin">

              <div className="coin-face coin-front">
                <img src="/coin.png" alt="" className="coin-img" draggable={false} />
              </div>

              <div className="coin-face coin-back">
                <img src="/coin.png" alt="" className="coin-img coin-img-back" draggable={false} />
              </div>

              {/* cylindrical edge
                  rotateZ(θ): rotate around Z to angle θ on the coin face (XY plane)
                  rotateY(90deg): stand the panel upright so its width aligns with Z (coin thickness)
                  translateZ(R): push outward to the coin's radius
              */}
              {Array.from({ length: EDGE_N }, (_, i) => (
                <div
                  key={i}
                  className="coin-edge"
                  style={{
                    height: `${edgeW}px`,
                    top:   `calc(50% - ${edgeW / 2}px)`,
                    transform: `rotateZ(${(360 / EDGE_N) * i}deg) rotateY(90deg) translateZ(var(--coin-r))`,
                  }}
                />
              ))}

            </div>
          </div>
        </div>
      </div>

      {/* ── CTA ── */}
      <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-10 w-full max-w-7xl px-6">
        <div className="max-w-2xl mx-auto">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 animate-fade-up-delay3 justify-center">
            <Link to="/products" className="btn-primary w-full sm:w-auto justify-center px-7 py-3.5">
              Shop Now <ArrowRight size={16} />
            </Link>
            <Link to="/products" className="btn-outline w-full sm:w-auto justify-center px-7 py-3.5 border-white/50 bg-black/20 backdrop-blur-sm hover:bg-black/35">
              View Collection
            </Link>
          </div>
        </div>
      </div>

      {/* ── SCROLL ── */}
      <a href="#featured" className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/30 hover:text-white/60 transition-colors z-10">
        <span className="text-[10px] tracking-widest uppercase font-medium">Scroll</span>
        <ChevronDown size={16} className="animate-scroll-bounce" />
      </a>
    </section>
  )
}

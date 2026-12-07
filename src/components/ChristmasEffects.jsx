import { useEffect, useRef, useState } from 'react'

const STORAGE_KEY = 'tanah_festive_effects'

function Snowfall() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let w = 0
    let h = 0
    let frame = 0
    let flakes = []
    let stars = []
    const sparkles = []
    const canTrail = window.matchMedia('(pointer: fine)').matches

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = w < 640 ? 45 : 90
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.2 + Math.random() * 2.6,
        speed: 0.4 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2
      }))
      flakes.forEach((f, i) => {
        f.gold = i % 8 === 0
        if (f.gold) f.r = Math.min(f.r, 2)
      })
      stars = Array.from({ length: w < 640 ? 8 : 16 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h * 0.85,
        size: 3 + Math.random() * 4,
        phase: Math.random() * Math.PI * 2,
        rate: 0.02 + Math.random() * 0.03
      }))
    }

    const drawStar = (x, y, size) => {
      ctx.beginPath()
      for (let i = 0; i < 8; i++) {
        const radius = i % 2 === 0 ? size : size * 0.3
        const angle = (Math.PI / 4) * i - Math.PI / 2
        ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius)
      }
      ctx.closePath()
      ctx.fill()
    }

    const onMove = (event) => {
      if (sparkles.length > 36) return
      sparkles.push({
        x: event.clientX,
        y: event.clientY,
        vx: (Math.random() - 0.5) * 0.9,
        vy: 0.2 + Math.random() * 0.7,
        size: 2 + Math.random() * 3,
        life: 1
      })
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (const star of stars) {
        star.phase += star.rate
        ctx.fillStyle = `rgba(245, 196, 81, ${0.2 + 0.8 * (0.5 + 0.5 * Math.sin(star.phase))})`
        drawStar(star.x, star.y, star.size)
      }
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const p = sparkles[i]
        p.x += p.vx
        p.y += p.vy
        p.life -= 0.03
        if (p.life <= 0) {
          sparkles.splice(i, 1)
          continue
        }
        ctx.fillStyle = `rgba(245, 196, 81, ${p.life})`
        drawStar(p.x, p.y, p.size * p.life + 1)
      }
      ctx.lineWidth = 0.8
      for (const f of flakes) {
        ctx.fillStyle = f.gold ? 'rgba(245, 196, 81, 0.95)' : 'rgba(255, 255, 255, 0.92)'
        ctx.strokeStyle = f.gold ? 'rgba(150, 100, 20, 0.35)' : 'rgba(94, 51, 46, 0.28)'
        f.y += f.speed
        f.phase += 0.01
        f.x += Math.sin(f.phase) * 0.4
        if (f.y > h + 6) {
          f.y = -6
          f.x = Math.random() * w
        }
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }
      frame = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    if (canTrail) window.addEventListener('pointermove', onMove, { passive: true })
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[45]" />
}

function Greeting() {
  const [visible, setVisible] = useState(() => {
    try {
      return sessionStorage.getItem('tanah_festive_greeted') !== '1'
    } catch {
      return true
    }
  })

  useEffect(() => {
    if (!visible) return undefined
    try {
      sessionStorage.setItem('tanah_festive_greeted', '1')
    } catch {
      // storage unavailable: the greeting may show again on the next page load
    }
    const timer = setTimeout(() => setVisible(false), 8000)
    return () => clearTimeout(timer)
  }, [visible])

  if (!visible) return null
  return (
    <div role="status" className="xmas-greeting">
      <span aria-hidden="true">🎄</span>
      <span>Merry Christmas from all of us at Tanah</span>
      <button type="button" onClick={() => setVisible(false)} aria-label="Dismiss greeting">
        ×
      </button>
    </div>
  )
}

export default function ChristmasEffects() {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) !== 'off'
    } catch {
      return true
    }
  })
  const [reducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  const toggle = () => {
    const next = !enabled
    setEnabled(next)
    try {
      localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off')
    } catch {
      // storage unavailable: the choice just lasts for this visit
    }
  }

  return (
    <>
      {enabled && (
        <>
          <div aria-hidden="true" className="xmas-lights" />
          <div aria-hidden="true" className="xmas-drift" />
          <Greeting />
          {!reducedMotion && <Snowfall />}
          {!reducedMotion && (
            <div aria-hidden="true" className="xmas-santa">
              ✨✨🎅
            </div>
          )}
        </>
      )}
      <button
        type="button"
        onClick={toggle}
        aria-pressed={enabled}
        aria-label={enabled ? 'Turn festive effects off' : 'Turn festive effects on'}
        title={enabled ? 'Turn festive effects off' : 'Turn festive effects on'}
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-3 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#1E1B18]/90 text-lg shadow-xl backdrop-blur-md"
      >
        {enabled ? '❄️' : '🎄'}
      </button>
    </>
  )
}

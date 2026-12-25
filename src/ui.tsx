import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import NumberFlow from '@number-flow/react'
import { motion, useReducedMotion, useSpring } from 'motion/react'
import {
  ArrowUpRight,
  CircleDashed,
  CirclePlay,
  Eye,
  CalendarClock,
  CircleCheck,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Film,
  Music2,
  X,
  Instagram,
} from 'lucide-react'
import { dateLabel, pad, percent, statuses, timeLabel, type Release } from './model'

export function Modal({
  label,
  close,
  children,
  small = false,
}: {
  label: string
  close: () => void
  children: ReactNode
  small?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className={small ? 'small' : ''}
      aria-label={label}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="sheet">
        <div className="sheetTop">
          <strong>{label}</strong>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

// Only replace the bundled stills, including in catalogues saved before this artwork shipped.
const panoramas: Record<string, string> = {
  '/art/0.webp': '/art/moon.webp',
  '/art/2.webp': '/art/echo.webp',
  '/art/4.webp': '/art/signal.webp',
  '/art/6.webp': '/art/eclipse.webp',
}
export function Cover({ r, className = 'cover' }: { r: Release; className?: string }) {
  const wide = panoramas[r.art]
  return (
    <img className={className + (wide ? ' wide' : '')} src={wide ?? r.art} alt="" draggable={false} />
  )
}

export function Platforms({ list }: { list: string[] }) {
  return (
    <span className="platforms">
      {list.map((p) => (
        <span data-name={p} key={p} role="img" aria-label={p} tabIndex={0}>
          {p === 'YouTube' ? (
            <svg viewBox="0 0 24 24">
              <rect y="4" width="24" height="16" rx="5" fill="#ff2435" />
              <path fill="white" d="M10 8l6 4-6 4z" />
            </svg>
          ) : p === 'Spotify' ? (
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="11" fill="#1ed760" />
              <path
                d="M5 9Q12 6.5 19 10.1M6 12.6Q12 10.4 18 13.6M7 16Q12 14.4 17 16.9"
                stroke="#101012"
                strokeWidth="1.9"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          ) : p === 'Instagram' ? (
            <Instagram color="#ff7194" />
          ) : p === 'Vimeo' ? (
            <svg viewBox="0 0 24 24">
              <path
                fill="#29b8ee"
                d="M1 8Q9-1 10 8Q12 23 17 10Q18 7 15 8Q17 2 21 4Q26 6 18 16Q10 26 8 19L5 10Q4 7 2 10Z"
              />
            </svg>
          ) : (
            <Music2 className="apple" fill="white" />
          )}
        </span>
      ))}
    </span>
  )
}

export function Progress({ r }: { r: Release }) {
  return (
    <span className={percent(r) === 100 ? 'progress complete' : 'progress'}>
      <span className="bar">
        <i style={{ width: percent(r) + '%' }} />
      </span>
      {percent(r)}%
    </span>
  )
}

export function Status({ r, change }: { r: Release; change?: (r: Release) => void }) {
  const Icon =
    [CircleDashed, CirclePlay, Eye, CalendarClock, CircleCheck][statuses.indexOf(r.status)] ??
    CircleDashed
  return (
    <span className={'status s' + statuses.indexOf(r.status)}>
      <Icon aria-hidden="true" />
      {r.status}
      {change && <ChevronDown />}
      {change && (
        <select
          aria-label={'Status of ' + r.title}
          value={r.status}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => change({ ...r, status: e.target.value })}
        >
          {statuses.map((s) => (
            <option className={'s' + statuses.indexOf(s)} key={s}>
              {s}
            </option>
          ))}
        </select>
      )}
    </span>
  )
}

function Countdown({ when }: { when: string }) {
  const [now, set] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => set(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const s = Math.max(0, Math.ceil((+new Date(when) - now) / 1000))
  return (
    <div className="countdown" role="timer" aria-label="Time until release">
      {[s / 86400, (s / 3600) % 24, (s / 60) % 60, s % 60].map((n, i) => (
        <span key={i}>
          <NumberFlow
            value={Math.floor(n)}
            format={{ minimumIntegerDigits: 2, useGrouping: false }}
            locales="en-US"
          />
          <small>{['Days', 'Hrs', 'Min', 'Sec'][i]}</small>
        </span>
      ))}
    </div>
  )
}

export function Edition({ r }: { r: Release }) {
  const album = ['EP', 'Single'].includes(r.type)
  return (
    <span className={'edition ' + (album ? 'album' : 'film')} aria-hidden="true">
      <span className="case">
        {album && (
          <span className="vinyl">
            <Cover r={r} />
          </span>
        )}
        <span className="sleeve">
          <Cover r={r} />
        </span>
      </span>
    </span>
  )
}

function Filmstrip({
  items,
  index,
  choose,
}: {
  items: Release[]
  index: number
  choose: (id: number) => void
}) {
  const [hover, setHover] = useState(-1)
  const reduced = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const rail = ref.current!
    const target = rail.children[index] as HTMLButtonElement
    if (!target) return
    const center = target.offsetLeft + (target.offsetWidth - rail.clientWidth) / 2
    rail.scrollLeft = center
  }, [index])
  return (
    <div className="reel" role="group" aria-label="Browse upcoming releases">
      <button
        className="round"
        aria-label="Previous release"
        onClick={() => choose(items[(index + items.length - 1) % items.length].id)}
      >
        <ChevronLeft />
      </button>
      <div className="frames" ref={ref} onPointerLeave={() => setHover(-1)}>
        {items.map((slide, j) => {
          const distance = hover === -1 ? Infinity : Math.abs(j - hover)
          const lift = distance === 0 ? 1 : distance === 1 ? 0.35 : 0
          return (
            <button
              key={slide.id}
              aria-label={'Feature ' + slide.title}
              aria-pressed={index === j}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setHover(j)
              }}
              onFocus={(e) => {
                if (e.target.matches(':focus-visible')) setHover(j)
              }}
              onBlur={() => setHover(-1)}
              onClick={() => choose(slide.id)}
            >
              <motion.span
                className="frame"
                animate={reduced ? {} : { y: -lift * 8, scale: 1 + lift * 0.11, rotateX: lift * 7 }}
                transition={{ type: 'spring', stiffness: 430, damping: 27 }}
              >
                <Cover r={slide} />
                {index === j && (
                  <motion.i
                    layoutId="current-frame"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  />
                )}
                <span className="frameLabel">{slide.title}</span>
              </motion.span>
              <time dateTime={slide.when}>
                {new Date(slide.when).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </time>
            </button>
          )
        })}
      </div>
      <button
        className="round"
        aria-label="Next release"
        onClick={() => choose(items[(index + 1) % items.length].id)}
      >
        <ChevronRight />
      </button>
    </div>
  )
}

export function Feature({ items, open }: { items: Release[]; open: (r: Release) => void }) {
  const [selected, setSelected] = useState<number>()
  const touch = useRef<{ x: number; y: number } | null>(null)
  const i = Math.max(
    0,
    items.findIndex((item) => item.id === selected),
  )
  const r = items[i]
  const reduce = useReducedMotion()
  const pan = useSpring(0, { stiffness: 105, damping: 23 })
  if (!r) return null
  const album = ['EP', 'Single'].includes(r.type)
  const turn = (n: number) => setSelected(items[(i + n + items.length) % items.length].id)
  return (
    <section
      className="hero"
      aria-label="Upcoming releases"
      onPointerMove={(e) => {
        if (!reduce && e.pointerType === 'mouse') pan.set((e.clientX / window.innerWidth - 0.5) * 16)
      }}
      onPointerLeave={() => pan.set(0)}
      onTouchStart={(e) => {
        if ((e.target as HTMLElement).closest('.reel')) {
          touch.current = null
          return
        }
        const t = e.touches[0]
        touch.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null
      }}
      onTouchEnd={(e) => {
        const start = touch.current
        touch.current = null
        if (!start) return
        const t = e.changedTouches[0]
        const dx = t.clientX - start.x
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - start.y) * 1.5)
          turn(dx < 0 ? 1 : -1)
      }}
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return
        e.preventDefault()
        const hero = e.currentTarget
        turn(e.key === 'ArrowLeft' ? -1 : 1)
        if ((e.target as HTMLElement).closest('.frames'))
          requestAnimationFrame(() =>
            hero.querySelector<HTMLButtonElement>('.frames [aria-pressed=true]')?.focus(),
          )
      }}
    >
      <div className="stage">
        <motion.div key={r.art} className="plate" style={{ x: reduce ? 0 : pan }}>
          <Cover r={r} className="scene" />
        </motion.div>
        {r.art === '/art/0.webp' && (
          <div aria-hidden="true" className="sky">
            <i />
            <i />
            <i />
          </div>
        )}
      </div>
      {album && (
        <div className="showcase" key={r.id}>
          <Edition r={r} />
        </div>
      )}
      <div className="feature" aria-live="polite" aria-atomic="true">
        <div className="cue">
          <i />
          {i === 0 ? 'Next release' : 'Upcoming release'}{' '}
          <span>
            {pad(i + 1)} / {pad(items.length)}
          </span>
        </div>
        <h1 key={r.id} className="posterTitle" title={r.title}>
          {r.title}
        </h1>
        <div className="metadata">
          <span>
            {album ? <Music2 /> : <Film />}
            {r.type}
          </span>
          <span>
            <CalendarDays />
            {dateLabel(r.when)}
          </span>
          <span>
            <Clock3 />
            {timeLabel(r.when)}
          </span>
        </div>
      </div>
      <div className="featureActions">
        <button className="white" onClick={() => open(r)}>
          View release <ArrowUpRight />
        </button>
        <Countdown when={r.when} />
      </div>
      {items.length > 1 && <Filmstrip items={items} index={i} choose={setSelected} />}
    </section>
  )
}

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowUpRight,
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

export function Cover({ r }: { r: Release }) {
  return <img className="cover" src={r.art} alt="" draggable={false} />
}

export function Platforms({ list }: { list: string[] }) {
  return (
    <span className="platforms">
      {list.map((p) => (
        <span title={p} key={p} role="img" aria-label={p}>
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
    <span className="progress">
      <span className="bar">
        <i style={{ width: percent(r) + '%' }} />
      </span>
      {percent(r)}%
    </span>
  )
}

export function Status({ r, change }: { r: Release; change?: (r: Release) => void }) {
  return (
    <span className={'status s' + statuses.indexOf(r.status)}>
      <i />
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
            <option key={s}>{s}</option>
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
          <b key={Math.floor(n)}>{pad(Math.floor(n))}</b>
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

export function Feature({ items, open }: { items: Release[]; open: (r: Release) => void }) {
  const [selected, setSelected] = useState<number>()
  const touch = useRef<{ x: number; y: number } | null>(null)
  const i = Math.max(
    0,
    items.findIndex((item) => item.id === selected),
  )
  const r = items[i]
  if (!r) return null
  const album = ['EP', 'Single'].includes(r.type)
  const start = Math.max(0, Math.min(i - 2, items.length - 5))
  const turn = (n: number) => setSelected(items[(i + n + items.length) % items.length].id)
  return (
    <section
      className="hero"
      aria-label="Upcoming releases"
      onTouchStart={(e) => {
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
      <div className="stage" key={r.art}>
        <img className={'scene ' + (r.art === '/art/0.webp' ? 'wide' : '')} src={r.art} alt="" />
      </div>
      {album && (
        <div className="showcase" key={r.id}>
          <Edition r={r} />
        </div>
      )}
      <div className="feature" aria-live="polite" aria-atomic="true">
        <div className="cue">
          <i />
          {i === 0 ? 'Next release' : 'Upcoming release'}
          <span>
            {pad(i + 1)} / {pad(items.length)}
          </span>
        </div>
        <h1 key={r.id} className="ts-title" title={r.title}>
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
      {items.length > 1 && (
        <div className="reel" role="group" aria-label="Browse upcoming releases">
          <button className="round" aria-label="Previous release" onClick={() => turn(-1)}>
            <ChevronLeft />
          </button>
          <div className="frames">
            {items.slice(start, start + 5).map((slide, j) => (
              <button
                key={slide.id}
                title={slide.title}
                aria-label={'Feature ' + slide.title}
                aria-pressed={i === j + start}
                className={j + start < i ? 'past' : ''}
                onClick={() => setSelected(slide.id)}
              >
                <span className="frame">
                  <Cover r={slide} />
                </span>
              </button>
            ))}
          </div>
          <button className="round" aria-label="Next release" onClick={() => turn(1)}>
            <ChevronRight />
          </button>
        </div>
      )}
    </section>
  )
}

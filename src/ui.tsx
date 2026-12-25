import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowUpRight,
  CalendarDays,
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
          {pad(Math.floor(n))}
          <small>{['Days', 'Hrs', 'Min', 'Sec'][i]}</small>
        </span>
      ))}
    </div>
  )
}

export function Feature({ items, open }: { items: Release[]; open: (r: Release) => void }) {
  const [index, set] = useState(0)
  const i = index % items.length
  const r = items[i]
  if (!r) return null
  return (
    <section className="hero" aria-label="Upcoming releases">
      <img
        key={r.art}
        className={'scene ' + (r.art === '/art/0.webp' ? 'wide' : '')}
        src={r.art}
        alt=""
      />
      <div className="feature" key={r.id}>
        <div className="cue">
          <i />
          {i === 0 ? 'Next release' : 'Upcoming release'}
        </div>
        <h1 className="ts-title">{r.title}</h1>
        <div className="metadata">
          <span>
            {['EP', 'Single'].includes(r.type) ? <Music2 /> : <Film />}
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
        <div className="featureActions">
          <button className="white" onClick={() => open(r)}>
            View release <ArrowUpRight />
          </button>
          {items.length > 1 && (
            <>
              <button
                className="round"
                aria-label="Previous release"
                onClick={() => set((i + items.length - 1) % items.length)}
              >
                <ChevronLeft />
              </button>
              <button className="round" aria-label="Next release" onClick={() => set(i + 1)}>
                <ChevronRight />
              </button>
            </>
          )}
        </div>
      </div>
      <Countdown when={r.when} />
    </section>
  )
}

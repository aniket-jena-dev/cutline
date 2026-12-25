import { motion, MotionConfig } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Bell,
  CalendarDays,
  ChevronRight,
  CircleAlert,
  Pencil,
  CircleHelp,
  LayoutGrid,
  Library,
  List,
  PanelsTopLeft,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { Calendar } from './Calendar'
import { Panel } from './Panel'
import { Cover, Edition, Feature, Modal, Platforms, Progress, Status } from './ui'
import {
  dateLabel,
  dayKey,
  idLabel,
  offset,
  platforms,
  released,
  seed,
  sortSchedule,
  statuses,
  timeLabel,
  types,
  warnings,
  type Release,
} from './model'
import './style.css'
import './feature.css'
import './calendar.css'

const key = 'cutline.v1'
const pages = ['Overview', 'Calendar', 'Library']
const tabs = ['All releases', 'Upcoming', 'Released', 'Needs attention']
const empty = { format: '', status: '', platform: '', month: '' }

function load(): Release[] {
  try {
    const text = localStorage.getItem(key)
    if (text !== null) return JSON.parse(text)
    const data = seed(new Date())
    localStorage.setItem(key, JSON.stringify(data))
    return data
  } catch {
    throw Error('Cutline could not load local storage')
  }
}

function App({ data }: { data: Release[] }) {
  const [items, setItems] = useState(data)
  const [now, tick] = useState(Date.now)
  const [page, navigate] = useState(0)
  const [tab, select] = useState(0)
  const [query, search] = useState('')
  const [grid, setGrid] = useState(false)
  const [sort, setSort] = useState(0)
  const [filters, filter] = useState(empty)
  const [modal, show] = useState('')
  const [panel, inspect] = useState<{ r: Release; edit: boolean } | null>(null)
  const [toast, notify] = useState<{ text: string; undo?: Release[] } | null>(null)
  const sorted = [...items].sort(sortSchedule)
  const upcoming = sorted.filter((r) => !released(r) && +new Date(r.when) > now)
  const alerts = new Map(sorted.map((r) => [r, warnings(r, items, now)]))
  const attention = sorted.filter((r) => alerts.get(r)?.length)
  const matches = sorted.filter(
    (r) =>
      (r.title + ' ' + idLabel(r) + ' ' + r.type + ' ' + r.platforms.join(' '))
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (!filters.format || r.type === filters.format) &&
      (!filters.status || r.status === filters.status) &&
      (!filters.platform || r.platforms.includes(filters.platform)) &&
      r.when.startsWith(filters.month),
  )
  const groups = [
    matches,
    matches.filter((r) => upcoming.includes(r)),
    matches.filter(released),
    matches.filter((r) => attention.includes(r)),
  ]
  const results = groups[tab]
  if (sort) results.sort((a, b) => a.when.localeCompare(b.when) * sort)
  const active = Object.values(filters).filter(Boolean).length
  const close = () => {
    inspect(null)
    show('')
  }
  const open = (r: Release, edit = false) => {
    show('')
    inspect({ r, edit })
  }
  const create = (date = dayKey(offset(new Date(), 1)), format = types[0]) =>
    open(
      {
        id: Math.max(0, ...items.map((r) => r.id)) + 1,
        title: '',
        status: 'Draft',
        type: format === 'Music' ? 'Single' : format,
        when: date + 'T18:00',
        done: [],
        art: '/art/13.webp',
        platforms: [format === 'Music' ? 'Spotify' : 'YouTube'],
        link: '',
        notes: '',
      },
      true,
    )
  function save(r: Release, remove = false) {
    const previous = items.find((x) => x.id === r.id)
    const next = remove
      ? items.filter((x) => x.id !== r.id)
      : previous
        ? items.map((x) => (x.id === r.id ? r : x))
        : [...items, r]
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      notify({ text: 'Could not save. Check browser storage.' })
      return false
    }
    setItems(next)
    tick(Date.now())
    const message = remove
      ? 'Release deleted'
      : !previous
        ? 'Release created'
        : previous.when !== r.when
          ? 'Rescheduled for ' + dateLabel(r.when)
          : 'Release updated'
    notify({ text: message, undo: items })
    if (!previous) {
      clear()
      setSort(0)
    }
    return true
  }
  function undo() {
    if (!toast?.undo) return
    try {
      localStorage.setItem(key, JSON.stringify(toast.undo))
      setItems(toast.undo)
      notify(null)
    } catch {
      notify({ text: 'Could not undo. Check browser storage.' })
    }
  }
  function clear() {
    filter(empty)
    search('')
    select(0)
  }
  function go(i: number) {
    clear()
    setGrid(i === 2)
    navigate(i)
    show('')
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 10000)
    function shortcuts(e: KeyboardEvent) {
      if (document.querySelector('dialog[open]')) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (!document.querySelector('#search')) go(0)
        requestAnimationFrame(() => document.getElementById('search')?.focus())
      }
    }
    window.addEventListener('keydown', shortcuts)
    return () => {
      clearInterval(timer)
      window.removeEventListener('keydown', shortcuts)
    }
  }, [])
  useEffect(() => {
    if (!toast || panel) return
    const timer = setTimeout(() => notify(null), 5500)
    return () => clearTimeout(timer)
  }, [toast, panel])

  const start = useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting))
    observer.observe(start.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <>
      <div className="scrollStart" ref={start} />
      <header data-scrolled={scrolled} className={page === 0 && upcoming.length ? 'overlay' : ''}>
        <div className="wrap top">
          <button className="brand" onClick={() => go(0)}>
            <img alt="" src="/cutline.svg" />
            CUTLINE
          </button>
          <nav>
            {[PanelsTopLeft, CalendarDays, Library].map((Icon, i) => (
              <button key={i} aria-current={page === i ? 'page' : undefined} onClick={() => go(i)}>
                <Icon />
                {pages[i]}
                {page === i && (
                  <motion.i
                    className="navActive"
                    layoutId="page"
                    transition={{ type: 'spring', stiffness: 430, damping: 34 }}
                  />
                )}
              </button>
            ))}
          </nav>
          <div className="actions">
            <button
              className="help"
              title="How Cutline works"
              aria-label="How Cutline works"
              onClick={() => show('How Cutline works')}
            >
              <CircleHelp />
            </button>
            <button
              className="bell"
              title="Review releases that need attention"
              aria-label={'Notifications, ' + attention.length + ' need attention'}
              onClick={() => show('Needs attention')}
            >
              <Bell />
              {attention.length > 0 && <i />}
            </button>
            <button className="ts-button" onClick={() => create()}>
              <Plus /> New release
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {page === 0 && <Feature items={upcoming} open={open} />}
        {page === 1 ? (
          <Calendar
            items={items}
            open={open}
            create={create}
            move={(r) => {
              if (warnings(r, items, Date.now()).some((s) => s.startsWith('Same time'))) open(r, true)
              else save(r)
            }}
          />
        ) : (
          <section className="schedule">
            <div className="tools">
              <h2>{page === 0 ? 'Release schedule' : 'Library'}</h2>
              <label className="search">
                <Search />
                <input
                  id="search"
                  type="search"
                  placeholder="Search releases"
                  aria-label="Search releases"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
                {!query && (
                  <kbd aria-hidden="true">{/Mac/.test(navigator.platform) ? '⌘' : 'Ctrl'} K</kbd>
                )}
              </label>
              <button className="outline" onClick={() => show('Filters')}>
                <SlidersHorizontal />
                Filters{active ? ' · ' + active : ''}
              </button>
              <div className="switcher">
                <button aria-label="List view" aria-pressed={!grid} onClick={() => setGrid(false)}>
                  <List />
                </button>
                <button aria-label="Grid view" aria-pressed={grid} onClick={() => setGrid(true)}>
                  <LayoutGrid />
                </button>
              </div>
            </div>
            <div className="tabs">
              {tabs.map((t, i) => (
                <button key={t} aria-pressed={i === tab} onClick={() => select(i)}>
                  {i === 3 && <CircleAlert />}
                  {t}
                  <span>{groups[i].length}</span>
                  {tab === i && (
                    <motion.i
                      className="tabActive"
                      layoutId="tab"
                      transition={{ type: 'spring', stiffness: 480, damping: 35 }}
                    />
                  )}
                </button>
              ))}
            </div>
            {active > 0 && (
              <button className="cancelFilter" onClick={() => filter(empty)}>
                {Object.values(filters).filter(Boolean).join(' · ')} <X />
              </button>
            )}
            {!results.length ? (
              <div className="empty">
                <h3>
                  {!items.length
                    ? 'Your schedule is empty'
                    : tab === 3 && !attention.length
                      ? 'No releases need attention'
                      : 'No matching releases'}
                </h3>
                {items.length ? (
                  <button className="outline" onClick={clear}>
                    Clear filters
                  </button>
                ) : (
                  <button className="ts-button" onClick={() => create()}>
                    New release
                  </button>
                )}
              </div>
            ) : grid ? (
              <div className="grid">
                {results.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => open(r)}
                    onPointerMove={(e) => {
                      if (e.pointerType !== 'mouse') return
                      const el = e.currentTarget
                      const box = el.getBoundingClientRect()
                      el.style.setProperty(
                        '--yaw',
                        ((e.clientX - box.left) / box.width - 0.5) * 18 + 'deg',
                      )
                      el.style.setProperty(
                        '--pitch',
                        (0.5 - (e.clientY - box.top) / box.height) * 14 + 'deg',
                      )
                    }}
                  >
                    <Edition r={r} />
                    <strong>{r.title}</strong>
                    <small>
                      {r.type} · {dateLabel(r.when)}
                    </small>
                    <Status r={r} />
                  </button>
                ))}
              </div>
            ) : (
              <div className="list">
                <div className="row labels">
                  <span>Release</span>
                  <span>Platforms</span>
                  <button onClick={() => setSort(sort === 0 ? 1 : sort === 1 ? -1 : 0)}>
                    Release date{' '}
                    {sort === 1 ? <ArrowUp /> : sort === -1 ? <ArrowDown /> : <ArrowUpDown />}
                  </button>
                  <span title="Open a release to complete its checklist">Readiness</span>
                  <span>Status</span>
                </div>
                {results.map((r) => (
                  <article key={r.id} className="row" onClick={() => open(r)}>
                    <button className="name" aria-label={'View ' + r.title}>
                      <Cover r={r} />
                      <span>
                        <strong>{r.title}</strong>
                        <small>
                          {r.type}
                          <span className="mobileDate"> · {dateLabel(r.when)}</span>
                        </small>
                        {alerts.get(r)?.[0] && (
                          <small className="mobileIssue">{alerts.get(r)?.[0]}</small>
                        )}
                      </span>
                    </button>
                    <Platforms list={r.platforms} />
                    <span className="date">
                      {dateLabel(r.when)}
                      <small>{timeLabel(r.when)}</small>
                    </span>
                    <span className="readiness">
                      <Progress r={r} />
                      {alerts.get(r)?.[0] && <small className="missing">{alerts.get(r)?.[0]}</small>}
                    </span>
                    <Status r={r} change={save} />
                    <button
                      className="edit"
                      aria-label={'Edit ' + r.title}
                      title="Edit release"
                      onClick={(e) => {
                        e.stopPropagation()
                        open(r, true)
                      }}
                    >
                      <Pencil />
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
        {page !== 1 && (
          <footer>
            Cutline Studio <span>Saved in this browser · Local time</span>
          </footer>
        )}
      </main>
      {panel && <Panel initial={panel.r} all={items} edit={panel.edit} save={save} close={close} />}
      {modal === 'How Cutline works' && (
        <Modal small label={modal} close={close}>
          <div className="guide">
            <strong>Plan a launch</strong>
            <p>Choose New release or pick a date in Calendar. Times follow this device’s time zone.</p>
            <strong>Check what’s left</strong>
            <p>
              Open a release to tick off tasks. Needs attention flags unfinished work due within seven
              days, platform conflicts and overdue releases.
            </p>
            <strong>Update the schedule</strong>
            <p>
              Drag a cover to a new day or use Edit release. Once it’s live, change the status to
              Released.
            </p>
            <p>
              The starter catalogue is fictional. Your edits and uploads stay in this browser. Cutline
              doesn’t publish to streaming platforms.
            </p>
          </div>
        </Modal>
      )}
      {modal === 'Filters' && (
        <Modal small label={modal} close={close}>
          <div className="editor">
            {(
              [
                ['format', types],
                ['status', statuses],
                ['platform', platforms],
              ] as const
            ).map(([field, choices]) => (
              <label key={field}>
                {field[0].toUpperCase() + field.slice(1)}
                <select
                  aria-label={field[0].toUpperCase() + field.slice(1)}
                  value={filters[field]}
                  onChange={(e) => filter({ ...filters, [field]: e.target.value })}
                >
                  <option value="">All {field === 'status' ? 'statuses' : field + 's'}</option>
                  {choices.map((x) => (
                    <option
                      className={field === 'status' ? 's' + statuses.indexOf(x) : undefined}
                      key={x}
                    >
                      {x}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <label>
              Release month
              <input
                type="month"
                value={filters.month}
                onChange={(e) => filter({ ...filters, month: e.target.value })}
              />
            </label>
            <div className="formActions">
              <button onClick={() => filter(empty)}>Reset filters</button>
              <button className="ts-button" onClick={close}>
                Show results ({results.length})
              </button>
            </div>
          </div>
        </Modal>
      )}
      {modal === 'Needs attention' && (
        <Modal small label={modal} close={close}>
          <div className="notifications">
            {attention.length === 0 && <p>No releases need attention.</p>}
            {attention.map((r) => (
              <button key={r.id} onClick={() => open(r)}>
                <Cover r={r} />
                <span>
                  {r.title}
                  <small>{alerts.get(r)?.join(' · ')}</small>
                </span>
                <ChevronRight />
              </button>
            ))}
          </div>
        </Modal>
      )}
      {toast && !panel && (
        <div className="toast" role="status">
          {toast.text}
          {toast.undo && <button onClick={undo}>Undo</button>}
          <button aria-label="Dismiss" onClick={() => notify(null)}>
            <X />
          </button>
        </div>
      )}
    </>
  )
}

const root = createRoot(document.getElementById('root')!)
try {
  const data = load()
  if (!Array.isArray(data)) throw Error()
  root.render(
    <MotionConfig reducedMotion="user">
      <App data={data} />
    </MotionConfig>,
  )
} catch {
  root.render(
    <div style={{ color: 'white', padding: 32 }}>
      Cutline could not load saved releases. Check browser storage and reload. Existing data was left in
      place.
    </div>,
  )
}

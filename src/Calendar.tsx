import { useRef, useState } from 'react'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, GanttChart, Plus } from 'lucide-react'
import { dateLabel, dayKey, offset, timeLabel, type Release } from './model'
import { Cover, Status } from './ui'

const lanes = ['Music', 'Short film', 'Music video', 'Trailer']
const lane = (r: Release) => (['EP', 'Single'].includes(r.type) ? 'Music' : r.type)
const same = (r: Release, key: string) => r.when.slice(0, 10) === key
const weekday = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short' })
type Props = {
  items: Release[]
  open: (r: Release) => void
  create: (key: string, type?: string) => void
  move: (r: Release) => void
}

export function Calendar({ items, open, create, move }: Props) {
  const [focus, setFocus] = useState(new Date())
  const [timeline, setTimeline] = useState(false)
  const [over, setOver] = useState('')
  const [category, filter] = useState('')
  const today = dayKey(new Date())
  const selected = dayKey(focus)
  const year = focus.getFullYear(),
    month = focus.getMonth()
  const [pickerYear, setPickerYear] = useState(year)
  const picker = useRef<HTMLDivElement>(null)
  const first = new Date(year, month, 1)
  const skip = (first.getDay() + 6) % 7
  const length = Math.ceil((skip + new Date(year, month + 1, 0).getDate()) / 7) * 7
  const days = Array.from({ length: timeline ? 7 : length }, (_, i) =>
    timeline ? offset(focus, i) : offset(first, i - skip),
  )
  const jump = (n: number) => setFocus(timeline ? offset(focus, 7 * n) : new Date(year, month + n, 1))
  const sorted = items
    .filter((r) => !category || category === lane(r))
    .sort((a, b) => a.when.localeCompare(b.when))
  const agenda = sorted.filter((r) => same(r, selected))
  const next = sorted.find((r) => r.when.slice(0, 10) > selected)
  function cell(d: Date) {
    const key = dayKey(d)
    const events = sorted.filter((r) => same(r, key))
    return (
      <div
        key={key}
        className={[
          'day',
          key === today ? 'today' : '',
          key === selected ? 'selected' : '',
          !timeline && d.getMonth() !== month ? 'outside' : '',
          over === key ? 'over' : '',
        ].join(' ')}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(key)
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver('')
        }}
        onDrop={(e) => {
          e.preventDefault()
          setOver('')
          const r = items.find((x) => x.id === Number(e.dataTransfer.getData('text/plain')))
          if (r && !same(r, key)) move({ ...r, when: key + r.when.slice(10) })
        }}
      >
        <button
          className="dayButton"
          aria-label={
            dateLabel(key + 'T12:00') +
            (events.length ? ', ' + events.map((r) => r.title).join(', ') : '')
          }
          onClick={() => {
            if (!timeline && window.matchMedia('(max-width: 760px)').matches) setFocus(d)
            else create(key, category || undefined)
          }}
        >
          <b>{d.getDate()}</b>
          {timeline && <span>{key === today ? 'Today' : weekday(d)}</span>}
          <Plus />
        </button>
        <div className="dots">
          {!timeline && events.length === 1 && <Cover r={events[0]} />}
          {events.slice(0, 4).map((r) => (
            <i key={r.id} className={'c' + lanes.indexOf(lane(r))} />
          ))}
        </div>
        {events.map((r) => (
          <button
            draggable
            key={r.id}
            title={r.title + ' · ' + timeLabel(r.when)}
            className={'event c' + lanes.indexOf(lane(r))}
            onClick={() => open(r)}
            onDragStart={(e) => e.dataTransfer.setData('text/plain', String(r.id))}
            onDragEnd={() => setOver('')}
          >
            <Cover r={r} />
            <span>
              {r.title}
              <small>
                {timeLabel(r.when)}
                {timeline && ' · ' + r.type}
              </small>
            </span>
            {timeline && <Status r={r} />}
          </button>
        ))}
      </div>
    )
  }
  return (
    <section className="calendar">
      <div className="calTop">
        <h1>
          <button
            className="monthTrigger"
            popoverTarget="month-picker"
            onClick={() => setPickerYear(year)}
          >
            {timeline
              ? new Intl.DateTimeFormat('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                }).formatRange(days[0], days[6])
              : focus.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            <ChevronDown />
          </button>
        </h1>
        <div
          className="monthPicker"
          id="month-picker"
          ref={picker}
          popover="auto"
          role="group"
          aria-label="Choose month"
        >
          <div className="between">
            <button aria-label="Previous year" onClick={() => setPickerYear(pickerYear - 1)}>
              <ChevronLeft />
            </button>
            <strong aria-live="polite">{pickerYear}</strong>
            <button aria-label="Next year" onClick={() => setPickerYear(pickerYear + 1)}>
              <ChevronRight />
            </button>
          </div>
          <div className="months">
            {Array.from({ length: 12 }, (_, i) => {
              const date = new Date(pickerYear, i, 1)
              return (
                <button
                  key={i}
                  aria-pressed={pickerYear === year && month === i}
                  onClick={() => {
                    setFocus(date)
                    picker.current?.hidePopover()
                  }}
                >
                  {date.toLocaleDateString('en-US', { month: 'short' })}
                </button>
              )
            })}
          </div>
        </div>
        <div className="period">
          <button aria-label="Previous period" onClick={() => jump(-1)}>
            <ChevronLeft />
          </button>
          <button onClick={() => setFocus(new Date())}>
            <CalendarDays />
            Today
          </button>
          <button aria-label="Next period" onClick={() => jump(1)}>
            <ChevronRight />
          </button>
        </div>
        <div className="switcher modes">
          <button aria-pressed={!timeline} onClick={() => setTimeline(false)}>
            <CalendarDays />
            Month
          </button>
          <button aria-pressed={timeline} onClick={() => setTimeline(true)}>
            <GanttChart />
            Timeline
          </button>
        </div>
      </div>
      <div className="legend" role="group" aria-label="Filter formats">
        <button aria-pressed={!category} onClick={() => filter('')}>
          All
        </button>
        {lanes.map((t, i) => (
          <button
            key={t}
            aria-pressed={category === t}
            className={category && category !== t ? 'muted' : ''}
            onClick={() => filter(category === t ? '' : t)}
          >
            <i className={'c' + i} />
            {t}
          </button>
        ))}
        <small>Drag a release to reschedule</small>
      </div>
      {timeline ? (
        <div className="tracks" aria-label="Weekly timeline">
          {days.map((d) => cell(d))}
        </div>
      ) : (
        <>
          <div className="month">
            {days.slice(0, 7).map((d) => (
              <strong key={dayKey(d)}>{weekday(d)}</strong>
            ))}
            {days.map((d) => cell(d))}
          </div>
          <div className="agenda">
            <div className="between">
              <h2>{dateLabel(selected + 'T12:00')}</h2>
              <button className="outline" onClick={() => create(selected, category || undefined)}>
                <Plus />
                Add
              </button>
            </div>
            {agenda.map((r) => (
              <button key={r.id} onClick={() => open(r)}>
                <Cover r={r} />
                <span>
                  {r.title}
                  <small>{timeLabel(r.when)}</small>
                </span>
                <Status r={r} />
              </button>
            ))}
            {!agenda.length && (
              <>
                <p>No {category.toLowerCase()} releases on this day.</p>
                {next && (
                  <button className="jump" onClick={() => setFocus(new Date(next.when))}>
                    <Cover r={next} />
                    <span>
                      {next.title}
                      <small>Next on {dateLabel(next.when)}</small>
                    </span>
                    <ChevronRight />
                  </button>
                )}
              </>
            )}
          </div>
        </>
      )}
    </section>
  )
}

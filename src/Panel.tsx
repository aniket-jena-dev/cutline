import { useState } from 'react'
import { ArrowUpRight, CalendarDays, Check, CircleAlert, ImagePlus, Pencil, Trash2 } from 'lucide-react'
import {
  dateLabel,
  timeLabel,
  idLabel,
  platforms,
  statuses,
  types,
  tasks,
  warnings,
  type Release,
} from './model'
import { Cover, Edition, Modal, Platforms, Progress, Status } from './ui'

function downloadCalendar(r: Release) {
  const start = new Date(r.when)
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const summary = r.title.replace(/[\\,;]/g, '\\$&').replace(/[\r\n]/g, ' ')
  const data = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Cutline//Release//EN',
    'BEGIN:VEVENT',
    'UID:' + r.id + '@cutline.local',
    'DTSTAMP:' + stamp(new Date()),
    'DTSTART:' + stamp(start),
    'DTEND:' + stamp(new Date(+start + 3600000)),
    'SUMMARY:' + summary,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([data], { type: 'text/calendar' }))
  a.download = r.title + '.ics'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

async function artwork(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024)
    throw Error()
  const image = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 1200 / Math.max(image.width, image.height))
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  return canvas.toDataURL('image/webp', 0.82)
}

interface Props {
  initial: Release
  all: Release[]
  close: () => void
  save: (r: Release, remove?: boolean) => boolean
  edit: boolean
}

export function Panel({ initial, all, close, save, edit }: Props) {
  const existing = all.find((r) => r.id === initial.id)
  const [editing, setEditing] = useState(edit)
  const [removing, setRemoving] = useState(false)
  const [draft, setDraft] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const r = editing ? draft : existing!
  const update = (patch: Partial<Release>) => setDraft((d) => ({ ...d, ...patch }))
  const issues = warnings(r, all, Date.now())
  const notice = issues.map((s) => (
    <p className="issue" key={s}>
      <CircleAlert />
      {s}
    </p>
  ))
  const title = editing ? (existing ? 'Edit release' : 'New release') : idLabel(r)
  return (
    <Modal label={title} close={close}>
      {editing ? (
        <form
          className="editor"
          onSubmit={(e) => {
            e.preventDefault()
            if (!draft.title.trim()) return setError('Enter a release title.')
            if (!draft.platforms.length) return setError('Choose at least one platform.')
            if (save({ ...draft, title: draft.title.trim() })) close()
            else setError('Unable to save. Check browser storage or use a smaller cover.')
          }}
        >
          {!existing && (
            <p className="localNote">
              Saved in this browser. You can change the artwork and launch details later.
            </p>
          )}
          <div className="upload">
            <Cover r={r} />
            <label className="outline">
              <ImagePlus /> {busy ? 'Loading…' : 'Change artwork'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={busy}
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  setBusy(true)
                  setError('')
                  try {
                    update({ art: await artwork(file) })
                  } catch {
                    setError('Use a PNG, JPEG or WebP under 10 MB.')
                  } finally {
                    setBusy(false)
                  }
                }}
              />
            </label>
          </div>
          <label>
            Release title
            <input
              required
              maxLength={100}
              value={r.title}
              placeholder="Title"
              onChange={(e) => update({ title: e.target.value })}
            />
          </label>
          <div className="pair">
            <label>
              Format
              <select
                value={r.type}
                onChange={(e) =>
                  update({
                    type: e.target.value,
                    done: r.done.filter((t) => tasks(e.target.value).includes(t)),
                  })
                }
              >
                {types.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              Status
              <select value={r.status} onChange={(e) => update({ status: e.target.value })}>
                {statuses.map((s) => (
                  <option className={'s' + statuses.indexOf(s)} key={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Release date and time · Local
            <input
              required
              type="datetime-local"
              min="1900-01-01T00:00"
              max="9999-12-31T23:59"
              value={r.when}
              onChange={(e) => update({ when: e.target.value })}
            />
          </label>
          <fieldset>
            <legend>Platforms</legend>
            {platforms.map((p) => (
              <button
                type="button"
                key={p}
                className="outline"
                aria-pressed={r.platforms.includes(p)}
                onClick={() =>
                  update({
                    platforms: r.platforms.includes(p)
                      ? r.platforms.filter((x) => x !== p)
                      : [...r.platforms, p],
                  })
                }
              >
                <Platforms list={[p]} />
                {p}
              </button>
            ))}
          </fieldset>
          <label>
            Release link
            <input
              type="url"
              pattern="https?://.+"
              placeholder="https://"
              value={r.link}
              onChange={(e) => update({ link: e.target.value })}
            />
          </label>
          <label>
            Notes and credits
            <textarea
              rows={3}
              maxLength={3000}
              value={r.notes}
              onChange={(e) => update({ notes: e.target.value })}
            />
          </label>
          {existing && existing.done.some((t) => !tasks(r.type).includes(t)) && (
            <p className="issue">Changing format will replace the current checklist.</p>
          )}
          {notice}
          {error && <div role="alert">{error}</div>}
          <div className="formActions">
            <button type="button" className="outline" onClick={close}>
              Cancel
            </button>
            <button disabled={busy} className="ts-button">
              {existing ? 'Save changes' : 'Create release'}
            </button>
          </div>
        </form>
      ) : (
        <>
          {['Single', 'EP'].includes(r.type) ? (
            <div className="record">
              <Edition r={r} />
            </div>
          ) : (
            <Cover r={r} className="poster" />
          )}
          <div className="details">
            <div className="between">
              {r.type}
              <Status r={r} change={save} />
            </div>
            <h2>{r.title}</h2>
            <p className="line">
              <CalendarDays />
              {dateLabel(r.when)} · {timeLabel(r.when)}
            </p>
            <div className="line">
              <Platforms list={r.platforms} />
              {r.platforms.join(', ')}
            </div>
            {notice}
            <div className="checklist">
              <div className="between">
                <strong>Release readiness</strong>
                <Progress r={r} />
              </div>
              {tasks(r.type).map((t) => (
                <label key={t}>
                  <input
                    type="checkbox"
                    checked={r.done.includes(t)}
                    onChange={(e) => {
                      if (
                        !save({
                          ...r,
                          done: e.target.checked ? [...r.done, t] : r.done.filter((x) => x !== t),
                        })
                      )
                        setError('Unable to save. Check browser storage.')
                    }}
                  />
                  <span>
                    <Check />
                  </span>
                  {t}
                </label>
              ))}
            </div>
            {r.notes && (
              <>
                <strong>Notes and credits</strong>
                <p className="notes">{r.notes}</p>
              </>
            )}
            {r.link && /^https?:\/\//.test(r.link) && (
              <a className="line" target="_blank" rel="noreferrer" href={r.link}>
                Open release <ArrowUpRight />
              </a>
            )}
            <button className="line" onClick={() => downloadCalendar(r)}>
              <CalendarDays /> Add to calendar
            </button>
            {error && <div role="alert">{error}</div>}
            <div className="formActions">
              {removing ? (
                <>
                  <button onClick={() => setRemoving(false)}>Cancel</button>
                  <button
                    className="ts-button"
                    onClick={() => {
                      if (save(r, true)) close()
                      else setError('Unable to delete. Check browser storage.')
                    }}
                  >
                    Confirm deletion
                  </button>
                </>
              ) : (
                <>
                  <button aria-label="Delete release" onClick={() => setRemoving(true)}>
                    <Trash2 />
                  </button>
                  <button
                    className="white"
                    onClick={(e) => {
                      e.currentTarget.closest('dialog')?.scrollTo(0, 0)
                      setDraft(r)
                      setEditing(true)
                    }}
                  >
                    <Pencil /> Edit release
                  </button>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </Modal>
  )
}

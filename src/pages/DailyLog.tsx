import { startTransition, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useAppState, usePronouns } from '../hooks/useAppState'
import { useNow } from '../hooks/useNow'
import { QuickLog } from '../components/QuickLog'
import {
  BottleContentsPicker,
  MedicineFields,
  PumpFields,
  lastPumpMode,
  rememberPumpMode,
} from '../components/LogFields'
import { DayTimeline } from '../components/DayTimeline'
import { DayTotalsCard } from '../components/DayTotalsCard'
import type {
  BottleContent,
  FeedKind,
  LogEntry,
  LogEntryType,
  NappyKind,
} from '../lib/types'
import { uid } from '../lib/storage'
import {
  NAPPY_LABELS,
  dayTotals,
  dayWindow,
  entriesWithin,
  hasEnded,
  hasHappened,
  sortedByTime,
  summarizeEntry,
  wakeWindows,
  pumpAmounts,
  pumpModeOf,
  type PumpMode,
} from '../lib/log'
import {
  dayOf,
  formatDayLabel,
  formatDuration,
  formatTime,
  nowLocalDatetime,
  positiveNumber,
  toDatetimeInput,
} from '../lib/format'

const ICONS: Record<LogEntryType, string> = {
  feed: '🍼',
  sleep: '😴',
  nappy: '🧷',
  pump: '🥛',
  medication: '💊',
}
const TYPE_LABELS: Record<LogEntryType, string> = {
  feed: 'Feed',
  sleep: 'Sleep',
  nappy: 'Nappy',
  pump: 'Pump',
  medication: 'Medicine',
}
const FEED_KIND_LABELS: Record<FeedKind, string> = {
  nursing: 'Nursed',
  bottle: 'Bottle',
  solids: 'Solids',
}

/** A stretch of awake time, shown between sleeps in the timeline */
interface WakeRow {
  kind: 'wake'
  id: string
  time: string
  minutes: number
  open: boolean
}
type TimelineRow = { kind: 'entry'; id: string; time: string; entry: LogEntry } | WakeRow

/**
 * Days of history drawn at once. Each day is a timeline, its totals and every
 * entry; drawing all of a two-month log took seven seconds on a phone and had
 * to be redrawn on every tap, so earlier days load on request.
 */
const DAYS_PER_PAGE = 7
/** Days drawn before the rest of the page, so opening the tab is quick */
const FIRST_PAINT_DAYS = 2

export function DailyLog() {
  const { state, addLog, updateLog, deleteLog } = useAppState()
  const p = usePronouns()
  const now = useNow(30_000)
  const [formOpen, setFormOpen] = useState(false)
  const [dayCount, setDayCount] = useState(DAYS_PER_PAGE)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [type, setType] = useState<LogEntryType>('feed')
  const [time, setTime] = useState(nowLocalDatetime())
  const [feedKind, setFeedKind] = useState<FeedKind>('nursing')
  const [leftMinutes, setLeftMinutes] = useState('')
  const [rightMinutes, setRightMinutes] = useState('')
  const [contents, setContents] = useState<BottleContent>('formula')
  const [amount, setAmount] = useState('')
  const [endTime, setEndTime] = useState('')
  const [nappyKind, setNappyKind] = useState<NappyKind>('wet')
  const [pumpLeft, setPumpLeft] = useState('')
  const [pumpRight, setPumpRight] = useState('')
  const [pumpMinutes, setPumpMinutes] = useState('')
  const [pumpTotal, setPumpTotal] = useState('')
  const [pumpMode, setPumpMode] = useState<PumpMode>(lastPumpMode)
  const [medicineName, setMedicineName] = useState('')
  const [medicineAmount, setMedicineAmount] = useState('')
  const [note, setNote] = useState('')

  /** Entries timed for later, soonest first — shown apart so they can be moved or dropped */
  const upcoming = useMemo(
    () => sortedByTime(state.log.filter((e) => !hasHappened(e, now)), 'asc'),
    [state.log, now],
  )

  const days = useMemo(() => {
    // Each entry is listed under the day it began. A sleep that runs past
    // midnight also belongs to the days it runs into, for their strip and totals.
    const byDay = new Map<string, LogEntry[]>()
    const dayNames = new Set<string>()
    for (const entry of state.log) {
      if (!hasHappened(entry, now)) continue
      const day = dayOf(entry.time)
      const list = byDay.get(day) ?? []
      list.push(entry)
      byDay.set(day, list)
      dayNames.add(day)
      if (entry.type === 'sleep') {
        const end = new Date(hasEnded(entry, now) ? entry.endTime! : now)
        for (const d = new Date(entry.time); dayOf(d.toISOString()) < dayOf(end.toISOString()); ) {
          d.setDate(d.getDate() + 1)
          dayNames.add(dayOf(d.toISOString()))
        }
      }
    }
    // Wake windows span sleeps, so they are worked out across the whole log and
    // then filed under the day the baby woke up.
    const windowsByDay = new Map<string, WakeRow[]>()
    for (const w of wakeWindows(state.log, now)) {
      if (w.minutes < 1) continue
      const day = dayOf(w.start)
      const list = windowsByDay.get(day) ?? []
      list.push({ kind: 'wake', id: `wake-${w.start}`, time: w.start, minutes: w.minutes, open: w.open })
      windowsByDay.set(day, list)
    }

    return { names: [...dayNames].sort((a, b) => b.localeCompare(a)), byDay, windowsByDay }
  }, [state.log, now])

  // Rows, strips and totals only for the days on screen: months of history
  // need not be sorted and re-read every time this page opens or ticks over
  // Today and yesterday paint first, so the tab answers the tap at once; the
  // rest of the week follows straight after, in the background
  const [settled, setSettled] = useState(false)
  useEffect(() => startTransition(() => setSettled(true)), [])
  const shown = days.names.slice(0, settled ? dayCount : Math.min(FIRST_PAINT_DAYS, dayCount))
  const shownLog = useMemo(() => {
    if (shown.length === 0) return []
    const from = dayWindow(shown[shown.length - 1]).from.getTime()
    return state.log.filter(
      (e) => Date.parse(e.time) >= from || (e.type === 'sleep' && (!e.endTime || Date.parse(e.endTime) > from)),
    )
  }, [state.log, shown.length, shown[shown.length - 1]])

  function resetForm() {
    setFormOpen(false)
    setEditingId(null)
    setType('feed')
    setTime(nowLocalDatetime())
    setFeedKind('nursing')
    setLeftMinutes('')
    setRightMinutes('')
    setContents('formula')
    setAmount('')
    setEndTime('')
    setNappyKind('wet')
    setPumpLeft('')
    setPumpRight('')
    setPumpTotal('')
    setPumpMinutes('')
    setPumpMode(lastPumpMode())
    setMedicineName('')
    setMedicineAmount('')
    setNote('')
  }

  function startEdit(entry: LogEntry) {
    resetForm()
    setFormOpen(true)
    setEditingId(entry.id)
    setType(entry.type)
    setTime(toDatetimeInput(entry.time))
    setNote(entry.note ?? '')
    if (entry.type === 'feed') {
      setFeedKind(entry.kind)
      setLeftMinutes(entry.leftMinutes?.toString() ?? '')
      setRightMinutes(entry.rightMinutes?.toString() ?? '')
      setContents(entry.contents ?? 'formula')
      setAmount(entry.amountMl?.toString() ?? '')
    } else if (entry.type === 'sleep') {
      setEndTime(entry.endTime ? toDatetimeInput(entry.endTime) : '')
    } else if (entry.type === 'nappy') {
      setNappyKind(entry.kind)
    } else if (entry.type === 'medication') {
      setMedicineName(entry.name)
      setMedicineAmount(entry.amount ?? '')
    } else {
      // Opens the way it was logged, so a total-only session keeps its total
      setPumpMode(pumpModeOf(entry))
      setPumpLeft(entry.leftMl?.toString() ?? '')
      setPumpRight(entry.rightMl?.toString() ?? '')
      setPumpTotal(entry.totalMl?.toString() ?? '')
      setPumpMinutes(entry.durationMinutes?.toString() ?? '')
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!time) return
    const iso = new Date(time).toISOString()
    const id = editingId ?? uid()
    const trimmedNote = note.trim() || undefined
    const existing = editingId ? state.log.find((entry) => entry.id === editingId) : undefined

    let entry: LogEntry
    if (type === 'feed') {
      entry = {
        id,
        type: 'feed',
        time: iso,
        kind: feedKind,
        leftMinutes: feedKind === 'nursing' ? positiveNumber(leftMinutes) : undefined,
        rightMinutes: feedKind === 'nursing' ? positiveNumber(rightMinutes) : undefined,
        // keep a running timer alive when its session is edited
        activeSide: existing?.type === 'feed' ? existing.activeSide : undefined,
        sideStartedAt: existing?.type === 'feed' ? existing.sideStartedAt : undefined,
        contents: feedKind === 'bottle' ? contents : undefined,
        amountMl: feedKind === 'bottle' ? positiveNumber(amount) : undefined,
        note: trimmedNote,
      }
    } else if (type === 'sleep') {
      entry = {
        id,
        type: 'sleep',
        time: iso,
        endTime: endTime ? new Date(endTime).toISOString() : undefined,
        note: trimmedNote,
      }
    } else if (type === 'nappy') {
      entry = { id, type: 'nappy', time: iso, kind: nappyKind, note: trimmedNote }
    } else if (type === 'medication') {
      if (!medicineName.trim()) return
      entry = {
        id,
        type: 'medication',
        time: iso,
        name: medicineName.trim(),
        amount: medicineAmount.trim() || undefined,
        note: trimmedNote,
      }
    } else {
      entry = {
        id,
        type: 'pump',
        time: iso,
        ...pumpAmounts(pumpMode, positiveNumber(pumpLeft), positiveNumber(pumpRight), positiveNumber(pumpTotal)),
        durationMinutes: positiveNumber(pumpMinutes),
        note: trimmedNote,
      }
    }
    if (editingId) updateLog(entry)
    else addLog(entry)
    resetForm()
  }

  return (
    <main className="page">
      <header>
        <h1 className="page-title">Daily log</h1>
        <p className="page-subtitle">
          Milk, nappies, sleep, pumping and medicine — log it as it happens, or set the time it did.
        </p>
      </header>

      <QuickLog />

      {!formOpen ? (
        <button
          className="btn btn-block"
          onClick={() => {
            // The page may have been open a while; start from the real now.
            setTime(nowLocalDatetime())
            setFormOpen(true)
          }}
        >
          + Add with details
        </button>
      ) : (
        <form className="card stack" onSubmit={handleSubmit}>
          <h2 className="item-title">{editingId ? 'Edit entry' : 'New entry'}</h2>
          <div className="seg" role="group" aria-label="Entry type">
            {(Object.keys(TYPE_LABELS) as LogEntryType[]).map((t) => (
              <button key={t} type="button" className={type === t ? 'on' : ''} onClick={() => setType(t)}>
                {ICONS[t]} {TYPE_LABELS[t]}
              </button>
            ))}
          </div>

          <div className="field">
            <label htmlFor="log-time">
              {type === 'sleep' ? 'Fell asleep' : type === 'feed' ? 'Feed started' : 'Time'}
            </label>
            <input
              id="log-time"
              type="datetime-local"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
            {time && new Date(time).getTime() > now.getTime() + 60_000 && (
              <span className="tiny muted">
                Set for later — it will show under Coming up and not count until then.
              </span>
            )}
          </div>

          {type === 'feed' && (
            <>
              <div className="seg" role="group" aria-label="Feed type">
                {(Object.keys(FEED_KIND_LABELS) as FeedKind[]).map((k) => (
                  <button key={k} type="button" className={feedKind === k ? 'on' : ''} onClick={() => setFeedKind(k)}>
                    {FEED_KIND_LABELS[k]}
                  </button>
                ))}
              </div>

              {feedKind === 'nursing' && (
                <div className="field-row">
                  <div className="field">
                    <label htmlFor="log-left">Left (minutes)</label>
                    <input
                      id="log-left"
                      type="number"
                      inputMode="numeric"
                      min="0"
                      step="1"
                      placeholder="15"
                      value={leftMinutes}
                      onChange={(e) => setLeftMinutes(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="log-right">Right (minutes)</label>
                    <input
                      id="log-right"
                      type="number"
                      inputMode="numeric"
                      min="0"
                      step="1"
                      placeholder="10"
                      value={rightMinutes}
                      onChange={(e) => setRightMinutes(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {feedKind === 'bottle' && (
                <div className="stack">
                  <BottleContentsPicker value={contents} onChange={setContents} />
                  <div className="field">
                    <label htmlFor="log-amount">Amount (ml)</label>
                    <input
                      id="log-amount"
                      type="number"
                      inputMode="numeric"
                      min="0"
                      step="5"
                      placeholder="90"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </>
          )}

          {type === 'sleep' && (
            <div className="field">
              <label htmlFor="log-end">Woke up (leave empty if still sleeping)</label>
              <input
                id="log-end"
                type="datetime-local"
                value={endTime}
                min={time}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          )}

          {type === 'nappy' && (
            <div className="seg" role="group" aria-label="Nappy kind">
              {(Object.keys(NAPPY_LABELS) as NappyKind[]).map((k) => (
                <button key={k} type="button" className={nappyKind === k ? 'on' : ''} onClick={() => setNappyKind(k)}>
                  {NAPPY_LABELS[k]}
                </button>
              ))}
            </div>
          )}

          {type === 'pump' && (
            <PumpFields
              idPrefix="log"
              mode={pumpMode}
              onMode={(mode) => {
                setPumpMode(mode)
                rememberPumpMode(mode)
              }}
              left={pumpLeft}
              right={pumpRight}
              total={pumpTotal}
              minutes={pumpMinutes}
              onLeft={setPumpLeft}
              onRight={setPumpRight}
              onTotal={setPumpTotal}
              onMinutes={setPumpMinutes}
            />
          )}

          {type === 'medication' && (
            <MedicineFields
              idPrefix="log"
              name={medicineName}
              amount={medicineAmount}
              onName={setMedicineName}
              onAmount={setMedicineAmount}
            />
          )}

          <div className="field">
            <label htmlFor="log-note">Note (optional)</label>
            <input
              id="log-note"
              type="text"
              placeholder="e.g. fussy before feed"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div className="row">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!time || (type === 'medication' && !medicineName.trim())}
            >
              {editingId ? 'Save changes' : 'Add entry'}
            </button>
            <button type="button" className="btn" onClick={resetForm}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {upcoming.length > 0 && (
        <section className="stack">
          <div className="day-divider">Coming up</div>
          <div className="card">
            {upcoming.map((entry) => (
              <LogRow
                key={entry.id}
                entry={entry}
                now={now}
                when={`${formatTime(entry.time)} · in ${formatDuration(
                  (Date.parse(entry.time) - now.getTime()) / 60_000,
                )}`}
                onEdit={() => startEdit(entry)}
                onDelete={() => deleteLog(entry.id)}
              />
            ))}
            <p className="tiny faint" style={{ marginTop: 8 }}>
              These don't count until their time comes. If {p('{he}')} doesn't go down when expected,
              edit the time or delete it.
            </p>
          </div>
        </section>
      )}

      {days.names.length === 0 && upcoming.length === 0 && (
        <div className="empty">Nothing logged yet — the buttons above make it a one-tap job.</div>
      )}

      {shown.map((day) => {
        const rows: TimelineRow[] = sortedByTime([
          ...(days.byDay.get(day) ?? []).map((entry) => ({ kind: 'entry' as const, id: entry.id, time: entry.time, entry })),
          ...(days.windowsByDay.get(day) ?? []),
        ])
        const window = dayWindow(day)
        const entries = entriesWithin(shownLog, window, now)
        return (
          <section key={day} className="stack log-day">
            <div className="day-divider">{formatDayLabel(day)}</div>
            <DayTimeline day={day} entries={entries} now={now} />
            <DayTotalsCard totals={dayTotals(entries, now, window)} />
            {rows.length > 0 && (
              <div className="card">
                {rows.map((row) =>
                  row.kind === 'wake' ? (
                    <div className="wake-row" key={row.id}>
                      <span aria-hidden="true">☀️</span> Awake {formatDuration(row.minutes)}
                      {row.open ? ' so far' : ''} · from {formatTime(row.time)}
                    </div>
                  ) : (
                    <LogRow
                      key={row.id}
                      entry={row.entry}
                      now={now}
                      onEdit={() => startEdit(row.entry)}
                      onDelete={() => deleteLog(row.entry.id)}
                    />
                  ),
                )}
              </div>
            )}
          </section>
        )
      })}

      {days.names.length > dayCount && (
        <button className="btn btn-block" onClick={() => setDayCount((n) => n + DAYS_PER_PAGE)}>
          Show earlier days ({days.names.length - dayCount} more)
        </button>
      )}
    </main>
  )
}

function LogRow({
  entry,
  now,
  when,
  onEdit,
  onDelete,
}: {
  entry: LogEntry
  now: Date
  /** Replaces the plain clock time — used to say how far off an upcoming entry is */
  when?: string
  onEdit: () => void
  onDelete: () => void
}) {
  const { title, detail } = summarizeEntry(entry, now)
  return (
    <div className="list-item">
      <div className="item-icon" aria-hidden="true">
        {ICONS[entry.type]}
      </div>
      <div className="grow">
        <div className="item-title">{title}</div>
        <div className="item-sub">
          {[when ?? formatTime(entry.time), detail, entry.note].filter(Boolean).join(' · ')}
        </div>
      </div>
      <button className="btn btn-ghost btn-sm" onClick={onEdit}>
        Edit
      </button>
      <button className="btn btn-danger btn-sm" onClick={onDelete}>
        Delete
      </button>
    </div>
  )
}

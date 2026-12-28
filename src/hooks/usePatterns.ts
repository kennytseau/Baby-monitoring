import { useAppState } from './useAppState'
import { useNow } from './useNow'
import { dailyMeasures, patternChanges, REGRESSION_DAYS, regressionWatch } from '../lib/changes'
import { catchUpTips } from '../lib/trends'
import { adjustedAgeInDays, ageInDays, usesAdjustedAge } from '../lib/age'
import type { LogEntry } from '../lib/types'

/**
 * The heavy reads of her log, done once per version of the log and per
 * minute, however many cards ask: three cards read her patterns and two her
 * catch-up tips, and each used to work them out for itself on every tap —
 * on months of log, most of the time a tap took to show. Kept after a page
 * closes too, so going back to Home does not start again.
 */
const cache = new WeakMap<LogEntry[], Map<string, { minute: number; value: unknown }>>()

function perMinute<T>(log: LogEntry[], name: string, now: Date, compute: () => T): T {
  const minute = Math.floor(now.getTime() / 60_000)
  let entries = cache.get(log)
  if (!entries) {
    entries = new Map()
    cache.set(log, entries)
  }
  const hit = entries.get(name)
  if (hit && hit.minute === minute) return hit.value as T
  const value = compute()
  entries.set(name, { minute, value })
  return value
}

/**
 * What has shifted in her pattern lately, and whether it looks like the
 * 4-month sleep regression — read off her own log against her own fortnight
 * before. Shared by the cards that show it and the one whose predictions
 * narrow to it.
 */
export function usePatterns() {
  const { state } = useAppState()
  const profile = state.profile!
  const now = useNow(60_000)
  const log = state.log
  const measures = perMinute(log, 'measures', now, () => dailyMeasures(log, now))
  const changes = perMinute(log, 'changes', now, () => patternChanges(measures, now))
  const ageWeeks = Math.floor(
    (usesAdjustedAge(profile) ? adjustedAgeInDays(profile, now) : ageInDays(profile.birthDate, now)) / 7,
  )
  const regression = perMinute(log, `regression|${ageWeeks}`, now, () =>
    regressionWatch(patternChanges(measures, now, REGRESSION_DAYS), ageWeeks),
  )
  return { measures, changes, regression, ageWeeks }
}

/** Where today is behind her usual (see catchUpTips), shared by the cards that show it */
export function useCatchUpTips() {
  const { state } = useAppState()
  const now = useNow(60_000)
  return perMinute(state.log, 'catchUp', now, () => catchUpTips(state.log, now))
}

import { useSyncExternalStore } from 'react'

/**
 * One clock per interval, shared: every card asking for the time every 30
 * seconds gets the same Date at the same moment. Separate timers re-rendered
 * Home several times each half minute at staggered moments, and a tap landing
 * on one of those waited for it; one shared tick re-renders once, and the
 * cards' shared calculations (see usePatterns) are done once for all of them.
 */
interface Ticker {
  now: Date
  listeners: Set<() => void>
  timer?: ReturnType<typeof setInterval>
}

const tickers = new Map<number, Ticker>()

function tickerFor(intervalMs: number): Ticker {
  let ticker = tickers.get(intervalMs)
  if (!ticker) {
    ticker = { now: new Date(), listeners: new Set() }
    tickers.set(intervalMs, ticker)
  }
  return ticker
}

/**
 * A Date that refreshes on an interval, so running timers (nursing, sleep,
 * wake windows) count up on screen without every component owning a timer.
 */
export function useNow(intervalMs = 1000): Date {
  const ticker = tickerFor(intervalMs)
  return useSyncExternalStore(
    (onChange) => {
      ticker.listeners.add(onChange)
      if (!ticker.timer) {
        ticker.timer = setInterval(() => {
          ticker.now = new Date()
          ticker.listeners.forEach((listener) => listener())
        }, intervalMs)
      }
      return () => {
        ticker.listeners.delete(onChange)
        if (ticker.listeners.size === 0 && ticker.timer) {
          clearInterval(ticker.timer)
          ticker.timer = undefined
        }
      }
    },
    () => {
      // Nobody has been ticking it: whatever it last said is out of date
      if (!ticker.timer && Date.now() - ticker.now.getTime() >= intervalMs) ticker.now = new Date()
      return ticker.now
    },
  )
}

/**
 * A store's week, read for the storefront's hours card. Pure, so `npm test`
 * covers it. Hours are the store's own clock, which is Iraq's wherever the
 * customer is (the backend counts subscriptions in the same zone).
 */
const STORE_TIME_ZONE = 'Asia/Baghdad'
const DAY_MINUTES = 24 * 60
const WEEK = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

function minutesOf(time) {
  const match = /^(\d{1,2}):(\d{2})/.exec(String(time ?? ''))
  return match ? Number(match[1]) * 60 + Number(match[2]) : null
}

/** The store's weekday name and how far through its day it is, 0 to 1. */
export function storeNow(date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: STORE_TIME_ZONE,
      weekday: 'long',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  )
  return { day: parts.weekday, at: (Number(parts.hour) * 60 + Number(parts.minute)) / DAY_MINUTES }
}

/**
 * The week from Saturday, each day with `spans`: the parts of the day it is
 * open, as fractions. Hours that run past midnight end at the day's edge here
 * and carry on at the start of the next day.
 */
export function weekOf(workingHours, today) {
  const byDay = new Map((workingHours ?? []).map((hours) => [hours.day, hours]))
  const spansFrom = (day) => {
    const hours = byDay.get(day)
    const open = minutesOf(hours?.open)
    const close = minutesOf(hours?.close)
    if (!hours || hours.closed || open == null || close == null) return { own: [], late: [] }
    if (close > open) return { own: [[open / DAY_MINUTES, close / DAY_MINUTES]], late: [] }
    return { own: [[open / DAY_MINUTES, 1]], late: close > 0 ? [[0, close / DAY_MINUTES]] : [] }
  }
  return WEEK.map((day, index) => {
    const hours = byDay.get(day)
    const { own } = spansFrom(day)
    const { late } = spansFrom(WEEK[(index + 6) % 7])
    return {
      day,
      today: day === today,
      closed: !own.length,
      open: hours?.open ?? null,
      close: hours?.close ?? null,
      spans: [...late, ...own],
    }
  })
}

/** How many ratings gave each number of stars, five first, with its share. */
export function ratingShares(reviews) {
  const total = reviews?.length ?? 0
  return [5, 4, 3, 2, 1].map((stars) => {
    const count = (reviews ?? []).filter((review) => Math.round(Number(review.rating)) === stars).length
    return { stars, count, share: total ? count / total : 0 }
  })
}

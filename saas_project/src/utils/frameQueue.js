/**
 * One animation frame for everything that follows the scroll. Each job reads
 * the page and returns what it wants written; all the reading is done before
 * any of the writing, so the browser works out its styles once a frame however
 * many jobs there are.
 */
let jobs = []
let frame = 0

function run(now) {
  frame = 0
  const due = jobs
  jobs = []
  const writes = due.map((job) => job(now))
  for (const write of writes) write?.()
}

export function onNextFrame(job) {
  jobs.push(job)
  if (!frame) frame = window.requestAnimationFrame(run)
}

export function dropFrame(job) {
  jobs = jobs.filter((queued) => queued !== job)
}

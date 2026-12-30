import type { Schedule, Tool } from '../../../shared/types'

const pad = (value: number) => String(value).padStart(2, '0')
export const localDate = (now: Date) =>
  `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`

export const isDue = ({ time, cadence, date }: Schedule, now: Date) => {
  const clock = `${pad(now.getHours())}:${pad(now.getMinutes())}`
  if (cadence === 'hourly') return clock.slice(3) === time.slice(3)
  if (clock !== time) return false
  if (cadence === 'once') return date === localDate(now)
  if (cadence === 'weekdays') return now.getDay() >= 1 && now.getDay() <= 5
  return true
}

/** Checks every few seconds, so missed runs (sleep, app closed) are skipped. */
export const startScheduler = (tools: () => Tool[], run: (id: string) => void) => {
  const done = new Set<string>()
  const timer = setInterval(() => {
    const now = new Date()
    const minute = `${localDate(now)} ${now.getHours()}:${now.getMinutes()}`
    for (const tool of tools()) {
      const key = `${tool.id} ${minute}`
      if (tool.trigger !== 'schedule' || !tool.schedule || done.has(key)) continue
      if (!isDue(tool.schedule, now)) continue
      done.add(key)
      run(tool.id)
    }
  }, 10_000)
  return () => clearInterval(timer)
}

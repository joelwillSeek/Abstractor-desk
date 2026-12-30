import { powerMonitor } from 'electron'
import type { AppLock } from './appLock'

/** Locks after a time without input, and when the computer sleeps or locks its screen. */
export const startAutoLock = (lock: AppLock, minutes: () => number) => {
  const timer = setInterval(() => {
    const limit = minutes() * 60
    if (limit && powerMonitor.getSystemIdleTime() >= limit) lock.lock()
  }, 10_000)
  powerMonitor.on('suspend', lock.lock)
  powerMonitor.on('lock-screen', lock.lock)

  return () => {
    clearInterval(timer)
    powerMonitor.off('suspend', lock.lock)
    powerMonitor.off('lock-screen', lock.lock)
  }
}

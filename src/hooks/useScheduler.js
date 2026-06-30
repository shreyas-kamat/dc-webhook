import { useState, useEffect, useRef, useCallback } from 'react'
import { dispatchWebhook } from '../utils/dispatchWebhook'

const STORAGE_KEY = 'dc_webhook_schedules'

function load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') } catch { return [] }
}

// Strip non-serializable File objects before saving
function serialize(schedules) {
  return schedules.map(s => ({
    ...s,
    images: s.images.map(({ file: _file, ...rest }) => rest),
  }))
}

function save(schedules) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(serialize(schedules))) } catch {}
}

export function useScheduler() {
  const [schedules, setSchedules] = useState(load)
  const timeouts = useRef({})

  const patch = useCallback((id, updates) => {
    setSchedules(prev => {
      const next = prev.map(s => s.id === id ? { ...s, ...updates } : s)
      save(next)
      return next
    })
  }, [])

  const fire = useCallback(async (schedule) => {
    patch(schedule.id, { status: 'sending' })
    try {
      await dispatchWebhook(schedule)
      patch(schedule.id, { status: 'sent', sentAt: Date.now() })
    } catch (err) {
      patch(schedule.id, { status: 'failed', error: err.message })
    }
    delete timeouts.current[schedule.id]
  }, [patch])

  const arm = useCallback((schedule) => {
    const delay = schedule.scheduledFor - Date.now()
    // Overdue messages fire immediately
    if (delay <= 0) { fire(schedule); return }
    timeouts.current[schedule.id] = setTimeout(() => fire(schedule), delay)
  }, [fire])

  // Re-arm any pending schedules on mount (survives page reload)
  useEffect(() => {
    load().forEach(s => { if (s.status === 'pending') arm(s) })
    return () => Object.values(timeouts.current).forEach(clearTimeout)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const addSchedule = useCallback((payload, scheduledFor) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    const schedule = { id, ...payload, scheduledFor, status: 'pending' }
    setSchedules(prev => { const next = [...prev, schedule]; save(next); return next })
    arm(schedule)
    return id
  }, [arm])

  const cancelSchedule = useCallback((id) => {
    clearTimeout(timeouts.current[id])
    delete timeouts.current[id]
    patch(id, { status: 'cancelled' })
  }, [patch])

  const removeSchedule = useCallback((id) => {
    clearTimeout(timeouts.current[id])
    delete timeouts.current[id]
    setSchedules(prev => { const next = prev.filter(s => s.id !== id); save(next); return next })
  }, [])

  const clearCompleted = useCallback(() => {
    setSchedules(prev => {
      const next = prev.filter(s => s.status === 'pending' || s.status === 'sending')
      save(next)
      return next
    })
  }, [])

  return { schedules, addSchedule, cancelSchedule, removeSchedule, clearCompleted }
}

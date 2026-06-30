import { useState } from 'react'

export function formatCountdown(ms) {
  if (ms <= 0) return 'now'
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  const h = Math.floor(m / 60)
  const d = Math.floor(h / 24)
  if (d > 0) return `${d}d ${h % 24}h ${m % 60}m`
  if (h > 0) return `${h}h ${m % 60}m`
  if (m > 0) return `${m}m ${s % 60}s`
  return `${s}s`
}

export default function SchedulePanel({ onSchedule, disabled }) {
  const [datetime, setDatetime] = useState('')

  const minDatetime = new Date(Date.now() + 60_000).toISOString().slice(0, 16)
  const scheduledTs = datetime ? new Date(datetime).getTime() : 0
  const isValid = scheduledTs > Date.now() + 30_000

  const handle = () => {
    if (!isValid || disabled) return
    onSchedule(scheduledTs)
    setDatetime('')
  }

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-xs text-[#6b7280] uppercase tracking-wider mb-1.5">
          Send At <span className="text-[#f97316]">*</span>
        </label>
        <input
          type="datetime-local"
          value={datetime}
          min={minDatetime}
          onChange={e => setDatetime(e.target.value)}
          className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#f97316] transition-colors [color-scheme:dark]"
        />
        {datetime && (
          <p className={`text-xs mt-1.5 ${isValid ? 'text-[#6b7280]' : 'text-red-400'}`}>
            {isValid
              ? `Sends in ${formatCountdown(scheduledTs - Date.now())}`
              : 'Must be at least 1 minute in the future'}
          </p>
        )}
      </div>

      <div className="flex items-start gap-2.5 p-3 bg-[#0d0d0d] rounded-lg border border-[#2a2a2a]">
        <svg className="w-4 h-4 text-[#f97316] flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-xs text-[#6b7280] leading-relaxed">
          Scheduling runs in your browser — keep this tab open. Scheduled messages survive page refreshes but not tab closes.
        </p>
      </div>

      <button
        onClick={handle}
        disabled={!isValid || disabled}
        className="w-full py-3.5 rounded-xl font-semibold text-base transition-all flex items-center justify-center gap-2 bg-[#f97316] hover:bg-[#ea580c] text-white disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-[#f97316]/20 active:scale-[0.98]"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        Schedule Message
      </button>
    </div>
  )
}

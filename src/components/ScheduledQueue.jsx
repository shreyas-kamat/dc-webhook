import { useState, useEffect } from 'react'
import { formatCountdown } from './SchedulePanel'

function formatDate(ts) {
  return new Date(ts).toLocaleString([], {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

function LiveCountdown({ scheduledFor }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const ms = scheduledFor - now
  return (
    <span className={`text-xs font-mono tabular-nums ${ms < 60_000 ? 'text-yellow-400' : 'text-[#f97316]'}`}>
      {formatCountdown(ms)}
    </span>
  )
}

const STATUS = {
  pending:   { label: 'Pending',   cls: 'text-[#f97316] bg-[#f97316]/10 border-[#f97316]/20' },
  sending:   { label: 'Sending…',  cls: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20' },
  sent:      { label: 'Sent',      cls: 'text-green-400 bg-green-400/10 border-green-400/20' },
  failed:    { label: 'Failed',    cls: 'text-red-400 bg-red-400/10 border-red-400/20' },
  cancelled: { label: 'Cancelled', cls: 'text-[#6b7280] bg-[#6b7280]/10 border-[#6b7280]/20' },
}

export default function ScheduledQueue({ schedules, onCancel, onRemove, onClearCompleted }) {
  if (schedules.length === 0) return null

  const completed = schedules.filter(s => !['pending', 'sending'].includes(s.status))

  return (
    <div className="bg-[#1c1c1c] border border-[#2a2a2a] rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-1 h-5 bg-[#f97316] rounded-full" />
          <h2 className="text-white font-semibold text-base">Scheduled Queue</h2>
          {schedules.filter(s => s.status === 'pending').length > 0 && (
            <span className="text-xs text-[#f97316] bg-[#f97316]/10 border border-[#f97316]/20 px-2 py-0.5 rounded-full">
              {schedules.filter(s => s.status === 'pending').length} pending
            </span>
          )}
        </div>
        {completed.length > 0 && (
          <button
            onClick={onClearCompleted}
            className="text-xs text-[#6b7280] hover:text-white transition-colors"
          >
            Clear completed
          </button>
        )}
      </div>

      <div className="space-y-2">
        {[...schedules].sort((a, b) => a.scheduledFor - b.scheduledFor).map(s => {
          const cfg = STATUS[s.status] || STATUS.pending
          const preview = s.message?.trim()
            ? (s.message.length > 80 ? s.message.slice(0, 80) + '…' : s.message)
            : '(images only)'

          return (
            <div key={s.id} className="flex items-start gap-3 p-3 bg-[#0d0d0d] rounded-lg border border-[#2a2a2a] group">
              {/* Status dot */}
              <div className="flex-shrink-0 mt-1">
                {s.status === 'sending' ? (
                  <svg className="w-3.5 h-3.5 text-yellow-400 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <div className={`w-2 h-2 rounded-full mt-0.5 ${
                    s.status === 'pending' ? 'bg-[#f97316] animate-pulse' :
                    s.status === 'sent' ? 'bg-green-400' :
                    s.status === 'failed' ? 'bg-red-400' : 'bg-[#4b5563]'
                  }`} />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className={`text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded border ${cfg.cls}`}>
                    {cfg.label}
                  </span>
                  <span className="text-xs text-[#6b7280]">{formatDate(s.scheduledFor)}</span>
                  {s.status === 'pending' && <LiveCountdown scheduledFor={s.scheduledFor} />}
                  {s.status === 'sent' && s.sentAt && (
                    <span className="text-xs text-[#4b5563]">· delivered {formatDate(s.sentAt)}</span>
                  )}
                </div>
                <p className="text-sm text-[#9ca3af] font-mono leading-snug break-all">{preview}</p>
                {s.status === 'failed' && s.error && (
                  <p className="text-xs text-red-400 mt-1">{s.error}</p>
                )}
                <div className="flex items-center gap-3 mt-1">
                  {s.username && <span className="text-xs text-[#4b5563]">as {s.username}</span>}
                  {s.images?.length > 0 && (
                    <span className="text-xs text-[#4b5563]">{s.images.length} image{s.images.length > 1 ? 's' : ''}</span>
                  )}
                </div>
              </div>

              <div className="flex-shrink-0 flex items-center gap-1">
                {s.status === 'pending' && (
                  <button
                    onClick={() => onCancel(s.id)}
                    className="px-2.5 py-1 rounded-md text-xs text-[#6b7280] hover:text-red-400 hover:bg-red-400/10 border border-transparent hover:border-red-400/20 transition-all"
                  >
                    Cancel
                  </button>
                )}
                {['sent', 'failed', 'cancelled'].includes(s.status) && (
                  <button
                    onClick={() => onRemove(s.id)}
                    title="Remove"
                    className="p-1.5 rounded-md text-[#4b5563] hover:text-white hover:bg-[#2a2a2a] transition-all opacity-0 group-hover:opacity-100"
                  >
                    <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

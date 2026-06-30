import { useState, useCallback } from 'react'
import Navbar from './components/Navbar'
import WebhookConfig from './components/WebhookConfig'
import MessageComposer from './components/MessageComposer'
import MessagePreview from './components/MessagePreview'
import MentionBuilder from './components/MentionBuilder'
import ImageAttachment from './components/ImageAttachment'
import SendButton from './components/SendButton'
import SchedulePanel from './components/SchedulePanel'
import ScheduledQueue from './components/ScheduledQueue'
import { useScheduler } from './hooks/useScheduler'
import { useGuildData } from './hooks/useGuildData'
import { dispatchWebhook } from './utils/dispatchWebhook'

export default function App() {
  const [webhookUrl, setWebhookUrl] = useState('')
  const [username, setUsername] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [botToken, setBotToken] = useState('')
  const [guildId, setGuildId] = useState('')
  const [message, setMessage] = useState('')
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(null)
  const [mode, setMode] = useState('now')

  const { schedules, addSchedule, cancelSchedule, removeSchedule, clearCompleted } = useScheduler()
  const { roles, channels, state: guildDataState } = useGuildData(guildId, botToken)

  const isValid = webhookUrl.startsWith('https://discord.com/api/webhooks/')
  const hasContent = !!(message.trim() || images.length > 0)
  const canAct = isValid && hasContent && !loading

  const payload = useCallback(() => ({
    webhookUrl, username, avatarUrl, message, images,
  }), [webhookUrl, username, avatarUrl, message, images])

  const showStatus = (type, msg) => {
    setStatus({ type, message: msg })
    setTimeout(() => setStatus(null), 6000)
  }

  const sendNow = async () => {
    if (!canAct) return
    setLoading(true)
    setStatus(null)
    try {
      await dispatchWebhook(payload())
      showStatus('success', 'Message sent to Discord successfully!')
      setMessage('')
      setImages([])
    } catch (err) {
      showStatus('error', err.message || 'Failed to send message')
    } finally {
      setLoading(false)
    }
  }

  const scheduleMessage = (scheduledFor) => {
    if (!canAct) return
    addSchedule(payload(), scheduledFor)
    showStatus('success', `Scheduled for ${new Date(scheduledFor).toLocaleString()}`)
    setMessage('')
    setImages([])
  }

  const insertMention = useCallback((mention) => {
    setMessage(prev => prev + (prev.endsWith(' ') || prev === '' ? '' : ' ') + mention + ' ')
  }, [])

  return (
    <div className="min-h-screen bg-[#0d0d0d]">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#f97316]/30 bg-[#f97316]/10 text-[#f97316] text-xs font-medium mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#f97316]" />
            Discord Webhook Messenger
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Send messages to your <span className="text-[#f97316]">Discord</span> server
          </h1>
          <p className="text-[#6b7280] text-base max-w-xl">
            Use Discord webhooks to post rich messages with markdown, @mentions, and images — directly from your browser.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-5">
            <WebhookConfig
              webhookUrl={webhookUrl} setWebhookUrl={setWebhookUrl}
              username={username} setUsername={setUsername}
              avatarUrl={avatarUrl} setAvatarUrl={setAvatarUrl}
              botToken={botToken} setBotToken={setBotToken}
              onGuildFetched={setGuildId}
              guildDataState={guildDataState}
            />
            <MessageComposer message={message} setMessage={setMessage} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <MentionBuilder onInsert={insertMention} roles={roles} channels={channels} />
              <ImageAttachment images={images} setImages={setImages} />
            </div>

            {/* Send / Schedule panel */}
            <div className="bg-[#1c1c1c] border border-[#2a2a2a] rounded-xl p-5">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-1 h-5 bg-[#f97316] rounded-full" />
                <h2 className="text-white font-semibold text-base">Send</h2>
                <div className="ml-auto flex items-center bg-[#0d0d0d] border border-[#2a2a2a] rounded-lg p-1 gap-1">
                  <button
                    onClick={() => setMode('now')}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${mode === 'now' ? 'bg-[#f97316] text-white shadow' : 'text-[#6b7280] hover:text-white'}`}
                  >
                    Send Now
                  </button>
                  <button
                    onClick={() => setMode('schedule')}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${mode === 'schedule' ? 'bg-[#f97316] text-white shadow' : 'text-[#6b7280] hover:text-white'}`}
                  >
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Schedule
                  </button>
                </div>
              </div>

              {mode === 'now' ? (
                <SendButton onSend={sendNow} loading={loading} disabled={!canAct} status={status} />
              ) : (
                <>
                  <SchedulePanel onSchedule={scheduleMessage} disabled={!canAct} />
                  {status && (
                    <div className={`mt-3 flex items-center gap-2.5 px-4 py-3 rounded-lg border text-sm font-medium ${
                      status.type === 'success' ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/10 border-red-500/30 text-red-400'
                    }`}>
                      {status.type === 'success'
                        ? <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        : <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                      {status.message}
                    </div>
                  )}
                </>
              )}
            </div>

            <ScheduledQueue
              schedules={schedules}
              onCancel={cancelSchedule}
              onRemove={removeSchedule}
              onClearCompleted={clearCompleted}
            />
          </div>

          {/* Right column */}
          <div className="xl:col-span-1">
            <div className="sticky top-24 space-y-4">
              <MessagePreview
                message={message}
                images={images}
                username={username}
                avatarUrl={avatarUrl}
                roles={roles}
                channels={channels}
              />
              <div className="bg-[#1c1c1c] border border-[#2a2a2a] rounded-xl p-4">
                <p className="text-xs text-[#6b7280] font-semibold uppercase tracking-wider mb-3">Markdown Tips</p>
                <div className="space-y-1.5">
                  {[
                    ['**text**', 'Bold'], ['*text*', 'Italic'], ['__text__', 'Underline'],
                    ['~~text~~', 'Strikethrough'], ['`code`', 'Inline code'], ['```block```', 'Code block'],
                    ['> text', 'Quote'], ['# Heading', 'Heading'],
                  ].map(([syntax, desc]) => (
                    <div key={syntax} className="flex items-center justify-between gap-2">
                      <code className="text-[10px] text-[#f97316] bg-[#f97316]/10 px-1.5 py-0.5 rounded font-mono whitespace-nowrap">{syntax}</code>
                      <span className="text-[11px] text-[#6b7280]">{desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-16 border-t border-[#2a2a2a] py-6 text-center text-[#4b5563] text-sm">
        <div>
          <span className="text-white font-semibold">DC</span><span className="text-[#f97316] font-semibold">Webhook</span>
          <span className="mx-2">·</span>Discord Webhook Messenger
        </div>
        <div className="mt-2">
          By{' '}
          <a
            href="https://github.com/shreyas-kamat"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#6b7280] hover:text-[#f97316] transition-colors font-medium"
          >
            Shreyas Kamat
          </a>
        </div>
      </footer>
    </div>
  )
}

import { useState, useEffect, useRef } from 'react'

function buildAvatarUrl(data) {
  if (!data.avatar) return null
  const userId = data.user?.id ?? data.id
  return `https://cdn.discordapp.com/avatars/${userId}/${data.avatar}.webp?size=128`
}

export default function WebhookConfig({
  webhookUrl, setWebhookUrl,
  username, setUsername,
  avatarUrl, setAvatarUrl,
  botToken, setBotToken,
  onGuildFetched,
  guildDataState,
}) {
  const [showUrl, setShowUrl] = useState(false)
  const [showToken, setShowToken] = useState(false)
  const [fetchState, setFetchState] = useState('idle')
  const [webhookInfo, setWebhookInfo] = useState(null)
  const debounceRef = useRef(null)
  const lastFetched = useRef('')

  const isValid = webhookUrl.startsWith('https://discord.com/api/webhooks/')

  useEffect(() => {
    if (!isValid) { setFetchState('idle'); setWebhookInfo(null); return }
    if (webhookUrl === lastFetched.current) return

    clearTimeout(debounceRef.current)
    setFetchState('loading')

    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(webhookUrl)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        const info = {
          name: data.name,
          avatarUrl: buildAvatarUrl(data),
          channelId: data.channel_id,
          guildId: data.guild_id,
        }
        setWebhookInfo(info)
        setFetchState('ok')
        lastFetched.current = webhookUrl
        onGuildFetched?.(info.guildId)
        if (!username) setUsername(info.name)
        if (!avatarUrl && info.avatarUrl) setAvatarUrl(info.avatarUrl)
      } catch {
        setFetchState('error')
        setWebhookInfo(null)
      }
    }, 600)

    return () => clearTimeout(debounceRef.current)
  }, [webhookUrl]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!webhookUrl) { setFetchState('idle'); setWebhookInfo(null); lastFetched.current = '' }
  }, [webhookUrl])

  const guildBadge = {
    idle: null,
    loading: <span className="text-xs text-[#6b7280] flex items-center gap-1"><svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Loading guild…</span>,
    ok: <span className="text-xs text-green-400 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block"/>Roles &amp; channels loaded</span>,
    error: <span className="text-xs text-red-400 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block"/>Invalid token or missing permissions</span>,
  }[guildDataState]

  return (
    <div className="bg-[#1c1c1c] border border-[#2a2a2a] rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-1 h-5 bg-[#f97316] rounded-full" />
          <h2 className="text-white font-semibold text-base">Webhook Configuration</h2>
        </div>
        {fetchState === 'loading' && (
          <span className="text-xs text-[#6b7280] bg-[#6b7280]/10 border border-[#6b7280]/20 px-2.5 py-1 rounded-full flex items-center gap-1.5">
            <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Fetching…
          </span>
        )}
        {fetchState === 'ok' && (
          <span className="text-xs text-green-400 bg-green-400/10 border border-green-400/20 px-2.5 py-1 rounded-full flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block"/>Connected
          </span>
        )}
        {fetchState === 'error' && (
          <span className="text-xs text-red-400 bg-red-400/10 border border-red-400/20 px-2.5 py-1 rounded-full flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block"/>Invalid webhook
          </span>
        )}
      </div>

      {/* Webhook identity card */}
      {fetchState === 'ok' && webhookInfo && (
        <div className="flex items-center gap-3 p-3 mb-4 bg-[#0d0d0d] rounded-lg border border-[#2a2a2a]">
          {webhookInfo.avatarUrl ? (
            <img src={webhookInfo.avatarUrl} alt={webhookInfo.name} className="w-10 h-10 rounded-full object-cover border border-[#2a2a2a] flex-shrink-0" onError={e => { e.target.style.display = 'none' }} />
          ) : (
            <div className="w-10 h-10 rounded-full bg-[#f97316] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">{webhookInfo.name?.charAt(0).toUpperCase()}</div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-white font-semibold text-sm truncate">{webhookInfo.name}</p>
            <div className="flex items-center gap-3 mt-0.5">
              {webhookInfo.channelId && <span className="text-xs text-[#6b7280]">ch: <span className="text-[#9ca3af] font-mono">{webhookInfo.channelId}</span></span>}
              {webhookInfo.guildId && <span className="text-xs text-[#6b7280]">srv: <span className="text-[#9ca3af] font-mono">{webhookInfo.guildId}</span></span>}
            </div>
          </div>
          <span className="text-[10px] text-[#f97316] bg-[#f97316]/10 border border-[#f97316]/20 px-1.5 py-0.5 rounded font-semibold uppercase tracking-wide flex-shrink-0">Webhook</span>
        </div>
      )}

      <div className="space-y-3">
        {/* Webhook URL */}
        <div>
          <label className="block text-xs text-[#6b7280] uppercase tracking-wider mb-1.5">Webhook URL <span className="text-[#f97316]">*</span></label>
          <div className="relative">
            <input
              type={showUrl ? 'text' : 'password'}
              value={webhookUrl}
              onChange={e => setWebhookUrl(e.target.value)}
              placeholder="https://discord.com/api/webhooks/..."
              className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-lg px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#f97316] transition-colors pr-12"
            />
            <button onClick={() => setShowUrl(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7280] hover:text-[#f97316] transition-colors">
              <EyeIcon open={showUrl} />
            </button>
          </div>
          {webhookUrl && !isValid && <p className="text-red-400 text-xs mt-1">Must be a valid Discord webhook URL</p>}
        </div>

        {/* Override username + avatar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#6b7280] uppercase tracking-wider mb-1.5">
              Override Username
              {fetchState === 'ok' && username === webhookInfo?.name && <span className="ml-1.5 text-[#f97316] normal-case font-normal">· auto-filled</span>}
            </label>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="Auto-filled from webhook"
              className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-lg px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#f97316] transition-colors" />
          </div>
          <div>
            <label className="block text-xs text-[#6b7280] uppercase tracking-wider mb-1.5">
              Override Avatar URL
              {fetchState === 'ok' && avatarUrl === webhookInfo?.avatarUrl && <span className="ml-1.5 text-[#f97316] normal-case font-normal">· auto-filled</span>}
            </label>
            <div className="flex gap-2">
              <input type="text" value={avatarUrl} onChange={e => setAvatarUrl(e.target.value)} placeholder="Auto-filled from webhook"
                className="flex-1 min-w-0 bg-[#0d0d0d] border border-[#2a2a2a] rounded-lg px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#f97316] transition-colors" />
              {avatarUrl && <img src={avatarUrl} alt="avatar" className="w-10 h-10 rounded-lg object-cover border border-[#2a2a2a] flex-shrink-0" onError={e => { e.target.style.display = 'none' }} />}
            </div>
          </div>
        </div>

        {/* Bot Token — optional, for name resolution */}
        <div className="pt-1 border-t border-[#2a2a2a]">
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs text-[#6b7280] uppercase tracking-wider">
              Bot Token <span className="text-[#4b5563] normal-case font-normal">— optional, for role &amp; channel name preview</span>
            </label>
            {guildBadge}
          </div>
          <div className="relative">
            <input
              type={showToken ? 'text' : 'password'}
              value={botToken}
              onChange={e => setBotToken(e.target.value)}
              placeholder="MTA5Nzg1OTU2MjE0MTEyNDE3.G..."
              className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-lg px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#f97316] transition-colors pr-12"
            />
            <button onClick={() => setShowToken(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7280] hover:text-[#f97316] transition-colors">
              <EyeIcon open={showToken} />
            </button>
          </div>
          <p className="text-xs text-[#4b5563] mt-1.5 flex items-center gap-1">
            <svg className="w-3 h-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
            Only used locally to resolve names in preview. Never sent to Discord.
          </p>
        </div>
      </div>
    </div>
  )
}

function EyeIcon({ open }) {
  return open ? (
    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 4.411m0 0L21 21" />
    </svg>
  ) : (
    <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  )
}

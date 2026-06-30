import { useState, useMemo } from 'react'

function roleColor(role) {
  return role.color ? `#${role.color.toString(16).padStart(6, '0')}` : '#99aab5'
}

export default function MentionBuilder({ onInsert, roles, channels }) {
  const [type, setType] = useState('user')
  const [id, setId] = useState('')
  const [search, setSearch] = useState('')

  const hasRoles = roles.size > 0
  const hasChannels = channels.size > 0

  const types = [
    { value: 'user',     label: '@User',    needsId: true },
    { value: 'role',     label: '@Role',    needsId: true },
    { value: 'channel',  label: '#Channel', needsId: true },
    { value: 'everyone', label: '@everyone', needsId: false },
    { value: 'here',     label: '@here',    needsId: false },
  ]

  const selected = types.find(t => t.value === type)

  const filteredRoles = useMemo(() => {
    const q = search.toLowerCase()
    return [...roles.values()].filter(r => r.name.toLowerCase().includes(q))
  }, [roles, search])

  const filteredChannels = useMemo(() => {
    const q = search.toLowerCase()
    return [...channels.values()].filter(c => c.name.toLowerCase().includes(q))
  }, [channels, search])

  const buildMention = (overrideId) => {
    const resolvedId = overrideId ?? id.trim()
    switch (type) {
      case 'user':     return `<@${resolvedId}>`
      case 'role':     return `<@&${resolvedId}>`
      case 'channel':  return `<#${resolvedId}>`
      case 'everyone': return '@everyone'
      case 'here':     return '@here'
    }
  }

  const insert = (overrideId) => {
    const mention = buildMention(overrideId)
    if (!mention) return
    onInsert(mention)
    setId('')
    setSearch('')
  }

  // Show a searchable list for roles/channels when guild data is loaded
  const showDropdown = (type === 'role' && hasRoles) || (type === 'channel' && hasChannels)
  const dropdownItems = type === 'role' ? filteredRoles : filteredChannels

  return (
    <div className="bg-[#1c1c1c] border border-[#2a2a2a] rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1 h-5 bg-[#f97316] rounded-full" />
        <h2 className="text-white font-semibold text-base">Mentions</h2>
      </div>

      {/* Type tabs */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {types.map(t => (
          <button
            key={t.value}
            onClick={() => { setType(t.value); setId(''); setSearch('') }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              type === t.value
                ? 'bg-[#f97316] text-white'
                : 'bg-[#0d0d0d] border border-[#2a2a2a] text-[#9ca3af] hover:border-[#f97316] hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {selected?.needsId && (
        showDropdown ? (
          /* Guild data available — show searchable list */
          <div className="space-y-2">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={`Search ${type === 'role' ? 'roles' : 'channels'}…`}
              className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-lg px-3 py-2 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#f97316] transition-colors"
            />
            <div className="max-h-44 overflow-y-auto space-y-1 pr-0.5">
              {dropdownItems.length === 0 ? (
                <p className="text-[#4b5563] text-xs text-center py-3">No results</p>
              ) : (
                dropdownItems.map(item => (
                  <button
                    key={item.id}
                    onClick={() => insert(item.id)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg bg-[#0d0d0d] border border-[#2a2a2a] hover:border-[#f97316]/50 hover:bg-[#f97316]/5 transition-all text-left group"
                  >
                    {type === 'role' ? (
                      <>
                        <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: roleColor(item) }} />
                        <span className="text-sm text-white truncate">{item.name}</span>
                        <span className="ml-auto text-xs text-[#4b5563] font-mono group-hover:text-[#6b7280]">{item.id}</span>
                      </>
                    ) : (
                      <>
                        <span className="text-[#6b7280] text-sm flex-shrink-0">#</span>
                        <span className="text-sm text-white truncate">{item.name}</span>
                        <span className="ml-auto text-xs text-[#4b5563] font-mono group-hover:text-[#6b7280]">{item.id}</span>
                      </>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        ) : (
          /* No guild data — plain ID input */
          <div className="space-y-2">
            <div>
              <label className="block text-xs text-[#6b7280] uppercase tracking-wider mb-1.5">
                {type === 'user' ? 'User ID' : type === 'role' ? 'Role ID' : 'Channel ID'}
                {(type === 'role' || type === 'channel') && (
                  <span className="ml-1.5 normal-case font-normal text-[#4b5563]">— add a bot token above for name lookup</span>
                )}
              </label>
              <input
                type="text"
                value={id}
                onChange={e => setId(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter numeric ID"
                className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-lg px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#f97316] transition-colors"
                onKeyDown={e => e.key === 'Enter' && id.trim() && insert()}
              />
            </div>
            <button
              onClick={() => insert()}
              disabled={!id.trim()}
              className="w-full py-2.5 rounded-lg text-sm font-medium bg-[#f97316]/10 border border-[#f97316]/30 text-[#f97316] hover:bg-[#f97316]/20 hover:border-[#f97316]/60 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Insert {selected?.label}
            </button>
          </div>
        )
      )}

      {!selected?.needsId && (
        <button
          onClick={() => insert()}
          className="w-full py-2.5 rounded-lg text-sm font-medium bg-[#f97316]/10 border border-[#f97316]/30 text-[#f97316] hover:bg-[#f97316]/20 hover:border-[#f97316]/60 transition-all"
        >
          Insert {selected?.label}
        </button>
      )}
    </div>
  )
}

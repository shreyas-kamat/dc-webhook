import { useState, useEffect } from 'react'

const TEXT_CHANNEL_TYPES = new Set([0, 5, 10, 11, 12, 15, 16]) // text, news, threads, forum, media

export function useGuildData(guildId, botToken) {
  const [roles, setRoles] = useState(new Map())
  const [channels, setChannels] = useState(new Map())
  const [state, setState] = useState('idle') // 'idle' | 'loading' | 'ok' | 'error'

  useEffect(() => {
    if (!guildId || !botToken?.trim()) {
      setRoles(new Map())
      setChannels(new Map())
      setState('idle')
      return
    }

    setState('loading')
    const headers = { Authorization: `Bot ${botToken.trim()}` }

    Promise.all([
      fetch(`https://discord.com/api/v10/guilds/${guildId}/roles`, { headers }),
      fetch(`https://discord.com/api/v10/guilds/${guildId}/channels`, { headers }),
    ])
      .then(async ([rRes, cRes]) => {
        if (!rRes.ok || !cRes.ok) throw new Error(`${rRes.status}/${cRes.status}`)
        const [rolesArr, channelsArr] = await Promise.all([rRes.json(), cRes.json()])

        // Exclude @everyone role (id === guildId)
        setRoles(new Map(
          rolesArr
            .filter(r => r.id !== guildId)
            .sort((a, b) => b.position - a.position)
            .map(r => [r.id, r])
        ))
        setChannels(new Map(
          channelsArr
            .filter(c => TEXT_CHANNEL_TYPES.has(c.type))
            .sort((a, b) => a.position - b.position)
            .map(c => [c.id, c])
        ))
        setState('ok')
      })
      .catch(() => setState('error'))
  }, [guildId, botToken])

  return { roles, channels, state }
}

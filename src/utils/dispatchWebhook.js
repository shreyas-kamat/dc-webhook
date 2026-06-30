export async function dispatchWebhook({ webhookUrl, username, avatarUrl, message, images }) {
  const fileImages = images.filter(i => i.type === 'file')
  const urlImages = images.filter(i => i.type === 'url')
  const embeds = urlImages.map(img => ({ image: { url: img.value } }))

  if (fileImages.length > 0) {
    const form = new FormData()
    const payload = {
      content: message.trim() || undefined,
      username: username.trim() || undefined,
      avatar_url: avatarUrl.trim() || undefined,
      embeds: embeds.length > 0 ? embeds : undefined,
    }
    form.append('payload_json', JSON.stringify(payload))
    for (let i = 0; i < fileImages.length; i++) {
      const img = fileImages[i]
      if (img.file instanceof File) {
        form.append(`file${i}`, img.file, img.name)
      } else {
        // Reconstruct blob from stored data URL (after page reload)
        const fetchRes = await fetch(img.value)
        const blob = await fetchRes.blob()
        form.append(`file${i}`, blob, img.name)
      }
    }
    const res = await fetch(webhookUrl, { method: 'POST', body: form })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.message || `HTTP ${res.status}`)
    }
  } else {
    const payload = {
      content: message.trim() || undefined,
      username: username.trim() || undefined,
      avatar_url: avatarUrl.trim() || undefined,
      embeds: embeds.length > 0 ? embeds : undefined,
    }
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.message || `HTTP ${res.status}`)
    }
  }
}

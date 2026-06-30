import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'

function roleColor(role) {
  return role?.color ? `#${role.color.toString(16).padStart(6, '0')}` : null
}

function renderMentions(text, roles, channels) {
  return text
    .replace(/<@!?(\d+)>/g, (_, id) =>
      `<span class="mention">@User:${id}</span>`)
    .replace(/<@&(\d+)>/g, (_, id) => {
      const role = roles.get(id)
      const name = role ? role.name : id
      const color = roleColor(role)
      const style = color
        ? ` style="color:${color};background:${color}28;border-color:${color}40"`
        : ''
      return `<span class="mention"${style}>@${name}</span>`
    })
    .replace(/<#(\d+)>/g, (_, id) => {
      const ch = channels.get(id)
      const name = ch ? ch.name : id
      return `<span class="mention">#${name}</span>`
    })
    .replace(/@everyone/g, '<span class="mention">@everyone</span>')
    .replace(/@here/g, '<span class="mention">@here</span>')
}

export default function MessagePreview({ message, images, username, avatarUrl, roles, channels }) {
  const displayName = username || 'Webhook Bot'
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  const isEmpty = !message.trim() && images.length === 0
  const processed = message ? renderMentions(message, roles, channels) : ''

  return (
    <div className="bg-[#1c1c1c] border border-[#2a2a2a] rounded-xl p-5 h-full">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1 h-5 bg-[#f97316] rounded-full" />
        <h2 className="text-white font-semibold text-base">Preview</h2>
        <span className="ml-auto text-xs text-[#6b7280] bg-[#0d0d0d] border border-[#2a2a2a] px-2 py-0.5 rounded">Discord</span>
      </div>

      <div className="bg-[#313338] rounded-xl min-h-[300px] p-4">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center h-40 text-[#6b7280]">
            <svg className="w-10 h-10 mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p className="text-sm">Your message preview will appear here</p>
          </div>
        ) : (
          <div className="flex gap-3">
            <div className="flex-shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt="avatar" className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#f97316] flex items-center justify-center text-white font-bold text-sm">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-white font-semibold text-sm">{displayName}</span>
                <span className="text-xs text-[#6b7280]">{now}</span>
                <span className="text-[9px] text-[#f97316] bg-[#f97316]/20 px-1 py-0.5 rounded font-semibold uppercase tracking-wide">BOT</span>
              </div>

              {message.trim() && (
                <div className="discord-preview text-[#dcddde] text-sm leading-relaxed">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeRaw]}
                    components={{
                      p: ({ children }) => <p className="my-0.5">{children}</p>,
                      code: ({ inline, children }) => inline
                        ? <code className="bg-[#2b2d31] px-1.5 py-0.5 rounded text-[#e3e5e8] font-mono text-xs">{children}</code>
                        : <pre className="bg-[#2b2d31] p-3 rounded-md mt-1 overflow-x-auto"><code className="text-[#e3e5e8] font-mono text-xs">{children}</code></pre>,
                      blockquote: ({ children }) => <blockquote className="border-l-4 border-[#4f545c] pl-3 my-1 text-[#b9bbbe]">{children}</blockquote>,
                      strong: ({ children }) => <strong className="text-white font-bold">{children}</strong>,
                      h1: ({ children }) => <h1 className="text-xl font-bold text-white mt-2 mb-1">{children}</h1>,
                      h2: ({ children }) => <h2 className="text-lg font-bold text-white mt-2 mb-1">{children}</h2>,
                      h3: ({ children }) => <h3 className="text-base font-semibold text-white mt-1.5 mb-0.5">{children}</h3>,
                      a: ({ href, children }) => <a href={href} className="text-[#00aff4] hover:underline" target="_blank" rel="noreferrer">{children}</a>,
                      ul: ({ children }) => <ul className="list-disc pl-5 my-1">{children}</ul>,
                      ol: ({ children }) => <ol className="list-decimal pl-5 my-1">{children}</ol>,
                    }}
                  >
                    {processed}
                  </ReactMarkdown>
                </div>
              )}

              {images.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {images.map((img, i) => (
                    <img key={i} src={img.value} alt={img.name}
                      className="max-w-[300px] max-h-[200px] rounded-lg object-cover border border-[#2a2a2a]"
                      onError={e => { e.target.style.display = 'none' }} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

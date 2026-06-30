import { useRef } from 'react'

const MARKDOWN_ACTIONS = [
  { label: 'B', action: (s) => `**${s || 'bold'}**`, title: 'Bold' },
  { label: 'I', action: (s) => `*${s || 'italic'}*`, title: 'Italic', italic: true },
  { label: 'U̲', action: (s) => `__${s || 'underline'}__`, title: 'Underline' },
  { label: 'S', action: (s) => `~~${s || 'strikethrough'}~~`, title: 'Strikethrough', strike: true },
  { label: '<>', action: (s) => `\`${s || 'code'}\``, title: 'Inline Code', mono: true },
  { label: '```', action: (s) => `\`\`\`\n${s || 'code block'}\n\`\`\`` , title: 'Code Block', mono: true },
  { label: '❝', action: (s) => `> ${s || 'quote'}`, title: 'Blockquote' },
  { label: '—', action: () => '# ', title: 'Heading' },
]

export default function MessageComposer({ message, setMessage, onInsertMention }) {
  const textareaRef = useRef()

  const insertAtCursor = (text) => {
    const el = textareaRef.current
    if (!el) return
    const start = el.selectionStart
    const end = el.selectionEnd
    const selected = message.slice(start, end)
    const result = typeof text === 'function' ? text(selected) : text
    const before = message.slice(0, start)
    const after = message.slice(end)
    setMessage(before + result + after)
    setTimeout(() => {
      el.focus()
      el.setSelectionRange(before.length + result.length, before.length + result.length)
    }, 0)
  }

  const charCount = message.length

  return (
    <div className="bg-[#1c1c1c] border border-[#2a2a2a] rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1 h-5 bg-[#f97316] rounded-full" />
        <h2 className="text-white font-semibold text-base">Message</h2>
        <span className={`ml-auto text-xs ${charCount > 1900 ? 'text-red-400' : charCount > 1500 ? 'text-yellow-400' : 'text-[#6b7280]'}`}>
          {charCount}/2000
        </span>
      </div>

      <div className="flex flex-wrap gap-1 mb-3 p-2 bg-[#0d0d0d] rounded-lg border border-[#2a2a2a]">
        {MARKDOWN_ACTIONS.map((a) => (
          <button
            key={a.title}
            title={a.title}
            onClick={() => insertAtCursor(a.action)}
            className={`px-2.5 py-1 rounded text-xs text-[#9ca3af] hover:text-white hover:bg-[#f97316]/20 transition-all ${a.italic ? 'italic' : ''} ${a.strike ? 'line-through' : ''} ${a.mono ? 'font-mono' : 'font-semibold'}`}
          >
            {a.label}
          </button>
        ))}
        <div className="w-px bg-[#2a2a2a] mx-1 self-stretch" />
        <button
          title="Insert newline"
          onClick={() => insertAtCursor('\n')}
          className="px-2.5 py-1 rounded text-xs text-[#9ca3af] hover:text-white hover:bg-[#f97316]/20 transition-all font-mono"
        >
          ↵
        </button>
      </div>

      <textarea
        ref={textareaRef}
        value={message}
        onChange={e => setMessage(e.target.value.slice(0, 2000))}
        placeholder="Type your message here... Supports Discord markdown: **bold**, *italic*, `code`, > quote, ## heading"
        rows={8}
        className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-lg px-4 py-3 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#f97316] transition-colors resize-none font-mono leading-relaxed"
      />

      <div className="mt-2 flex items-center gap-4 text-xs text-[#4b5563]">
        <span>**bold** &nbsp;*italic* &nbsp;`code` &nbsp;&gt; quote &nbsp;~~strike~~</span>
      </div>
    </div>
  )
}

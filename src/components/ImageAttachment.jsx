import { useState, useRef } from 'react'

export default function ImageAttachment({ images, setImages }) {
  const [urlInput, setUrlInput] = useState('')
  const fileRef = useRef()

  const addUrl = () => {
    const url = urlInput.trim()
    if (!url) return
    if (images.some(i => i.type === 'url' && i.value === url)) return
    setImages(prev => [...prev, { type: 'url', value: url, name: url.split('/').pop() || 'image' }])
    setUrlInput('')
  }

  const handleFiles = (e) => {
    const files = Array.from(e.target.files)
    files.forEach(file => {
      const reader = new FileReader()
      reader.onload = () => {
        setImages(prev => [...prev, { type: 'file', value: reader.result, name: file.name, file }])
      }
      reader.readAsDataURL(file)
    })
    e.target.value = ''
  }

  const remove = (idx) => setImages(prev => prev.filter((_, i) => i !== idx))

  return (
    <div className="bg-[#1c1c1c] border border-[#2a2a2a] rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1 h-5 bg-[#f97316] rounded-full" />
        <h2 className="text-white font-semibold text-base">Images</h2>
        {images.length > 0 && (
          <span className="ml-auto text-xs text-[#f97316] bg-[#f97316]/10 border border-[#f97316]/20 px-2 py-0.5 rounded-full">
            {images.length}
          </span>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex gap-2">
          <input
            type="text"
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            placeholder="Paste image URL..."
            className="flex-1 bg-[#0d0d0d] border border-[#2a2a2a] rounded-lg px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#f97316] transition-colors"
            onKeyDown={e => e.key === 'Enter' && addUrl()}
          />
          <button
            onClick={addUrl}
            disabled={!urlInput.trim()}
            className="px-4 py-2.5 rounded-lg bg-[#f97316]/10 border border-[#f97316]/30 text-[#f97316] text-sm hover:bg-[#f97316]/20 transition-all disabled:opacity-40"
          >
            Add
          </button>
        </div>

        <div
          onClick={() => fileRef.current?.click()}
          className="border-2 border-dashed border-[#2a2a2a] rounded-lg p-4 text-center cursor-pointer hover:border-[#f97316]/50 hover:bg-[#f97316]/5 transition-all group"
        >
          <svg className="w-8 h-8 mx-auto mb-2 text-[#4b5563] group-hover:text-[#f97316] transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-[#6b7280] text-sm group-hover:text-[#9ca3af] transition-colors">Click to upload images</p>
          <p className="text-[#4b5563] text-xs mt-1">PNG, JPG, GIF, WEBP</p>
        </div>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />

        {images.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {images.map((img, i) => (
              <div key={i} className="relative group aspect-square rounded-lg overflow-hidden border border-[#2a2a2a]">
                <img src={img.value} alt={img.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button
                    onClick={() => remove(i)}
                    className="w-7 h-7 rounded-full bg-red-500 flex items-center justify-center text-white hover:bg-red-400 transition-colors"
                  >
                    <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-black/70 px-1.5 py-1">
                  <p className="text-white text-[10px] truncate">{img.name}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { DISTRICTS } from '../data/districts'
import type { District } from '../types/district'

interface SearchResult {
  barrio: string
  district: District
}

interface Props {
  onSelectDistrict: (id: string) => void
}

interface DropdownPos {
  top: number
  left: number
  width: number
}

function highlight(text: string, query: string) {
  if (!query) return text
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-red-100 text-red-700 rounded px-0.5 not-italic font-semibold">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  )
}

const BARRIO_INDEX: SearchResult[] = DISTRICTS.flatMap((d) =>
  d.barrios.map((b) => ({ barrio: b, district: d }))
)

export default function BarrioSearch({ onSelectDistrict }: Props) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [focused, setFocused] = useState(-1)
  const [dropdownPos, setDropdownPos] = useState<DropdownPos | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q.length < 2) return []
    return BARRIO_INDEX.filter(
      (r) =>
        r.barrio.toLowerCase().includes(q) ||
        r.district.name.toLowerCase().includes(q)
    ).slice(0, 8)
  }, [query])

  const updatePos = useCallback(() => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect()
      setDropdownPos({ top: rect.bottom + 6, left: rect.left, width: rect.width })
    }
  }, [])

  useEffect(() => {
    setOpen(results.length > 0)
    setFocused(-1)
    if (results.length > 0) updatePos()
  }, [results, updatePos])

  useEffect(() => {
    if (!open) return
    window.addEventListener('scroll', updatePos, true)
    window.addEventListener('resize', updatePos)
    return () => {
      window.removeEventListener('scroll', updatePos, true)
      window.removeEventListener('resize', updatePos)
    }
  }, [open, updatePos])

  const handleSelect = (result: SearchResult) => {
    onSelectDistrict(result.district.id)
    setQuery('')
    setOpen(false)
    inputRef.current?.blur()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setFocused((f) => Math.min(f + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setFocused((f) => Math.max(f - 1, 0))
    } else if (e.key === 'Enter' && focused >= 0) {
      e.preventDefault()
      handleSelect(results[focused])
    } else if (e.key === 'Escape') {
      setOpen(false)
      inputRef.current?.blur()
    }
  }

  useEffect(() => {
    if (focused >= 0 && listRef.current) {
      const item = listRef.current.children[focused] as HTMLElement
      item?.scrollIntoView({ block: 'nearest' })
    }
  }, [focused])

  const dropdown = open && dropdownPos && results.length > 0
    ? createPortal(
        <ul
          ref={listRef}
          style={{ top: dropdownPos.top, left: dropdownPos.left, width: dropdownPos.width }}
          className="fixed bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-[9999] max-h-72 overflow-y-auto"
        >
          {results.map((r, i) => (
            <li key={`${r.district.id}-${r.barrio}`}>
              <button
                className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                  i === focused ? 'bg-red-50' : 'hover:bg-gray-50'
                }`}
                onMouseDown={() => handleSelect(r)}
                onMouseEnter={() => setFocused(i)}
              >
                <div>
                  <div className="text-sm font-semibold text-gray-900">
                    {highlight(r.barrio, query)}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                    <span>📍</span>
                    <span>Distrito {highlight(r.district.name, query)}</span>
                  </div>
                </div>
                <span className="text-xs text-red-500 font-medium flex-none">
                  Ver distrito →
                </span>
              </button>
            </li>
          ))}
          <li className="px-4 py-2 border-t border-gray-50">
            <p className="text-[10px] text-gray-400">
              {results.length} resultado{results.length !== 1 ? 's' : ''} — buscando en 226 zonas y barrios
            </p>
          </li>
        </ul>,
        document.body
      )
    : null

  const emptyDropdown = query.length >= 2 && results.length === 0 && open && dropdownPos
    ? createPortal(
        <div
          style={{ top: dropdownPos.top, left: dropdownPos.left, width: dropdownPos.width }}
          className="fixed bg-white rounded-xl shadow-xl border border-gray-100 px-4 py-3 z-[9999]"
        >
          <p className="text-sm text-gray-500">No encontrado en ningún barrio de Madrid</p>
          <p className="text-xs text-gray-400 mt-1">Prueba con otro nombre o busca el distrito directamente en el mapa</p>
        </div>,
        document.body
      )
    : null

  return (
    <div className="relative" ref={containerRef}>
      <div className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 focus-within:bg-white focus-within:ring-2 focus-within:ring-red-400 rounded-xl px-3 py-2 transition-all w-44 sm:w-60">
        <span className="text-gray-400 text-sm flex-none">🔍</span>
        <input
          ref={inputRef}
          type="text"
          placeholder="Buscar barrio..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => { if (results.length > 0) { updatePos(); setOpen(true) } }}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          className="bg-transparent outline-none text-sm text-gray-800 placeholder-gray-400 w-full"
        />
        {query && (
          <button
            onClick={() => { setQuery(''); setOpen(false) }}
            className="text-gray-400 hover:text-gray-600 text-xs flex-none"
          >
            ✕
          </button>
        )}
      </div>
      {dropdown}
      {emptyDropdown}
    </div>
  )
}

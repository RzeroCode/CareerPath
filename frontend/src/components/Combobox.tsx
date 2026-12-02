import { useEffect, useId, useState, type KeyboardEvent, type ReactNode, type Ref as ReactRef } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError, type Ref } from '@/api/client'
import { MIN_QUERY, useSearch } from '@/api/queries'
import { useName } from '@/lib/names'
import type { ProfileKind } from '@/lib/profile'
import { useDebounced } from '@/lib/useDebounced'
import { cn } from '@/lib/utils'

interface Props {
  kind: ProfileKind
  label: string
  placeholder: string
  onSelect: (item: Ref) => void
  exclude?: number[] // already chosen: not offered again
  chosen?: ReactNode // shown between the label and the box
  hint?: string
  full?: string // set when nothing more may be added: shown instead of matches
  inputRef?: ReactRef<HTMLInputElement>
}

/** A search box with a list of matches (WAI-ARIA combobox pattern): arrows move, Enter picks, Escape closes. */
export function Combobox({ kind, label, placeholder, onSelect, exclude = [], chosen, hint, full, inputRef }: Props) {
  const { t, i18n } = useTranslation()
  const name = useName()
  const id = useId()
  const inputId = `${id}-input`
  const listId = `${id}-list`
  const hintId = `${id}-hint`
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  // The highlight belongs to one list of matches: when a newer list arrives, nothing is highlighted.
  const [active, setActive] = useState<{ index: number; list?: Ref[] }>({ index: -1 })

  const typed = text.trim()
  const query = useDebounced(typed)
  const search = useSearch(full ? '' : query, kind)
  const options = full ? [] : (search.data ?? []).filter((item) => !exclude.includes(item.id))
  const current = active.list === search.data && active.index < options.length ? active.index : -1
  const enough = typed.length >= MIN_QUERY
  const waiting = enough && (query !== typed || search.isFetching)
  const showPopup = open && enough
  const showList = showPopup && options.length > 0

  const problem = search.isError
    ? search.error instanceof ApiError && search.error.status === 429
      ? t('search.tooMany')
      : t('search.failed')
    : ''
  const message = full || problem || (waiting && !options.length ? t('search.searching') : !options.length ? t('search.none') : '')
  const announcement = !showPopup || waiting ? '' : full || problem || t('search.count', { count: options.length })

  useEffect(() => {
    if (current >= 0) document.getElementById(`${listId}-${current}`)?.scrollIntoView?.({ block: 'nearest' })
  }, [current, listId])

  function choose(item: Ref) {
    onSelect(item)
    setText('')
    setActive({ index: -1 })
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
      if (!options.length) return
      const down = event.key === 'ArrowDown'
      const last = options.length - 1
      const index = current < 0 ? (down ? 0 : last) : down ? (current === last ? 0 : current + 1) : current === 0 ? last : current - 1 // wraps
      setActive({ index, list: search.data })
    } else if (event.key === 'Enter' && showList && current >= 0) {
      event.preventDefault()
      choose(options[current])
    } else if (event.key === 'Escape') {
      if (showPopup) setOpen(false)
      else setText('')
      setActive({ index: -1 })
    }
  }

  const other = (item: Ref) => {
    const alt = i18n.language === 'tr' ? item.name : item.name_tr
    return alt && alt !== name(item) ? alt : ''
  }

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block text-sm font-medium">
        {label}
      </label>
      {chosen}
      <div className="relative">
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={showList && current >= 0 ? `${listId}-${current}` : undefined}
          aria-describedby={hint ? hintId : undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setActive({ index: -1 })
            setOpen(true)
          }}
          onKeyDown={onKeyDown}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          className="h-11 w-full rounded-lg border border-input bg-card px-3 text-base placeholder:text-muted-foreground"
        />
        {showPopup && (
          <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border bg-popover shadow-lg">
            {showList ? (
              <ul id={listId} role="listbox" aria-label={label} className="max-h-72 overflow-y-auto py-1">
                {options.map((item, index) => (
                  <li
                    key={item.id}
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={index === current}
                    onMouseDown={(event) => event.preventDefault()} // keep focus in the box
                    onClick={() => choose(item)}
                    onMouseMove={() => index !== current && setActive({ index, list: search.data })}
                    className={cn('cursor-pointer px-3 py-2', index === current && 'bg-accent text-accent-foreground')}
                  >
                    <span className="block">{name(item)}</span>
                    {other(item) && <span className="block text-sm text-muted-foreground">{other(item)}</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-3 py-2 text-sm text-muted-foreground">{message}</p>
            )}
          </div>
        )}
      </div>
      {hint && (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  )
}

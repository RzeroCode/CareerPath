import { useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import type { Ref } from '@/api/client'
import { refKey, useRefName } from '@/api/queries'
import { Button } from '@/components/ui/button'
import { useName } from '@/lib/names'
import { MAX_SKILLS, readProfile, writeProfile, type ProfileKind, type UrlProfile } from '@/lib/profile'
import { Combobox } from './Combobox'

const SINGLE = ['university', 'program_type', 'company'] as const

/** What the user knows, kept in the address. Picking or removing anything updates the results at once. */
export function ProfileForm() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const profile = readProfile(params)
  const queryClient = useQueryClient()
  const inputs = useRef<Partial<Record<ProfileKind, HTMLInputElement | null>>>({})

  const update = (next: UrlProfile) => setParams(writeProfile(next), { preventScrollReset: true })

  function add(kind: ProfileKind, item: Ref) {
    queryClient.setQueryData(refKey(kind, item.id), item) // its name is known: no need to fetch it
    if (kind === 'skill') update({ ...profile, skills: [...profile.skills, item.id].slice(0, MAX_SKILLS) })
    else update({ ...profile, [kind]: item.id })
  }

  function remove(kind: ProfileKind, id: number) {
    if (kind === 'skill') update({ ...profile, skills: profile.skills.filter((skill) => skill !== id) })
    else update({ ...profile, [kind]: undefined })
    inputs.current[kind]?.focus() // the removed chip's button is gone; keep the user in this field
  }

  const field = (kind: ProfileKind, ids: number[]) => {
    const full = kind === 'skill' && ids.length >= MAX_SKILLS
    return (
      <Combobox
        key={kind}
        kind={kind}
        label={t(`form.label.${kind}`)}
        placeholder={t(`form.placeholder.${kind}`)}
        onSelect={(item) => add(kind, item)}
        exclude={ids}
        full={full ? t('form.skillsFull', { max: MAX_SKILLS }) : undefined} // not disabled: that would drop the user's focus
        hint={full ? t('form.skillsFull', { max: MAX_SKILLS }) : undefined}
        inputRef={(element) => {
          inputs.current[kind] = element
        }}
        chosen={
          ids.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label={t('form.chosen', { label: t(`form.label.${kind}`) })}>
              {ids.map((id) => (
                <Chip key={id} kind={kind} id={id} onRemove={() => remove(kind, id)} />
              ))}
            </ul>
          )
        }
      />
    )
  }

  const anything = SINGLE.some((kind) => profile[kind]) || profile.skills.length > 0

  return (
    <section aria-labelledby="profile-heading" className="space-y-4 rounded-xl border bg-card p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <h2 id="profile-heading" className="text-lg font-semibold">
            {t('form.title')}
          </h2>
          <p className="text-sm text-muted-foreground">{t('form.hint')}</p>
        </div>
        {anything && (
          <Button
            variant="outline"
            onClick={() => {
              update({ skills: [] })
              inputs.current.university?.focus() // the button disappears with the choices
            }}
          >
            {t('form.clear')}
          </Button>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {SINGLE.map((kind) => field(kind, profile[kind] ? [profile[kind]] : []))}
        {field('skill', profile.skills)}
      </div>
    </section>
  )
}

function Chip({ kind, id, onRemove }: { kind: ProfileKind; id: number; onRemove: () => void }) {
  const { t } = useTranslation()
  const name = useName()
  const ref = useRefName(kind, id)
  const label = ref.data ? name(ref.data) : ref.isError ? t('form.unknown') : t('form.loading')
  return (
    <li className="inline-flex min-h-9 items-center gap-1 rounded-full bg-accent py-0.5 pr-0.5 pl-3 text-sm text-accent-foreground">
      <span>{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={t('form.remove', { name: label })}
        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full hover:bg-primary/10"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </li>
  )
}

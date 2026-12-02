import { useEffect } from 'react'

/** Each screen names itself in the browser tab and to screen readers on navigation. */
export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · CareerPath` : 'CareerPath'
  }, [title])
}

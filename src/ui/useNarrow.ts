import { useEffect, useState } from 'react'

/** Ten sam próg co w styles.css (@media max-width: 999px) – układ na telefon. */
const NARROW = '(max-width: 999px)'

/** Czy okno jest wąskie (wersja mobilna); śledzi zmianę rozmiaru. */
export function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW).matches)
  useEffect(() => {
    const mq = window.matchMedia(NARROW)
    const on = () => setNarrow(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return narrow
}

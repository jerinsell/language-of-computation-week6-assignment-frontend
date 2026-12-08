import { useEffect, useState } from 'react'

// The part of the address after the page name: "#series/2" -> "2", "#genres/fantasy,dragons" -> "fantasy,dragons".
// It keeps links like "Harry Potter series" working with the Back button and refresh, without a routing library.
function readParam() {
  const [, ...rest] = window.location.hash.slice(1).split('/')
  return decodeURIComponent(rest.join('/'))
}

export default function useHashParam() {
  const [param, setParam] = useState(readParam)
  useEffect(() => {
    const onHashChange = () => setParam(readParam())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])
  return param
}

// Moves to a page, e.g. goTo('series', 2) -> "#series/2".
export function goTo(pageId, param) {
  window.location.hash = param === undefined || param === '' ? pageId : `${pageId}/${encodeURIComponent(param)}`
}

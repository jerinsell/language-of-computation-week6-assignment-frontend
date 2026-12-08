import { useEffect, useState } from 'react'
import { listBooks, listTags } from '../api.js'
import BookDetail from '../books/BookDetail.jsx'
import BookGrid from '../books/BookGrid.jsx'
import Pager from '../components/Pager.jsx'
import { resultsLabel } from '../format.js'
import usePaged from '../usePaged.js'
import useHashParam, { goTo } from '../useHashParam.js'
import '../books/detail.css'
import './genres.css'

const PAGE_SIZE = 20

// "Love it or hate it" sorts by the share of 1-star ratings. The backend README suggests skipping
// books few people read, so a handful of angry readers can't put an obscure book at the top.
const SORTS = [
  { id: 'rating', label: 'Highest rated', params: { sort: 'rating', descending: true } },
  { id: 'popular', label: 'Most rated', params: { sort: 'ratings_count', descending: true } },
  {
    id: 'divisive',
    label: 'Love it or hate it',
    params: { sort: 'divisive', descending: true, min_ratings_count: 50000 },
    hint: 'Books with the biggest share of 1-star ratings, among books with at least 50,000 ratings.',
  },
]

// Browse by genre and theme (backend 2.1). The picked genres and themes live in the address,
// e.g. #genres/fantasy,dragons, so the book panel's genre pills can link here.
export default function GenresPage() {
  const param = useHashParam()
  const selected = param ? param.split(',').filter(Boolean) : []

  const [tags, setTags] = useState(null) // { genres, themes, error }
  const [sortId, setSortId] = useState('rating')
  const [paging, setPaging] = useState({ forKey: '', offset: 0 })
  const [selectedBookId, setSelectedBookId] = useState(null)

  useEffect(() => {
    let cancelled = false
    listTags()
      .then((all) => {
        if (cancelled) return
        setTags({
          genres: all.filter((t) => t.kind === 'genre'),
          themes: all.filter((t) => t.kind === 'theme'),
          error: null,
        })
      })
      .catch((err) => !cancelled && setTags({ genres: [], themes: [], error: err.message }))
    return () => {
      cancelled = true
    }
  }, [])

  // A new choice of genres, themes or sort starts again from the first page.
  const choiceKey = `${param}|${sortId}`
  const offset = paging.forKey === choiceKey ? paging.offset : 0
  const sort = SORTS.find((s) => s.id === sortId)

  const { page, loading, error } = usePaged(listBooks, {
    tag: selected,
    ...sort.params,
    limit: PAGE_SIZE,
    offset,
  })

  function toggle(slug) {
    const next = selected.includes(slug) ? selected.filter((s) => s !== slug) : [...selected, slug]
    goTo('genres', next.join(','))
  }

  const byslug = Object.fromEntries([...(tags?.genres ?? []), ...(tags?.themes ?? [])].map((t) => [t.slug, t]))
  const heading = selected.length ? selected.map((s) => byslug[s]?.name ?? s).join(' + ') : 'All books'
  const total = page?.total ?? 0
  const pager = {
    offset,
    total,
    pageSize: PAGE_SIZE,
    loading,
    onChange: (o) => setPaging({ forKey: choiceKey, offset: o }),
  }

  return (
    <section className="genres-page">
      <div className="page-heading">
        <h2>Browse by genre and theme</h2>
      </div>

      {tags?.error && <p className="message error">{tags.error}</p>}
      {!tags && <p className="message">Loading genres and themes…</p>}

      {tags && !tags.error && (
        <div className="tag-picker">
          <TagGroup title="Genres" tags={tags.genres} selected={selected} onToggle={toggle} />
          <TagGroup title="Themes" tags={tags.themes} selected={selected} onToggle={toggle} />
          <p className="subtle tag-help">
            Pick one or more. A book has to match every pick, so “Fantasy” + “Dragons” shows fantasy books with dragons.
          </p>
        </div>
      )}

      <div className="genre-results-head">
        <div>
          <h3>{heading}</h3>
          {sort.hint && <p className="subtle">{sort.hint}</p>}
        </div>
        <div className="genre-results-tools">
          {selected.length > 0 && (
            <button type="button" className="secondary small" onClick={() => goTo('genres')}>
              Clear picks
            </button>
          )}
          <div className="segmented" role="group" aria-label="Sort">
            {SORTS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={s.id === sortId ? 'active' : undefined}
                aria-pressed={s.id === sortId}
                onClick={() => setSortId(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && <p className="message error">{error}</p>}

      {!error && (
        <>
          <div className="results-bar">
            <span>{resultsLabel({ ...pager, noun: 'books' })}</span>
            <Pager {...pager} />
          </div>
          {!loading && total === 0 && <p className="message">No books have all of those genres and themes.</p>}
          <BookGrid books={page?.items ?? []} loading={loading} onOpenBook={setSelectedBookId} />
          {total > PAGE_SIZE && (
            <div className="results-bar bottom">
              <Pager {...pager} />
            </div>
          )}
        </>
      )}

      {selectedBookId != null && (
        <BookDetail
          key={selectedBookId}
          id={selectedBookId}
          onClose={() => setSelectedBookId(null)}
          onOpenBook={setSelectedBookId}
        />
      )}
    </section>
  )
}

function TagGroup({ title, tags, selected, onToggle }) {
  return (
    <div className="tag-group">
      <h3>{title}</h3>
      <div className="chip-row">
        {tags.map((t) => {
          const on = selected.includes(t.slug)
          return (
            <button
              key={t.slug}
              type="button"
              className={`chip ${on ? 'selected' : ''}`}
              aria-pressed={on}
              onClick={() => onToggle(t.slug)}
            >
              {t.name}
              <span className="count">{t.book_count.toLocaleString()}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

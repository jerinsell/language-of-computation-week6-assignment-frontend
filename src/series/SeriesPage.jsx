import { useEffect, useState } from 'react'
import { getSeries, listSeries } from '../api.js'
import BookDetail from '../books/BookDetail.jsx'
import Cover from '../books/Cover.jsx'
import Pager from '../components/Pager.jsx'
import { resultsLabel } from '../format.js'
import usePaged from '../usePaged.js'
import useHashParam, { goTo } from '../useHashParam.js'
import '../books/detail.css'
import './series.css'

const PAGE_SIZE = 15

const EMPTY_FILTERS = { q: '', min_books: '2', sort: 'book_count', descending: true }

// Series (backend 2.1): the list on the left, the picked series in reading order on the right.
// The picked series lives in the address, e.g. #series/2, so the book panel can link here.
export default function SeriesPage() {
  const param = useHashParam()
  const seriesId = /^\d+$/.test(param) ? Number(param) : null

  const [draft, setDraft] = useState(EMPTY_FILTERS)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [offset, setOffset] = useState(0)
  const [selectedBookId, setSelectedBookId] = useState(null)

  const { page, loading, error } = usePaged(listSeries, { ...filters, limit: PAGE_SIZE, offset })

  function search(event) {
    event.preventDefault()
    setFilters(draft)
    setOffset(0)
  }

  function sortBy(value) {
    const sort = value === 'name' ? { sort: 'name', descending: false } : { sort: 'book_count', descending: true }
    setDraft((d) => ({ ...d, ...sort }))
    setFilters((f) => ({ ...f, ...sort }))
    setOffset(0)
  }

  const total = page?.total ?? 0
  const pager = { offset, total, pageSize: PAGE_SIZE, loading, onChange: setOffset }

  return (
    <section className="series-page">
      <div className="page-heading">
        <h2>Series</h2>
      </div>

      <div className="series-layout">
        <div className="series-list-col">
          <form className="filters" onSubmit={search}>
            <label>
              Series name
              <input
                type="search"
                value={draft.q}
                placeholder="e.g. potter"
                onChange={(e) => setDraft((d) => ({ ...d, q: e.target.value }))}
              />
            </label>
            <label>
              Size
              <select value={draft.min_books} onChange={(e) => setDraft((d) => ({ ...d, min_books: e.target.value }))}>
                <option value="1">Any</option>
                <option value="2">2+ books</option>
                <option value="5">5+ books</option>
                <option value="10">10+ books</option>
              </select>
            </label>
            <div className="filter-buttons">
              <button type="submit">Search</button>
            </div>
          </form>

          <div className="results-bar">
            <span>{error ? '' : resultsLabel({ ...pager, noun: 'series' })}</span>
            <Pager {...pager} />
          </div>

          {error && <p className="message error">{error}</p>}
          {!error && !loading && total === 0 && <p className="message">No series match.</p>}

          {!error && (
            <div className={`table-wrap ${loading ? 'is-loading' : ''}`}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>
                      <button type="button" className="th-sort" onClick={() => sortBy('name')}>
                        Series {filters.sort === 'name' && '↓'}
                      </button>
                    </th>
                    <th className="num">
                      <button type="button" className="th-sort" onClick={() => sortBy('book_count')}>
                        Books {filters.sort === 'book_count' && '↓'}
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {page?.items.map((s) => (
                    <tr key={s.id} className={s.id === seriesId ? 'selected-row' : undefined}>
                      <td>
                        <button type="button" className="link-button" onClick={() => goTo('series', s.id)}>
                          {s.name}
                        </button>
                      </td>
                      <td className="num">{s.book_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="series-detail-col">
          {seriesId == null ? (
            <p className="message series-empty">Pick a series to see its books in reading order.</p>
          ) : (
            <SeriesBooks key={seriesId} id={seriesId} onOpenBook={setSelectedBookId} />
          )}
        </div>
      </div>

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

// One series with its books in reading order (GET /series/{id}).
function SeriesBooks({ id, onOpenBook }) {
  const [result, setResult] = useState(null) // { series, error }

  useEffect(() => {
    let cancelled = false
    getSeries(id)
      .then((series) => !cancelled && setResult({ series, error: null }))
      .catch((err) => !cancelled && setResult({ series: null, error: err.message }))
    return () => {
      cancelled = true
    }
  }, [id])

  if (!result) return <p className="message">Loading…</p>
  if (result.error) return <p className="message error">{result.error}</p>

  const { series } = result
  const onShelf = series.books.filter((b) => !b.on_loan).length

  return (
    <div className="series-card">
      <h3>{series.name}</h3>
      <p className="subtle">
        {series.book_count} {series.book_count === 1 ? 'book' : 'books'} in reading order · {onShelf} on the shelf
      </p>
      <ol className="reading-order">
        {series.books.map((b) => (
          <li key={b.id}>
            <button type="button" className="reading-item" onClick={() => onOpenBook(b.id)}>
              <span className="position">{b.series_position ?? '–'}</span>
              <Cover book={b} />
              <span className="reading-text">
                <span className="reading-title">{b.title}</span>
                <span className="reading-meta">
                  {b.authors}
                  {b.original_publication_year != null && <> · {b.original_publication_year}</>}
                  {b.average_rating != null && <> · ★ {b.average_rating.toFixed(2)}</>}
                </span>
              </span>
              <span className={`badge ${b.on_loan ? 'warn' : 'ok'}`}>{b.on_loan ? 'On loan' : 'On the shelf'}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { getBook, nextInSeries } from '../api.js'
import { goTo } from '../useHashParam.js'
import Cover from './Cover.jsx'
import SimilarBooks from './SimilarBooks.jsx'
import StarBreakdown from './StarBreakdown.jsx'
import './detail.css'

// A side panel with every field the backend stores for one book.
// The parent gives it key={id}, so picking another book starts a fresh panel.
// onOpenBook(id) switches the panel to another book (from "Next in the series" or "If you liked this").
export default function BookDetail({ id, onClose, onOpenBook }) {
  const [book, setBook] = useState(null)
  const [error, setError] = useState(null)
  const [next, setNext] = useState(null)

  useEffect(() => {
    let cancelled = false
    getBook(id)
      .then((data) => !cancelled && setBook(data))
      .catch((err) => !cancelled && setError(err.message))
    nextInSeries(id).then((data) => !cancelled && setNext(data))
    return () => {
      cancelled = true
    }
  }, [id])

  // Close with the Escape key.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="detail-backdrop" onClick={onClose}>
      <aside className="detail-panel" role="dialog" aria-label="Book details" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="close" onClick={onClose} aria-label="Close">
          ×
        </button>

        {error && <p className="message error">{error}</p>}
        {!book && !error && <p className="message">Loading…</p>}

        {book && (
          <>
            <Cover book={book} large />
            <h2>{book.title}</h2>
            {book.original_title && book.original_title !== book.title && (
              <p className="subtle">Originally published as “{book.original_title}”</p>
            )}
            <p className="detail-authors">{book.authors}</p>
            <p>
              <span className={`badge ${book.on_loan ? 'warn' : 'ok'}`}>{book.on_loan ? 'On loan' : 'On the shelf'}</span>
            </p>

            {book.series && (
              <div className="series-line">
                <span>
                  {book.series_position ? `Book ${book.series_position} of ` : 'Part of '}
                  <button type="button" className="link-button" onClick={() => goTo('series', book.series.id)}>
                    {book.series.name}
                  </button>
                </span>
                {next && onOpenBook && (
                  <button type="button" className="small" onClick={() => onOpenBook(next.id)}>
                    Next in the series →
                  </button>
                )}
              </div>
            )}

            <TagChips label="Genres" tags={book.genres} />
            <TagChips label="Themes" tags={book.themes} />
            <dl>
              <Field label="Published" value={book.original_publication_year} />
              <Field
                label="Average rating"
                value={book.average_rating != null ? `★ ${book.average_rating.toFixed(2)}` : null}
              />
              <Field label="Number of ratings" value={book.ratings_count?.toLocaleString()} />
              <Field label="Language" value={book.language_code} />
              <Field label="ISBN-10" value={book.isbn} />
              <Field label="ISBN-13" value={book.isbn13} />
              <Field label="Library ID" value={book.id} />
            </dl>

            <StarBreakdown breakdown={book.ratings_breakdown} />
            {onOpenBook && <SimilarBooks bookId={book.id} onOpenBook={onOpenBook} />}
          </>
        )}
      </aside>
    </div>
  )
}

// Genre or theme pills; each one opens the Genres screen with that genre or theme picked.
function TagChips({ label, tags }) {
  if (!tags?.length) return null
  return (
    <div className="chip-row" aria-label={label}>
      <span className="chip-row-label">{label}</span>
      {tags.map((t) => (
        <button key={t.slug} type="button" className="chip" onClick={() => goTo('genres', t.slug)}>
          {t.name}
        </button>
      ))}
    </div>
  )
}

function Field({ label, value }) {
  return (
    <>
      <dt>{label}</dt>
      <dd>{value ?? '—'}</dd>
    </>
  )
}

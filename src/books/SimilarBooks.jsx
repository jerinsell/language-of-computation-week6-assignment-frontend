import { useEffect, useState } from 'react'
import { similarBooks } from '../api.js'
import Cover from './Cover.jsx'

// "If you liked this, try…" from GET /books/{id}/similar (backend 2.1).
// The backend leaves out other books in the same series; the series link covers those.
export default function SimilarBooks({ bookId, onOpenBook }) {
  const [result, setResult] = useState(null) // { books, error }

  useEffect(() => {
    let cancelled = false
    similarBooks(bookId)
      .then((books) => !cancelled && setResult({ books, error: null }))
      .catch((err) => !cancelled && setResult({ books: [], error: err.message }))
    return () => {
      cancelled = true
    }
  }, [bookId])

  return (
    <section className="detail-section">
      <h3>If you liked this, try…</h3>
      {!result && <p className="subtle">Loading…</p>}
      {result?.error && <p className="message error">{result.error}</p>}
      {result && !result.error && result.books.length === 0 && (
        <p className="subtle">No similar books: this one has no genres or themes yet.</p>
      )}
      <ul className="similar-list">
        {result?.books.map((book) => (
          <li key={book.id}>
            <button type="button" className="similar-item" onClick={() => onOpenBook(book.id)}>
              <Cover book={book} />
              <span>
                <span className="similar-title">{book.title}</span>
                <span className="similar-why">
                  {book.same_author ? 'Same author' : book.authors}
                  {book.shared.length > 0 && <> · also {listNames(book.shared.slice(0, 3))}</>}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

// ["Fantasy", "Dragons", "Magic"] -> "fantasy, dragons and magic"
function listNames(tags) {
  const names = tags.map((t) => t.name.toLowerCase())
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]
}

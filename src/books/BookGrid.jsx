import Cover from './Cover.jsx'
import './books.css'

// The same book cards as the Books screen, for the Genres screen's results.
export default function BookGrid({ books, loading, onOpenBook }) {
  return (
    <ul className={`book-grid ${loading ? 'is-loading' : ''}`}>
      {books.map((book) => (
        <li key={book.id}>
          <button type="button" className="book-card" onClick={() => onOpenBook(book.id)}>
            <span className="cover-wrap">
              <Cover book={book} />
              {book.on_loan && <span className="badge warn on-loan-badge">On loan</span>}
            </span>
            <span className="book-title">{book.title}</span>
            <span className="book-authors">{book.authors}</span>
            <span className="book-meta">
              {book.average_rating != null && <>★ {book.average_rating.toFixed(2)}</>}
              {book.original_publication_year != null && <> · {book.original_publication_year}</>}
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

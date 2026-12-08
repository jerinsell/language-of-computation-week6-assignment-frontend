// A 5-to-1 star bar chart from a book's ratings_breakdown (backend 2.1).
// { stars_1..stars_5, total, one_star_share } — null for books added through the API.

// A book is "divisive" when an unusually large share of readers gave it 1 star.
// The typical book gets under 2% one-star ratings; only about 400 of the 10,014 get 5% or more.
const DIVISIVE_SHARE = 0.05

export default function StarBreakdown({ breakdown }) {
  if (!breakdown || !breakdown.total) return null
  const rows = [5, 4, 3, 2, 1].map((stars) => {
    const count = breakdown[`stars_${stars}`] ?? 0
    return { stars, count, share: count / breakdown.total }
  })
  const biggest = Math.max(...rows.map((r) => r.share))

  return (
    <section className="detail-section">
      <h3>How readers rated it</h3>
      <ul className="star-chart" aria-label="Star ratings breakdown">
        {rows.map((r) => (
          <li key={r.stars}>
            <span className="star-label">{r.stars} ★</span>
            <span className="star-bar" aria-hidden="true">
              <span style={{ width: `${(r.share / biggest) * 100}%` }} />
            </span>
            <span className="star-share" title={`${r.count.toLocaleString()} readers`}>
              {Math.round(r.share * 100)}%
            </span>
          </li>
        ))}
      </ul>
      <p className="subtle">
        {breakdown.total.toLocaleString()} ratings across every edition.
        {breakdown.one_star_share >= DIVISIVE_SHARE && (
          <>
            {' '}
            <span className="badge danger">Love it or hate it</span>
          </>
        )}
      </p>
    </section>
  )
}

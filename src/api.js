// Everything that talks to the backend lives here, so the screens never
// build URLs or parse errors themselves.
//
// The backend address comes from VITE_API_URL in a .env file (see .env.example).
// If it isn't set, we use the address the backend README gives.
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')

// Turns FastAPI's error bodies into one readable sentence.
// 404: {"detail": "Book 99999 not found"}
// 422: {"detail": [{"loc": [...], "msg": "..."}, ...]}
function errorMessage(status, body) {
  const detail = body?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) return detail.map((d) => d.msg).join('; ')
  return `Request failed (HTTP ${status})`
}

async function request(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
  } catch {
    throw new Error(`Can't reach the backend at ${API_URL}. Is it running?`)
  }
  if (response.status === 204) return null
  const body = await response.json().catch(() => null)
  if (!response.ok) throw new Error(errorMessage(response.status, body))
  return body
}

// Builds "?a=1&b=2", leaving out empty filters so the backend uses its defaults.
// An array repeats the parameter: { tag: ['fantasy', 'dragons'] } -> "?tag=fantasy&tag=dragons".
function queryString(params = {}) {
  const query = new URLSearchParams()
  const isSet = (value) => value !== '' && value !== null && value !== undefined
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) value.filter(isSet).forEach((v) => query.append(key, v))
    else if (isSet(value)) query.set(key, value)
  }
  return `?${query}`
}

const send = (method, path, body) =>
  request(path, { method, body: body === undefined ? undefined : JSON.stringify(body) })

// ----- Books -----

// GET /books — returns { total, limit, offset, items }.
export const listBooks = (params) => request(`/books${queryString(params)}`)

// GET /books/{id}
export const getBook = (id) => request(`/books/${id}`)

// GET /books/{id}/similar — a list of books, each with score, shared (genres/themes in common) and same_author.
export const similarBooks = (id, limit = 6) => request(`/books/${id}/similar?limit=${limit}`)

// GET /books/{id}/next-in-series — the next book, or null when there isn't one (the backend answers 404).
export const nextInSeries = (id) => request(`/books/${id}/next-in-series`).catch(() => null)

// ----- Genres and themes (backend 2.1) -----

// GET /tags — a list (not a page) of { slug, name, kind, book_count }, most books first.
export const listTags = (kind) => request(`/tags${queryString({ kind })}`)

// ----- Series (backend 2.1) -----

// GET /series — returns { total, limit, offset, items: [{ id, name, book_count }] }.
export const listSeries = (params) => request(`/series${queryString(params)}`)

// GET /series/{id} — the series with its books in reading order.
export const getSeries = (id) => request(`/series/${id}`)

// ----- Members -----

// GET /members — returns { total, limit, offset, items }.
export const listMembers = (params) => request(`/members${queryString(params)}`)

// POST /members with { name, email, joined_on? }
export const createMember = (member) => send('POST', '/members', member)

// PATCH /members/{id} with only the fields that changed
export const updateMember = (id, changes) => send('PATCH', `/members/${id}`, changes)

// DELETE /members/{id} — refused (409) while they have books out
export const deleteMember = (id) => send('DELETE', `/members/${id}`)

// ----- Loans -----

// GET /loans — newest first; filters: status, member_id, book_id
export const listLoans = (params) => request(`/loans${queryString(params)}`)

// POST /loans with { book_id, member_id, due_on? } — refused (409) if the book is already out
export const createLoan = (loan) => send('POST', '/loans', loan)

// PATCH /loans/{id} with a new due date (renewing)
export const renewLoan = (id, dueOn) => send('PATCH', `/loans/${id}`, { due_on: dueOn })

// POST /loans/{id}/return — marks it returned today
export const returnLoan = (id) => send('POST', `/loans/${id}/return`)

// DELETE /loans/{id} — only for loans entered by mistake
export const deleteLoan = (id) => send('DELETE', `/loans/${id}`)

import { useEffect, useMemo, useState } from 'react'
import { createFileRoute, Link, Outlet, useRouterState } from '@tanstack/react-router'
import { AdminShell } from '../components/AdminShell'
import {
  getWorkshopSessionsWithAvailability,
  WORKSHOP_NAME,
  WORKSHOP_SESSIONS,
  readBookingData,
} from '../data/ljusrumBookings'
import './admin.css'

export const Route = createFileRoute('/admin')({
  validateSearch: (search) => ({
    session: typeof search.session === 'string' ? search.session : 'all',
    q: typeof search.q === 'string' ? search.q : '',
  }),
  component: AdminOverview,
  head: () => ({ meta: [{ title: 'Adminöversikt · Ljusrum' }] }),
})

function AdminOverview() {
  const searchParams = Route.useSearch()
  const isBookingDetailsRoute = useRouterState({
    select: (state) => state.location.pathname.startsWith('/admin/bokningar/'),
  })
  const [selectedSessionId, setSelectedSessionId] = useState(() =>
    searchParams.session === 'all' ||
    WORKSHOP_SESSIONS.some((session) => session.id === searchParams.session)
      ? searchParams.session
      : 'all',
  )
  const [search, setSearch] = useState(searchParams.q)
  const [bookingState, setBookingState] = useState(readBookingData)

  useEffect(() => {
    const refreshBookings = () => setBookingState(readBookingData())
    window.addEventListener('storage', refreshBookings)
    return () => window.removeEventListener('storage', refreshBookings)
  }, [])

  const sessions = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase('sv-SE')
    return getWorkshopSessionsWithAvailability(bookingState.bookings).filter(
      (session) => selectedSessionId === 'all' || session.id === selectedSessionId,
    )
      .map((session) => {
        const allBookings = bookingState.bookings.filter(
          (booking) => booking.sessionId === session.id,
        )
        return {
          ...session,
          totalBookings: session.bookedCount,
          bookings: allBookings.filter((booking) => {
            if (!normalizedSearch) return true
            return [
              booking.participant.name,
              booking.participant.email,
              booking.bookingNumber,
            ].some((value) => value?.toLocaleLowerCase('sv-SE').includes(normalizedSearch))
          }),
        }
      })
      .filter((session) => selectedSessionId !== 'all' || session.bookings.length > 0)
  }, [bookingState.bookings, search, selectedSessionId])

  const allVisibleBookings = sessions.flatMap((session) => session.bookings)

  if (isBookingDetailsRoute) return <Outlet />

  return (
    <AdminShell activeItem="overview">
        <main className="admin-overview" id="overview">
          <div className="admin-overview-title">
            <p className="admin-eyebrow">Översikt</p>
            <h1>Välkommen Anna Eriksson!</h1>
          </div>

          <div className="admin-filters">
            <label className="admin-filter-card">
              <span>Välj workshop:</span>
              <span className="admin-select-wrap">
                <select aria-label="Välj workshop" value={WORKSHOP_NAME} onChange={() => {}}>
                  <option value={WORKSHOP_NAME}>{WORKSHOP_NAME}</option>
                </select>
                <img src="/assets/admin/chevron-down.svg" alt="" />
              </span>
            </label>

            <label className="admin-filter-card">
              <span>Välj tillfälle:</span>
              <span className="admin-select-wrap">
                <select
                  aria-label="Välj tillfälle"
                  value={selectedSessionId}
                  onChange={(event) => setSelectedSessionId(event.target.value)}
                >
                  <option value="all">Alla tillfällen</option>
                  {WORKSHOP_SESSIONS.map((session) => (
                    <option key={session.id} value={session.id}>{session.dateShort}</option>
                  ))}
                </select>
                <img src="/assets/admin/chevron-down.svg" alt="" />
              </span>
            </label>

            <label className="admin-filter-card admin-search-card">
              <span>Sök deltagare:</span>
              <span className="admin-search-wrap">
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Sök"
                  aria-label="Sök deltagare"
                />
                <img src="/assets/admin/search.svg" alt="" />
              </span>
            </label>
          </div>

          {bookingState.error && (
            <p className="admin-storage-error" role="status">
              Lokala bokningar kunde inte läsas. Visar casets exempelbokningar.
            </p>
          )}

          {sessions.length > 0 ? (
            <div className="admin-session-list" id="workshops">
              <span className="admin-visually-hidden" id="bookningar">Bokningar</span>
              {sessions.map((session) => (
                <AdminSessionCard
                  key={session.id}
                  session={session}
                  bookings={session.bookings}
                  searchActive={Boolean(search.trim())}
                  selectedSessionId={selectedSessionId}
                  search={search}
                  id={session === sessions[0] ? 'deltagare' : undefined}
                />
              ))}
            </div>
          ) : (
            <p className="admin-empty-state">
              Inga deltagare matchar sökningen.
            </p>
          )}
          <span className="admin-visually-hidden" aria-live="polite">
            {allVisibleBookings.length} deltagare visas
          </span>
        </main>
    </AdminShell>
  )
}

function AdminSessionCard({
  session,
  bookings,
  searchActive,
  selectedSessionId,
  search,
  id,
}) {
  return (
    <section className="admin-session-card" aria-labelledby={`session-${session.id}`} id={id}>
      <div className="admin-session-heading">
        <h2 id={`session-${session.id}`}>{WORKSHOP_NAME}</h2>
        <p>{session.dateShort}</p>
        <p>{session.time}</p>
      </div>

      <div
        className="admin-booking-count"
        aria-label={`${session.totalBookings} av ${session.capacity} platser bokade, ${session.remainingPlaces} lediga`}
      >
        <span>Bokade deltagare</span>
        <img src="/assets/admin/users.svg" alt="" />
        <strong>{session.totalBookings}/{session.capacity}</strong>
      </div>

      {bookings.length > 0 ? (
        <div className="admin-participants" aria-label={`Deltagare ${session.dateShort}`}>
          <div className="admin-table-heading" aria-hidden="true">
            <span>Namn</span>
            <span>E-post</span>
            <span>Datum</span>
            <span>Bokningsnr</span>
            <span>Åtgärder</span>
          </div>
          {bookings.map((booking) => (
            <AdminBookingRow
              key={`${session.id}-${booking.bookingNumber}-${booking.participant.email}`}
              booking={booking}
              session={session}
              selectedSessionId={selectedSessionId}
              search={search}
            />
          ))}
        </div>
      ) : (
        <p className="admin-empty-session">
          {searchActive ? 'Inga deltagare matchar sökningen.' : 'Inga deltagare bokade för detta tillfälle.'}
        </p>
      )}
    </section>
  )
}

function AdminBookingRow({ booking, session, selectedSessionId, search }) {
  return (
    <article className="admin-booking-row" data-booking-id={booking.id}>
      <strong className="admin-booking-name">{booking.participant.name}</strong>
      <span className="admin-booking-email">{booking.participant.email}</span>
      <span className="admin-booking-date">{session.dateShort}</span>
      <span className="admin-booking-number">{booking.bookingNumber}</span>
      <Link
        className="admin-view-booking"
        to="/admin/bokningar/$bookingId"
        params={{ bookingId: String(booking.id) }}
        search={{ session: selectedSessionId, q: search }}
      >
        Visa
        <img src="/assets/admin/chevron-right.svg" alt="" />
      </Link>
    </article>
  )
}

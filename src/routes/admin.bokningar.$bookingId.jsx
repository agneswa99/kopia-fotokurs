import { useEffect, useMemo, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { AdminShell } from '../components/AdminShell'
import {
  readBookingData,
  getWorkshopSession,
  WORKSHOP_DETAIL_PLACE,
  WORKSHOP_MATERIALS,
  WORKSHOP_NAME,
  WORKSHOP_PRICE,
  WORKSHOP_SESSIONS,
} from '../data/ljusrumBookings'
import './admin.css'

export const Route = createFileRoute('/admin/bokningar/$bookingId')({
  validateSearch: (search) => ({
    session: typeof search.session === 'string' ? search.session : 'all',
    q: typeof search.q === 'string' ? search.q : '',
  }),
  component: AdminBookingDetails,
  head: () => ({ meta: [{ title: 'Bokningsdetaljer · Ljusrum' }] }),
})

function AdminBookingDetails() {
  const { bookingId } = Route.useParams()
  const search = Route.useSearch()
  const [bookingState, setBookingState] = useState(readBookingData)

  useEffect(() => {
    const refreshBookings = () => setBookingState(readBookingData())
    window.addEventListener('storage', refreshBookings)
    return () => window.removeEventListener('storage', refreshBookings)
  }, [])

  const booking = useMemo(
    () => bookingState.bookings.find((item) => String(item.id) === bookingId),
    [bookingId, bookingState.bookings],
  )
  const session = booking ? getWorkshopSession(booking.sessionId) : undefined
  const backSession =
    search.session === 'all' ||
    WORKSHOP_SESSIONS.some((item) => item.id === search.session)
      ? search.session
      : 'all'
  const backSearch = { session: backSession, q: search.q }
  const participant = booking?.participant
  const phone = participant?.phone?.trim()

  return (
    <AdminShell>
      <main className="admin-detail">
        <Link className="admin-detail-back" to="/admin" search={backSearch}>
          <img src="/assets/admin/chevron-left.svg" alt="" />
          <span>Tillbaka till översikt</span>
        </Link>
        <h1>{booking ? 'Bokningsdetaljer' : 'Bokningen hittades inte'}</h1>

        {bookingState.error && (
          <p className="admin-storage-error" role="status">
            Lokala bokningar kunde inte läsas. Exempelbokningarna visas fortfarande.
          </p>
        )}

        {booking && session ? (
          <article className="admin-detail-card" aria-labelledby="admin-detail-name">
            <div className="admin-detail-person">
              <img
                className="admin-detail-person-icon"
                src="/assets/admin/circle-user-round.svg"
                alt=""
              />
              <div className="admin-detail-person-copy">
                <h2 id="admin-detail-name">{participant.name}</h2>
                <p>{participant.email}</p>
                <p>Bokningsnummer: {booking.bookingNumber || booking.id}</p>
              </div>
            </div>

            <div className="admin-detail-divider admin-detail-divider-first" aria-hidden="true">
              <img src="/assets/admin/detail-divider.svg" alt="" />
            </div>

            <div className="admin-detail-info">
              <dl className="admin-detail-info-group">
                <DetailItem label="Workshop:" value={booking.workshop || WORKSHOP_NAME} />
                <DetailItem label="Datum:" value={session.dateShort} />
                <DetailItem label="Tid:" value={booking.time || session.time} />
                {phone && <DetailItem label="Telefon:" value={phone} />}
              </dl>
              <dl className="admin-detail-info-group">
                <DetailItem
                  label="Pris:"
                  value={`${(booking.price ?? WORKSHOP_PRICE).toLocaleString('sv-SE')} kr inklusive moms`}
                />
                <DetailItem label="Plats:" value={booking.place || WORKSHOP_DETAIL_PLACE} />
                <DetailItem label="Att ta med:" value={WORKSHOP_MATERIALS} />
              </dl>
            </div>

            <picture className="admin-detail-divider admin-detail-divider-last" aria-hidden="true">
              <source
                media="(max-width: 600px)"
                srcSet="/assets/admin/detail-divider-mobile.svg"
              />
              <source
                media="(max-width: 1199px)"
                srcSet="/assets/admin/detail-divider-tablet.svg"
              />
              <img src="/assets/admin/detail-divider-desktop.svg" alt="" />
            </picture>
          </article>
        ) : (
          <section className="admin-detail-not-found" role="status">
            <p>
              Bokningen finns inte längre eller kunde inte hittas i den lokala bokningsdatan.
            </p>
            <Link to="/admin" search={backSearch}>Tillbaka till översikt</Link>
          </section>
        )}
      </main>
    </AdminShell>
  )
}

function DetailItem({ label, value }) {
  return (
    <div className="admin-detail-field">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}

import { createFileRoute, Link } from '@tanstack/react-router'
import { LjusrumHeader } from '../components/LjusrumHeader'
import { readBookingData, WORKSHOP_PRICE } from '../data/ljusrumBookings'
import './bekraftelse.css'

export const Route = createFileRoute('/bekraftelse')({
  component: Confirmation,
  head: () => ({ meta: [{ title: 'Bokningsbekräftelse · Ljusrum' }] }),
})

function readConfirmedBooking() {
  try {
    const confirmed = JSON.parse(sessionStorage.getItem('ljusrum-confirmed-booking') || 'null')
    if (!confirmed || typeof confirmed !== 'object' || !confirmed.id) return null

    const bookingState = readBookingData()
    if (bookingState.error) return null
    return bookingState.bookings.find(
      (booking) =>
        booking.id === confirmed.id && booking.status === 'Bekräftad',
    ) || null
  } catch {
    return null
  }
}

function clearDraftForNewBooking() {
  try {
    sessionStorage.removeItem('ljusrum-selected-session')
    sessionStorage.removeItem('ljusrum-participant')
    sessionStorage.removeItem('ljusrum-confirmed-booking')
  } catch {
    // Navigation can proceed even if storage is unavailable.
  }
}

function Confirmation() {
  const booking = readConfirmedBooking()

  if (!booking) {
    return (
      <div className="confirmation-page confirmation-page--guard">
        <div className="confirmation-header">
          <LjusrumHeader showBrand={false} />
          <p>Bokningsbekräftelse</p>
        </div>
        <main className="confirmation-content">
          <h1>Ingen bokning hittades</h1>
          <p>Bekräfta bokningen först för att se bekräftelsesidan.</p>
          <Link className="confirmation-home-button" to="/">Till startsidan</Link>
        </main>
      </div>
    )
  }

  const participant =
    booking.participant && typeof booking.participant === 'object'
      ? booking.participant
      : {}

  return (
    <div className="confirmation-page">
      <div className="confirmation-header">
        <LjusrumHeader showBrand={false} />
        <p>Bokningsbekräftelse</p>
      </div>

      <main className="confirmation-content">
        <section className="confirmation-success" aria-labelledby="confirmation-title">
          <img src="/assets/ljusrum/confirm-check.svg" alt="" />
          <h1 id="confirmation-title">Din plats är bokad!</h1>
          <p>
            Tack, {participant.name}! Bekräftelse och faktura hanteras via
            {' '}
            {participant.email}.
          </p>
        </section>

        <section className="confirmation-booked" aria-label="Bokad workshop">
          <h2>{booking.workshop}</h2>
          <p>{booking.date}</p>
          <p>{booking.time}</p>
          <div>
            <span>1 deltagare</span>
            <strong>{(booking.price ?? WORKSHOP_PRICE).toLocaleString('sv-SE')} kr inkl. moms</strong>
          </div>
          <p>Deltagare: {participant.name}</p>
        </section>

        <div className="confirmation-divider" aria-hidden="true" />

        <section className="confirmation-location" aria-label="Plats och vad som ingår">
          <h2>Här ses vi</h2>
          <p>{booking.place}</p>
          <p>Handledning, övningsmaterial och fika ingår.</p>
        </section>

        <div className="confirmation-divider" aria-hidden="true" />
        <Link className="confirmation-home-button" to="/" onClick={clearDraftForNewBooking}>
          Till startsidan
        </Link>
      </main>
    </div>
  )
}

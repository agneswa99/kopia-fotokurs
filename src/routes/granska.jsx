import { useEffect, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { LjusrumSubpageHeader } from '../components/LjusrumSubpageHeader'
import {
  getWorkshopSessionsWithAvailability,
  getWorkshopSession,
  readBookingData,
  registerBooking,
  WORKSHOP_NAME,
  WORKSHOP_PRICE,
} from '../data/ljusrumBookings'
import './granska.css'

export const Route = createFileRoute('/granska')({
  component: ReviewBooking,
  head: () => ({ meta: [{ title: 'Granska bokning · Ljusrum' }] }),
})

function readSessionStorage(key, fallback = '') {
  try {
    return window.sessionStorage.getItem(key) || fallback
  } catch {
    return fallback
  }
}

function readParticipant() {
  try {
    const participant = JSON.parse(readSessionStorage('ljusrum-participant', '{}'))
    return participant && typeof participant === 'object' ? participant : {}
  } catch {
    return {}
  }
}

function ReviewBooking() {
  const [bookingState, setBookingState] = useState(readBookingData)
  const [confirmationError, setConfirmationError] = useState('')
  const sessionId = readSessionStorage('ljusrum-selected-session')
  const selectedSession = getWorkshopSession(sessionId)
  const sessionAvailability = getWorkshopSessionsWithAvailability(bookingState.bookings)
    .find((session) => session.id === sessionId)
  const participant = readParticipant()
  const name = (participant.name || '').trim()
  const email = (participant.email || '').trim()
  const phone = (participant.phone || '').trim()
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  const complete = Boolean(
    selectedSession &&
    sessionAvailability?.available &&
    !bookingState.error &&
    name &&
    email &&
    validEmail,
  )
  const availabilityMessage = bookingState.error
    ? 'Bokningsstatus kan inte läsas just nu. Försök igen senare.'
    : !selectedSession
      ? 'Välj ett workshoptillfälle innan du bekräftar bokningen.'
      : !sessionAvailability?.available
        ? 'Det här tillfället är fullbokat. Gå tillbaka och välj ett annat datum.'
        : ''

  useEffect(() => {
    const refreshBookings = () => setBookingState(readBookingData())
    window.addEventListener('storage', refreshBookings)
    return () => window.removeEventListener('storage', refreshBookings)
  }, [])

  const confirmBooking = () => {
    setConfirmationError('')
    try {
      if (!complete) {
        setConfirmationError(availabilityMessage || 'Kontrollera att bokningsuppgifterna är fullständiga.')
        return
      }

      const booking = registerBooking({
        sessionId,
        participant: { name, email, phone },
      })
      try {
        window.sessionStorage.setItem('ljusrum-confirmed-booking', JSON.stringify(booking))
      } catch {
        throw new Error(
          'Bokningen sparades, men webbläsaren kan inte spara bekräftelsen. Kontrollera lagringsinställningarna och försök igen.',
        )
      }
      window.location.assign('/bekraftelse')
    } catch (error) {
      setBookingState(readBookingData())
      setConfirmationError(
        error instanceof Error
          ? error.message
          : 'Bokningen kunde inte registreras. Försök igen.',
      )
    }
  }

  return (
    <div className="review-page">
      <LjusrumSubpageHeader backTo="/uppgifter" breadcrumb="Boka din plats - Granska" />

      <main className="review-content">
        <h1>Granska bokning</h1>

        <section className="review-selected" aria-labelledby="review-session-title">
          <div className="review-section-heading">
            <h2 id="review-session-title">{WORKSHOP_NAME}</h2>
            <Link to="/bokning">Ändra</Link>
          </div>
          <p>{selectedSession?.date || 'Inget tillfälle valt'}</p>
          <p>{selectedSession?.timeLabel || 'Välj ett tillfälle först'}</p>
          <span>1 deltagare</span>
        </section>

        <div className="review-divider" aria-hidden="true" />

        <section className="review-contact" aria-labelledby="review-contact-title">
          <div className="review-section-heading">
            <h2 id="review-contact-title">Kontaktuppgifter</h2>
            <Link to="/uppgifter">Ändra</Link>
          </div>
          <dl>
            <div>
              <dt>Namn</dt>
              <dd>{name || 'Ej angivet'}</dd>
            </div>
            <div>
              <dt>E-post</dt>
              <dd>{email || 'Ej angivet'}</dd>
            </div>
            <div>
              <dt>Telefon</dt>
              <dd>{phone || 'Ej angivet'}</dd>
            </div>
          </dl>
        </section>

        <div className="review-divider" aria-hidden="true" />

        <section className="review-total" aria-label="Bokningspris">
          <div className="review-total-row">
            <strong>Totalt</strong>
            <strong>{WORKSHOP_PRICE.toLocaleString('sv-SE')} kr</strong>
          </div>
          <p>För 1 deltagare · inklusive moms</p>
          <p>Kontrollera att datum och kontaktuppgifter stämmer innan du bekräftar.</p>
        </section>

        {(availabilityMessage || confirmationError) && (
          <p className="review-status-message" role="alert">
            {confirmationError || availabilityMessage}
          </p>
        )}

        <div className="review-divider" aria-hidden="true" />
        <button
          className="review-confirm"
          type="button"
          disabled={!complete}
          aria-disabled={!complete}
          onClick={confirmBooking}
        >
          Bekräfta bokning
        </button>
      </main>
    </div>
  )
}

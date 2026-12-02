import { useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { LjusrumSubpageHeader } from '../components/LjusrumSubpageHeader'
import {
  getWorkshopSessionsWithAvailability,
  readBookingData,
} from '../data/ljusrumBookings'
import './bokning.css'

export const Route = createFileRoute('/bokning')({
  component: Booking,
  head: () => ({ meta: [{ title: 'Välj tillfälle · Ljusrum' }] }),
})

function Booking() {
  const [bookingState, setBookingState] = useState(readBookingData)
  const [selectedId, setSelectedId] = useState(() => {
    try {
      return window.sessionStorage.getItem('ljusrum-selected-session') || ''
    } catch {
      return ''
    }
  })

  useEffect(() => {
    try {
      if (selectedId) window.sessionStorage.setItem('ljusrum-selected-session', selectedId)
      else window.sessionStorage.removeItem('ljusrum-selected-session')
    } catch {
      // State remains available in React when sessionStorage is blocked.
    }
  }, [selectedId])

  useEffect(() => {
    const refreshBookings = () => setBookingState(readBookingData())
    window.addEventListener('storage', refreshBookings)
    return () => window.removeEventListener('storage', refreshBookings)
  }, [])

  const sessions = getWorkshopSessionsWithAvailability(bookingState.bookings)
  const selectedSession = sessions.find((session) => session.id === selectedId)

  return (
    <div className="booking-page">
      <LjusrumSubpageHeader backTo="/workshop" breadcrumb="Välj tillfälle" />

      <main className="booking-content">
        <h1>Tillgängliga datum</h1>
        <div className="booking-divider" aria-hidden="true" />

        {bookingState.error && (
          <p className="booking-status-message" role="alert">
            Bokningsstatus kan inte läsas just nu. Försök igen senare.
          </p>
        )}

        <fieldset className="booking-sessions" aria-label="Tillgängliga workshoptillfällen">
          {sessions.map((session) => {
            const checked = session.id === selectedId
            return (
              <label
                className={`booking-session ${session.available ? 'is-available' : 'is-full'} ${checked ? 'is-selected' : ''}`}
                key={session.id}
              >
                <input
                  type="radio"
                  name="workshop-session"
                  value={session.id}
                  checked={checked}
                  disabled={!session.available}
                  onChange={() => setSelectedId(session.id)}
                />
                <span className="booking-session-copy">
                  <strong>{session.date}</strong>
                  <span>{session.timeLabel}</span>
                </span>
                {session.available ? (
                  <span className="booking-radio" aria-hidden="true">
                    {checked && <span>Vald</span>}
                  </span>
                ) : (
                  <span className="booking-full">Fullbokat</span>
                )}
              </label>
            )
          })}
        </fieldset>

        <div className="booking-divider" aria-hidden="true" />
        <button
          className="booking-continue"
          type="button"
          disabled={!selectedSession?.available || bookingState.error}
          aria-disabled={!selectedSession?.available || bookingState.error}
          onClick={() => {
            if (selectedSession) window.location.assign('/uppgifter')
          }}
        >
          Fortsätt till bokning
        </button>
      </main>
    </div>
  )
}

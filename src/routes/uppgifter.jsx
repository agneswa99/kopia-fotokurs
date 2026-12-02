import { useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { LjusrumSubpageHeader } from '../components/LjusrumSubpageHeader'
import {
  getWorkshopSessionsWithAvailability,
  readBookingData,
  WORKSHOP_NAME,
  WORKSHOP_PRICE,
} from '../data/ljusrumBookings'
import './uppgifter.css'

export const Route = createFileRoute('/uppgifter')({
  component: ParticipantDetails,
  head: () => ({ meta: [{ title: 'Dina uppgifter · Ljusrum' }] }),
})

function getStoredDetails() {
  try {
    const details = JSON.parse(window.sessionStorage.getItem('ljusrum-participant') || '{}')
    return details && typeof details === 'object' ? details : {}
  } catch {
    return {}
  }
}

function getStoredSession() {
  try {
    return window.sessionStorage.getItem('ljusrum-selected-session') || ''
  } catch {
    return ''
  }
}

function ParticipantDetails() {
  const [details, setDetails] = useState(() => getStoredDetails())
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [bookingState, setBookingState] = useState(readBookingData)
  const sessionId = getStoredSession()
  const selectedSession = getWorkshopSessionsWithAvailability(bookingState.bookings)
    .find((session) => session.id === sessionId)
  const sessionError = bookingState.error
    ? 'Bokningsstatus kan inte läsas just nu. Försök igen senare.'
    : !selectedSession
      ? 'Välj ett workshoptillfälle innan du fortsätter.'
      : !selectedSession.available
        ? 'Det här tillfället har blivit fullbokat. Välj ett annat datum.'
        : ''

  useEffect(() => {
    try {
      window.sessionStorage.setItem('ljusrum-participant', JSON.stringify(details))
    } catch {
      // State remains available in React when sessionStorage is blocked.
    }
  }, [details])

  useEffect(() => {
    const refreshBookings = () => setBookingState(readBookingData())
    window.addEventListener('storage', refreshBookings)
    return () => window.removeEventListener('storage', refreshBookings)
  }, [])

  const updateField = (event) => {
    const { name, value } = event.target
    setDetails((current) => ({ ...current, [name]: value }))
    if (submitted) {
      setErrors((current) => ({ ...current, [name]: undefined }))
    }
  }

  const validate = (event) => {
    event.preventDefault()
    setSubmitted(true)
    const nextErrors = {}
    const name = (details.name || '').trim()
    const email = (details.email || '').trim()
    const latestBookingState = readBookingData()
    const latestSession = getWorkshopSessionsWithAvailability(latestBookingState.bookings)
      .find((session) => session.id === sessionId)

    setBookingState(latestBookingState)
    if (!name) nextErrors.name = 'Ange ditt namn.'
    if (!email) nextErrors.email = 'Ange din e-postadress.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = 'Ange en giltig e-postadress.'

    setErrors(nextErrors)
    if (
      latestBookingState.error ||
      !latestSession?.available ||
      Object.keys(nextErrors).length > 0
    ) {
      return
    }

    window.location.assign('/granska')
  }

  return (
    <div className="details-page">
      <LjusrumSubpageHeader backTo="/bokning" breadcrumb="Boka din plats" />

      <main className="details-content">
        <h1>Dina uppgifter</h1>

        <section className="details-selected" aria-label="Valt workshoptillfälle">
          <h2>{WORKSHOP_NAME}</h2>
          <p>{selectedSession?.date || 'Inget tillfälle valt'}</p>
          <p>{selectedSession?.timeLabel || 'Välj ett tillfälle först'}</p>
          <div className="details-selected-meta">
            <span>1 deltagare</span>
            <strong>{WORKSHOP_PRICE.toLocaleString('sv-SE')} kr inkl. moms</strong>
          </div>
        </section>

        <div className="details-divider" aria-hidden="true" />

        <form className="details-form" noValidate onSubmit={validate}>
          <div className="details-form-heading">
            <h2>Kontaktuppgifter</h2>
            <p>* Obligatoriska uppgifter</p>
          </div>

          {sessionError && (
            <p className="details-session-error" role="alert">{sessionError}</p>
          )}

          <label className="details-field">
            <span>Namn *</span>
            <input
              name="name"
              type="text"
              autoComplete="name"
              placeholder="För- och efternamn"
              value={details.name || ''}
              onChange={updateField}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'name-error' : undefined}
              required
            />
            {errors.name && <small id="name-error" role="alert">{errors.name}</small>}
          </label>

          <label className="details-field">
            <span>E-post *</span>
            <input
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="namn@exempel.se"
              value={details.email || ''}
              onChange={updateField}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
              required
            />
            {errors.email && <small id="email-error" role="alert">{errors.email}</small>}
          </label>

          <label className="details-field">
            <span>Telefon (valfritt)</span>
            <input
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="070 123 45 67"
              value={details.phone || ''}
              onChange={updateField}
            />
          </label>

          <div className="details-divider" aria-hidden="true" />
          <button
            className="details-review-button"
            type="submit"
            disabled={!selectedSession?.available || bookingState.error}
          >
            Granska bokningen
          </button>
        </form>
      </main>
    </div>
  )
}

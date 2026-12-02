export const WORKSHOP_NAME = 'Ta kontroll över din kamera'
export const WORKSHOP_CAPACITY = 10
export const WORKSHOP_PRICE = 1200
export const WORKSHOP_PLACE = 'Ljusrum fotostudio på Södermalm i Stockholm'
export const WORKSHOP_DETAIL_PLACE =
  'Ljusrum fotostudio på Södermalm i Stockholm och utomhus i närheten.'
export const WORKSHOP_MATERIALS =
  'Egen kamera där det går att ställa in bländare, slutartid och ISO, laddat batteri och minneskort.'

export const WORKSHOP_SESSIONS = [
  {
    id: '2026-11-14',
    date: '14 november 2026',
    dateShort: '14 november',
    time: '10.00-15.00',
    timeLabel: 'Kl: 10.00-15.00',
    capacity: WORKSHOP_CAPACITY,
  },
  {
    id: '2026-11-21',
    date: '21 november 2026',
    dateShort: '21 november',
    time: '10.00-15.00',
    timeLabel: 'Kl: 10.00-15.00',
    capacity: WORKSHOP_CAPACITY,
  },
  {
    id: '2026-11-28',
    date: '28 november 2026',
    dateShort: '28 november',
    time: '10.00-15.00',
    timeLabel: 'Kl: 10.00-15.00',
    capacity: WORKSHOP_CAPACITY,
  },
]

export const CASE_EXAMPLE_BOOKINGS = [
  {
    id: 'L101',
    bookingNumber: 'L101',
    sessionId: '2026-11-14',
    participant: { name: 'Alma Lind', email: 'alma.lind@example.com' },
    status: 'Bekräftad',
  },
  {
    id: 'L102',
    bookingNumber: 'L102',
    sessionId: '2026-11-14',
    participant: { name: 'Robin Berg', email: 'robin.berg@example.com' },
    status: 'Bekräftad',
  },
  {
    id: 'L103',
    bookingNumber: 'L103',
    sessionId: '2026-11-14',
    participant: { name: 'Sam Ek', email: 'sam.ek@example.com' },
    status: 'Bekräftad',
  },
  {
    id: 'L104',
    bookingNumber: 'L104',
    sessionId: '2026-11-21',
    participant: { name: 'Kim Dahl', email: 'kim.dahl@example.com' },
    status: 'Bekräftad',
  },
  {
    id: 'L105',
    bookingNumber: 'L105',
    sessionId: '2026-11-21',
    participant: { name: 'Alex Holm', email: 'alex.holm@example.com' },
    status: 'Bekräftad',
  },
  {
    id: 'L106',
    bookingNumber: 'L106',
    sessionId: '2026-11-28',
    participant: { name: 'Noor Lund', email: 'noor.lund@example.com' },
    status: 'Bekräftad',
  },
]

export function getWorkshopSession(sessionId) {
  return WORKSHOP_SESSIONS.find((session) => session.id === sessionId)
}

export function getWorkshopSessionsWithAvailability(bookings) {
  return WORKSHOP_SESSIONS.map((session) => {
    const bookedCount = bookings.filter(
      (booking) =>
        booking.sessionId === session.id && booking.status === 'Bekräftad',
    ).length
    const remainingPlaces = Math.max(0, session.capacity - bookedCount)

    return {
      ...session,
      bookedCount,
      remainingPlaces,
      available: bookedCount < session.capacity,
    }
  })
}

export function mergeBookings(localBookings) {
  const bookings = CASE_EXAMPLE_BOOKINGS.map((booking) => ({ ...booking }))
  const indexByIdentity = new Map(
    bookings.map((booking, index) => [
      `${booking.sessionId}:${booking.participant.email.toLowerCase()}`,
      index,
    ]),
  )

  for (const localBooking of localBookings) {
    const session = getWorkshopSession(localBooking?.sessionId)
    const participant = localBooking?.participant
    const name = participant?.name?.trim()
    const email = participant?.email?.trim()
    if (!session || !name || !email || localBooking.status !== 'Bekräftad') continue

    const identity = `${session.id}:${email.toLowerCase()}`
    const existingIndex = indexByIdentity.get(identity)
    const booking = {
      ...localBooking,
      bookingNumber: localBooking.bookingNumber || localBooking.id || 'Lokal bokning',
      date: session.date,
      time: session.time,
      workshop: WORKSHOP_NAME,
      place: localBooking.place || WORKSHOP_DETAIL_PLACE,
      price: localBooking.price ?? WORKSHOP_PRICE,
      participant: { ...participant, name, email },
    }

    if (existingIndex === undefined) {
      indexByIdentity.set(identity, bookings.length)
      bookings.push(booking)
    } else {
      bookings[existingIndex] = {
        ...bookings[existingIndex],
        ...booking,
        bookingNumber:
          localBooking.bookingNumber ||
          bookings[existingIndex].bookingNumber,
      }
    }
  }

  return bookings
}

export function registerBooking({ sessionId, participant }) {
  const session = getWorkshopSession(sessionId)
  const name = participant?.name?.trim()
  const email = participant?.email?.trim()
  if (
    !session ||
    !name ||
    !email ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw new Error('Bokningen saknar giltigt tillfälle eller deltagaruppgifter.')
  }
  if (typeof window === 'undefined') {
    throw new Error('Bokningar kan bara registreras i webbläsaren.')
  }

  let localBookings
  try {
    const stored = window.localStorage.getItem('ljusrum-bookings')
    localBookings = stored ? JSON.parse(stored) : []
  } catch {
    throw new Error('Bokningsdatan kunde inte läsas.')
  }
  if (!Array.isArray(localBookings)) {
    throw new Error('Bokningsdatan kunde inte läsas.')
  }

  let bookings
  try {
    bookings = mergeBookings(localBookings)
  } catch {
    throw new Error('Bokningsdatan är ogiltig och kunde inte användas.')
  }

  const normalizedEmail = email.toLocaleLowerCase('sv-SE')
  const existingBooking = localBookings.find((booking) => {
    if (booking?.status !== 'Bekräftad' || booking.sessionId !== sessionId) return false
    const savedEmail = booking.participant?.email
    return typeof savedEmail === 'string' &&
      savedEmail.trim().toLocaleLowerCase('sv-SE') === normalizedEmail
  })
  if (existingBooking) {
    return bookings.find((booking) => booking.id === existingBooking.id) || existingBooking
  }

  const availability = getWorkshopSessionsWithAvailability(bookings).find(
    (item) => item.id === sessionId,
  )
  if (!availability?.available) {
    throw new Error('Det här tillfället är fullbokat. Välj ett annat datum.')
  }

  const idempotencyKey = `${sessionId}-${normalizedEmail}`
  const id = `LR-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const booking = {
    id,
    bookingNumber: id,
    idempotencyKey,
    workshop: WORKSHOP_NAME,
    sessionId,
    date: session.date,
    time: session.timeLabel,
    place: WORKSHOP_PLACE,
    price: WORKSHOP_PRICE,
    participant: {
      ...participant,
      name,
      email,
      phone: (participant.phone || '').trim(),
    },
    status: 'Bekräftad',
    createdAt: new Date().toISOString(),
  }
  try {
    window.localStorage.setItem(
      'ljusrum-bookings',
      JSON.stringify([...localBookings, booking]),
    )
  } catch {
    throw new Error('Bokningen kunde inte sparas i den här webbläsaren.')
  }
  return booking
}

export function readBookingData() {
  if (typeof window === 'undefined') {
    return { bookings: CASE_EXAMPLE_BOOKINGS, error: false }
  }

  try {
    const stored = window.localStorage.getItem('ljusrum-bookings')
    const localBookings = stored ? JSON.parse(stored) : []
    if (!Array.isArray(localBookings)) throw new TypeError('Bokningsdatan är ogiltig.')
    return { bookings: mergeBookings(localBookings), error: false }
  } catch {
    return { bookings: CASE_EXAMPLE_BOOKINGS, error: true }
  }
}

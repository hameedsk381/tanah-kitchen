/**
 * Pushes a GTM dataLayer event when a reservation request succeeds on the server.
 * Intentionally excludes PII (name, email, phone, notes).
 */
export function trackReservationSubmitted({
  reservationId,
  source,
  guests,
  date,
  time,
} = {}) {
  if (typeof window === 'undefined') return

  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({
    event: 'reservation_submitted',
    reservation_id: reservationId || undefined,
    booking_source: source || undefined,
    party_size: guests || undefined,
    reservation_date: date || undefined,
    reservation_time: time || undefined,
  })
}

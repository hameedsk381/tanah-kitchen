export const DEFAULT_BOOKING_CONFIG = {
  lunchSlots: [
    '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM',
    '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM'
  ],
  dinnerSlots: [
    '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM',
    '9:00 PM', '9:30 PM', '10:00 PM', '10:30 PM', '11:00 PM'
  ]
}

function normalizeSlots(slots, fallback) {
  const validSlots = Array.isArray(slots)
    ? slots.filter((slot) => typeof slot === 'string').map((slot) => slot.trim())
      .filter((slot) => slot && slot.length <= 20)
    : []
  return validSlots.length ? [...new Set(validSlots)] : fallback
}

export function normalizeBookingConfig(content) {
  return {
    lunchSlots: normalizeSlots(content?.lunchSlots, DEFAULT_BOOKING_CONFIG.lunchSlots),
    dinnerSlots: normalizeSlots(content?.dinnerSlots, DEFAULT_BOOKING_CONFIG.dinnerSlots)
  }
}

const restaurantDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
})

export function bookingDateToday() {
  const parts = Object.fromEntries(restaurantDate.formatToParts(new Date()).map(({ type, value }) => [type, value]))
  return [parts.year, parts.month, parts.day].join('-')
}

export function isBookingDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < bookingDateToday()) return false
  const date = new Date(value)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function isBookingPhone(value) {
  return /^[+\d() .-]{8,30}$/.test(value) && value.replace(/\D/g, '').length >= 8
}

export function isBookingPartySize(value) {
  return /^(?:[1-9]\d?(?:-[1-9]\d?|\+)? Guests?|10\+ Guests \(Group\/Event\))$/.test(value)
}

import { randomUUID } from 'node:crypto'
import nodemailer from 'nodemailer'

export const RESERVATION_EMAIL = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i

const RETRY_DELAYS = [30_000, 120_000, 600_000, 1_800_000]
const LEASE_MS = 120_000
const TYPES = {
  staff: 'staff',
  received: 'guest',
  confirmed: 'guest',
  cancelled: 'guest'
}

export function smtpSettings(env = process.env) {
  const host = env.SMTP_HOST?.trim()
  const from = env.SMTP_FROM?.trim()
  const staff = env.RESERVATION_ALERT_EMAIL?.trim()
  const port = Number(env.SMTP_PORT || 587)
  const user = env.SMTP_USER?.trim()
  const pass = env.SMTP_PASSWORD
  const validPort = Number.isInteger(port) && port > 0 && port <= 65535
  if (!host || !RESERVATION_EMAIL.test(from || '') || !RESERVATION_EMAIL.test(staff || '') ||
    !validPort || Boolean(user) !== Boolean(pass)) return null
  return {
    host, from, staff, port,
    secure: port === 465,
    auth: user ? { user, pass } : undefined
  }
}

export function reservationEmailJob(type, now = new Date()) {
  return { id: randomUUID(), type, attempts: 0, nextAttemptAt: now }
}

export function reservationEmailMessage(config, reservation, job) {
  const channel = TYPES[job.type]
  const to = channel === 'staff' ? config.staff : reservation.email
  if (!channel || !RESERVATION_EMAIL.test(to || '')) {
    const error = new Error('Invalid reservation email recipient or type')
    error.permanent = true
    throw error
  }

  const reference = String(reservation._id)
  const details = [
    'Guest name: ' + reservation.name,
    'Email: ' + reservation.email,
    ...(reservation.phone ? ['Phone: ' + reservation.phone] : []),
    'Date: ' + reservation.date,
    'Time: ' + reservation.time + ' (India time)',
    'Party size: ' + reservation.guests,
    ...(reservation.seatingPreference ? ['Seating preference: ' + reservation.seatingPreference] : []),
    ...(reservation.notes ? ['Special requests: ' + reservation.notes] : []),
    'Reference: ' + reference
  ].join('\n')
  const signoff = '\n\nTanah Kitchen & Bar\n+91 89777 30291'
  const copy = {
    staff: ['New reservation request', 'A new reservation request needs review.\n\n' + details + '\n\nOpen Admin → Reservations to review and contact the guest.'],
    received: ['Table request received', 'We received your table request. Our team will review it and contact you to confirm.\n\n' + details],
    confirmed: ['Your table is confirmed', 'Your table reservation at Tanah Kitchen & Bar is confirmed.\n\n' + details + '\n\nIf your plans change, please call us.'],
    cancelled: ['Your table reservation was cancelled', 'This reservation request has been cancelled.\n\n' + details + '\n\nIf you have questions or would like to book again, please call us.']
  }
  const [subject, body] = copy[job.type]
  return {
    from: { name: 'Tanah Kitchen & Bar', address: config.from },
    to: [{ address: to }],
    subject: subject + ' | Tanah Kitchen & Bar',
    text: body + signoff,
    messageId: '<reservation-' + job.id + '@' + config.from.split('@')[1] + '>'
  }
}

export async function deliverNextReservationEmail(model, config, sendMail, now = new Date()) {
  const token = randomUUID()
  // Claim the head of the queue so a guest's updates are sent in order.
  const reservation = await model.findOneAndUpdate({
    'notificationQueue.0.nextAttemptAt': { $lte: now },
    $or: [{ notificationLeaseUntil: { $exists: false } }, { notificationLeaseUntil: { $lte: now } }]
  }, {
    $set: { notificationLeaseToken: token, notificationLeaseUntil: new Date(now.getTime() + LEASE_MS) }
  }, {
    new: true, timestamps: false, sort: { 'notificationQueue.0.nextAttemptAt': 1 }
  }).select('+notificationQueue').lean()
  if (!reservation) return false

  const job = reservation.notificationQueue[0]
  const channel = TYPES[job.type]
  const update = { $unset: { notificationLeaseToken: '', notificationLeaseUntil: '' } }
  let failure
  try {
    await sendMail(reservationEmailMessage(config, reservation, job))
  } catch (error) {
    failure = error
  }

  if (!failure) {
    update.$pop = { notificationQueue: -1 }
    update.$unset['notificationFailures.' + channel] = ''
  } else {
    const delay = RETRY_DELAYS[job.attempts]
    if (delay && !failure.permanent && !(failure.responseCode >= 500)) {
      update.$set = { 'notificationQueue.0.nextAttemptAt': new Date(now.getTime() + delay) }
      update.$inc = { 'notificationQueue.0.attempts': 1 }
    } else {
      update.$pop = { notificationQueue: -1 }
      if (channel) update.$set = { ['notificationFailures.' + channel]: job.type }
      console.warn('Reservation email failed', { type: job.type, code: failure.responseCode || failure.code || 'unknown' })
    }
  }
  await model.updateOne({ _id: reservation._id, notificationLeaseToken: token }, update, { timestamps: false })
  return true
}

export function startReservationEmailWorker(model, config, isDbConnected) {
  if (!config) {
    console.warn('Reservation email is disabled. Configure SMTP and RESERVATION_ALERT_EMAIL to enable it.')
    return
  }
  const { host, port, secure, auth } = config
  const transporter = nodemailer.createTransport({
    host, port, secure, auth, requireTLS: !secure,
    dnsTimeout: 7_000, connectionTimeout: 7_000, greetingTimeout: 7_000, socketTimeout: 20_000
  })

  let running = false
  async function tick() {
    if (running || !isDbConnected()) return
    running = true
    try {
      for (let i = 0; i < 10; i += 1) {
        if (!await deliverNextReservationEmail(model, config, (message) => transporter.sendMail(message))) break
      }
    } catch (error) {
      console.warn('Reservation email queue error:', error.name)
    } finally {
      running = false
    }
  }

  void tick()
  setInterval(() => void tick(), 10_000).unref()
}

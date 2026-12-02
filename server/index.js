import { CORPORATE_PACKAGES_KEY, validateCorporatePackages } from '../shared/corporatePackages.js'
import 'dotenv/config'
import { replaceCollection } from './lib/replaceCollection.js'
import { isBookingDate, isBookingPartySize, isBookingPhone, normalizeBookingConfig } from '../shared/booking.js'
import { SITE_ORIGIN } from '../shared/siteSeo.js'
import express from 'express'
import cors from 'cors'
import compression from 'compression'
import multer from 'multer'
import bcrypt from 'bcryptjs'
import rateLimit from 'express-rate-limit'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { connectDB, isDbConnected } from './db.js'
import { startBackupSchedule } from './lib/backup.js'
import { requireAdmin } from './middleware/auth.js'
import { requireAdminAndDb } from './lib/requireDb.js'
import { validateAdminConfig, getAdminConfig } from './config/admin.js'
import { validateJwtConfig, signAdminToken, verifyAdminToken } from './lib/jwt.js'
import { MenuItem } from './models/MenuItem.js'
import { BentoSlot } from './models/BentoSlot.js'
import { GalleryItem } from './models/GalleryItem.js'
import { AdminUser } from './models/AdminUser.js'
import { Content } from './models/Content.js'
import { Reservation } from './models/Reservation.js'
import { RESERVATION_EMAIL, reservationEmailJob, smtpSettings, startReservationEmailWorker } from './lib/reservationEmail.js'
import { Storage } from '@google-cloud/storage'
import { resetBentoDefaults, resetGalleryDefaults } from './lib/seed.js'
import { redirectLegacyHostname, websiteRoutes } from './lib/websiteRoutes.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 5000

// Number of reverse proxies in front of the app, so req.ip is the real client (needed for rate limiting)
app.set('trust proxy', Number(process.env.TRUST_PROXY ?? 1))

validateAdminConfig()
validateJwtConfig()

// Directories
const ROOT_DIR = path.resolve(__dirname, '..')
const UPLOADS_DIR = path.join(ROOT_DIR, 'uploads')
const DIST_DIR = path.join(ROOT_DIR, 'dist')

// Ensure uploads directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true })
}

// ── GOOGLE CLOUD STORAGE CONFIGURATION ──
let gcsBucket = null
let gcsBucketName = process.env.GCS_BUCKET_NAME || process.env.GCP_STORAGE_BUCKET || process.env.GCS_STORAGE_BUCKET || ''

try {
  const gcsOptions = {}

  const projectId = process.env.GCS_PROJECT_ID || process.env.GCP_PROJECT_ID
  if (projectId) {
    gcsOptions.projectId = projectId
  }

  const clientEmail = process.env.GCS_CLIENT_EMAIL || process.env.GCP_CLIENT_EMAIL
  const privateKey = (process.env.GCS_PRIVATE_KEY || process.env.GCP_PRIVATE_KEY || '').replace(/\\n/g, '\n')

  if (clientEmail && privateKey) {
    gcsOptions.credentials = {
      client_email: clientEmail,
      private_key: privateKey
    }
  } else if (process.env.GCP_SERVICE_ACCOUNT_KEY || process.env.GCS_SERVICE_ACCOUNT_KEY) {
    try {
      gcsOptions.credentials = JSON.parse(process.env.GCP_SERVICE_ACCOUNT_KEY || process.env.GCS_SERVICE_ACCOUNT_KEY)
    } catch (e) {
      console.warn('⚠️ Could not parse service account JSON:', e.message)
    }
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS && fs.existsSync(process.env.GOOGLE_APPLICATION_CREDENTIALS)) {
    gcsOptions.keyFilename = process.env.GOOGLE_APPLICATION_CREDENTIALS
  }

  if (gcsBucketName && (gcsOptions.credentials || gcsOptions.keyFilename || process.env.GOOGLE_APPLICATION_CREDENTIALS)) {
    const storage = new Storage(gcsOptions)
    gcsBucket = storage.bucket(gcsBucketName)
    console.log(`☁️ Google Cloud Storage initialized for bucket: ${gcsBucketName}`)
  } else {
    console.log('ℹ️ Google Cloud Storage not fully configured. Using local disk storage fallback (/uploads).')
  }
} catch (err) {
  console.warn('⚠️ Google Cloud Storage initialization skipped:', err.message)
}



app.disable('x-powered-by')
app.use((req, res, next) => {
  res.set({
    'Strict-Transport-Security': 'max-age=31536000',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'SAMEORIGIN'
  })
  next()
})

// Middleware: Enable Gzip / Brotli Compression
app.use(compression())
app.use(redirectLegacyHostname)
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5000',
    'https://tanahkitchenandbar.com',
    'https://www.tanahkitchenandbar.com',
    'https://tanahkitchen.com',
    'https://www.tanahkitchen.com',
    'https://tanah-kitchen.vercel.app'
  ],
  credentials: true
}))
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true, limit: '50mb' }))

// Static media caching config
const STATIC_CACHE_OPTS = {
  maxAge: '7d',
  setHeaders: (res, filePath) => {
    if (filePath.includes('/assets/') || filePath.endsWith('.webp') || filePath.endsWith('.png') || filePath.endsWith('.js') || filePath.endsWith('.css')) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
    }
  }
}

app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '30d' }))
app.use(express.static(path.join(ROOT_DIR, 'public'), STATIC_CACHE_OPTS))

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOADS_DIR)
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname) || '.webp'
    const cleanName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_')
    cb(null, `upload_${Date.now()}_${cleanName}${ext}`)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true)
    } else {
      cb(new Error('Only image files are allowed!'), false)
    }
  }
})

// ── HEALTH & STATUS ──
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: isDbConnected() ? 'mongodb' : 'connecting',
    service: 'Tanah Kitchen & Bar Management API'
  })
})

// ── 0. AUTHENTICATION APIs ──
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' })
  }

  const cleanUser = username.trim().toLowerCase()
  const adminConfig = getAdminConfig()

  // 1. If MongoDB is connected, verify against MongoDB database
  if (isDbConnected()) {
    try {
      const user = await AdminUser.findOne({
        $or: [{ username: cleanUser }, { email: cleanUser }]
      })

      if (user) {
        const isMatch = await user.comparePassword(password)
        if (isMatch) {
          user.lastLogin = new Date()
          await user.save()

          const token = signAdminToken(user.username)
          return res.json({
            success: true,
            token,
            user: {
              username: user.username,
              email: user.email,
              name: user.name,
              role: user.role,
              lastLogin: user.lastLogin
            }
          })
        }
      }
    } catch (err) {
      console.warn('MongoDB auth query warning:', err.message)
    }
  }

  // 2. Environment credential fallback (when MongoDB is offline or no admin user yet)
  if (
    adminConfig &&
    (cleanUser === adminConfig.username || cleanUser === adminConfig.email) &&
    password === adminConfig.password
  ) {
    const token = signAdminToken(adminConfig.username)
    return res.json({
      success: true,
      token,
      user: {
        username: adminConfig.username,
        email: adminConfig.email,
        name: 'Tanah Administrator',
        role: 'Super Admin',
        lastLogin: new Date()
      }
    })
  }

  return res.status(401).json({ error: 'Invalid admin credentials' })
})

app.get('/api/auth/me', async (req, res) => {
  const authHeader = req.headers.authorization
  if (!authHeader) {
    return res.status(401).json({ error: 'No authorization token provided' })
  }

  try {
    const token = authHeader.replace('Bearer ', '').trim()
    const username = verifyAdminToken(token)
    if (!username) {
      return res.status(401).json({ error: 'Session expired' })
    }

    if (isDbConnected()) {
      const user = await AdminUser.findOne({ username }).lean()
      if (user) {
        return res.json({
          success: true,
          user: {
            username: user.username,
            email: user.email,
            name: user.name,
            role: user.role,
            lastLogin: user.lastLogin
          }
        })
      }
    }

    const adminConfig = getAdminConfig()
    if (adminConfig && username.toLowerCase() === adminConfig.username) {
      return res.json({
        success: true,
        user: {
          username: adminConfig.username,
          email: adminConfig.email,
          name: 'Tanah Administrator',
          role: 'Super Admin'
        }
      })
    }

    res.status(401).json({ error: 'Session expired' })
  } catch {
    res.status(401).json({ error: 'Invalid token' })
  }
})

app.post('/api/auth/change-password', requireAdmin, async (req, res) => {
  const { currentPassword, newPassword } = req.body

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current and new passwords are required' })
  }
  if (typeof newPassword !== 'string' || newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters' })
  }

  try {
    const user = await AdminUser.findOne({ username: req.adminUser.username })
    if (!user || !(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ error: 'Current password is incorrect' })
    }

    user.password = await bcrypt.hash(newPassword, 10)
    await user.save()

    res.json({ success: true, message: 'Password updated successfully' })
  } catch {
    res.status(500).json({ error: 'Failed to update password' })
  }
})

// Require admin auth + MongoDB for all CMS mutations (GET routes remain public)
const protectMutation = requireAdminAndDb(requireAdmin)
app.use('/api/menu', (req, res, next) => {
  if (req.method === 'GET') return next()
  return protectMutation(req, res, next)
})
app.use('/api/bento', (req, res, next) => {
  if (req.method === 'GET') return next()
  return protectMutation(req, res, next)
})
app.use('/api/gallery', (req, res, next) => {
  if (req.method === 'GET') return next()
  return protectMutation(req, res, next)
})
app.use('/api/content', (req, res, next) => {
  if (req.method === 'GET') return next()
  return protectMutation(req, res, next)
})

// ── NEW CMS CONTENT APIs ──
app.get('/api/content/:key', async (req, res) => {
  if (req.params.key === CORPORATE_PACKAGES_KEY) res.set('Cache-Control', 'no-store')
  if (!isDbConnected()) return res.status(503).json({ error: 'Content temporarily unavailable' })
  try {
    const content = await Content.findOne({ key: req.params.key }).lean()
    return res.json(content ? content.data : {})
  } catch {
    res.status(500).json({ error: 'Failed to fetch content' })
  }
})

app.put('/api/content/:key', async (req, res) => {
  if (req.params.key === CORPORATE_PACKAGES_KEY) {
    const error = validateCorporatePackages(req.body)
    if (error) return res.status(400).json({ error })
  }
  try {
    const updated = await Content.findOneAndUpdate(
      { key: req.params.key },
      { data: req.body, updatedAt: new Date() },
      { new: true, upsert: true }
    )
    res.json({ success: true, data: updated.data })
  } catch {
    res.status(500).json({ error: 'Failed to save content' })
  }
})

// ── RESERVATION API ──
const reservationSmtp = smtpSettings()
const str = (v) => (typeof v === 'string' ? v.trim() : '')

const reservationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many reservation requests. Please try again in a few minutes or call us to book.' }
})

app.post('/api/reservations', reservationLimiter, async (req, res) => {
  const body = req.body || {}
  const data = {
    name: str(body.name),
    email: str(body.email),
    phone: str(body.phone),
    date: str(body.date),
    time: str(body.time),
    guests: str(body.guests),
    seatingPreference: str(body.seatingPreference),
    notes: str(body.notes)
  }

  const errors = {}
  if (data.name.length < 2 || data.name.length > 80) errors.name = 'Valid name is required'
  if (!RESERVATION_EMAIL.test(data.email) || data.email.length > 120) errors.email = 'Valid email is required'
  if (!isBookingPhone(data.phone)) errors.phone = 'Valid phone number is required'
  if (!isBookingDate(data.date)) errors.date = 'Choose a valid date from today onward'
  if (!data.time || data.time.length > 20) errors.time = 'Time is required'
  if (!isBookingPartySize(data.guests)) errors.guests = 'Party size is required'
  if (data.seatingPreference.length > 60) errors.seatingPreference = 'Seating preference is too long'
  if (data.notes.length > 500) errors.notes = 'Notes are too long'
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: 'Invalid reservation details', fields: errors })
  }

  if (!isDbConnected()) {
    return res.status(503).json({ error: 'Reservations are temporarily unavailable. Please call us to book.' })
  }

  try {
    const content = await Content.findOne({ key: 'booking-config' }).lean()
    const { lunchSlots, dinnerSlots } = normalizeBookingConfig(content?.data)
    if (!lunchSlots.includes(data.time) && !dinnerSlots.includes(data.time)) {
      return res.status(400).json({ error: 'Please choose an available booking time', fields: { time: 'Unavailable booking time' } })
    }
    const notificationQueue = reservationSmtp
      ? [reservationEmailJob('staff'), reservationEmailJob('received')]
      : undefined
    const reservation = await Reservation.create({ ...data, notificationQueue })
    res.status(201).json({ success: true, id: reservation._id, message: 'Reservation received successfully.' })
  } catch (err) {
    console.error('Reservation save failed:', err.message)
    res.status(500).json({ error: 'Failed to submit reservation' })
  }
})

const reservationStatuses = ['pending', 'confirmed', 'cancelled']

app.get('/api/reservations', protectMutation, async (req, res) => {
  const paginated = req.query.page !== undefined
  const requestedPage = Number(req.query.page ?? 1)
  if (!Number.isSafeInteger(requestedPage) || requestedPage < 1 || requestedPage > 1000000) {
    return res.status(400).json({ error: 'Invalid page' })
  }
  const pageSize = paginated ? 50 : 500
  const status = str(req.query.status)
  const query = str(req.query.q).slice(0, 120)
  const filter = {}
  if (reservationStatuses.includes(status)) filter.status = status
  if (query) {
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    filter.$or = ['name', 'email', 'phone', 'date'].map((field) => ({ [field]: { $regex: escaped, $options: 'i' } }))
  }
  try {
    const results = await Reservation.find(filter).sort({ createdAt: -1, _id: -1 })
      .skip((requestedPage - 1) * pageSize).limit(pageSize + 1).lean()
    const items = results.slice(0, pageSize)
    res.json(paginated ? { items, hasMore: results.length > pageSize, emailNotificationsEnabled: Boolean(reservationSmtp) } : items)
  } catch {
    res.status(500).json({ error: 'Failed to fetch reservations' })
  }
})

app.patch('/api/reservations/:id', protectMutation, async (req, res) => {
  const { id } = req.params
  const { status } = req.body || {}
  if (!/^[a-f0-9]{24}$/i.test(id) || !reservationStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid reservation or status' })
  }
  try {
    const update = { $set: { status } }
    if (reservationSmtp && status !== 'pending') {
      update.$push = { notificationQueue: reservationEmailJob(status) }
    }
    const changed = await Reservation.findOneAndUpdate({ _id: id, status: { $ne: status } }, update, {
      new: true, runValidators: true
    }).lean()
    const reservation = changed || await Reservation.findById(id).lean()
    if (!reservation) return res.status(404).json({ error: 'Reservation not found' })
    res.json(reservation)
  } catch {
    res.status(500).json({ error: 'Failed to update reservation' })
  }
})


// ── 1. MENU APIs (MongoDB with Instant Fallback & Deduplication) ──
app.get('/api/menu', async (req, res) => {
  if (!isDbConnected()) return res.status(503).json({ error: 'Content temporarily unavailable' })
  try {
    let categories = []
    let config = {
      chefRecommendationsTitle: "CHEF RECOMMENDATIONS",
      chefRecommendationsSubtitle: "Signature Highlights"
    }
    
    if (isDbConnected()) {
      const catContent = await Content.findOne({ key: 'menu-categories' }).lean()
      if (catContent && catContent.data && catContent.data.categories) {
        categories = catContent.data.categories
      }

      const confContent = await Content.findOne({ key: 'menu-config' }).lean()
      if (confContent && confContent.data) {
        config = { ...config, ...confContent.data }
      }

      const dbItems = await MenuItem.find().sort({ createdAt: -1 }).lean()
      if (dbItems && dbItems.length > 0) {
        const seenNames = new Set()
        const seenIds = new Set()
        const uniqueItems = []
        for (const item of dbItems) {
          const nameKey = (item.name || '').trim().toLowerCase()
          if (!nameKey || seenNames.has(nameKey) || seenIds.has(item.id)) continue
          seenNames.add(nameKey)
          seenIds.add(item.id)
          uniqueItems.push(item)
        }
        return res.json({ categories, items: uniqueItems, config })
      }
    }

    res.json({ categories, items: [], config })
  } catch (err) {
    console.error('Menu fetch error:', err)
    res.status(500).json({ error: 'Failed to retrieve menu' })
  }
})

app.put('/api/menu', async (req, res) => {
  const { items } = req.body
  if (!Array.isArray(items)) {
    return res.status(400).json({ error: 'items must be an array' })
  }

  try {
    await replaceCollection(MenuItem, items)
    res.json({ success: true, count: items.length })
  } catch (err) {
    console.error('Menu bulk replace error:', err)
    res.status(500).json({ error: 'Failed to update menu' })
  }
})

app.post('/api/menu/item', async (req, res) => {
  const newItemData = {
    id: req.body.id || `dish-${Date.now()}`,
    name: req.body.name,
    category: req.body.category || 'Lunch',
    price: Number(req.body.price) || 0,
    desc: req.body.desc || '',
    image: req.body.image || '',
    tags: req.body.tags || [],
    special: Boolean(req.body.special),
    nonVeg: Boolean(req.body.nonVeg),
    pairing: req.body.pairing || '',
    profile: req.body.profile || { earthy: 50, smoky: 40, sweet: 20, spicy: 10 }
  }

  try {
    const created = await MenuItem.create(newItemData)
    return res.status(201).json({ success: true, item: created })
  } catch (err) {
    console.error('Menu item create error:', err)
    res.status(500).json({ error: 'Failed to save dish' })
  }
})

app.put('/api/menu/item/:id', async (req, res) => {
  const id = req.params.id

  try {
    const updated = await MenuItem.findOneAndUpdate({ id }, req.body, { new: true })
    if (!updated) {
      return res.status(404).json({ error: 'Dish not found' })
    }
    return res.json({ success: true, item: updated })
  } catch (err) {
    console.error('Menu item update error:', err)
    res.status(500).json({ error: 'Failed to update dish' })
  }
})

app.delete('/api/menu/item/:id', async (req, res) => {
  const id = req.params.id

  try {
    const result = await MenuItem.deleteOne({ id })
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Dish not found' })
    }
    res.json({ success: true, message: `Dish ${id} deleted` })
  } catch (err) {
    console.error('Menu item delete error:', err)
    res.status(500).json({ error: 'Failed to delete dish' })
  }
})

app.get('/api/bento', async (req, res) => {
  if (!isDbConnected()) return res.status(503).json({ error: 'Content temporarily unavailable' })
  try {
    if (isDbConnected()) {
      const slots = await BentoSlot.find().sort({ slot: 1 }).lean()
      if (slots && slots.length > 0) {
        return res.json(slots)
      }
    }
    res.json([])
  } catch (err) {
    console.error('Bento fetch error:', err)
    res.status(500).json({ error: 'Failed to retrieve Bento slots' })
  }
})

app.put('/api/bento', async (req, res) => {
  if (!Array.isArray(req.body)) {
    return res.status(400).json({ error: 'Bento data must be an array' })
  }

  try {
    await replaceCollection(BentoSlot, req.body)
    res.json({ success: true, data: req.body })
  } catch (err) {
    console.error('Bento replace error:', err)
    res.status(500).json({ error: 'Failed to update Bento grid' })
  }
})

app.put('/api/bento/slot/:index', async (req, res) => {
  const index = parseInt(req.params.index, 10)
  const slotNumber = index + 1

  try {
    const updated = await BentoSlot.findOneAndUpdate(
      { slot: slotNumber },
      req.body,
      { new: true, upsert: true }
    )
    return res.json({ success: true, slot: updated })
  } catch (err) {
    console.error('Bento slot update error:', err)
    res.status(500).json({ error: 'Failed to update Bento slot' })
  }
})

app.post('/api/bento/reset', async (req, res) => {
  try {
    const items = await resetBentoDefaults()
    res.json({ success: true, count: items.length })
  } catch (err) {
    console.error('Bento reset error:', err)
    res.status(500).json({ error: 'Failed to reset Bento grid' })
  }
})

app.get('/api/gallery', async (req, res) => {
  if (!isDbConnected()) return res.status(503).json({ error: 'Content temporarily unavailable' })
  try {
    let categories = []
    
    if (isDbConnected()) {
      const content = await Content.findOne({ key: 'gallery-categories' }).lean()
      if (content && content.data && content.data.categories) {
        categories = content.data.categories
      }

      const items = await GalleryItem.find().lean()
      if (items && items.length > 0) {
        return res.json({ categories, items })
      }
    }

    res.json({ categories, items: [] })
  } catch (err) {
    console.error('Gallery fetch error:', err)
    res.status(500).json({ error: 'Failed to retrieve gallery' })
  }
})

app.put('/api/gallery', async (req, res) => {
  const { items } = req.body
  if (!Array.isArray(items)) {
    return res.status(400).json({ error: 'items must be an array' })
  }

  try {
    await replaceCollection(GalleryItem, items)
    res.json({ success: true, count: items.length })
  } catch (err) {
    console.error('Gallery replace error:', err)
    res.status(500).json({ error: 'Failed to update gallery in MongoDB' })
  }
})

app.post('/api/gallery/item', async (req, res) => {
  const newItemData = {
    id: req.body.id || `gallery-${Date.now()}`,
    src: req.body.src || req.body.image || '/assets/Tanha Ambiance/Ambiance-1.webp',
    alt: req.body.alt || req.body.title || 'Tanah Moment',
    category: req.body.category || 'Ambience',
    caption: req.body.caption || ''
  }
  if (req.body.span) newItemData.span = req.body.span

  try {
    const created = await GalleryItem.create(newItemData)
    return res.status(201).json({ success: true, item: created })
  } catch (err) {
    console.error('Gallery item create error:', err)
    res.status(500).json({ error: 'Failed to create gallery photo' })
  }
})

app.put('/api/gallery/item/:id', async (req, res) => {
  const id = req.params.id

  try {
    const updated = await GalleryItem.findOneAndUpdate({ id }, req.body, { new: true })
    if (!updated) {
      return res.status(404).json({ error: 'Gallery photo not found' })
    }
    return res.json({ success: true, item: updated })
  } catch (err) {
    console.error('Gallery item update error:', err)
    res.status(500).json({ error: 'Failed to update gallery photo' })
  }
})

app.delete('/api/gallery/item/:id', async (req, res) => {
  const id = req.params.id

  try {
    const result = await GalleryItem.deleteOne({ id })
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Gallery photo not found' })
    }
    res.json({ success: true, message: `Gallery item ${id} deleted` })
  } catch (err) {
    console.error('Gallery item delete error:', err)
    res.status(500).json({ error: 'Failed to delete gallery photo' })
  }
})

app.post('/api/gallery/reset', async (req, res) => {
  try {
    const gallery = await resetGalleryDefaults()
    res.json({ success: true, count: gallery.items.length })
  } catch (err) {
    console.error('Gallery reset error:', err)
    res.status(500).json({ error: 'Failed to reset gallery' })
  }
})

// ── 4. FILE UPLOADS & CLOUD STORAGE API ──
app.get('/api/storage/status', (req, res) => {
  res.json({
    engine: gcsBucket ? 'gcs' : 'disabled',
    connected: Boolean(gcsBucket),
    uploadsEnabled: Boolean(gcsBucket),
    bucket: gcsBucketName || null,
    provider: gcsBucket ? 'Google Cloud Storage' : 'Uploads unavailable (configure Google Cloud Storage)'
  })
})

app.post('/api/upload', requireAdmin, upload.single('photo'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file uploaded' })
  }

  const filename = req.file.filename
  const localFilePath = path.join(UPLOADS_DIR, filename)

  if (!gcsBucket) {
    // Delete local temp file immediately
    try { if (fs.existsSync(localFilePath)) fs.unlinkSync(localFilePath); } catch { /* Temporary file cleanup is best effort. */ }
    return res.status(500).json({
      error: 'Google Cloud Storage is not configured. Local disk storage is disabled per policy.'
    })
  }

  try {
    const destination = `uploads/${filename}`
    await gcsBucket.upload(localFilePath, {
      destination,
      metadata: {
        contentType: req.file.mimetype,
        cacheControl: 'public, max-age=31536000, immutable'
      }
    })

    // Immediately clean up local temp file
    try { if (fs.existsSync(localFilePath)) fs.unlinkSync(localFilePath); } catch { /* Temporary file cleanup is best effort. */ }

    const publicPrefix = process.env.GCP_PUBLIC_URL_PREFIX || `https://storage.googleapis.com/${gcsBucketName}`
    const gcsUrl = `${publicPrefix.replace(/\/$/, '')}/${destination}`

    return res.status(201).json({
      success: true,
      url: gcsUrl,
      filename,
      originalName: req.file.originalname,
      size: req.file.size,
      storage: 'gcs'
    })
  } catch (gcsErr) {
    console.error('❌ GCS upload failed:', gcsErr.message)
    try { if (fs.existsSync(localFilePath)) fs.unlinkSync(localFilePath); } catch { /* Temporary file cleanup is best effort. */ }
    return res.status(500).json({
      error: `Failed to upload to Google Cloud Storage (${gcsBucketName}): ${gcsErr.message}`
    })
  }
})

app.get('/api/uploads', requireAdmin, async (req, res) => {
  try {
    const list = []
    const seen = new Set()

    // 1. Retrieve uploaded items from Google Cloud Storage
    if (gcsBucket) {
      try {
        const [files] = await gcsBucket.getFiles({ prefix: 'uploads/' })
        const publicPrefix = process.env.GCP_PUBLIC_URL_PREFIX || `https://storage.googleapis.com/${gcsBucketName}`

        for (const file of files) {
          const filename = path.basename(file.name)
          if (!filename || filename === 'uploads' || !filename.match(/\.(jpg|jpeg|png|webp|gif|svg)$/i)) continue
          const url = `${publicPrefix.replace(/\/$/, '')}/${file.name}`
          seen.add(filename)
          list.push({
            filename,
            url,
            createdAt: file.metadata.timeCreated || new Date(),
            size: Number(file.metadata.size) || 0,
            storage: 'gcs'
          })
        }
      } catch (err) {
        console.warn('Could not list GCS files:', err.message)
      }
    }

    // 2. Combine with local disk uploads
    if (fs.existsSync(UPLOADS_DIR)) {
      const localFiles = fs.readdirSync(UPLOADS_DIR)
      for (const filename of localFiles) {
        if (filename.startsWith('.') || seen.has(filename) || !filename.match(/\.(jpg|jpeg|png|webp|gif|svg)$/i)) continue
        const stats = fs.statSync(path.join(UPLOADS_DIR, filename))
        list.push({
          filename,
          url: `/uploads/${filename}`,
          createdAt: stats.birthtime,
          size: stats.size,
          storage: 'local'
        })
      }
    }

    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    res.json(list)
  } catch {
    res.status(500).json({ error: 'Could not read uploads catalog' })
  }
})

// ── SERVE FRONTEND (PRODUCTION) ──
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char])

async function renderMenuFallback() {
  if (!isDbConnected()) return { summary: '', schema: '' }
  const items = await MenuItem.find({}, 'name category price desc').sort({ category: 1, name: 1 }).lean()
  const byCategory = new Map()
  const seen = new Set()
  for (const item of items) {
    const key = (item.name || '').trim().toLowerCase()
    if (!key || seen.has(key)) continue
    seen.add(key)
    if (!byCategory.has(item.category)) byCategory.set(item.category, [])
    byCategory.get(item.category).push(item)
  }
  const sections = [...byCategory]
  const summary = sections.map(([category, dishes]) => `<section>
      <h2>${escapeHtml(category)}</h2>
      <ul>${dishes.map((d) => `<li>${escapeHtml(d.name)}${d.price ? ` — ₹${escapeHtml(d.price)}` : ''}</li>`).join('')}</ul>
    </section>`).join('\n    ')

  const menuSchema = {
    '@context': 'https://schema.org',
    '@type': 'Menu',
    name: 'Tanah Kitchen & Bar food menu',
    url: SITE_ORIGIN + '/menu',
    inLanguage: 'en',
    hasMenuSection: sections.map(([category, dishes]) => ({
      '@type': 'MenuSection',
      name: category,
      hasMenuItem: dishes.map((d) => ({
        '@type': 'MenuItem',
        name: d.name,
        ...(d.desc ? { description: d.desc } : {}),
        ...(d.price ? { offers: { '@type': 'Offer', price: d.price, priceCurrency: 'INR' } } : {})
      }))
    }))
  }
  const schema = sections.length
    ? `<script type="application/ld+json">${JSON.stringify(menuSchema).replaceAll('<', '\\u003c')}</script>`
    : ''
  return { summary, schema }
}

if (fs.existsSync(DIST_DIR)) {
  app.use(websiteRoutes(DIST_DIR, STATIC_CACHE_OPTS, { renderMenuFallback }))
}

// Connect to MongoDB and start server
connectDB().then(() => {
  startBackupSchedule()
  startReservationEmailWorker(Reservation, reservationSmtp, isDbConnected)
  app.listen(PORT, () => {
    console.log(`✨ Tanah Kitchen & Bar Server running on http://localhost:${PORT}`)
    console.log(`📁 Serving static assets from ${DIST_DIR}`)
    console.log(`📸 Uploads directory ready at ${UPLOADS_DIR}`)
  })
})

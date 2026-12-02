# Tanah Kitchen & Bar

Full-stack restaurant website and content studio for Tanah Kitchen & Bar in Gachibowli, Hyderabad.

## Stack

- React 19, Vite 8, React Router, Tailwind CSS 4, and Framer Motion
- Express 5 API
- MongoDB with Mongoose
- JWT admin authentication
- Google Cloud Storage for media uploads and optional weekly database backups

## Local development

Requirements: Node.js 22+ and MongoDB. Bulk content replacements and resets require a MongoDB replica set or sharded cluster so edits can commit atomically. A standalone local MongoDB instance supports browsing and individual edits.

```bash
npm ci
cp .env.example .env
npm run server
```

In a second terminal:

```bash
npm run dev
```

The frontend runs at `http://localhost:5173` and proxies `/api` and `/uploads` to the API at `http://localhost:5000`.

At minimum, configure these values in `.env`:

```dotenv
MONGODB_URI=mongodb://localhost:27017/tanah_kitchen
ADMIN_PASSWORD=replace-with-a-secure-password
JWT_SECRET=replace-with-at-least-32-random-characters
```

Media uploads are disabled until the GCS variables documented in `.env.example` are configured. Bundled assets continue to work without GCS.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run server` | Start the Express API |
| `npm run build` | Create the production frontend bundle |
| `npm run lint` | Run ESLint |
| `npm run import:seed` | Import missing seed records |
| `npm run backup` | Run a database backup |
| `npm run restore` | Restore a database backup |
| `npm run docker:up` | Build and start the Docker deployment |

## Application structure

- `src/pages` — route-level React pages
- `src/components` — shared presentation components
- `src/context/MenuContext.jsx` — menu, bento, and gallery API state
- `src/context/SiteContentContext.jsx` — public CMS contact and booking configuration
- `server/index.js` — API routes, authentication, uploads, and production SPA server
- `server/models` — Mongoose schemas
- `server/data` — default menu, bento, and gallery seeds
- `server/lib/seed.js` — idempotent seeding and reset helpers

The public menu, bento grid, and gallery are read from MongoDB. On first connection, empty collections are populated from `server/data`. Admin mutations require both a valid JWT and an active database connection.

## Admin studio

Open `/admin` and sign in with the configured admin credentials. The studio manages:

- menu dishes and categories
- homepage bento slots
- gallery images and categories
- reservations
- public contact details and booking time slots
- uploaded GCS media

## Deployment

The Docker image builds the frontend and serves both the SPA and API from Express on port 5000.

The included Vercel configuration supports a split deployment: Vercel hosts the frontend and proxies `/api/*` to the Railway backend configured in `vercel.json`.

## Corporate packages

Edit corporate packages under **Admin Studio → Website Data → Corporate packages**. The website loads saved content from `/api/content/corporate-packages`. The brochure values seed a new database and serve as a fallback if the content API is unavailable. Existing saved content is preserved on startup.

## Data safety

Set `GCS_BACKUP_BUCKET` to enable weekly compressed MongoDB backups. Admin password hashes are intentionally excluded from backups. Review `.env.example` for the backup schedule and storage settings.

## Project references

- [ai-restaurant-claude](https://github.com/zubair-trabzada/ai-restaurant-claude) — reference for future restaurant website work.

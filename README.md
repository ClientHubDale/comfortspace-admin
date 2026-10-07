# comfortspace-admin

Admin panel for the Comfort Space website — manage **Services** and **Projects**.
React 19 · Vite · Tailwind CSS v4 · React Router · lucide-react · sonner

```bash
cp .env.example .env     # VITE_API_URL, VITE_SITE_URL
npm install
npm run dev              # http://localhost:5174
npm run build            # static files in dist/
```

Sign in with `ADMIN_EMAIL` and the password you hashed into the backend `.env`.

## What you can do
- **Dashboard** — counts of new enquiries, services, projects, and ongoing projects.
- **Services** — create, edit, reorder (↑/↓), show/hide, delete. Title, slug, subtitle, summary,
  feature bullets, Font Awesome icon (with live preview) and an image.
- **Projects** — search and filter by category/status; create, edit, reorder, feature (★),
  show/hide, delete. Cover image and a multi-image gallery.

Changes are live on the website as soon as they are saved; hidden items are kept as drafts.
Images upload to Cloudinary through the backend (JPG/PNG/WebP/AVIF/GIF, max 5 MB).

## Environment
| Variable | |
|---|---|
| `VITE_API_URL` | The backend, e.g. `http://localhost:5000/api` |
| `VITE_SITE_URL` | The public website — used to preview images stored as `/assets/...` paths |

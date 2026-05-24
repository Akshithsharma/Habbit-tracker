# Deployment guide — Momentum

Deploy in this order: **MongoDB Atlas → API (Render or Railway) → Frontend (Vercel)**.

Estimated time: **45–90 minutes** (first time).

---

## Step 1 — MongoDB Atlas (database)

1. Go to [mongodb.com/atlas](https://www.mongodb.com/cloud/atlas/register) and create a free account.
2. **Create cluster** → choose **M0 FREE** → pick a region close to your API host.
3. **Database Access** → Add user → username + strong password → role **Atlas admin** (or readWrite on your DB).
4. **Network Access** → Add IP Address:
   - For development: **Add Current IP Address**
   - For production API: **Allow Access from Anywhere** (`0.0.0.0/0`) — required for Render/Railway dynamic IPs on free tier  
     *(Atlas still requires username/password; use strong secrets.)*
5. **Database** → Connect → **Drivers** → copy connection string:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/habit-tracker?retryWrites=true&w=majority
   ```
6. Replace `<password>` with URL-encoded password (`@` → `%40`, etc.).

**Local dev with Atlas:** paste the same URI into `server/.env` as `MONGO_URI`.

---

## Step 2 — Push code to GitHub

```bash
cd habit-tracker
git init
git add .
git commit -m "Initial Momentum app"
git branch -M main
git remote add origin https://github.com/YOUR_USER/habit-tracker.git
git push -u origin main
```

---

## Step 3 — Deploy API (choose one)

### Option A — Render (recommended, uses `render.yaml`)

1. [dashboard.render.com](https://dashboard.render.com) → **New** → **Blueprint**.
2. Connect your GitHub repo.
3. Render detects `render.yaml` → create **momentum-api** web service.
4. Set **manual env vars** in the dashboard:
   | Key | Value |
   |-----|--------|
   | `MONGO_URI` | Atlas connection string from Step 1 |
   | `CLIENT_URL` | `https://YOUR-APP.vercel.app` (update after Step 4) |
5. Deploy → copy public URL, e.g. `https://momentum-api.onrender.com`.
6. Verify: open `https://momentum-api.onrender.com/api/health` → `{"status":"ok"}`.

**Note:** Free tier sleeps after ~15 min idle; first request may take 30–60s.

### Option B — Railway

1. [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub**.
2. Select repo → set **Root Directory** to `server`.
3. **Variables** tab — add from `server/.env.production.example`:
   - `NODE_ENV=production`
   - `MONGO_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL`
4. Generate secrets:
   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   Run twice for access + refresh secrets.
5. **Settings** → generate domain → copy URL.

---

## Step 4 — Deploy frontend (Vercel)

1. [vercel.com](https://vercel.com) → **Add New Project** → import GitHub repo.
2. **Root Directory:** `client`
3. **Framework Preset:** Vite
4. **Environment Variables:**

   | Name | Value |
   |------|--------|
   | `VITE_API_URL` | `https://momentum-api.onrender.com` (your API URL, no trailing slash) |

5. Deploy → copy URL, e.g. `https://habit-tracker.vercel.app`.

---

## Step 5 — Link frontend ↔ backend

1. **Render/Railway** → set `CLIENT_URL` to your exact Vercel URL:
   ```
   https://habit-tracker.vercel.app
   ```
2. Redeploy API (env change triggers restart).
3. **Vercel** → redeploy if you changed `VITE_API_URL`.

---

## Step 6 — Smoke test

1. Open Vercel URL → **Register** a new account.
2. Add a habit → check in on **Today**.
3. If login fails:
   - Browser DevTools → **Network** → failed request → check CORS / 401.
   - Confirm `CLIENT_URL` matches Vercel URL exactly (no trailing slash).
   - Confirm `VITE_API_URL` points to API (HTTPS).
   - Cookies require **HTTPS on both** domains in production.

---

## Environment checklist

### API (Render / Railway)

```
NODE_ENV=production
MONGO_URI=mongodb+srv://...
JWT_ACCESS_SECRET=<64-char-hex>
JWT_REFRESH_SECRET=<64-char-hex>
CLIENT_URL=https://your-app.vercel.app
```

### Frontend (Vercel)

```
VITE_API_URL=https://your-api.onrender.com
```

---

## Custom domain (optional)

- **Vercel:** Project → Domains → add `app.yourdomain.com`
- **API:** Render/Railway custom domain → update `CLIENT_URL` and `VITE_API_URL`

---

## What is NOT in this deploy

- Email reminders — add after retention metrics (see README).
- Google OAuth — add when users request it.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| CORS error | `CLIENT_URL` must exactly match browser origin |
| Cookies not set | Both sites must use HTTPS; `sameSite: none` + `secure` in prod |
| MongoDB timeout | Atlas Network Access allows `0.0.0.0/0`; check URI password encoding |
| 502 on Render | Check logs; verify `MONGO_URI` and JWT secrets set |
| API slow first load | Render free tier cold start — upgrade or use Railway |

# Vercel Deployment Guide (Personal Tracker / My Diary)

Ye guide is project ke liye hai: **Next.js 15 (App Router) + PostgreSQL/Neon + JWT login**.

## 0) Pehle Backup (IMPORTANT)

Live karne se pehle backup zaroor lo:

1. **App data backup (JSON)**
   - App run karo aur login karo.
   - **Settings** page par jao.
   - **Download Backup** button click karo.
   - Ye `tasks, diary, notes, stories, jobs, money` ka JSON download karega.

2. **Code backup**
   - Poore project folder ka ZIP bana lo (Desktop/Google Drive/External drive me).
   - GitHub par push karna bhi code backup hai.

3. **Database backup**
   - `schema.sql` file safe rakho (repo me already hai).
   - Neon/Postgres dashboard me snapshot/backup option ho to enable/use karo.

4. **Secrets backup (.env)**
   - `.env.local` ki values secure jagah save karo (password manager / secure note):
     - `DATABASE_URL`
     - `APP_PASSWORD`
     - `JWT_SECRET`
   - **`.env.local` GitHub par kabhi upload mat karo.** (`.gitignore` me already `.env*` ignored hai)

---

## 1) Project Ready Check (Local)

Project folder: `Personal-tracker`

PowerShell/terminal me ye commands run karo:

```bash
npm install
npm run build
```

- Agar build pass ho jaye to deploy ke liye ready hai.
- Optional local test:
  ```bash
  npm run dev
  ```
  Browser: `http://localhost:3000`

---

## 2) GitHub par Code Push

Vercel ke liye GitHub repo best hai.

1. GitHub par **new private repository** banao (recommended).
2. Project folder me terminal open karo.
3. Commands:

```bash
git add .
git commit -m "Prepare for Vercel deploy"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
git push -u origin main
```

### Notes
- Agar remote pehle se added hai:
  ```bash
  git remote -v
  git push
  ```
- Push ke baad GitHub par check karo ki `.env.local` upload nahi hua.

---

## 3) Database (Neon/PostgreSQL) Setup

Aap already Neon use kar rahe ho to same DB bhi use kar sakte ho, but production ke liye strong secrets use karo.

1. Neon dashboard me project/database open karo.
2. SQL Editor me `schema.sql` run karo (tables create ho jayengi).
3. Connection string copy karo (ye `DATABASE_URL` banega).

### Required tables (schema.sql me hain)
- `settings`
- `tasks`
- `diary_entries`
- `stories`
- `story_chapters`
- `notes`
- `job_applications`
- `transactions`

---

## 4) Vercel par Deploy (Step-by-Step)

1. https://vercel.com par login karo (GitHub login recommended).
2. **Add New...** -> **Project**.
3. Apni GitHub repo select karo (`Personal-tracker`).
4. Framework auto-detect hoga: **Next.js**.
5. Build settings (usually auto):
   - Build Command: `npm run build`
   - Install Command: `npm install`
   - Output: default (Next.js)
6. **Environment Variables** add karo (Production me zaroor):

| Name | Value | Notes |
|---|---|---|
| `DATABASE_URL` | Neon/Postgres connection string | `.env.local` wala format |
| `APP_PASSWORD` | Apna login password | Strong password rakho |
| `JWT_SECRET` | Long random secret (16+ chars) | Random 32-64 chars best |

7. **Deploy** button click karo.
8. Build success hone ke baad Vercel URL milega (e.g. `https://your-app.vercel.app`).

---

## 5) Deploy ke Baad Testing (Must)

1. Live URL open karo.
2. `/login` par `APP_PASSWORD` se login test karo.
3. Har section me ek test entry karo:
   - Task add/edit/delete
   - Diary entry save
   - Note create
   - Money transaction add
   - Job application add
4. Page refresh karke check karo data DB me save hua ya nahi.
5. Settings -> **Download Backup** test karo.
6. Mobile view aur desktop view dono check karo.

---

## 6) Future Updates Kaise Deploy Honge

Jab bhi code change karo:

```bash
git add .
git commit -m "Your update message"
git push
```

- GitHub push ke baad Vercel auto deploy kar dega (agar repo connected hai).

---

## 7) Backup / Rollback Strategy (Live ke baad)

1. **Code backup**: GitHub repo (har push ke saath)
2. **Data backup**: App Settings se regular JSON backup download
3. **DB backup**: Neon/Postgres snapshots/backups
4. **Env backup**: Vercel env vars + local secure note
5. **Rollback**: Vercel Dashboard -> Deployments -> previous working deployment -> Redeploy/Promote

---

## 8) Common Problems & Fix

### Build fail
- Local me `npm run build` chala kar error dekho.
- Missing package ho to install karo aur push karo.

### Login kaam nahi kar raha
- Vercel env me `APP_PASSWORD` aur `JWT_SECRET` set hain?
- Env add/update ke baad **Redeploy** karo.

### Data save/load nahi ho raha
- `DATABASE_URL` correct hai?
- Neon DB active hai?
- `schema.sql` run hua hai?

### Unauthorized / redirect issue
- Sahi password use karo.
- `JWT_SECRET` missing/changed ho to login session issue ho sakta hai (dobara login karo).

### Env var change ka effect nahi aa raha
- Vercel me env save karne ke baad redeploy zaroor karo.

---

## Quick Checklist

- [ ] Local `npm run build` pass
- [ ] `.env.local` GitHub par nahi gaya
- [ ] GitHub private repo par code push
- [ ] Neon DB me `schema.sql` run
- [ ] Vercel env vars set (`DATABASE_URL`, `APP_PASSWORD`, `JWT_SECRET`)
- [ ] Deploy success
- [ ] Login + CRUD + Backup test pass

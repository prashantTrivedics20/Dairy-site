# 🥛 Doodhwala Hisaab

Chhote milk vendors ke liye ek simple hisaab app.

## Project Structure

```
Dairy-site/
├── frontend/   ← React 18 + Vite + TypeScript + Tailwind CSS
└── backend/    ← Node.js + Express + TypeScript (future APIs)
```

---

## 1. Supabase Setup (pehle yeh karo)

1. [supabase.com](https://supabase.com) pe naya project banao
2. **SQL Editor → New Query** mein jaao
3. `frontend/supabase/schema.sql` ka saara content paste karo aur **Run** karo
4. **Project Settings → API** se copy karo:
   - `Project URL` → `VITE_SUPABASE_URL`
   - `anon public` key → `VITE_SUPABASE_ANON_KEY`

---

## 2. Frontend Locally Chalao

```bash
cd frontend

# .env file banao
copy .env.example .env
# .env mein apni Supabase URL aur key bharo

# Dependencies install karo
npm install

# Dev server start karo
npm run dev
```

App khulega: **http://localhost:5173**

---

## 3. Backend Locally Chalao

```bash
cd backend

# .env file banao
copy .env.example .env
# .env mein Supabase service role key bharo

# Dependencies install karo
npm install

# Dev server start karo
npm run dev
```

Backend: **http://localhost:3001/health**

---

## 4. Frontend Build Check (TypeScript errors)

```bash
cd frontend
npm run build
```

---

## 5. Netlify pe Deploy Karo

1. GitHub pe `frontend/` folder push karo (ya poora repo)
2. Netlify mein **New Site from Git** karo
3. Build settings:
   - **Base directory:** `frontend`
   - **Build command:** `npm run build`
   - **Publish directory:** `frontend/dist`
4. **Environment Variables** mein add karo:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy!

---

## App Features

| Feature | Details |
|---------|---------|
| Login / Signup | Supabase Auth (email + password) |
| Grahak | List, Add, Edit, Delete customers |
| Aaj | Daily delivery tracking with Diya / Chhutti |
| Setting | Dairy name + Logout |

---

## Tech Stack

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS v4, React Router, Supabase JS
- **Backend:** Node.js, Express, TypeScript
- **Database:** Supabase (PostgreSQL + RLS)
- **Deploy:** Netlify (frontend)

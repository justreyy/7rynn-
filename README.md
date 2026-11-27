# 7rynn
1. Buat project di supabase.com → SQL Editor → jalankan `supabase/schema.sql`.
2. Authentication → Users → Add user (email + password admin). Matikan "Allow new users to sign up" di Auth settings.
3. Salin `.env.example` ke `.env.local`, isi URL & anon key (Project Settings → API).
4. `npm install && npm run dev`. Admin: `/admin`.
5. Deploy: push ke GitHub → import di Vercel → isi 3 env var yang sama.

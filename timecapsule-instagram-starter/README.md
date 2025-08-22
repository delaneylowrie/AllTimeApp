# Time-Capsule Instagram — Starter

Minimal Next.js 14 + Supabase starter to group photos by year and create public albums.

## Quick Start

1) Create a Supabase project.  
2) Run the SQL in `supabase/seed.sql` (SQL Editor).  
3) Create a Storage bucket named `photos` (public = false).  
4) Copy `.env.example` → `.env.local` and fill in Supabase URL + keys.  
5) `npm install`  
6) `npm run dev`  
7) Sign up, upload photos, create public albums.

## Features
- Auth (email/OAuth via Supabase) — handled by `@supabase/auth-helpers-nextjs`
- Upload photos → EXIF date → auto Year foldering
- Create albums & toggle public/private
- Public album page at `/p/[slug]` (shareable link)
- Very small UI to keep it simple (no Tailwind)

> This is an MVP skeleton you can expand (thumbnails, dedupe, ZIP imports).

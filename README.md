# 🏆 Open Data Hackathon Platform

A modern, mobile-first hackathon management platform built with **Next.js 16** and **Supabase**. Designed with a sleek "Cyber-Corporate" aesthetic for managing participants, teams, feedback, and real-time mission countdowns.

## ✨ Features

- **Admin Dashboard** — Manage participants, teams, drive links, and platform settings from a single hub.
- **Participant Management** — Add participants manually with profile image uploads (stored in Supabase Storage).
- **Team Pages** — Dedicated pages for each team with responsive member cards and profile images.
- **Feedback System** — Detailed post-event feedback questionnaire with admin review panel.
- **Mission Countdown** — Database-powered countdown timer configurable from the admin dashboard.
- **Secure Admin Access** — Server-side password authentication (no client-side secrets).

## 🛠 Tech Stack

| Layer      | Technology              |
|------------|-------------------------|
| Framework  | Next.js 16 (App Router) |
| Database   | Supabase (PostgreSQL)   |
| Storage    | Supabase Storage        |
| Styling    | Tailwind CSS            |
| Fonts      | Inter, JetBrains Mono, Tajawal |

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd open-data-hackathon
npm install
```

### 2. Configure Environment

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 3. Setup Database

Run the contents of `supabase_schema.sql` in your Supabase **SQL Editor** to create all tables, enums, and initial data.

### 4. Setup Storage

1. Go to **Storage** in your Supabase dashboard.
2. Create a **Public** bucket named `participants`.
3. The RLS policies in the schema file will handle access control.

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
src/
├── app/
│   ├── page.js                    # Homepage with countdown & sponsors
│   ├── layout.js                  # Root layout with fonts
│   ├── globals.css                # Design system & theme
│   ├── eic-admin-hub-2026/        # Admin Dashboard
│   ├── team/[id]/                 # Dynamic team pages
│   ├── feedback/                  # Feedback form
│   └── actions/                   # Server Actions (auth)
├── components/
│   └── Footer.js
├── lib/
│   ├── supabase.js                # Supabase client
│   └── email.js                   # Email template utilities
```

## 🔐 Admin Access

Navigate to `/eic-admin-hub-2026` to access the admin dashboard. The password is stored securely in the `admin_auth` database table.

## 📄 License

This project was built for the **Open Data Hackathon** organized by the EIC Club.

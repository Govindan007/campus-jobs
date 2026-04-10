# 🎓 CampusJobs — ASIET

**The internal campus job marketplace for Adi Shankara Institute of Engineering and Technology.**

> Connecting students who need pocket money with staff who need helping hands — all within the safety of your own campus.

---

## 🧩 The Problem

College students often need extra income — whether it's for daily expenses, books, or just financial independence. But finding reliable part-time work is hard, especially when you're juggling a full class schedule. Traditional job boards are designed for full-time roles in the outside world, leaving a massive gap in the **campus micro-job** space.

Meanwhile, inside every college, there's an ocean of small tasks that go unfilled:

- **Professors** need help organizing documents, grading papers, or preparing presentations.
- **Lab staff** need volunteers to maintain equipment, set up experiments, or manage inventory.
- **Office workers** need assistance with data entry, filing, event logistics, and administrative tasks.
- **Event organizers** need volunteers for cultural fests, tech events, workshops, and seminars.
- **Researchers** need assistants for data collection, literature reviews, or lab work.

These tasks are too small for formal hiring, but too important to ignore. The people who need help and the students who want to work are walking the same hallways — they just don't have a way to find each other.

**CampusJobs solves this by creating a trusted, internal marketplace exclusively for the ASIET campus community.**

---

## 💡 The Solution

CampusJobs is a web platform where:

1. **Staff & Faculty (Hosts)** can post micro-jobs describing the work, pay, duration, location, and number of students needed.
2. **Students** can browse, search, filter, and apply to these jobs with a single click.
3. **Hosts review applicants** from their dashboard and accept or reject them.
4. **Everything stays internal** — only users with an `@adishankara.ac.in` college email can register, ensuring trust and accountability.

No external agencies. No strangers. Just your campus community helping each other.

---

## ✨ Key Features

### 🔐 Authentication & Security
- **College email only** — Registration restricted to `@adishankara.ac.in` domain
- **Role-based access** — Students and Hosts have completely separate dashboards and permissions
- **Row Level Security (RLS)** — Database-level policies ensure users can only access their own data
- **Middleware protection** — Server-side route guards prevent unauthorized access

### 👨‍🎓 For Students
- **Dashboard** — Overview of open jobs, application statuses, and notifications at a glance
- **Browse & Search** — Find jobs with full-text search, category filters, and pay type filters
- **Job Categories** — Document Work, Lab Maintenance, Event Volunteer, Tutoring, Office Work, Research Assistant, and more
- **One-click Apply** — Apply to jobs with an optional message explaining your interest
- **Application Tracking** — Real-time status updates (Pending → Accepted / Rejected)
- **Profile Management** — Maintain your profile with department, phone, and bio

### 👨‍🏫 For Staff & Faculty (Hosts)
- **Post Jobs in Minutes** — Intuitive form with category selection, pay configuration, slot count, deadline, and location
- **Flexible Pay Options** — Fixed pay, hourly rate, or volunteer (no pay)
- **Applicant Management** — View all applicants with their profile details, department, email, phone, and application message
- **Accept / Reject** — One-click applicant decisions with automatic student notifications
- **Job Status Control** — Mark jobs as Open, In Progress, Completed, or Closed
- **Slot Tracking** — Visual progress bar showing filled vs. available slots

### 🔔 Notifications
- **Automatic alerts** when a student applies to your job (for hosts)
- **Automatic alerts** when your application is accepted or rejected (for students)
- **Unread badge** on the navigation bar

### 🎨 Design
- **Dark-first premium UI** with glassmorphism, gradients, and micro-animations
- **Fully responsive** — Works on desktop, tablet, and mobile
- **Collapsible sidebar** navigation for dashboard pages
- **Smooth transitions** and hover effects throughout

---

## 🏗️ Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router) | Server components, file-based routing, middleware |
| **Language** | [TypeScript](https://www.typescriptlang.org/) | Type safety across the entire codebase |
| **Styling** | [Tailwind CSS 4](https://tailwindcss.com/) | Utility-first CSS for rapid, consistent styling |
| **Database** | [Supabase](https://supabase.com/) (PostgreSQL) | Auth, real-time DB, RLS policies, auto-generated APIs |
| **Icons** | [Lucide React](https://lucide.dev/) | Beautiful, consistent icon library |
| **Package Manager** | [pnpm](https://pnpm.io/) | Fast, disk-efficient package management |

---

## 📦 Database Schema

Four core tables power the entire platform:

```
profiles          jobs                applications        notifications
┌──────────┐      ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│ id (PK)  │◄────│ host_id (FK) │    │ job_id (FK)  │───►│ user_id (FK) │
│ email    │      │ title        │◄───│ student_id   │    │ title        │
│ full_name│      │ description  │    │ message      │    │ message      │
│ role     │      │ category     │    │ status       │    │ type         │
│ department│     │ pay_amount   │    │ created_at   │    │ read         │
│ phone    │      │ pay_type     │    └──────────────┘    │ created_at   │
│ bio      │      │ duration     │                        └──────────────┘
└──────────┘      │ location     │
                  │ slots        │
                  │ status       │
                  │ deadline     │
                  └──────────────┘
```

- **profiles** — User data (extends Supabase Auth), auto-created on signup via database trigger
- **jobs** — Job postings with category, pay, slots, deadline, and status
- **applications** — Student applications with message and status tracking (unique per student-job pair)
- **notifications** — In-app notifications with read/unread state

All tables have **Row Level Security (RLS)** policies to ensure data privacy at the database level.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) 18+
- [pnpm](https://pnpm.io/) (`npm install -g pnpm`)
- A [Supabase](https://supabase.com/) project (free tier works)

### 1. Clone & Install

```bash
cd campus-jobs
pnpm install
```

### 2. Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Database Setup

1. Go to your **Supabase Dashboard** → **SQL Editor** → **New Query**
2. Copy the entire contents of `supabase-schema.sql`
3. Paste and click **Run**

This creates all tables, RLS policies, triggers, and indexes.

### 4. Auth Configuration (Development)

For easier testing during development:
- Go to **Supabase Dashboard** → **Authentication** → **Providers** → **Email**
- Toggle OFF **"Confirm email"** to skip email verification

For production, keep email confirmation ON.

### 5. Run the Dev Server

```bash
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

---

## 📁 Project Structure

```
src/
├── app/
│   ├── layout.tsx                     # Root layout (font, auth provider)
│   ├── page.tsx                       # Landing page
│   ├── globals.css                    # Global styles & animations
│   ├── login/page.tsx                 # Login page
│   ├── register/page.tsx              # Registration (role → details)
│   ├── student/
│   │   ├── layout.tsx                 # Student dashboard layout
│   │   ├── dashboard/page.tsx         # Student home
│   │   ├── browse/page.tsx            # Browse & search jobs
│   │   ├── jobs/[id]/page.tsx         # Job detail + apply
│   │   ├── applications/page.tsx      # Track applications
│   │   └── profile/page.tsx           # Edit profile
│   └── host/
│       ├── layout.tsx                 # Host dashboard layout
│       ├── dashboard/page.tsx         # Host home
│       ├── create/page.tsx            # Post new job
│       ├── jobs/page.tsx              # List posted jobs
│       ├── jobs/[id]/page.tsx         # Manage job + applicants
│       └── profile/page.tsx           # Edit profile
├── components/
│   ├── providers/AuthProvider.tsx      # Auth context
│   ├── layout/Navbar.tsx              # Top navigation
│   ├── layout/Sidebar.tsx             # Dashboard sidebar
│   └── ui/                            # Reusable UI components
├── lib/
│   ├── supabase/client.ts             # Browser Supabase client
│   ├── supabase/server.ts             # Server Supabase client
│   ├── types.ts                       # TypeScript interfaces
│   ├── constants.ts                   # App configuration
│   └── utils.ts                       # Helper functions
├── middleware.ts                       # Auth & role-based routing
└── supabase-schema.sql                # Database migration
```

---

## 🔄 User Flow

### Student Journey
```
Register (student) → Browse Jobs → View Job Detail → Apply → Track Status → Get Accepted 🎉
```

### Host Journey
```
Register (host) → Post Job → Receive Applications → Review Applicants → Accept/Reject → Job Complete ✅
```

---

## 🛡️ Security Model

1. **Client-side** — Email domain validation (`@adishankara.ac.in`) on registration and login forms
2. **Middleware** — Next.js middleware checks authentication on every request, redirects unauthenticated users, and enforces role-based routing
3. **Database (RLS)** — Supabase Row Level Security policies ensure:
   - Users can only update their own profiles
   - Hosts can only modify their own jobs
   - Students can only create applications as themselves
   - Hosts can only view/manage applications to their own jobs
   - Users can only see their own notifications

---

## 📋 Job Categories

| Category | Use Case |
|----------|----------|
| 📄 Document Work | Typing, formatting, data entry, filing |
| 🔬 Lab Maintenance | Equipment setup, inventory, cleaning |
| 🎉 Event Volunteer | Cultural fests, workshops, seminars |
| 📚 Tutoring | Teaching sessions, doubt clearing |
| 🏢 Office Work | Admin tasks, reception, coordination |
| 🧪 Research Assistant | Data collection, literature review |
| 💼 Other | Anything that doesn't fit above |

---

## 🤝 Contributing

This is an internal college project. Contributions are welcome from ASIET students and faculty.

---

## 📄 License

This project is for internal use at Adi Shankara Institute of Engineering and Technology. Not intended for public distribution.

---

<p align="center">
  Built with ❤️ for the ASIET campus community
</p>

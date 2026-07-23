# Athena — AI-Powered MCAT Prep Platform

AI-powered MCAT preparation that combines adaptive tutoring with structured accountability. Built on the thesis that **sustained behavioral momentum + precise conceptual feedback** drives student outcomes across all four MCAT sections: C/P, CARS, B/B, and P/S.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, TypeScript) |
| Auth | Clerk (Google login) |
| Database | Supabase (PostgreSQL) — Native Client |
| UI | Tailwind CSS 4 + shadcn/ui |
| Animations | Framer Motion |
| Math Rendering| KaTeX + remark-math |
| AI Agent | Agno (Python/FastAPI) |

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm
- A [Clerk](https://clerk.com) account
- A [Supabase](https://supabase.com) project

### 1. Configure environment

Add your keys to `.env`:

```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/onboarding
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=sb_publishable_...

# Agent service
AGENT_SERVICE_URL=http://localhost:8000

# Email (Resend)
RESEND_API_KEY=re_...
EMAIL_FROM=Athena <noreply@yourdomain.com>
APP_URL=https://yourdomain.com
```

### 2. Setup and run

```bash
# Install dependencies
pnpm install

# Run the development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure & Flow

```
src/
├── app/
│   ├── page.tsx                          # Public landing page
│   ├── layout.tsx                        # Root layout (Clerk + Theme providers)
│   ├── sign-in/                          # Clerk sign-in
│   ├── sign-up/                          # Clerk sign-up
│   ├── api/                              # Next.js API Routes (47+ endpoints)
│   └── (protected)/                      # Auth-gated MCAT Application
│       ├── dashboard/                    # Daily quests, streaks, composite score (472-528)
│       ├── learning/                     # MCAT Core Syllabus (Bio, Chem, Physics, etc.)
│       ├── full-mcat/                    # Full 230-Question Simulated MCAT Exam
│       ├── my-learning/                  # Custom generated topics and subtopics
│       ├── progress/                     # Visual mastery tracking for all 4 sections
│       ├── profile/                      # User tier, stats, and achievements
│       ├── mentor/                       # AI Mentor chat and support
│       ├── review/                       # Mistake tracking and review logic
│       ├── queue/                        # Structured learning queue
│       └── onboarding/                   # Intake process for test date & target score
├── components/                           # UI and feature components
├── lib/                                  # Utilities, DB queries, Supabase client
└── hooks/                                # Custom React hooks
```

## Features

- **MCAT Scoring System:** Real-time progress tracking with accurate MCAT scoring metrics (472-528 composite, 118-132 per section).
- **AI Micro-Lessons:** Interactive whiteboard lessons that adapt to the student's pace and knowledge gaps.
- **Adaptive Quiz Flow:** Intelligent quiz system that steps in as a tutor if the student answers incorrectly twice.
- **Full MCAT Simulation:** Complete timed MCAT practice test simulating the real testing environment.
- **Learning Queue:** Algorithmically structured daily tasks to maintain study momentum until test day.

## Database Access

This project strictly uses the **Supabase JavaScript Client** for all database operations to maintain a lightweight and fast layer. All queries are abstracted in `src/lib/db/queries/`.

## Architecture & Contributing

For a detailed view on our specific data fetching patterns (React Query), hooks, component rules, and AI interaction flows, please refer to our internal developer guide.

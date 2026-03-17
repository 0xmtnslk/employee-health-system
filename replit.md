# Employee Health System

A Next.js 14 application for managing employee health records, built with Prisma ORM and PostgreSQL.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: PostgreSQL via Replit's built-in database
- **ORM**: Prisma 5
- **Styling**: Tailwind CSS
- **Auth**: bcryptjs password hashing
- **Charts**: Recharts

## Project Structure

```
src/
  app/          # Next.js App Router pages and API routes
  components/   # Reusable React components
  lib/          # Utility functions and Prisma client
  types/        # TypeScript type definitions
prisma/
  schema.prisma # Database schema (Users, Employees, Medications)
  seed.mjs      # Database seed script
```

## Running the App

The app runs via the "Start application" workflow on port 5000:
```
npm run dev   # Development: next dev -p 5000 -H 0.0.0.0
npm run start # Production: next start -p 5000 -H 0.0.0.0
```

## Database

Uses Replit's built-in PostgreSQL. Schema is managed via Prisma.

To push schema changes: `npx prisma db push`
To seed the database: `npm run seed`

## Environment Variables

- `DATABASE_URL` - PostgreSQL connection string (set by Replit)
- `NEXT_PUBLIC_APP_URL` - Public app URL

## Key Features

- Employee health record management
- Role-based access control (admin, yönetici, user)
- CSV import for bulk user creation — users absent from CSV are automatically deactivated
- Psychological, chronic illness, and disability tracking
- Medication tracking with anonymous Excel export
- Archiving system (archived employees excluded from stats)
- Dashboard stats downloadable as PNG per chart
- User profile page showing SamAccountName/Name/DisplayName/Mail/Department/Title
- User role restriction: regular users can only see their own form
- Admin can toggle user active/inactive status
- Modern split-panel login design

## Default Admin Account

- Username: `admin`
- No password required (passwordless login)

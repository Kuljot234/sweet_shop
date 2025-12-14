Generate a professional GitHub README.md for a project named 
"Sweet Shop Management System".

Project Overview:
A full-stack web application built with Next.js 14 (App Router) and TypeScript 
that manages an online sweet shop with user authentication, shopping flow, 
order management, and an admin dashboard for inventory and restocking.

Tech Stack:
- Frontend: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- Backend: Supabase (Auth, Database, Row Level Security)
- Database: PostgreSQL (via Supabase)
- Styling: Tailwind CSS
- Package Manager: pnpm
- Deployment Ready: Vercel

Core Features:
- User authentication (Sign up, Login, Email verification) using Supabase Auth
- Browse sweets and view product details
- Add items to cart and checkout
- View order history
- Admin dashboard with:
  - Sweet inventory management
  - Stock restocking functionality
  - Order overview
- Role-based access control (Admin vs User)
- Clean and reusable UI components using shadcn/ui
- SQL scripts for database schema, triggers, and seed data

Project Structure:
Explain folders like:
- app/ (routing, auth, shop, admin)
- components/ (ui, shop, admin components)
- lib/ (supabase client/server, utilities)
- scripts/ (SQL files for DB setup)
- public/ (assets)

Setup Instructions:
1. Clone the repository
2. Install dependencies using pnpm
3. Create a Supabase project
4. Add environment variables:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
5. Run SQL scripts from /scripts in Supabase
6. Start the development server

Commands:
- pnpm install
- pnpm dev

Include sections:
- Features
- Tech Stack
- Project Structure
- Database Setup
- Environment Variables
- Getting Started
- Future Improvements
- License

Tone:
Professional, clean, resume-friendly, and ATS-safe.
Use markdown formatting with headings, bullet points, and code blocks.

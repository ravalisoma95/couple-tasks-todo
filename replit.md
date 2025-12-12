# Our Tasks - Collaborative TODO App for Couples

## Overview

A collaborative TODO application designed for couples to manage household tasks together. The app allows users to create, assign, and track tasks with due dates, filter by various criteria, and view completion statistics. Built as an iPhone-focused productivity tool following iOS design patterns with a clean, modern aesthetic inspired by Linear.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack Query (React Query) for server state
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite with HMR support

The frontend follows a component-based architecture with:
- Pages in `client/src/pages/` (home, not-found)
- Reusable UI components in `client/src/components/ui/` (shadcn/ui)
- Feature components in `client/src/components/` (task-dialog, filter-sheet, stats-view)
- Custom hooks in `client/src/hooks/`
- Path aliases configured: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **API Style**: RESTful JSON API
- **Schema Validation**: Zod with drizzle-zod integration

The backend follows a layered architecture:
- `server/index.ts` - Express app setup and middleware
- `server/routes.ts` - API route definitions
- `server/storage.ts` - Database access layer (repository pattern)
- `server/db.ts` - Database connection pool

### Data Model
Two main entities:
1. **Family Members** - Represents users (couples) with name and color for visual identification
2. **Tasks** - Task items with title, description, due date, assignee, completion status

Relationships: Tasks have optional many-to-one relationship with Family Members (assignee).

### API Structure
- `GET /api/family-members` - List all family members
- `POST /api/family-members` - Create a family member
- `GET /api/tasks` - List all tasks with assignee data
- `POST /api/tasks` - Create a task
- `PATCH /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

### Build System
- Development: Vite dev server with Express backend
- Production: Vite builds frontend to `dist/public`, esbuild bundles server to `dist/index.cjs`
- Database migrations: Drizzle Kit with `db:push` command

## External Dependencies

### Database
- **PostgreSQL** - Primary database, connected via `DATABASE_URL` environment variable
- **Drizzle ORM** - Type-safe database queries with relation support
- **pg** - PostgreSQL driver with connection pooling

### UI Component Library
- **shadcn/ui** - Radix UI primitives styled with Tailwind CSS
- **Radix UI** - Accessible, unstyled UI primitives (dialog, checkbox, select, popover, etc.)
- **Lucide React** - Icon library

### Date/Time
- **date-fns** - Date manipulation and formatting

### Form/Validation
- **React Hook Form** - Form state management
- **Zod** - Schema validation
- **@hookform/resolvers** - Zod resolver for React Hook Form

### Development Tools
- **Vite** - Frontend build tool and dev server
- **esbuild** - Server bundling for production
- **TypeScript** - Type checking across the stack
- **Drizzle Kit** - Database schema migrations
# AGENTS.md

## Dev Commands

```bash
npm run dev     # Start dev server (localhost:3000)
npm run build   # Build for production
npm run start  # Run production build
npm run lint    # Lint code
```

## Environment

- `NEXT_PUBLIC_API_URL=http://localhost:5001/api` - Backend API (not port 5000)
- `NEXTAUTH_URL=http://localhost:3000`
- `NEXTAUTH_SECRET` - Required for auth

## Architecture

- **Entry**: `src/app/layout.tsx` (root), `src/app/page.tsx` (home)
- **API client**: `src/lib/api.ts` (axios instance)
- **Auth**: NextAuth.js with JWT tokens

## Routes

| Path | Description |
| ---- |-------------|
| `/admin` | Superadmin dashboard |
| `/owner/dashboard` | Resort owner dashboard |
| `/manager/dashboard` | Resort manager dashboard |
| `/resorts` | Browse resorts |
| `/bookings` | User bookings |

## User Roles

- `user` - Regular guest
- `resort_owner` - Property owner
- `resort_manager` - Assigned manager
- `superadmin` - Platform admin

## Key Files

- `src/app/admin/page.tsx` - Admin dashboard (625 lines, handles all admin tabs)
- `src/lib/api.ts` - API endpoints for users, resorts, bookings
- `src/components/AdminSidebar.tsx` - Admin navigation
- `src/types/index.ts` - TypeScript definitions

## Testing Note

No test framework configured (no test scripts in package.json).
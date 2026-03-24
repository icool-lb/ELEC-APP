# iCOOL Electrical Engineering Suite

Professional starter scaffold for:
- panel concept design
- control logic starter diagrams
- solar hybrid single-line concepts
- cable sizing utility
- resistor colour decoder
- project library
- GitHub + Vercel deployment path

## Local run
```bash
npm install
npm run dev
```

Open `http://localhost:3000`

## Demo login
- username: `admin`
- password: `icool123`

Override in `.env.local`:
```bash
ADMIN_USERNAME=admin
ADMIN_PASSWORD=change-me
AUTH_SECRET=change-me-32-characters-minimum
```

## Production recommendation
1. Push to GitHub
2. Import into Vercel
3. Add environment variables
4. Replace demo login with Auth.js or Supabase Auth
5. Create Supabase project
6. Run `supabase/schema.sql`
7. Replace local storage project library with database CRUD

## Important note
This package is a professional scaffold, not a final certified electrical design engine. Final protection studies, breaker ratings, cable checks, settings, and compliance must be verified by a qualified engineer.

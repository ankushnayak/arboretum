# arboretum

An open source Next.js app for documenting plant collections, publishing QR-linked plant pages, and exploring biodiversity through maps, images, and public dashboards.

## What it does

- Maps trees and plants with coordinates and tags
- Generates QR codes and print-friendly signage pages
- Publishes public plant pages with photos, descriptions, and directions
- Includes admin and super-admin workflows backed by Supabase auth and row-level security
- Tracks public visits and highlights popular plants
- Offers optional AI-assisted metadata suggestions for plant records

## Tech stack

- Next.js App Router
- React 19
- Tailwind CSS v4
- Supabase for Postgres, Auth, Storage, and RLS
- Leaflet and React Leaflet
- OpenAI Responses API for optional admin-side suggestions

## Quick start

1. Clone the repository.
2. Install dependencies:

```bash
npm install
```

3. Copy `.env.example` to `.env.local`.
4. Fill in the environment variables with your own values.
5. In Supabase SQL Editor, run `supabase/schema.sql`.
6. Start the development server:

```bash
npm run dev
```

7. Open `http://localhost:3000`.

## Environment variables

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.example
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-5.4-mini
```

If your deployment provider injects alternate Supabase variable names, this app also accepts common variants such as `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, and `SUPABASE_SECRET_KEY`.

## First admin setup

1. Create a Supabase project.
2. Enable email authentication in Supabase Auth.
3. Create your first user through Supabase Auth or through the app.
4. Promote that user to `super_admin`:

```sql
update public.profiles
set role = 'super_admin'
where id = 'USER_UUID_HERE';
```

## Scripts

- `npm run dev` starts the local dev server
- `npm run build` builds the production app
- `npm run start` starts the production server
- `npm run typecheck` runs TypeScript checks

## Contributing

Community contributions are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md), use the issue templates for bugs and ideas, and open a pull request when you are ready.

## Security

Please do not open public issues for security problems. Follow the instructions in [SECURITY.md](SECURITY.md).

## License

This project is released under the MIT License. See [LICENSE](LICENSE).

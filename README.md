# arboretum

[![CI](https://github.com/ankushnayak/arboretum/actions/workflows/ci.yml/badge.svg)](https://github.com/ankushnayak/arboretum/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

An open source plant collection explorer built with Next.js and Supabase.

`arboretum` helps campuses, botanical gardens, schools, and community biodiversity projects publish mapped plant records, QR-linked signage, and public plant pages that people can actually use.

## Why this project is useful

- It gives plant collections a clean public interface instead of a spreadsheet or private admin tool
- It combines mapping, photos, QR signage, and educational plant pages in one codebase
- It is reusable for more than one institution, so contributors can help improve a shared foundation
- It includes role-based admin workflows for teams that need public data with controlled editing

## Features

- Public plant pages with names, descriptions, tags, photos, and directions
- Interactive map for exploring documented trees and plants
- QR code generation and print-friendly signage pages
- Admin and super-admin workflows backed by Supabase auth and row-level security
- Public visit tracking and dashboard summaries
- Optional AI-assisted metadata suggestions for plant records

## Tech stack

- Next.js App Router
- React 19
- Tailwind CSS v4
- Supabase for Postgres, Auth, Storage, and RLS
- Leaflet and React Leaflet
- OpenAI Responses API for optional admin-side suggestions

## Who it is for

- Campuses building a digital flora trail
- Arboretums and botanical gardens publishing visitor-friendly signage
- Environmental clubs and citizen science groups documenting local plants
- Developers who want to contribute to open source software for biodiversity and education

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

## Core workflow

1. Add plant records with names, descriptions, images, coordinates, and tags.
2. Generate QR-linked signage for physical display.
3. Let visitors scan or browse plants through the map and public pages.
4. Track engagement and iterate on the collection over time.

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

## Project roadmap

- Better install and demo documentation
- Seed data and sample screenshots for first-time contributors
- Stronger test coverage for shared workflows
- Easier theming for different institutions and gardens
- More import and export tools for collection data

## Scripts

- `npm run dev` starts the local dev server
- `npm run build` builds the production app
- `npm run start` starts the production server
- `npm run typecheck` runs TypeScript checks

## Contributing

Community contributions are welcome, especially if you care about open source tools for education, biodiversity, or public-interest software.

Good first contributions:

- Improve onboarding and docs
- Add screenshots or demo content
- Improve accessibility and mobile UX
- Add focused tests around shared flows
- Help generalize institution-specific assumptions even further

Start with [CONTRIBUTING.md](CONTRIBUTING.md), use the issue templates for bugs and ideas, and open a pull request when you are ready.

## Security

Please do not open public issues for security problems. Follow the instructions in [SECURITY.md](SECURITY.md).

## License

This project is released under the MIT License. See [LICENSE](LICENSE).

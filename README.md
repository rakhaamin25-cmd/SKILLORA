# SKILLORA

Play. Learn. Grow.

SKILLORA adalah platform pembelajaran digital untuk melatih keputusan, percakapan, dan kolaborasi melalui permainan.

## Run locally

Use Node.js 20 or newer and npm.

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open [the local application](http://localhost:3000). The login page includes labeled demo accounts for the student, facilitator, institution, and administrator workspaces.

## Project structure

| Location | Purpose |
| --- | --- |
| `src/app` | Next.js pages and API routes |
| `src/components` | Shared interface, charts, and gameplay components |
| `src/lib/data` | Simulation catalog, assessments, and rubrics |
| `src/lib/evaluation` | Rule-based competency evaluation |
| `src/lib/ai` | Roleplay provider abstraction and local fallback |
| `src/lib/store` | Local prototype persistence |
| `src/lib/repositories` | Catalog, multiplayer, and learning persistence adapters |
| `supabase/migrations` | PostgreSQL schema and policy migrations |
| `supabase/seed.sql` | SQL sample data |
| `tests` | Catalog structure tests |

## Current experience

- Responsive landing page and role-specific workspaces
- Six demo themes and six Quiz Battle variants, each with a bank of 10 questions
- Timed quizzes, branching scenarios, roleplay, and a virtual board with challenge cards
- Multiplayer lobby, avatars, countdown, live rankings, and a winner podium
- Facilitator quiz and scenario editors, roleplay prompts, image uploads, and configurable timers and XP
- Assessments, evaluation results, skill profiles, development goals, and achievements
- Facilitator sessions, monitoring, mission editor, evaluation, and report screens
- Institution overview, member directories, program views, skill summaries, and CSV export
- Administration overview and read-only directories for users, institutions, content, and subscriptions
- Rule-based roleplay fallback when no external AI provider is configured

## Persistence and deployment status

The default store writes to `.data/skillora-store.json` on a local writable filesystem. Demo content is initialized on first use.

The game catalog can use Supabase. Apply the schema migrations and seed data to the intended database, then configure the Supabase URL and server-side service key. Seeded catalog entries use the bundled simulation definitions when their database configuration is empty. Created missions are stored in the games table.

Apply the SQL migrations in order, including `0003_runtime_storage.sql`, `0004_quiz_type.sql`, and `0005_quiz_achievements.sql`. Set `DATABASE_URL` to the PostgreSQL connection string for shared rooms and learning records. Room state is stored in `skillora_runtime.room_states`. Updates use a revision check to detect simultaneous changes. Supabase Realtime broadcasts room updates, with periodic refresh as a fallback.

Image uploads use the Supabase Storage bucket `mission-covers` when Supabase is configured. The bucket must support the public image URLs used by the interface. Local mode stores uploaded images with the mission.

Assessments, evaluations, skill profiles, goals, notifications, program edits, subscription edits, and learning progress are persisted in `skillora_runtime.learning_records` when the connection is configured. Local demo records remain the initial baseline.

Account identity and some administrative operations still use the local store. Supabase Auth is not integrated. The application therefore remains unsuitable for a multi-instance production deployment. Database connectivity, Realtime, and Storage require verification against a provisioned Supabase project. Concurrent learning-profile edits can overwrite one another.

For a local production build, run `npm run build` followed by `npm start`. Fonts are bundled through Fontsource, so building does not require Google Fonts access. The Vercel deployment target requires the shared persistence work described above.

## Configuration

See `.env.example` for application URL, optional Supabase configuration, and optional AI provider settings. AI providers are selected with `AI_PROVIDER` and the corresponding server-side environment variables. The default is the local fallback.

## Verification

```powershell
npm test
npm run typecheck
npm run build
```

The automated tests check catalog coverage, rubric weights, scenario links, quiz timing and scoring, and room repository behavior using a simulated database driver. They do not establish end-to-end multiplayer or live database behavior.

## Remaining implementation phases

1. Replace remaining local persistence with PostgreSQL repositories and connect all application workflows.
2. Verify shared multiplayer sessions, concurrent updates, and reconnection against PostgreSQL.
3. Complete institution membership and content administration workflows.
4. Exercise the complete learner and facilitator workflows on desktop and mobile with a deployed database.
5. Prepare the Vercel deployment and verify operational behavior before production use.

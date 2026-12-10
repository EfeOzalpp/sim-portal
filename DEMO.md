# Video demo setup

The recording environment uses a separate PostgreSQL database named `sim_video`.

1. Create a PostgreSQL database named `sim_video`.
2. Copy [`.env.video.example`](.env.video.example) to `.env.video` and set `DATABASE_URL` to point to `sim_video`. Set `ALLOW_VIDEO_SEED=true` to enable seeding.
3. For Google sign-in, set `VIDEO_ADMIN_EMAIL` to the recording account and configure Google OAuth in `.env` or `.env.video`. For local recording with a seeded admin, set `AUTH_DEV_BYPASS=true` in `.env.video`.
4. Apply the schema with `npm run db:push:video`.
5. Add the demo profiles and semesters with `npm run db:seed:video`.
6. Start the recording app with `npm run dev:video`.

On a fresh database, the video seed creates 67 students, 5 staff, and 3 admins across ten semesters from `SP22` through `FA26`. Rerunning it adds missing fixtures and preserves existing profiles, schedules, and grades.

The recording commands use `.env.video` and check that the database is named `sim_video`. Keep the regular app's database configuration in `.env` and use the video commands for the recording database.

## Save a recording dataset

Back up the `sim_video` database and `public/media/user-images/` together to retain edits and uploaded portraits. If you set `IMAGE_STORAGE_DIR`, back up that directory for the uploaded files.

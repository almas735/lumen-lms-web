# Lumen LMS Web
[![CI](https://github.com/almas735/lumen-lms-web/actions/workflows/ci.yml/badge.svg)](https://github.com/almas735/lumen-lms-web/actions/workflows/ci.yml)

Lumen is a small learning management system. Instructors build courses, students enroll, work through lessons,
take quizzes and track their progress, and admins manage people. This repository holds the web app, the browser
(end-to-end) tests and the one-command Docker setup. The API has its own repository:
https://github.com/almas735/lumen-lms-api

**Live demo:** https://lumen-lms-web-zeta.vercel.app
The free servers sleep when idle, so the first request after a quiet period can take up to a minute.

## Demo accounts

The password for every account is `Password123`.

| Role | Email |
|------|-------|
| Admin | admin@lumen.dev |
| Instructor | priya@lumen.dev, james@lumen.dev, maria@lumen.dev |
| Student | sam@lumen.dev, student2@lumen.dev ... student10@lumen.dev |

These accounts exist so the demo works. Read [docs/known-issues.md](docs/known-issues.md) before using the app for anything real.

## Screenshots

| | |
|---|---|
| ![Course catalog](docs/screenshots/01-catalog.png) | ![Course page](docs/screenshots/02-course.png) |
| Public course catalog | A course page with its Enroll button |
| ![Student dashboard](docs/screenshots/03-student-dashboard.png) | ![Lesson viewer](docs/screenshots/04-lesson.png) |
| Student dashboard: stats, continue learning, weekly activity | Lesson viewer with the course outline |
| ![Quiz result](docs/screenshots/05-quiz-result.png) | ![Instructor dashboard](docs/screenshots/06-instructor-dashboard.png) |
| Quiz result with explanations, graded on the server | Instructor dashboard with the 30-day enrollment chart |
| ![Course builder](docs/screenshots/07-course-builder.png) | |
| Course builder: modules and lessons | |

## Run everything with one command

You need Docker Desktop (open and running) and Git.

    git clone https://github.com/almas735/lumen-lms-web.git
    cd lumen-lms-web
    docker compose up --build

The first build takes 5 to 10 minutes, because it builds the web image and the API image (straight from its GitHub
repository). When all three containers say healthy, open http://localhost:3000. The database starts empty, so fill it
with the demo data:

    docker compose exec -e NODE_ENV=development api pnpm exec prisma db seed

The API is also on http://localhost:4000 for Postman or curl. Stop everything with `docker compose down` (add `-v` to
delete the data too). The login secret defaults to a placeholder. Set a real one with
`JWT_SECRET=$(openssl rand -hex 32) docker compose up --build`.

## Develop locally

You need Node 24, pnpm 11 and Docker (for PostgreSQL). Clone both repositories.

API (see its README for details):

    git clone https://github.com/almas735/lumen-lms-api.git
    cd lumen-lms-api
    docker compose up -d
    pnpm install
    cp .env.example .env
    pnpm exec prisma migrate dev
    pnpm exec prisma db seed
    pnpm dev

Web:

    pnpm install
    cp .env.example .env
    pnpm dev

`.env` only needs `NEXT_PUBLIC_API_URL=http://localhost:4000`. The app is on http://localhost:3000.

| Script | What it does |
|--------|--------------|
| `pnpm dev` | Development server on port 3000 |
| `pnpm build` and `pnpm start` | Production build and server |
| `pnpm lint` | ESLint (the project has no `any` and no unused code) |
| `pnpm e2e` | Playwright browser tests |

## Tests

- **Browser tests (Playwright), 10 tests:** smoke tests, automated axe accessibility scans (no critical problems
  allowed on the home, login, register, catalog and course pages) and three full journeys: a student signs up, enrolls
  and completes a lesson; an instructor builds a course and publishes it; a student fails a quiz, retakes it and passes.
  The journeys build their own users and courses through the API, so they do not depend on seeded data.
- Run them with the API on port 4000 and the web app on port 3000, both running. The first time, install the test
  browser with `pnpm exec playwright install --with-deps chromium`, then `pnpm e2e`.
- **API tests:** 171 unit and API tests live in the API repository (see its README).
- **Static checks:** `pnpm lint` and `pnpm exec tsc --noEmit`.

## How it fits together

    Browser  -->  Next.js web app (port 3000)  -->  Express API (port 4000)  -->  PostgreSQL
                  forwards every /api request

The browser only ever talks to the web app. Next.js forwards `/api/...` to the API, so the login cookies belong to the
site the user is on and work in every browser, including Safari on an iPhone. The reasoning is in
[decision 0004](https://github.com/almas735/lumen-lms-api/blob/main/docs/decisions/0004-browser-calls-api-through-the-web-app.md).

| Part | Technology |
|------|------------|
| Web | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| API | Node, Express 5, TypeScript, Prisma, PostgreSQL |
| Login | Short-lived access token plus rotating refresh token, in httpOnly cookies |
| Tests | Vitest and Supertest (API), Playwright and axe (browser) |
| Delivery | GitHub Actions, Docker, Vercel (web), Render (API), Neon (database) |

## Quality gates

Every pull request runs lint, a type check, a production build, the browser tests and a Docker image build here, and
lint, a type check, the tests with a coverage floor of 60 percent, and a build in the API repository. `main` only
accepts pull requests with passing checks. Merging to `main` deploys the web app on Vercel. In the API repository, a
passing run on `main` triggers the Render deploy.

## More documentation

- [Known issues](docs/known-issues.md) - what is not perfect, and why
- [Demo script](docs/demo-script.md) - the 10-minute presentation and the preparation checklist
- [Questions and answers](docs/demo-questions.md) - the questions to expect, with honest answers
- [Accessibility notes](docs/accessibility.md) - what was checked and fixed
- [Performance notes](https://github.com/almas735/lumen-lms-api/blob/main/docs/performance.md) - three fixes with before and after numbers
- [API reference](https://github.com/almas735/lumen-lms-api/blob/main/docs/api.md) and [architecture](https://github.com/almas735/lumen-lms-api/blob/main/docs/architecture.md)
- [Decision records](https://github.com/almas735/lumen-lms-api/tree/main/docs/decisions) - every real design choice, in a few lines each

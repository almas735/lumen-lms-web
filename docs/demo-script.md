# Demo script (15 minutes)

The story: **create a course, publish it, a student enrolls and learns, the system records progress.**

## Ten minutes before

1. Wake the API: open https://lumen-lms-api-dl2l.onrender.com/api/health and wait for `{"status":"ok"}`.
2. Open two Chrome windows side by side: a **normal window for the instructor** and an **incognito window for the
   student**, so nobody logs out mid-demo. Both on https://lumen-lms-web-zeta.vercel.app
3. Open the GitHub **Actions** tab of both repositories in a third tab (to show the green checks).
4. Have the screenshots folder open in case something goes wrong.

## 0:00 - Introduction (1 min)

Lumen is a small LMS. Two repositories: a Next.js web app and an Express API with PostgreSQL. The browser talks only to
the web app, which forwards API calls, so login cookies stay same-site.

## 1:00 - The catalog as a visitor (1 min)

Show the public catalog, search for a word, filter by level, open a course. Note that there is no Enroll without
logging in.

## 2:00 - Instructor builds and publishes (4 min) - normal window

1. Register a **new instructor** (password checklist turns green).
2. Create the course **Git Basics**. Try **Publish** on the empty course: it is blocked with a clear message.
3. Open **Manage content**: add a module and two lessons. Rename one, move one with Down, show the delete warning.
4. Open a lesson, type Markdown, click **Show preview**, **Save**.
5. Open **Manage quiz**: two questions, passing score 100, explanations. **Save quiz**.
6. **Publish**. Show it in the catalog.

## 6:00 - Student learns (3 min) - incognito window

1. Register a **new student**. The dashboard shows the first-time state.
2. Find Git Basics, **Enroll**, **Continue learning**.
3. Try **Mark as complete** on the quiz lesson: blocked, it completes by passing the quiz.
4. **Take quiz**: get one wrong, see the score and explanations, **Retake**, pass. The course is complete.
5. Open the **bell**: enrollment, quiz passed and course completed notifications. Back to the dashboard: stats updated.

## 9:00 - Instructor sees the result (1 min) - normal window

Open the instructor dashboard: students, completion, chart. Open the **Roster**: the new student at 100 percent. The
bell shows "a new student enrolled".

## 10:00 - Admin (1 min)

Log in as `admin@lumen.dev`, open the users page, search, change a role.

## 11:00 - Under the hood (3 min)

- Actions tab: green checks, lint, type check, tests with coverage, build, browser tests, deploy only after tests pass.
- 171 API tests and 10 browser tests, including three full journeys and accessibility scans.
- The API on its own: `curl` the health endpoint, show a protected endpoint returning 401 and a forbidden one 403.
- Performance and accessibility notes: Lighthouse 90 or more, three measured fixes, keyboard and screen reader tests.
- `docker compose up --build` starts the whole thing from one clone.

## 14:00 - Honest limits and questions (1 min)

Point to `docs/known-issues.md`: shared demo password, in-memory rate limit, no quiz history screen. Then questions.

## If something goes wrong

- **The site is slow or shows a connection message:** the API is waking up. Wait 30 seconds, or open the health URL in
  another tab. This is the free hosting, not a bug.
- **The live site is down:** run it locally with `docker compose up --build` and seed it. Or show the screenshots and
  the backup video.
- **Keep a backup video** of this exact run, 5 to 8 minutes, recorded with the Windows Game Bar (Win+G). Keep the file
  outside the repository and note its link here.

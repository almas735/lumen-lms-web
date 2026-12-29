# Questions to expect, and my answers

Every answer here comes from something I built or measured. Where something is a weakness, I say so. It is also in
[known-issues.md](known-issues.md).

## Show me the part you are proudest of. Why that part?

The grading and permission logic. It is the part where a bug hurts a student directly: a wrong grade, or a leaked answer
key. I pulled it out of the route handlers into small pure functions (`grading`, `permissions`, `progress`, `slug`), gave
them unit tests that cover every rule, and gave every endpoint an API test for each status code it can return. The
function that grades a quiz has no database and no web framework in it, so I can show that it is right by reading ten
lines and ten tests.

## Show me the part you would rewrite. Why?

The dashboard code in the API (`src/routes/dashboard.ts`). It works and it makes a fixed number of queries, but it loads
every progress row of a student, or of all of an instructor's students, into memory and counts them in JavaScript. That
grows with the data. I would move the counting into the database (grouped queries or a summary table) and cache the
result for a minute.

## Walk me through what happens between "Enroll" and the button changing.

1. Pressing Enroll calls `POST /api/courses/:id/enroll`. The browser sends it to the web app, which forwards it to the API.
2. `requireAuth` reads the login cookie and loads the user. `requireRole("STUDENT")` checks the role.
3. The id is validated, and the course must exist and be published (`404`), and the student must not already be enrolled
   (`409`).
4. One enrollment row and one "not started" progress row per lesson are created.
5. A notification is created, and creating it can never make the enrollment fail.
6. The API answers `201`. The page switches from the Enroll button to "You are enrolled", then asks for the course
   outline to find the first unfinished lesson, which is what "Continue learning" links to.
7. The bell shows the new notification within a minute, because it polls every 60 seconds.

## Where is the biggest performance problem in this app right now?

For a user, it is the free hosting: the API sleeps after 15 idle minutes and the first request can take up to a minute.
That is a hosting choice, and the fix is a paid instance or a keep-alive. In my own code, it is the unbounded queries: the
roster returns every student at once, and the instructor dashboard reads every enrollment. I measured the endpoints at
under 30 ms with the demo data, so none of this shows until the data is large.

## 10,000 students enroll in one course tomorrow. What breaks first?

In this order:
1. **The roster and the instructor dashboard.** They return every enrollment with no paging, so those responses become
   huge and slow. Fix: paginate and aggregate in SQL.
2. **Adding a lesson.** It writes a notification for every enrolled student in the same request, so one click holds the
   instructor's request open while 10,000 rows are written. Fix: do it in a background job.
3. **Sign-ups.** Passwords are hashed with bcrypt, which is deliberately slow, on one small server. A burst of sign-ups
   queues up. Fix: more instances, and a shared rate limit.
4. **The free database.** Its connection and size limits would be hit. Fix: a connection pool and a bigger plan.

## What is your test coverage hiding?

The coverage number only measures API lines, and it passes a 60 percent floor in CI. It does not say that:
- the web app has no unit tests, only about 15 browser tests, so most screen logic is checked by journeys, not directly;
- tests use small data, so nothing tests scale or concurrency, for example two enrollments at the same instant;
- the tests run against a local database, not against the hosting services the app really runs on;
- the seed script and the deploy path are not tested at all.
Lines that run are not the same as behaviour that is checked.

## What is the worst security hole still in here?

The demo accounts: every account, including the admin, has the same known password, and they exist on the public demo.
Anyone can log in and change demo data. That is on purpose so the demo works, and it is the first item in the known
issues, but it is the one I would fix before any real use: private seed passwords, or no seeded accounts. After that,
the rate limits live in memory, so they reset on restart and are not shared between servers.

## If you had more time, what are the three things you would do?

1. Make it scale: paginate the roster, aggregate dashboards in SQL, and move notification fan-out to a background job.
2. Harden the basics: private seed passwords, rate limits stored in the database, and a guard so an admin cannot delete
   their own account.
3. Give quizzes a history: a screen for past attempts, and keep attempts when a quiz is edited instead of deleting them.

## What did you learn that you did not expect to learn?

That finished-looking code hides bugs that only tests and real use find. In this phase the tests found a roster that
showed no "last active" time for students who had only completed lessons, admin endpoints that answered `500` for a
malformed id, and reorder endpoints that accepted ids from another course. A linter found 22 uses of `any`. A Lighthouse
run showed my live API had silently been 17 days out of date. I also learned that where you host things shapes the
design: the login problem on Safari was solved by moving a line in the architecture, not by changing a setting.

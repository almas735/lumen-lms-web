# Known issues

What is not perfect, stated plainly. Nothing here is hidden in the code, and each item says what would fix it.

## Security and accounts

- **The demo accounts share a known password** (`Password123`), including the admin, and they exist on the public
  demo. Anyone can log in and change demo data. Fix: seed with private passwords, or remove the demo accounts, before
  real use.
- **Rate limiting lives in memory (login, sign-up and refresh).** It resets when the server restarts and would not work across several servers.
  Fix: keep the counters in Postgres or Redis.
- **An admin can delete their own account.** Changing your own role is blocked, but deleting yourself is not. Fix: add
  the same guard.

## Learning features

- **Quiz attempt history has no screen.** The API returns it (`GET /api/quizzes/:id/attempts`), but students only see
  the result of the attempt they just made.
- **Editing a quiz deletes its past attempts.** A quiz is replaced as a whole, and the old attempts go with it.
  Fix: keep attempts with a snapshot of the questions they answered.
- **A lesson added after a student finished a course does not reopen their enrollment.** The new lesson shows as not
  started, but the course stays completed.
- **Enrolling again in a completed course reopens the enrollment** instead of keeping it completed.
- **Video is a link, not hosted video.** That is the scope of the project.
- **Reordering uses Up and Down buttons**, not drag and drop.
- **On a phone the lesson list stacks above the content** instead of opening as a drawer.

## Platform

- **The free servers sleep.** The API (Render) sleeps after 15 idle minutes and the database (Neon) after 5. The first
  request can take up to a minute.
- **Course thumbnails are arbitrary web addresses**, shown with a plain image tag. A broken address falls back to a
  placeholder served by an outside service (placehold.co).
- **Notifications refresh every 60 seconds** by polling. WebSockets were ruled out by the specification.
- **The login cookie is Secure in production builds.** Chrome accepts it on `http://localhost`, so the Docker setup
  works there. Safari may not store it. Use Chrome for the local Docker demo.

## Accessibility

- **A screen reader was tested on one page** (the login page, with NVDA). Other pages were covered by the automated
  scan and the keyboard test.
- **Quiz answers are labelled radio buttons without a fieldset and legend.**
- **Delete and publish confirmations use the browser's own dialog.** It is keyboard accessible, but it cannot be styled.

## Repository

- **The original `lumen-lms` repository is kept as the Phase 1 record** and is not maintained. Work continues in the
  API and web repositories.

## Demo data

- **Some seeded demo courses have no lessons.** The seed gives real content (modules, lessons and a quiz) to three courses only. The other published seed courses show "0 of 0 lessons" in My Learning. For demos, use Introduction to Web Development, which has four lessons.
- **A development database fills up with test courses.** The browser tests create courses named "E2E ..." through the API. They are harmless, but they show in the local catalog. Reset them with `docker compose down -v` or by reseeding.

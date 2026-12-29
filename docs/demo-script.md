# Demo script

**15 minutes: 10 presenting, 5 for questions.** The order is the one the programme asks for: the problem, a live
walkthrough, one technical deep dive, what was hard, what I would do next.

The walkthrough runs on the deployed app, with data prepared beforehand. **No accounts are created on stage.**

## Before the day

1. Rehearse out loud, with a timer, at least twice. Write the time of each section next to it below.
2. Record a short backup video of the walkthrough (5 to 8 minutes, Windows Game Bar: Win+G). Keep the file outside the
   repository and write its location here: ____________
3. Build the slides from the outline at the end of this file. Seven slides, few words, big pictures.
4. Read [demo-questions.md](demo-questions.md) until the answers come without notes.

## Thirty minutes before: prepare the data

The walkthrough needs a **fresh student** and a **draft course** ready to publish.

1. **Wake the API.** Open https://lumen-lms-api-dl2l.onrender.com/api/health and wait for `{"status":"ok"}`. Keep a tab
   on it, and reload it every few minutes so it cannot go back to sleep.
2. **Pick a fresh student.** The seed created `student2@lumen.dev` to `student10@lumen.dev`. Log in as one of them in a
   private window. The dashboard must show the first-time welcome message. If it shows stats, that student was used
   before, so pick another. Use a different student for every rehearsal.
3. **Prepare the draft course**, logged in as `priya@lumen.dev`:
   - My courses, New course, title `Demo: Intro to Git` (add a number for each rehearsal), summary and description.
   - Manage content: one module and two lessons. Give the first lesson a sentence of text. Open the second lesson, then
     Manage quiz: two questions with one right answer each and an explanation, passing score 100. Save.
   - Leave it as a **draft**.
4. **Open the windows:**
   - Window A, a normal window, logged in as Priya, on My courses.
   - Window B, an incognito window, logged in as the fresh student, on the dashboard.
   - A third tab with the GitHub Actions page of the web repository, for the green checks.
   - Browser zoom at 125 percent, other tabs closed, notifications switched off.
5. **If the live site fails on the day:** run it locally with `docker compose up --build` and seed it, or play the backup
   video. Say what you are doing out loud. It is fine, and it shows you planned for it.

## The ten minutes

| Time | Section | What I say and do |
|------|---------|-------------------|
| 0:00 | **The problem** (1:00) | Teachers need one place to build a course, and students need one place to learn from it and see their progress. Lumen is that, small and finished: three roles, courses with lessons and quizzes, progress, notifications, dashboards. |
| 1:00 | **Live walkthrough** (4:30) | Detailed below. Narrate what the user wants, not what the code does. |
| 5:30 | **Technical deep dive** (2:00) | How quiz grading works on the server and why the answers never reach the browser. Detailed below. |
| 7:30 | **What was hard** (1:00) | Two honest stories, below. |
| 8:30 | **What I would do next** (1:00) | The three items in the questions file: scale the roster and dashboards, harden the security basics, give quizzes a history. |
| 9:30 | **Wrap** (0:30) | One sentence on what I learned, thank you, questions. |

### The live walkthrough, step by step (4:30)

1. **Window A, instructor dashboard (0:20).** Priya's numbers, the 30-day chart and the needs-attention list. "This is
   what an instructor sees when they open the app."
2. **Window A, the draft (1:00).** My courses, `Demo: Intro to Git`, Manage content: the module, the lessons, the quiz.
   Back to My courses, press **Publish**, confirm. The status changes to Published.
3. **Window B, the student (0:45).** The dashboard shows the first-time welcome state. Open the catalog, search `Git`, open
   the new course, press **Enroll**, then **Continue learning**.
4. **Window B, learning (1:15).** Mark the first lesson complete. On the second lesson press **Take quiz**, answer one
   wrong, submit: the score and the explanations appear. Retake, pass: the course is complete.
5. **Window B, the result (0:25).** Open the bell: enrollment, quiz passed, course completed. Back to the dashboard: the
   stats and the week strip have changed.
6. **Window A, back to the instructor (0:25).** The roster shows the student at 100 percent, and the bell says a new
   student enrolled.

If a step is slow because the free server is waking, keep talking about what the user is doing. Do not apologise.

### The technical deep dive: quiz grading (2:00)

The message: **the browser never sees the answer key, and the server decides the grade.**

1. Show `src/lib/grading.ts`. It is one small function: it takes the quiz, the answers and the passing score, and returns
   the score. The first answer to a question counts, unknown questions are ignored, a missing answer is wrong.
2. Show its test file: every one of those rules is a test.
3. Show the difference in the API: the same quiz endpoint returns the answer key to the owner and the question text only to
   an enrolled student. This is covered by tests too, and the student can only see the answers in the result after
   submitting.
4. Say why: if grading lived in the browser, anyone could open the developer tools and read the answers or send a perfect
   score.

### What was hard (1:00)

- **Login across two websites.** The web app and the API live on different sites, so the login cookies counted as
  third-party cookies, which Safari blocks. I fixed it with an architecture change instead of a setting: the web app
  forwards `/api` to the API, so the cookies belong to the site the user is on. It is decision 0004.
- **A deploy that silently stopped.** The live API was 17 days behind the code and nothing said so. I found it only when a
  Lighthouse run showed an endpoint missing. Now the API deploys from CI after the tests pass, and every deploy is visible.

## Slide outline (seven slides)

| # | Slide | Contents |
|---|-------|----------|
| 1 | Lumen LMS | Name, one sentence, my name, the live link |
| 2 | The problem and the three roles | Three icons: instructor, student, admin, and what each one does |
| 3 | How it fits together | The diagram from architecture.md: browser, web app, API, database |
| 4 | Live demo | Six words, the six steps (the slide stays up while I switch windows) |
| 5 | Grading happens on the server | A small picture: the browser sends option ids, the server compares and answers with the score |
| 6 | The evidence | Four numbers: about 180 API tests, 15 browser tests, Lighthouse accessibility 100, roster 25 queries down to 7 |
| 7 | Next, and thank you | The three next steps, the repository link, questions |

Slides carry a picture or a number, never a paragraph. I speak, they support.

## After each rehearsal, write down

- The time each section took, and the total.
- Where I stumbled or went blank.
- Anything on the site that was slow or looked odd.
- Which fresh student and which course name I used, so I do not reuse them.

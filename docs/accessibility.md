# Accessibility notes (Phase 3, section 3.5)

## What was checked

| Check | How | Result |
|-------|-----|--------|
| Automated scan | axe (WCAG 2 A and AA) through Playwright on the home, login, register, catalog and course pages | No critical problems. One serious finding, `link-in-text-block`, fixed (see below) |
| Keyboard only | Register, search the catalog, enroll, finish a lesson, open the notification bell and close it with Esc, log out, without a mouse | Every step reachable, a visible focus ring on every control, the skip link appears on the first Tab |
| Screen reader | NVDA on the login page (field names, button names, error on a wrong password) | Field and button names were read out and the login error was announced without moving focus |

## What was fixed

- Every form field has a real label linked with `htmlFor` and `id`. Fields that show no visible label (catalog search and filter, the per-option fields in the quiz builder) have an `aria-label`.
- Error messages use `role="alert"`, so screen readers announce them when they appear.
- Text colours below the 4.5:1 contrast ratio were darkened (grey-400 to grey-600, green-600 to green-700).
- A skip-to-content link and a visible keyboard focus ring on every control.
- The catalog headings no longer skip a level.
- Links inside sentences on the login and register pages are underlined, so they do not rely on colour alone.

## Known gaps

- The answer options in the student quiz are labelled radio buttons but are not wrapped in a fieldset with a legend.
- Confirmations use the browser's own `confirm()` dialog. It is keyboard accessible and traps focus, but it cannot be styled.
- The screen reader test covered one page. Other pages were checked by the automated scan and by the keyboard test only.

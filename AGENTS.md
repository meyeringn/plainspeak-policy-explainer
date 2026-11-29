# AGENTS.md: ground rules for changing PlainSpeak

This file is for anyone changing this repo, including AI coding assistants. Read it before you edit.

## What this is

PlainSpeak is a free, browser-only tool that scores public policy text for reading level, marks up jargon, grades it against the Federal Plain Language Guidelines, and drafts a plainer version. It is built and maintained by a Disabled civic technologist in Philadelphia. Disabled people are the primary users, not an edge case.

## Non-negotiables

1. **Nothing leaves the browser.** No server, no API calls, no AI model, no new analytics. GoatCounter counts page paths only and must never see text or query strings.
2. **No build step, no dependencies.** Plain HTML, CSS, and JavaScript that GitHub Pages serves as-is.
3. **Identity-first language.** Write "Disabled people," never "people with disabilities." Capitalize Disabled. A test enforces this for rule text.
4. **Accessibility is the product.** Target WCAG 2.2 AA. Every new control needs a visible label, keyboard access, a focus style, and screen reader text. Check contrast with a calculator, not by eye. Respect `prefers-reduced-motion`. Never use color alone to carry meaning.
5. **Four languages.** Every new interface string goes in `i18n.js` for `en`, `es`, `zh`, and `vi`. Missing keys fall back to English, but do not ship English-only on purpose.
6. **Never change meaning to win a lower score.** If a swap could change what a rule legally requires, make it a "keep and explain" gloss or flag it with `watch: true` and a note.

## Where things live

- `engine.js`: all logic. Pure functions, no DOM. Rules are in `RULES` (kinds: `swap`, `gloss`, plus `watch: true`).
- `index.html`: layout, styles, and rendering.
- `i18n.js`: interface text.
- `tests/engine.test.js`: run with `node --test tests/*.test.js`.
- `methodology.md`: explain any rule or threshold change here in plain words.
- `ACCESSIBILITY.md`: update "Known issues" when you find or fix a barrier.

## Workflow

1. Work on a branch and open a pull request. Do not push to `main`.
2. Keep each change small and explain why in the commit message.
3. Add or update a test for any engine change. Run the tests before you push.
4. Open the page in a browser and try it with the keyboard only, at 200% zoom, in high contrast, and in Spanish.
5. Update `methodology.md` and the README if behavior changes.

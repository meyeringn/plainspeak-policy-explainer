# PlainSpeak Policy Explainer

> **This project is archived (December 2026).** The tool still works, and nothing you paste leaves your browser, but it's no longer being updated.

[![Tests](https://github.com/meyeringn/plainspeak-policy-explainer/actions/workflows/tests.yml/badge.svg)](https://github.com/meyeringn/plainspeak-policy-explainer/actions/workflows/tests.yml) [![Accessibility check](https://github.com/meyeringn/plainspeak-policy-explainer/actions/workflows/accessibility.yml/badge.svg)](https://github.com/meyeringn/plainspeak-policy-explainer/actions/workflows/accessibility.yml) [![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/meyeringn/plainspeak-policy-explainer/badge)](https://scorecard.dev/viewer/?uri=github.com/meyeringn/plainspeak-policy-explainer) [![License](https://img.shields.io/github/license/meyeringn/plainspeak-policy-explainer)](LICENSE) [![Latest release](https://img.shields.io/github/v/release/meyeringn/plainspeak-policy-explainer?label=release)](https://github.com/meyeringn/plainspeak-policy-explainer/releases/latest)

**A free, browser-only civic accessibility tool. Paste any public policy text and PlainSpeak scores its reading level, marks up every piece of bureaucratic jargon like an editor's red pen, grades it against the federal plain-language guidelines, and drafts a plainer version.**

🔗 **Live tool:** https://meyeringn.github.io/plainspeak-policy-explainer/

![No backend](https://img.shields.io/badge/backend-none-1D232B)
![Privacy](https://img.shields.io/badge/data-stays%20in%20your%20browser-1D232B)
![Accessibility](https://img.shields.io/badge/built%20for-screen%20readers%20%26%20dyslexia-1D232B)

**Data last verified:** November 2026

---

## Why this exists

Government can't be truly accessible if people can't understand what it writes.

Most U.S. adults read comfortably around a 7th or 8th grade level, yet many ordinances, agency policies, legal notices, and public documents are written several grades above that. The people these documents are meant to inform are often the ones most likely to struggle to read them.

That isn't a literacy problem. It's a communication problem.

PlainSpeak treats plain language as civic infrastructure. Clear writing helps Disabled people, people learning English, older adults, students, busy parents, and honestly anyone trying to understand how government affects their daily life.

The goal isn't to replace official documents. It's to make them understandable.

## What it does

**📊 Reading grade, before and after.** Flesch-Kincaid Grade Level and Flesch Reading Ease, with a plain statement of who the original text shuts out.

**🖍 Redline view.** Your original text, marked up the way an editor would: removed words struck through in red, plain words written in. Select any mark to see why it changed. Screen readers hear "Removed" and "Added" for every edit.

**⚠️ Meaning watch.** Words with legal weight (*shall*, *provided that*, *notwithstanding*, *hereby*) are circled so a person checks that the plain version still means the same thing.

**📘 Keep and explain.** Real terms you'll meet again in the process, like *paratransit*, *reasonable accommodation*, *variance*, or *provisional ballot*, are kept and explained the first time instead of erased.

**✅ Plain Language Report Card.** Eight checks adapted from the Federal Plain Language Guidelines: reading grade, sentence length, long sentences, passive voice, jargon density, hidden verbs, talking to the reader as "you," and "must" instead of "shall." Print it, save it as a PDF, or download it as Markdown to attach to a public comment.

**✍️ Plain-language first draft.** Rule-based, not AI. Adjusts for five audiences, from a 12-year-old to a policymaker.

**🌎 Four languages.** The interface is in English, Español, 简体中文, and Tiếng Việt, four of Philadelphia's most widely spoken languages. (The text it analyzes must be English.)

**♿ Read your way.** Dyslexia-friendly font, high contrast, text resizing, keyboard access, screen reader announcements, reduced motion, and skip navigation.

**📜 Founding documents.** Try the Declaration of Independence, Articles of Confederation, Constitution, Emancipation Proclamation, or the UN Convention on the Rights of Persons with Disabilities (CRPD). The America 250 theme is still available as a toggle.

**🔗 Share links.** Copy a link that reloads the same analysis.

## Everything stays in your browser

There is no server, no tracking cookies, no API, and no AI model running anywhere. Page visits are counted anonymously with GoatCounter (page path only, never your text). Your text only leaves your device if you copy a share link and send it yourself.

## How it works

1. Open the live site.
2. Paste any ordinance, policy, regulation, agenda, or legal notice, or choose a founding document.
3. Select **Analyze the writing**.
4. Read the five sheets: reading grade, redline, report card, jargon list, and first draft.

See [methodology.md](methodology.md) for the formulas, the rule types, and the report card thresholds.

## Files

| File | What it holds |
|---|---|
| `index.html` | The page: layout, styles, and the code that draws results |
| `engine.js` | Scoring, the plain-language rules, the redline, and the report card. No DOM, no network. |
| `i18n.js` | Every interface string in four languages |
| `tests/engine.test.js` | Tests for the engine |
| `AGENTS.md` | Ground rules for anyone, human or AI, changing this repo |

No frameworks, no build step, no dependencies. Hosted on GitHub Pages.

## Run the tests

You need Node.js 18 or newer. Nothing to install.

```bash
node --test tests/*.test.js
```

The tests also run on every pull request through GitHub Actions. They guard promises the tool makes to readers: "may" keeps its meaning, "she said" is never changed, replacements are never rewritten twice, explanations never get split in half, and every rule uses identity-first language.

## Roadmap

- Spanish-language analysis (rules and scoring, not just the interface)
- Side-by-side comparison of two versions of a document
- A local government document library
- A browser extension for public policy websites

## Part of a civic technology portfolio

PlainSpeak is one of several open-source civic technology projects focused on accessibility, disability justice, climate resilience, and democratic participation, including CanopyWatch, FloodRisk Philly, Transit Carbon Calculator, and UpLift. More at https://github.com/meyeringn.

## License

MIT. Use it. Fork it. Improve it. Clear government communication should belong to everyone.

Built in Philadelphia.

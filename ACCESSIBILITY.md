# Accessibility Statement: PlainSpeak

I'm a Disabled civic technologist, and I build PlainSpeak with Disabled people as the primary user, not an afterthought. This page says what has been tested, what I know still needs work, and how to tell me about a barrier.

**Live tool:** https://meyeringn.github.io/plainspeak-policy-explainer/

## Target

PlainSpeak aims to meet the **Web Content Accessibility Guidelines (WCAG) 2.2, Level AA**.

## How it's tested

- **Automated, on every change:** before a change goes live, axe-core checks each page against WCAG 2.2 A and AA rules at phone (375px) and desktop (1280px) widths. Any failure is flagged on the pull request. [See the latest results](https://github.com/meyeringn/plainspeak-policy-explainer/actions/workflows/accessibility.yml).
- **Automated, every week:** each live tool is scanned with axe-core against WCAG 2.1 A and AA rules. [See the latest results](https://github.com/meyeringn/meyeringn.github.io/actions/workflows/accessibility-check.yml).
- **Reduced motion:** the tool respects your device's "reduce motion" setting.
- **Languages and reading supports:** English, Spanish, Chinese, and Vietnamese, with built-in high-contrast mode, a dyslexia-friendly font, and text resizing.
- **Manual review:** not yet completed. Planned: keyboard-only use, NVDA and VoiceOver screen readers, and 200% zoom on a phone-width screen.

Automated tools catch only some barriers. Until the manual review is done, please treat this tool as tested by machine, not yet by people.

## Fixed in November 2026

The first automated scan found issues that are now fixed: labeling for the reading-supports toolbar and the text-size buttons' spoken names (now matching the words you see on screen).

## Added in the November 2026 redesign

- **Redline marks** are real buttons. Each one says "Removed:" and "Added:" to screen readers, because most screen readers do not announce strikethrough. Selecting a mark opens its explanation, and `aria-expanded` reports whether it is open.
- **Report card** results use a check or cross symbol, a written "Met" or "Needs work" label, and color, so the result never depends on color alone.
- **New colors** were checked with a contrast calculator. Body text is at least 7.4:1 on the paper background; the red pen color is 6.4:1 and the inserted-text green is 7.5:1. The ruled lines on the text box are decorative.
- **Translations** cover every new label in Spanish, Chinese, and Vietnamese. Meaning-watch notes are written in English and are marked `lang="en"` so screen readers switch voices.

## Known issues

| Issue | Who it affects | Workaround | Status |
| --- | --- | --- | --- |
| Reading-level scores use the Flesch-Kincaid formula, which was designed for English. | Readers using Spanish, Chinese, or Vietnamese | Treat scores in other languages as rough guides. | By design |
| The analysis and rewrite only work on English text, even when the interface is in another language. | People who want to check a Spanish, Chinese, or Vietnamese notice | None yet. | Planned |
| Meaning-watch notes are English-only. | Readers using the Spanish, Chinese, or Vietnamese interface | The notes are marked as English so screen readers switch voices. | Planned |

## Report a barrier

If something in PlainSpeak doesn't work for you, I want to know.

- [Open an issue](https://github.com/meyeringn/plainspeak-policy-explainer/issues/new?title=Accessibility%20barrier) (requires a free GitHub account), or
- Email meyeringn@gmail.com with "Accessibility" in the subject line.

Please describe what you were trying to do, what happened, and what device, browser, or assistive technology you use. I aim to reply within 5 business days.

**Last updated:** November 2026

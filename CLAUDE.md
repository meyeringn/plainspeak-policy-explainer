@AGENTS.md

## Notes for Claude Code
- Run `node --test tests/*.test.js` after every change.
- `index.html` has a Content-Security-Policy meta tag that allows Google Fonts, the OpenDyslexic font on cdn.jsdelivr.net, and GoatCounter. AGENTS.md already rules out new outside requests; if one is ever approved, update the CSP too.

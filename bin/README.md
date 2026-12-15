# bin — non-production material

This directory is intentionally outside the Astro application. Nothing in `bin/` is imported by the production build or deployed as a public route.

| Path | Contents |
| --- | --- |
| `legacy-site/` | Former Jekyll configuration, layouts, and standalone HTML pages superseded by Astro routes |
| `source-content/english/` | Earlier English HTML story files; published editions now live in `src/content/editions/en/` |
| `source-content/hinglish/` | Earlier Romanized Hindi translation files; published editions now live in `src/content/editions/hinglish/` |
| `source-content/banglish/` | Earlier Romanized Bangla translation files; published editions now live in `src/content/editions/banglish/` |
| `project-notes/` | Historical QA notes, manuscripts, and planning files |

Use `src/content/editions/` for all active published story content. Do not update archived copies as if they were production editions. Remove an archived item when it has no remaining reference value; this directory is not a second source tree.

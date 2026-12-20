# Console UI Redesign — Runbook

## Kaise kaam karta hai (functionality kyu nahi toot-ti)

Console ka Angular bundle (JS) **as-is** hai. Poora redesign ek **pure-CSS override
layer** hai jo bundle ki stylesheet ke BAAD load hota hai. Isse:

- Koi Angular rebuild nahi chahiye.
- Koi route, API call, test-id, label (JS side) nahi badla.
- Sirf look badalti hai: colors, fonts, spacing, sidebar layout.

Ek exception: i18n rebrand ("Zitadel" -> "Rightful ID" text) JS chunks me hua tha,
wo guarded perl se kiya gaya tha aur `node --check` se verify kiya gaya tha.
Wo alag commit hai, chaho to sirf wo revert kar sakte ho.

## Files (kya-kya badalta hai)

| Kaam | File |
|---|---|
| **Master skin (yahi edit karo)** | `local/console-redesign/skin/rightful-skin.css` |
| Injector script (skin + logo + fonts copy karta hai, index.html patch karta hai) | `local/console-redesign/brand/inject.mjs` |
| Deployed static dir (repo me commit hota hai) | `local/zitadel-core-wt/internal/api/ui/console/static/` |
| - served skin copy | `.../static/assets/brand/rightful-skin.css` |
| - fonts (Geist) | `.../static/assets/brand/fonts/` |
| - logo/favicon | `.../static/assets/brand/console-logo.svg`, `favicon.ico` |
| - index.html (title + skin link) | `.../static/index.html` |
| Design system reference (read-only) | https://github.com/rightful-labs/craft-science (clone: `/tmp/craft-science`) |

## Workflow (edit ke baad)

```
cd local/console-redesign/brand
node inject.mjs ../zitadel-core-wt/internal/api/ui/console/static   # skin copy + index patch
cd ../zitadel-core-wt
git add internal/api/ui/console/static/
git commit -m "..." && git push fork rightful-core
# phir Railway deploy (neeche)
```

## Manual revert (sab se aasan tarika)

UI wapas purana (Zitadel default) karna ho to:

1. `local/zitadel-core-wt/internal/api/ui/console/static/index.html` kholo.
2. Ye line delete karo:
   `<link rel="stylesheet" href="./assets/brand/rightful-skin.css">`
3. Commit + push + Railway deploy.

Bas. Skin link hatate hi console 100% original bundle look pe aa jata hai
(kyunki CSS layer hi sab kuch carry karti hai).

Sirf i18n text revert karna ho (Zitadel wapas):
`git log --oneline` me i18n rebrand wala commit dhoondo (message me "i18n"/"Zitadel"
hoga) aur `git revert <sha>` karo.

## Deploy (Railway)

```
cd local
export RAILWAY_PROJECT_ID=76407c6c-d3bb-45b8-ba91-27d6398341ff \
       RAILWAY_ENVIRONMENT_ID=9602258e-7b6e-469f-a33c-df5be779ecdd
SHA=$(git -C ../zitadel-core-wt rev-parse HEAD)   # ya current repo ka sha
RAILWAY_CALLER="skill:use-railway@1.9.0" railway api -f deploy.graphql \
  --variables "{\"environmentId\":\"9602258e-7b6e-469f-a33c-df5be779ecdd\",\"serviceId\":\"2d1ead2d-8600-40b3-a9eb-1e0b95428e14\",\"commitSha\":\"$SHA\"}"
# status: railway api -f dep-status.graphql --variables '{"id":"<deployId>"}'
```

## Skin file ke sections (rightful-skin.css)

- 0-16: tokens + Material M3 overrides + buttons/cards/tables/forms (original pass)
- 17-22: app shell (left sidebar, fixed header, gray canvas, floating card)
- 23.x: **Craft Science design system layer** (Geist font, 224px side menu,
  56px app bar, 12px card radius, 8px control radius, craft light+dark tokens,
  focus ring, code-block surface)

Dark theme = `cnsl-root.dark-theme` selector ke under same tokens re-declare hote
hain (custom props resolve-at-declaration-site ki wajah se zaroori hai).

## Verify (screenshots)

`/home/dex/tmp/pptr/console-audit.js` — login karke 5 pages + theme-toggle test
chalata hai, 0 JS errors check karta hai:
`node console-audit.js /tmp/out dark` / `node console-audit.js /tmp/out light`
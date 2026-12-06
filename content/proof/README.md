# THE VAULT — adding evidence

Every certificate, award, ranking, participation record or piece of research evidence is **one JSON file** in
`content/proof/records/<id>.json`. The `/proof` page, filters, counts and fullscreen viewer are generated from these
files — no design or code change is needed to add one.

## Add a record

1. Keep the original document private. Make a **public-safe copy**: redact ID numbers, birth dates, school names,
   addresses and QR payloads. Never commit an unredacted original.
2. Put the public files in `public/proof/<id>/` (PNG, JPG, WebP or PDF; keep each under 8 MB). For a PDF, add a
   first-page thumbnail too:
   ```sh
   pdftoppm -png -r 60 -f 1 -l 1 public/proof/<id>/file.pdf /tmp/th && \
   ffmpeg -i /tmp/th-1.png -vf scale=600:-2 -c:v libwebp -quality 82 public/proof/<id>/thumb.webp
   ```
3. Copy an existing record (e.g. `glyphproof-paper.json`) to `<id>.json` and edit it. The file name must equal `id`.
4. Run `npm run proof:check`, then `npm run build`. The build fails with a clear message if a record is invalid.

## Fields

| field | notes |
|---|---|
| `id` | lowercase-with-dashes, unique, equals the file name |
| `type` | `certificate` · `award` · `ranking` · `participation` · `research` · `submission` |
| `category` | `ai` · `security` · `hackathon` · `research` · `robotics` · `programming` · `community` · `other` |
| `issuer` | exactly as printed on the document |
| `date` | `YYYY`, `YYYY-MM` or `YYYY-MM-DD` — use only the precision you actually know |
| `scope` | `individual` or `team` (+ `team` name). Never present a team result as individual. |
| `outcome`, `round` | only if documented. A qualification rank is not a final rank. |
| `evidence` | `source-verified` (a linkable official source or a checkable artifact) · `owner-reported` · `draft` |
| `source`, `verifyUrl` | official result page, issuer verification link, or repository file |
| `media[]` | `{kind:"image",src,width,height,alt}` · `{kind:"pdf",src,thumb,thumbWidth,thumbHeight,pages,alt}` · `{kind:"data",src,label}` |
| `projects[]` | slugs from `content/projects.ts` to cross-link |
| `publish` | `false` keeps the record out of the site (it only increases the “awaiting evidence” count) |
| `featured` | marks a verified highlight with the vermilion dot |
| `rightsReviewed` | must be `true` before publishing: you checked consent, redactions and the right to republish |

Rules enforced by the schema: drafts cannot be published; published records need `rightsReviewed: true`;
`source-verified` needs a source or verification URL; media must live under `/proof/<id>/`.

## Unpublish

Set `publish: false` and delete the files from `public/proof/<id>/`. Files that were already public may have been
cached or copied elsewhere.

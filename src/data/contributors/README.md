# Contributors directory

Each contributor profile on the ContribQuest website is **one JSON file** in this folder.

- The filename must be your lowercase GitHub username: `your-username.json`.
- The `github` field inside the file must match the filename.
- Copy the template from [`docs/contributor-template.json`](../../../docs/contributor-template.json).
- Run `npm run validate:contributors` before opening your pull request.

Example file: `src/data/contributors/ada-lovelace.json`

```json
{
  "name": "Ada Lovelace",
  "github": "ada-lovelace",
  "bio": "Frontend learner exploring open source. I enjoy turning design ideas into accessible interfaces.",
  "skills": ["JavaScript", "React", "Git"],
  "links": {
    "portfolio": "https://example.com"
  }
}
```

Rules enforced by `npm run validate:contributors`:

- `name`: 2–60 characters.
- `github`: valid lowercase GitHub username and matches the filename.
- `bio`: 20–280 characters.
- `skills`: 1–8 items, each 24 characters or fewer, no duplicates.
- `links` (optional): up to 4 links using the keys `portfolio`, `website`, `linkedin`, `x`, `blog`, or `youtube`. Every link must be a public `https://` URL.
- No other fields are allowed.

Only `.json` files are loaded as profiles. Files like this README are ignored by the website. Any other file placed in this folder fails validation.

For a contributor profile pull request, keep the change focused on your own profile file only. The GitHub Actions check rejects unrelated file changes and prevents existing profile files from being deleted.

Once your pull request is merged, Vercel rebuilds the site and your profile appears automatically. No database, account, or manual admin step is needed.

# ContribQuest

Learn open source by actually contributing, not by watching tutorials.

## Project overview

### The problem

Beginners want to contribute to open source but don't know how to make their first contribution. They read documentation, watch tutorials and understand Git commands, yet still hesitate when facing their first real pull request.

### The product

ContribQuest turns learning open-source contribution into a series of practical missions. Every mission ends with a real pull request to this repository — no simulations, no fake statistics, and no test accounts.

Imagine opening the website:

> Welcome to ContribQuest!
>
> Your first mission: Help us build our community. Add your developer profile to our website.

Mission 1 walks a beginner through:

1. Forking the GitHub repository.
2. Cloning the fork locally.
3. Finding the contributors directory.
4. Creating a profile from the provided template.
5. Validating and previewing the profile locally.
6. Committing and pushing the branch.
7. Opening a pull request and responding to review.

After the pull request is merged, the profile appears automatically in the contributor directory and on the landing page.

### Missions

| Mission | What you learn | Where the contribution lands |
| --- | --- | --- |
| Add Your Profile | Fork, clone, branch and open your first PR | `src/data/contributors/<username>.json` |
| Add a Useful Resource | Working with project files and content | `docs/resources/` |
| Fix Documentation | Finding and fixing small documentation issues | Existing docs and mission copy |
| Improve a UI Component | Making focused code changes | `src/components/` |
| Add a New Feature | Branching, scoping and collaboration | `src/` + a discussed issue |

All five missions include detailed steps, copyable commands, prerequisites, time estimates, skill tags, and links to the relevant project files. Mission 1 is fully actionable; Missions 2–5 explain realistic workflows grounded in the real repository structure.

## Features

- **Landing page** with a clear explanation of the workflow and live contributor preview.
- **Mission dashboard** with all five missions, overall local checklist progress, and achievements.
- **Mission detail pages** with step-by-step guidance, copyable commands/snippets, accessible checkboxes, completion state, and progress reset.
- **Contributor directory** with search, skill filters, result counts, and honest empty states until real profiles are merged.
- **Contributor profiles** with skills, links, GitHub profile link, and evidence-backed contributor achievement.
- **GitHub pull request tracker** that checks real pull requests in this repository using GitHub's public REST API — no token required.
- **Achievements** that clearly separate local learning badges from verified merged contributions.
- **Persistent progress** stored in the browser with `localStorage`.
- **Contributor validation** shared between a local CLI script and GitHub Actions.
- **Responsive layout and accessibility**: keyboard-accessible controls, visible focus styles, skip link, semantic headings, alt text, reduced-motion support, and SPA-friendly 404 pages.

### Technology stack

- **Frontend:** Vite, React 19, React Router 7, Tailwind CSS v4, Lucide icons.
- **Storage:** browser `localStorage` for mission checklists and saved PR checks. There is no backend, database, or authentication.
- **Data:** mission content in `src/data/missions.js`; contributor profiles as JSON files in `src/data/contributors/`.
- **PR tracking:** unauthenticated `fetch` calls to GitHub's public REST API.
- **Tests:** Node's built-in test runner.
- **CI:** GitHub Actions validates contributor profiles and contributor PR file scope.
- **Hosting:** static build deployable to Vercel, with SPA rewrites configured in `vercel.json`.

The original concept mentioned a possible Python/FastAPI backend, GitHub API tokens, and Supabase. Those are intentionally out of scope for this MVP so the project stays static, free to host, and honest about what it knows.

## Local setup

Requires Node.js **20.19+ or 22.12+** and npm.

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open the local URL printed by Vite (by default `http://localhost:5173`).

### Available scripts

```bash
npm run dev                    # start the development server
npm run build                  # production build in dist/
npm run preview                # preview the production build
npm test                       # run the automated Node tests
npm run validate:contributors  # validate every contributor profile
```

### Routes

| Path | Page |
| --- | --- |
| `/` | Landing page |
| `/missions` | Mission dashboard, achievements, and PR tracker (`#verify-pr` jumps to the tracker) |
| `/missions/:missionId` | Mission details and local step checklist |
| `/contributors` | Contributor directory with search and skill filters |
| `/contributors/:username` | Contributor profile (case-insensitive username lookup) |
| `*` | 404 page |

Mission IDs are `add-profile`, `add-resource`, `fix-docs`, `improve-ui`, and `add-feature`.

## GitHub PR tracking

The PR tracker lives on the mission dashboard and is linked from Mission 1's final step. A visitor can enter:

- their GitHub username, and
- a pull request number or a full GitHub pull request URL.

What happens before and during a check:

1. **Input validation:** the username must be a valid GitHub handle. A URL must point to a pull request in `gouthamkumar137-integris/Zero2PR`. A URL for another repository is rejected as **Invalid** without making a network request.
2. **Public API request:** the app calls
   `GET https://api.github.com/repos/gouthamkumar137-integris/Zero2PR/pulls/<number>`
   with standard JSON headers and **no Authorization header**. No GitHub personal access token is ever requested, stored, or sent.
3. **Author check:** the pull request author returned by GitHub must match the entered username. A mismatch is shown as **Invalid**.
4. **Status mapping:**
   - **Open** — open and waiting for review or merge (includes draft state).
   - **Merged** — GitHub reports a merged pull request (`merged_at` or `merged: true`).
   - **Closed** — closed without merging.
   - **Invalid** — malformed input, URL from another repository, author mismatch, or pull request not found (`404`).
5. **Error handling:** network failures, GitHub server errors, unexpected responses, and rate limits are shown separately from PR status. A rate limit (`403` with `x-ratelimit-remaining: 0`, or `429`) includes the reset time when GitHub provides it. Unauthenticated GitHub API requests are limited to 60 per hour per IP address.
6. **Saved checks:** successful checks are stored in this browser under `contribquest:tracked-prs:v1`, up to 20 entries. Each saved row can be refreshed (re-checked against GitHub) or removed.

Because this is a static frontend, PR status is not cached on a server. The app only claims a contribution is verified when a merged pull request is confirmed from the GitHub API response.

## Progress and achievements

Local learning progress is stored in `localStorage` under `contribquest:progress:v1`. Reloading the page or returning later keeps checked steps and completed missions. Progress is per-browser, so clearing site data or switching devices resets the checklists.

Achievements are split into two deliberately separate groups:

- **Local learning badges** (`First step`, `Mission finisher`, `Roadmap complete`) come only from checklists saved in the browser. They are labelled as local progress.
- **Verified contributions** come only from a **merged** pull request in this repository that was checked through the GitHub API and saved with an author, repository, PR number, URL, and verification timestamp. Open, closed, invalid, or locally completed checklists never award a verified badge.

Contributor profiles in the directory carry a verified contributor achievement because the profile JSON is present in the merged repository — that file is the evidence. Local checklist completion alone never awards it.

## Contribution workflow

1. **Follow a mission** on the website. Mission 1 is the recommended starting point.
2. **Work in your own fork** of `gouthamkumar137-integris/Zero2PR` on a new branch.
3. **Make a focused change.**
   - For Mission 1, copy `docs/contributor-template.json` to `src/data/contributors/<your-github-username>.json` (lowercase) and fill it in.
   - `github` must match the filename; `name` is 2–60 characters; `bio` is 20–280 characters; `skills` is 1–8 unique items; optional `links` use supported keys and public `https://` URLs.
4. **Validate locally:**

   ```bash
   npm run validate:contributors
   ```

5. **Open a pull request against `master`** using the repository PR template.
6. **Automated checks run in GitHub Actions** (`.github/workflows/validate-contributor.yml`):
   - Contributor profile PRs may only add or edit `src/data/contributors/<lowercase-username>.json`.
   - Unrelated file changes, deletions of existing profiles, and files outside the allowed pattern fail the check before validation runs.
   - The validator checks every JSON file, enforces the field rules, filename/username match, duplicate usernames, and rejects unexpected files in `src/data/contributors/`.
7. **After merge**, Vercel rebuilds the static site. The new JSON file is bundled automatically, so the contributor appears in the directory and on the landing page with no database or manual admin step.

Repository details are centralized in `src/lib/config.js` (owner `gouthamkumar137-integris`, repository `Zero2PR`, default branch `master`). Update that file if the repository is renamed or moved.

## Project structure

```text
src/
  components/          cards, steps, layout, tracker, achievements, and UI primitives
  components/home/     landing page sections
  data/missions.js     all mission content, separate from UI
  data/contributors/   one JSON file per contributor + folder README
  lib/achievements.js  local vs verified achievement rules
  lib/prTracking.js    PR input parsing, GitHub public API check, saved checks store
  lib/progress.js      localStorage checklist store and progress calculations
  lib/contributors.js  contributor loading, validation, and lookup
  lib/contributorRules.js  shared profile validation rules
  lib/config.js        repository owner/name, branch, and URL helpers
  pages/               route components
  index.css            Tailwind theme tokens and base styles
docs/
  contributor-template.json
  resource-template.md
  resources/README.md
scripts/
  validate-contributors.mjs
tests/
  achievements.test.mjs
  contributorRules.test.mjs
  prTracking.test.mjs
.github/
  workflows/validate-contributor.yml
  PULL_REQUEST_TEMPLATE.md
  ISSUE_TEMPLATE/
```

## Testing

```bash
npm test
npm run validate:contributors
npm run build
```

The Node test suite covers contributor profile rules, PR input parsing, GitHub API state/error mapping, and achievement evidence (including ensuring local progress and non-merged PRs never award verified badges).

Before opening a UI pull request, also check the site manually at desktop and narrow mobile widths, including keyboard navigation and refresh persistence.

## License / usage

ContribQuest is an educational project. There is no backend, database, authentication, or paid service required to run it.

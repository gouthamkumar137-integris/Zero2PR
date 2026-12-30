import profileTemplate from '../../docs/contributor-template.json';
import resourceTemplate from '../../docs/resource-template.md?raw';
import {
  REPOSITORY,
  newIssueUrl,
  repoBlobUrl,
  repoTreeUrl,
  repoUrl,
} from '../lib/config';

export const DIFFICULTY_LEVELS = Object.freeze({
  beginner: { label: 'Beginner', rank: 1 },
  intermediate: { label: 'Intermediate', rank: 2 },
  advanced: { label: 'Advanced', rank: 3 },
});

const BRANCH = REPOSITORY.defaultBranch;

/**
 * All mission content lives here, separate from UI components.
 * Each step can include body paragraphs, terminal commands, code snippets,
 * a tip, and a mix of external links (href) and internal links (to).
 */
export const MISSIONS = [
  {
    id: 'add-profile',
    number: 1,
    title: 'Add Your Profile',
    summary:
      'Fork the repository, create your profile from the template, and open your first pull request. Once it is merged, your profile appears in the live directory.',
    description:
      'Your first real contribution. You will fork ContribQuest, add one small file about yourself, and open a pull request that puts your profile on this website.',
    objective:
      'Add your developer profile to src/data/contributors/ and get your pull request merged into the project.',
    difficulty: 'beginner',
    estimatedTime: '20–30 minutes',
    skills: ['Forking & cloning', 'Git branches', 'Commits & pushes', 'Pull requests'],
    prerequisites: [
      'A GitHub account',
      'Git installed on your computer',
      'Node.js 20.19+ (or 22.12+) for the local preview',
    ],
    repoLinks: [
      { label: 'Contributor template', href: repoBlobUrl('docs/contributor-template.json') },
      { label: 'Contributors folder', href: repoTreeUrl('src/data/contributors') },
      { label: 'Profile rules', href: repoBlobUrl('src/data/contributors/README.md') },
    ],
    steps: [
      {
        id: 'fork',
        title: 'Fork the repository',
        body: [
          'A fork is your own copy of the ContribQuest repository on GitHub. You can change your fork freely without affecting the original project.',
          'Open the repository on GitHub and choose Fork. Keep the repository name Zero2PR, then create the fork under your account.',
        ],
        tip: 'You will always work in your fork. When your work is ready, you will ask the original repository to pull your changes in through a pull request.',
        links: [
          { label: 'Fork ContribQuest on GitHub', href: repoUrl('/fork') },
          { label: 'View the original repository', href: repoUrl() },
        ],
      },
      {
        id: 'clone',
        title: 'Clone your fork',
        body: [
          'Cloning downloads your fork to your computer. Replace YOUR-USERNAME with your GitHub username before running the commands.',
          `This repository currently uses ${BRANCH} as its default branch, so that is the branch you will work from.`,
        ],
        commands: [
          {
            label: 'In your terminal',
            command: 'git clone https://github.com/YOUR-USERNAME/Zero2PR.git\ncd Zero2PR',
          },
        ],
        tip: 'Already cloned it earlier? Run git checkout master and git pull so you start from the latest version.',
      },
      {
        id: 'branch',
        title: 'Create a branch',
        body: [
          'A branch keeps your work separate from the main project. Give this one a short name that describes what you are adding, and use your own lowercase GitHub username in place of your-username.',
        ],
        commands: [
          {
            label: 'In your terminal',
            command: 'git checkout -b add-profile-your-username',
          },
        ],
        tip: 'Working on a branch means the original master branch in your fork stays clean and easy to update later.',
      },
      {
        id: 'find-directory',
        title: 'Find the contributors directory',
        body: [
          'Every contributor profile on this website is one JSON file inside src/data/contributors/. The site reads that folder at build time, so a merged file becomes a live profile.',
          'Open the folder in your editor to see how other contributors formatted their files, and read the README inside it for the exact rules.',
        ],
        links: [
          { label: 'Browse the contributors folder', href: repoTreeUrl('src/data/contributors') },
          { label: 'Read the profile rules', href: repoBlobUrl('src/data/contributors/README.md') },
        ],
      },
      {
        id: 'create-profile',
        title: 'Create your profile from the template',
        body: [
          'Copy the template into the contributors folder. The filename must be your lowercase GitHub username followed by .json.',
          'Open the new file and replace the example values with your own details. Keep the bio short and human, and list only skills you are genuinely learning or using.',
        ],
        commands: [
          {
            label: 'In your terminal',
            command: 'cp docs/contributor-template.json src/data/contributors/your-username.json',
          },
        ],
        snippets: [
          {
            label: 'What src/data/contributors/your-username.json looks like',
            code: JSON.stringify(profileTemplate, null, 2),
          },
        ],
        tip: 'The github field must match your filename exactly. If your GitHub username is ada-lovelace, your file is ada-lovelace.json.',
        links: [
          { label: 'Open the template on GitHub', href: repoBlobUrl('docs/contributor-template.json') },
        ],
      },
      {
        id: 'preview',
        title: 'Validate and preview locally',
        body: [
          'Check that your profile follows the rules, then start the development server and look at your profile on your own machine before opening a pull request.',
          'Replace your-username in the local URL with your GitHub username. Stop the server with Ctrl+C when you are finished.',
        ],
        commands: [
          { label: 'Install dependencies once', command: 'npm install' },
          { label: 'Check your profile file', command: 'npm run validate:contributors' },
          { label: 'Start the local site', command: 'npm run dev' },
        ],
        tip: 'Open http://localhost:5173/contributors/your-username after the server starts. Seeing your profile locally is a great sign that the data is valid.',
      },
      {
        id: 'commit',
        title: 'Commit your changes',
        body: [
          'A commit saves a snapshot of your work with a clear message. Stage only your profile file so the pull request stays focused.',
          'Replace your-username in the commit message with your GitHub username.',
        ],
        commands: [
          { label: 'In your terminal', command: 'git status' },
          {
            label: 'Stage only your profile',
            command: 'git add src/data/contributors/your-username.json',
          },
          {
            label: 'Commit your work',
            command: 'git commit -m "Add contributor profile for your-username"',
          },
        ],
        tip: 'Run git status again. Only your profile file should be staged before you commit.',
      },
      {
        id: 'push',
        title: 'Push your branch',
        body: [
          'Pushing uploads your branch to your GitHub fork so you can open a pull request from it. Use the same branch name you created earlier.',
        ],
        commands: [
          {
            label: 'In your terminal',
            command: 'git push -u origin add-profile-your-username',
          },
        ],
        tip: 'The -u flag links your local branch to the remote branch, so future pushes only need git push.',
      },
      {
        id: 'open-pr',
        title: 'Open a pull request',
        body: [
          'On GitHub, open your fork and choose Compare & pull request. The base repository should be the original ContribQuest repository, the base branch should be master, and the compare branch should be your add-profile-your-username branch.',
          'Give the pull request a clear title such as "Add contributor profile for your-username", fill in the checklist, and submit it. Automated checks will validate your file.',
          'If a check fails, read the message, fix the file on the same branch, commit, and push again. The pull request updates automatically.',
        ],
        links: [
          { label: 'Open the original repository', href: repoUrl() },
          {
            label: "GitHub's guide to pull requests from a fork",
            href: 'https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request-from-a-fork',
          },
        ],
      },
      {
        id: 'merge',
        title: 'Respond to review and wait for merge',
        body: [
          'A maintainer will review your pull request. If they ask for changes, make them on the same branch, commit, and push again — the pull request updates automatically.',
          'You can check the real status of your pull request at any time with the PR tracker on the mission dashboard. It uses GitHub\'s public API, so it works without signing in or creating a token.',
          'When your pull request is merged, Vercel rebuilds and deploys the website. Your profile then appears in the live contributor directory. That merged pull request is your first real open-source contribution.',
        ],
        tip: 'Be patient and kind in review. A merged pull request confirmed on GitHub — not a checked box — is what earns a verified contribution badge.',
        links: [
          { label: 'Check your pull request status', to: '/missions#verify-pr' },
          { label: 'See the contributor directory', to: '/contributors' },
          { label: 'Browse all missions', to: '/missions' },
        ],
      },
    ],
  },
  {
    id: 'add-resource',
    number: 2,
    title: 'Add a Useful Resource',
    summary:
      "Share one genuinely useful learning resource by adding a well-written Markdown file to the project's resources folder.",
    description:
      'Learn how to work with files in a real project: choose something valuable, follow a template, check your work, and explain your change in a pull request.',
    objective:
      'Add one high-quality resource entry to docs/resources/ that helps another beginner learn something useful.',
    difficulty: 'beginner',
    estimatedTime: '20–30 minutes',
    skills: ['Working with project files', 'Markdown', 'Focused pull requests'],
    prerequisites: [
      'Completed Mission 1 (or know how to fork, branch, and open a PR)',
      'A resource you have personally read, watched, or used',
      'Git installed on your computer',
    ],
    repoLinks: [
      { label: 'Resources folder', href: repoTreeUrl('docs/resources') },
      { label: 'Resource template', href: repoBlobUrl('docs/resource-template.md') },
      { label: 'Resources guide', href: repoBlobUrl('docs/resources/README.md') },
    ],
    steps: [
      {
        id: 'choose-resource',
        title: 'Choose a resource worth sharing',
        body: [
          'Pick something you have actually used and would recommend to another beginner: a clear article, a video, a free course, a small tool, or a reference guide about Git, open source, or building for the web.',
          'Check the existing entries first so you do not duplicate one. Avoid referral links, paid promotions, and resources that require a login to be useful.',
          'One excellent resource with a thoughtful explanation is more valuable than five mediocre links.',
        ],
        links: [
          { label: 'Browse existing resources', href: repoTreeUrl('docs/resources') },
          { label: 'Read the resources guide', href: repoBlobUrl('docs/resources/README.md') },
        ],
      },
      {
        id: 'branch',
        title: 'Sync your fork and create a branch',
        body: [
          'Start from your fork of ContribQuest — the same fork you used in Mission 1. On GitHub, open your fork and use Sync fork if it is behind the original repository.',
          'Then create a fresh branch from master. Replace your-topic with a couple of words describing the resource.',
        ],
        commands: [
          {
            label: 'In your terminal',
            command: 'git checkout master\ngit pull\ngit checkout -b add-resource-your-topic',
          },
        ],
        tip: 'If you no longer have the repository on your computer, clone your fork again first.',
      },
      {
        id: 'copy-template',
        title: 'Copy the resource template',
        body: [
          'Create a new Markdown file inside docs/resources/. Use lowercase words separated by hyphens for the filename, and include the .md extension.',
        ],
        commands: [
          {
            label: 'In your terminal',
            command: 'cp docs/resource-template.md docs/resources/your-resource-name.md',
          },
        ],
        links: [
          { label: 'Open the resource template', href: repoBlobUrl('docs/resource-template.md') },
        ],
      },
      {
        id: 'fill-template',
        title: 'Complete the resource entry',
        body: [
          'Open your new file and replace each placeholder. Explain what a learner will be able to do after using the resource and why you recommend it. Keep your summary original, specific, and concise.',
        ],
        snippets: [{ label: 'Template outline', code: resourceTemplate.trim() }],
        tip: 'Give the resource the title it actually uses, and make sure the level (beginner, intermediate, or advanced) is honest.',
      },
      {
        id: 'check',
        title: 'Check the file before committing',
        body: [
          'Open your link in a private browser window. If it asks you to log in or hits a paywall, choose a different resource. Preview the Markdown formatting in your editor.',
          'Check that the filename is unique, the heading levels are consistent, and there is no leftover placeholder text such as "Resource title" or "https://example.com".',
        ],
        tip: 'Read your entry aloud. If a friend who is new to open source would know why it matters, you are ready.',
      },
      {
        id: 'commit-push',
        title: 'Commit and push',
        body: [
          'Stage only your new resource file, commit it with a clear message, and push the branch to your fork. Replace your-resource-name and your-topic with the values you chose.',
        ],
        commands: [
          {
            label: 'In your terminal',
            command:
              'git add docs/resources/your-resource-name.md\ngit commit -m "docs: add resource on your-topic"\ngit push -u origin add-resource-your-topic',
          },
        ],
      },
      {
        id: 'open-pr',
        title: 'Open a pull request',
        body: [
          'Open a pull request from your branch to the original repository on master. In the description, explain what the resource is and why it is useful to a beginner.',
          'A maintainer will review the link and the write-up. Once it is merged, your resource becomes part of the project files.',
        ],
        links: [{ label: 'Open the original repository', href: repoUrl() }],
      },
    ],
  },
  {
    id: 'fix-docs',
    number: 3,
    title: 'Fix Documentation',
    summary:
      'Find one real documentation problem — a confusing step, a broken link, or a missing explanation — and fix it in a focused pull request.',
    description:
      'Documentation is how a project teaches. You will investigate a real issue from a reader’s point of view, make a precise fix, and explain what changed.',
    objective:
      'Resolve one documentation issue in README.md, docs/, or the mission instructions, and link it from your pull request.',
    difficulty: 'beginner',
    estimatedTime: '30–45 minutes',
    skills: ['Finding documentation issues', 'Technical writing', 'Focused pull requests'],
    prerequisites: [
      'A GitHub account and a fork of ContribQuest',
      'Comfort editing Markdown or JavaScript text files',
      'Node.js 20.19+ (or 22.12+) if you preview the site',
    ],
    repoLinks: [
      { label: 'Open issues', href: repoUrl('/issues') },
      { label: 'Documentation issue template', href: newIssueUrl('documentation.md') },
      { label: 'Project README', href: repoBlobUrl('README.md') },
    ],
    steps: [
      {
        id: 'find-issue',
        title: 'Find a documentation issue',
        body: [
          'Documentation lives in README.md, the docs/ folder, and the mission instructions in src/data/missions.js. Look for steps that are confusing, commands that fail, broken links, or explanations that assume too much.',
          'Check the open issues first. If someone already reported a problem, comment to say you are working on it. If it is new, open an issue using the documentation template and describe what you found.',
        ],
        links: [
          { label: 'Browse open issues', href: repoUrl('/issues') },
          { label: 'Open a documentation issue', href: newIssueUrl('documentation.md') },
          { label: 'Browse the docs folder', href: repoTreeUrl('docs') },
        ],
        tip: 'Small and specific beats large and vague. "The clone command does not explain where to run it" is a great issue.',
      },
      {
        id: 'confirm',
        title: 'Confirm the problem yourself',
        body: [
          'Before editing, reproduce the issue. Read the section in context, run the command if there is one, and click the links. Note the exact file and passage that is wrong or missing.',
          'Decide what the reader needs instead. If you spot several problems, keep this pull request focused on one issue and open separate issues for the rest.',
        ],
      },
      {
        id: 'branch',
        title: 'Create a branch',
        body: [
          'Sync your fork on GitHub if it is behind master, then update your local master branch and create a new branch for the fix. Replace short-description with a few words about the change.',
        ],
        commands: [
          {
            label: 'In your terminal',
            command: 'git checkout master\ngit pull\ngit checkout -b docs-short-description',
          },
        ],
      },
      {
        id: 'make-fix',
        title: 'Make a focused fix',
        body: [
          'Edit the source file. If you are changing a mission step, update src/data/missions.js. If you are changing a guide or the README, edit that file directly.',
          'Keep the tone clear, direct, and beginner-friendly. If the same instruction appears on another page, update it there too so the docs stay consistent.',
        ],
        links: [
          { label: 'Open README.md', href: repoBlobUrl('README.md') },
          { label: 'Browse docs/ on GitHub', href: repoTreeUrl('docs') },
        ],
      },
      {
        id: 'preview',
        title: 'Preview and check your change',
        body: [
          'Run the site locally and read the updated page in the browser. If you edited a Markdown file, preview it in your editor as well. Check every link you touched.',
          'Run a production build before committing to catch broken imports or syntax errors in mission content or components.',
        ],
        commands: [
          { label: 'In your terminal', command: 'npm install\nnpm run dev' },
          { label: 'Check the production build', command: 'npm run build' },
        ],
        tip: 'Stop the development server with Ctrl+C before running the build if your terminal asks for it.',
      },
      {
        id: 'commit-push',
        title: 'Commit and push',
        body: [
          'Stage the files you changed. The example below stages README.md — replace it with the file or files you actually edited. Then commit and push your branch.',
        ],
        commands: [
          {
            label: 'In your terminal',
            command:
              'git add README.md\ngit commit -m "docs: describe your fix"\ngit push -u origin docs-short-description',
          },
        ],
        tip: 'Run git status before committing to make sure no unrelated files are included.',
      },
      {
        id: 'open-pr',
        title: 'Open a pull request',
        body: [
          'Open a pull request against master. In the description, explain what was confusing and what you changed. If your work resolves an issue, include Closes #123 (replace 123 with the real issue number) so GitHub closes it when your pull request is merged.',
          'A maintainer will review your wording and accuracy. Once it is merged, the improved documentation is live for every future contributor.',
        ],
        links: [{ label: 'Open the original repository', href: repoUrl() }],
      },
    ],
  },
  {
    id: 'improve-ui',
    number: 4,
    title: 'Improve a UI Component',
    summary:
      "Work inside the existing codebase to improve a component's usability, accessibility, or responsive behaviour.",
    description:
      'Real projects evolve through careful, small UI improvements. You will read existing React code, understand its constraints, and make one change that measurably improves the experience.',
    objective:
      'Make one focused, tested improvement to an existing component in src/components/ and document it with before/after evidence.',
    difficulty: 'intermediate',
    estimatedTime: '45–90 minutes',
    skills: ['Reading React components', 'Tailwind CSS', 'Accessibility', 'Pull requests'],
    prerequisites: [
      'A GitHub account and a fork of ContribQuest',
      'Node.js 20.19+ (or 22.12+)',
      'A modern browser and a code editor',
      'Basic familiarity with React and CSS',
    ],
    repoLinks: [
      { label: 'Components folder', href: repoTreeUrl('src/components') },
      { label: 'Design tokens', href: repoBlobUrl('src/index.css') },
      { label: 'UI issue template', href: newIssueUrl('ui_improvement.md') },
    ],
    steps: [
      {
        id: 'choose',
        title: 'Choose one UI improvement',
        body: [
          'Look for an open issue describing a UI problem. If none matches, inspect these components for a focused improvement: Button, MissionCard, ContributorCard, and Navbar.',
          'Strong candidates include clearer keyboard focus, better layout on small screens, text that overflows its container, a missing empty state, or unclear hover and active feedback. Pick one specific problem.',
          'If no issue exists, open one using the UI improvement template and comment that you are working on it.',
        ],
        tip: 'Avoid purely cosmetic changes that rewrite the visual identity. The goal is a clear usability or accessibility win.',
        links: [
          { label: 'Browse open issues', href: repoUrl('/issues') },
          { label: 'Open a UI issue', href: newIssueUrl('ui_improvement.md') },
          { label: 'Open Button.jsx', href: repoBlobUrl('src/components/ui/Button.jsx') },
          { label: 'Open MissionCard.jsx', href: repoBlobUrl('src/components/MissionCard.jsx') },
          { label: 'Open ContributorCard.jsx', href: repoBlobUrl('src/components/ContributorCard.jsx') },
          { label: 'Open Navbar.jsx', href: repoBlobUrl('src/components/layout/Navbar.jsx') },
        ],
      },
      {
        id: 'reproduce',
        title: 'Set up and reproduce the problem',
        body: [
          'Run the site locally and confirm the problem on your own machine. Check it at a narrow mobile width as well as a desktop width. Write down what you expected and what actually happened.',
          'If the problem is visual, take a before screenshot or note the exact screen width where it occurs.',
        ],
        commands: [
          { label: 'In your terminal', command: 'npm install\nnpm run dev' },
        ],
      },
      {
        id: 'branch',
        title: 'Create a branch',
        body: [
          'Sync your fork on GitHub if needed, then create a fresh branch from master. Use a short kebab-case description of the change.',
        ],
        commands: [
          {
            label: 'In your terminal',
            command: 'git checkout master\ngit pull\ngit checkout -b ui-short-description',
          },
        ],
      },
      {
        id: 'read',
        title: 'Read the component before editing',
        body: [
          'Open the relevant file in src/components/ and search for where it is used in src/pages/ or other components. Understand its props, keyboard behaviour, and Tailwind classes before changing anything.',
          'Reuse the existing design tokens in src/index.css — warm paper backgrounds, charcoal ink, clay accent, and moss for completed states. Prefer changing the existing component over creating a parallel one.',
        ],
        links: [
          { label: 'Read the design tokens', href: repoBlobUrl('src/index.css') },
          { label: 'Browse all components', href: repoTreeUrl('src/components') },
        ],
      },
      {
        id: 'implement',
        title: 'Make one focused change',
        body: [
          'Fix the problem you reproduced without redesigning unrelated parts of the site. If a shared Button or Badge changes, check every place that uses it.',
          'Test keyboard interaction (Tab, Shift+Tab, Enter, Escape), visible focus, colour contrast, text wrapping, touch target size, and both narrow and wide screens. Keep the change small enough to explain in two sentences.',
        ],
        tip: 'If you cannot describe the change in one clear sentence, it is probably too large for a first UI pull request.',
      },
      {
        id: 'test',
        title: 'Test your change',
        body: [
          'Use your browser’s responsive mode to check mobile, tablet, and desktop widths. Keyboard-test every interaction you touched. Take an after screenshot for your pull request.',
          'Run the production build and preview it to make sure the deployed version behaves the same way as the dev server.',
        ],
        commands: [
          { label: 'In your terminal', command: 'npm run build\nnpm run preview' },
        ],
        tip: 'Before/after screenshots make a UI pull request much easier for a maintainer to review.',
      },
      {
        id: 'commit-push',
        title: 'Commit and push',
        body: [
          'Stage only the files involved in your change. The example below stages MissionCard.jsx — replace it with the files you actually changed. Then push your branch.',
        ],
        commands: [
          {
            label: 'In your terminal',
            command:
              'git add src/components/MissionCard.jsx\ngit commit -m "fix(ui): describe your improvement"\ngit push -u origin ui-short-description',
          },
        ],
      },
      {
        id: 'open-pr',
        title: 'Open a pull request',
        body: [
          'Open a pull request against master. Describe the problem, your solution, and how you tested it. Include before/after screenshots and link the related issue with Closes #123.',
          'Respond to review feedback with follow-up commits on the same branch. Once merged, your improvement ships to every learner who visits ContribQuest.',
        ],
        links: [{ label: 'Open the original repository', href: repoUrl() }],
      },
    ],
  },
  {
    id: 'add-feature',
    number: 5,
    title: 'Add a New Feature',
    summary:
      'Take a feature from idea to shipped: agree on the scope, plan the implementation, build it, test it, and work through code review.',
    description:
      'The most collaborative mission. You will practise the full open-source loop — proposing an idea, discussing it, implementing it cleanly, and iterating with a reviewer.',
    objective:
      'Propose, plan, build, and ship one small feature that makes ContribQuest more useful, with a pull request that closes a discussed issue.',
    difficulty: 'advanced',
    estimatedTime: '2–4 hours',
    skills: ['Branching & collaboration', 'Feature planning', 'React implementation', 'Code review'],
    prerequisites: [
      'Completed at least one earlier mission or opened a pull request before',
      'Node.js 20.19+ (or 22.12+) and a code editor',
      'Comfort with React, React Router, and Tailwind CSS basics',
      'Patience for a design discussion and code review',
    ],
    repoLinks: [
      { label: 'Open issues', href: repoUrl('/issues') },
      { label: 'Feature request template', href: newIssueUrl('feature_request.md') },
      { label: 'Project README', href: repoBlobUrl('README.md') },
    ],
    steps: [
      {
        id: 'propose',
        title: 'Start with an issue',
        body: [
          'Every new feature starts as a problem worth solving. Browse open issues first. If your idea is new, open a feature request that describes the problem, who it helps, and what success looks like.',
          'Examples of a good first feature scope: a difficulty filter on the mission dashboard, a copy-link button on contributor profiles, or a clearer prompt when checking pull request status. Larger ideas are welcome too — they may simply be split into smaller pull requests.',
        ],
        links: [
          { label: 'Browse open issues', href: repoUrl('/issues') },
          { label: 'Open a feature request', href: newIssueUrl('feature_request.md') },
        ],
        tip: 'Describe the learner problem before the solution. It leads to better design conversations.',
      },
      {
        id: 'scope',
        title: 'Agree on the scope',
        body: [
          'Wait for a maintainer to respond before writing code for anything large. Together, agree on what is in scope, what is explicitly out of scope, and how the feature should behave when it is empty, loading, or finished.',
          'Remember the project constraints: no backend, no authentication, no database. Mission progress stays in localStorage, and contributor data continues to come from JSON files merged through pull requests.',
        ],
      },
      {
        id: 'branch',
        title: 'Sync your fork and create a branch',
        body: [
          'On GitHub, open your fork and use Sync fork if it is behind. Then create a new feature branch from master. Replace short-name with a couple of words describing the feature.',
        ],
        commands: [
          {
            label: 'In your terminal',
            command: 'git checkout master\ngit pull\ngit checkout -b feature-short-name',
          },
        ],
      },
      {
        id: 'plan',
        title: 'Plan the implementation',
        body: [
          'Map the change onto the existing structure: mission content lives in src/data/, shared helpers in src/lib/, reusable UI in src/components/, and routed pages in src/pages/. Reuse existing Button, Badge, and card patterns wherever possible.',
          'Write down the files you expect to touch and the smallest version that solves the problem. If you discover the plan needs to grow, go back to the issue and explain why before building it.',
        ],
        links: [
          { label: 'Read the project README', href: repoBlobUrl('README.md') },
          { label: 'Browse src/lib', href: repoTreeUrl('src/lib') },
          { label: 'Browse src/pages', href: repoTreeUrl('src/pages') },
        ],
      },
      {
        id: 'build',
        title: 'Build in small commits',
        body: [
          'Implement the smallest complete version of the feature. Keep existing missions, navigation, progress tracking, and contributor pages working. Commit each time a small piece works so review is easier.',
          'Make the feature responsive, keyboard-accessible, and consistent with the existing interface. Do not add a new dependency unless the issue explains why it is needed.',
        ],
        commands: [
          { label: 'In your terminal', command: 'git status\ngit add src/\ngit commit -m "feat: describe the feature"' },
        ],
        tip: 'Avoid unrelated refactors in a feature pull request. Open a separate issue if you spot cleanup work.',
      },
      {
        id: 'test',
        title: 'Test the whole flow',
        body: [
          'Run the production build and manually test the new feature plus anything it touches. Check mobile and desktop layouts, keyboard navigation, empty states, and what happens after a page refresh.',
          'If you added or changed progress data, confirm it survives a refresh and that existing localStorage progress still loads. If you touched contributor handling, run the contributor validator.',
        ],
        commands: [
          { label: 'In your terminal', command: 'npm run validate:contributors\nnpm run build\nnpm run preview' },
        ],
      },
      {
        id: 'open-pr',
        title: 'Push and open a pull request',
        body: [
          'Push your branch and open a pull request against master. In the description, explain the problem, your approach, what you tested, and include screenshots or a short clip for visual changes. Write Closes #123 (using the real issue number) so the issue closes when the pull request merges.',
        ],
        commands: [
          { label: 'In your terminal', command: 'git push -u origin feature-short-name' },
        ],
        links: [{ label: 'Open the original repository', href: repoUrl() }],
      },
      {
        id: 'review',
        title: 'Work through code review',
        body: [
          'A maintainer may ask questions or request changes. Reply on the pull request, push follow-up commits to the same branch, and re-request review when you are ready.',
          'Once the change is approved and merged, your feature becomes part of a real open-source project that other learners use. That is the full open-source collaboration loop.',
        ],
        tip: 'Receiving feedback is part of the skill. Ask for clarification when a comment is unclear, and keep the discussion focused on the work.',
        links: [
          { label: 'Explore more missions', to: '/missions' },
          { label: 'Meet the contributors', to: '/contributors' },
        ],
      },
    ],
  },
];

export function getMissionById(id) {
  return MISSIONS.find((mission) => mission.id === id) ?? null;
}

export function getMissionByNumber(number) {
  return MISSIONS.find((mission) => mission.number === number) ?? null;
}

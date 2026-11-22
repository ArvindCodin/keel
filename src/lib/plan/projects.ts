import type { Project } from "./types";

export const projects: Project[] = [
  {
    id: "p0",
    code: "P0",
    title: "dev-journal",
    when: "Nov 2026 onward",
    why: "Not a course and not a portfolio. It is the private notebook the rest of the plan writes into, so you can see what you did not understand.",
    proves: "Git habit, gap register, problem log, parking lot",
    items: [
      {
        id: "p0-repo",
        text: "Private repo, pushed from the terminal",
        detail:
          "On GitHub, New repository, name it dev-journal, set Private, and do not add a README there. On your laptop: git init, commit, then git push. Uploading files in the browser does not count. Nobody else should be able to open this repo.",
      },
      {
        id: "p0-files",
        text: "README, gaps.md, problem-log.md, parking-lot.md",
        detail:
          "README: one paragraph saying this is private notes, not a project to show. gaps.md: one line each time you do not understand something, so it does not disappear. problem-log.md: the bug, what you tried, what fixed it. parking-lot.md: ideas you will not build this week. Four files. Nothing else yet.",
      },
      {
        id: "p0-commit",
        text: "A commit at the end of every session",
        detail:
          "When you stop, git add and git commit. A boring message is fine: \"lecture 0, stuck on input\". The point is a history you can look back at, not a clever message. This box stays open because the habit does not finish.",
      },
    ],
  },
  {
    id: "p1",
    code: "P1",
    title: "Expense-tracker CLI",
    when: "Dec 2026",
    why: "CS50P hands you problem sets. This is the first program you invent, so you find out whether you can start from a blank file.",
    proves: "Python fundamentals, file I/O, validation, first tests",
    items: [
      {
        id: "p1-io",
        text: "Reads and writes a file. Validates input.",
        detail:
          "A small Python program that saves expenses to a file and refuses a blank amount or a date that is not a date. If it only works when you type the happy path, it is not done.",
      },
      {
        id: "p1-test",
        text: "Tests from the first week, not after",
        detail:
          "Write a test the same week as the function. A test you add at the end only checks that you remember the answer.",
      },
      {
        id: "p1-git",
        text: ".gitignore, no secrets, type hints, Ruff",
        detail:
          ".gitignore keeps the real expense file and any keys out of git. Type hints and Ruff are so the file is still readable in January, not so you can say you used a linter.",
      },
      {
        id: "p1-kata",
        text: "Two extra katas, from blank",
        detail:
          "Two tiny programs, new files, no tutorial next to you. That is the check that the expense tracker was not copied.",
      },
    ],
  },
  {
    id: "p2",
    code: "P2",
    title: "API-consuming CLI",
    when: "Dec 2026 – Jan 2027",
    why: "P1 talks to a file. This one talks to someone else's server, which fails in ways a file does not.",
    proves: "OOP, pytest, typing, errors, HTTP from the client side",
    items: [
      {
        id: "p2-oop",
        text: "Classes, not a single script",
        detail:
          "Split it into objects, for example one that fetches and one that prints. One long script is harder to test and harder to explain out loud.",
      },
      {
        id: "p2-err",
        text: "Errors handled, logging instead of print",
        detail:
          "If the API is down or the JSON is the wrong shape, the program says so and exits. logging, not print, so you can turn the noise off.",
      },
      {
        id: "p2-tests",
        text: "8+ pytest tests",
        detail:
          "A good response, a bad response, and a failed request should each have a test. Eight is the floor, not a target to pad.",
      },
      {
        id: "p2-types",
        text: "Type checker clean",
        detail: "Run the type checker and leave it with nothing to say. The types are how you remember what the API returns.",
      },
    ],
  },
  {
    id: "p3",
    code: "P3",
    title: "Tracker API",
    when: "Jan – May 2027",
    why: "You have only called other people's APIs. This is the first one you run, so you own the database, the passwords, and the deploy.",
    proves: "SQL, REST, auth, migrations, tests, Docker, deploy, one AI endpoint",
    items: [
      {
        id: "p3-rest",
        text: "Resource-style routes, pagination, validation",
        detail:
          "URLs name the thing, like /expenses, not /doStuff. Long lists come back one page at a time. Bad input gets a clear error, not a crash.",
      },
      {
        id: "p3-auth",
        text: "Hashed passwords, auth, ownership check on every object",
        detail:
          "Passwords are stored hashed. A logged-out request is rejected. User A cannot open user B's row. This is the part people skip.",
      },
      {
        id: "p3-mig",
        text: "Alembic migrations and seed data",
        detail:
          "Database changes live in files you commit, not in clicks you cannot repeat. Seed data means a new laptop can run the app.",
      },
      {
        id: "p3-tests",
        text: "pytest, including one auth-failure case",
        detail: "One of the tests must prove that a stranger is turned away. The rest can be ordinary.",
      },
      {
        id: "p3-docker",
        text: "Compose brings up the API and Postgres",
        detail: "docker compose up starts the API and the database. A checklist of manual installs means it is not done.",
      },
      {
        id: "p3-live",
        text: "Deployed with HTTPS. .env.example only.",
        detail:
          "A URL that answers over HTTPS. Secrets stay on the host. The repo gets .env.example, which lists the names and not the values.",
      },
      {
        id: "p3-ai",
        text: "One endpoint that returns validated JSON from a model",
        detail:
          "One route asks a model a question and checks the JSON before you trust it. It is not a chatbot product. If the model replies with nonsense, the route rejects it.",
      },
      {
        id: "p3-note",
        text: "One-page design note and a quick OWASP self-check",
        detail:
          "One page: what it stores, who can see what, and which of the common web holes you actually looked for. A vibe is not a check.",
      },
    ],
  },
  {
    id: "pv",
    code: "Site",
    title: "Portfolio v0",
    when: "Jun 2027",
    why: "A public page with your name on it, made of HTML and CSS you wrote. Not a React tutorial and not a certificate screenshot.",
    proves: "HTML, CSS, responsive layout, accessibility",
    items: [
      {
        id: "pv-pages",
        text: "Responsive pages, semantic HTML, keyboard path",
        detail:
          "It has to be readable on a phone, use real headings and buttons, and be usable with a keyboard. If the mouse is required, it is not done.",
      },
      {
        id: "pv-live",
        text: "Lives on a URL you can send",
        detail: "If you cannot paste a link, it is still on your laptop, which means it is not a portfolio.",
      },
    ],
  },
  {
    id: "p4",
    code: "P4",
    title: "Real-user product",
    when: "Jun – 5 Sep 2027",
    why: "The first thing a stranger uses. The point is the users and one change you shipped because of them, not the framework.",
    proves: "Full-stack delivery, React and TypeScript, users, a feedback loop",
    items: [
      {
        id: "p4-prd",
        text: "One-page PRD: problem, who, non-goals, stories, data model",
        detail:
          "One page before code: who it is for, what you will not build, and the data. It exists so you do not start a second Twitter.",
      },
      {
        id: "p4-pick",
        text: "Chosen by 20 Jun. Login, roles, relational data. No payments, maps, or realtime in v1.",
        detail:
          "Pick by 20 Jun. It needs an account and a real database. Payments, maps, and live updates are how v1 never ships. Leave them out.",
      },
      {
        id: "p4-ui",
        text: "React + TypeScript. Loading, empty, and error states.",
        detail:
          "The list has to show a spinner, an empty state, and an error. A blank white page while it loads is a bug.",
      },
      {
        id: "p4-tests",
        text: "One component test and one Playwright test",
        detail: "One test of a component, and one test that clicks through the main flow in a browser. Not a hundred snapshots.",
      },
      {
        id: "p4-a11y",
        text: "Accessibility check on the main flow",
        detail: "Tab through the main flow. Inputs have labels. The text is readable. Write down what you found.",
      },
      {
        id: "p4-users",
        text: "5+ users, 5 conversations, 1 shipped change, one pricing question asked",
        detail:
          "Five people actually use it. You talk to them, ship one change they asked for, and ask one what they would pay. The answer can be nothing. Ask anyway.",
      },
    ],
  },
  {
    id: "p5",
    code: "P5",
    title: "RAG assistant",
    when: "6 Sep – 14 Nov 2027",
    why: "An assistant that answers from your documents and can be wrong in a way you can measure. Not a chat box wrapped around an API.",
    proves: "Retrieval, evaluation, injection tests, cost",
    items: [
      {
        id: "p5-rag",
        text: "PostgreSQL + pgvector, citations, chunking you can defend",
        detail:
          "Documents go in Postgres. Each answer names the chunk it came from. You can explain why you cut the text where you did.",
      },
      {
        id: "p5-eval",
        text: "40+ questions. Three rounds with numbers, not vibes.",
        detail:
          "Forty questions with answers you already know. You score three versions with numbers. \"It feels better\" is not a result.",
      },
      {
        id: "p5-cost",
        text: "Cost and latency logged per request",
        detail: "Every request writes how long it took and what it cost, so a loop shows up before the bill does.",
      },
      {
        id: "p5-inj",
        text: "10+ injection tests. No personal data in logs.",
        detail:
          "Ten documents that try to hijack the assistant. Logs have no names, emails, or keys.",
      },
      {
        id: "p5-talk",
        text: "10-minute talk recorded",
        detail: "Ten minutes of you explaining it without reading a script. That recording is the interview practice.",
      },
    ],
  },
  {
    id: "ph",
    code: "Hardening",
    title: "P4 and P5 locked down",
    when: "26 Dec 2027 – 2 Jan 2028",
    why: "Not a new project. You close the holes in the two you already shipped, and you prove you can restore one.",
    proves: "CI, OWASP audit, threat model, SECURITY.md",
    items: [
      {
        id: "ph-ci",
        text: "Actions on every PR. Branch protection.",
        detail: "GitHub runs the tests on every pull request, and you cannot push straight to main. Even though you work alone.",
      },
      {
        id: "ph-scan",
        text: "Dependency and secret scanning turned on",
        detail: "GitHub warns you about a bad dependency and about a key you committed. Turn it on and look at one warning.",
      },
      {
        id: "ph-rate",
        text: "Rate limit on login. Backup restored once. Rollback is the previous image.",
        detail:
          "Login cannot be hammered. You have restored a backup once, on purpose. You know which image you would roll back to.",
      },
      {
        id: "ph-sec",
        text: "SECURITY.md and the written audit",
        detail: "SECURITY.md says how someone reports a hole. The audit is a page of what you checked and what you left.",
      },
    ],
  },
  {
    id: "p6",
    code: "P6",
    title: "AWS or a real PR",
    when: "Dec 2027 – Mar 2028",
    why: "One proof that you can work outside your own laptop: either a small cloud deploy, or code someone else merged.",
    proves: "Cloud basics, or working in someone else’s code",
    items: [
      {
        id: "p6-aws",
        text: "Flagship on AWS with least-privilege IAM, or 2–3 merged open-source PRs",
        detail:
          "Either the flagship runs on AWS under an IAM user that can only do its job, or two or three pull requests are merged into someone else's repo. One of those. Not a tour of every AWS service.",
      },
      {
        id: "p6-job",
        text: "A background job, if you took the AWS path",
        detail:
          "Only if you chose AWS. Something that runs off the request, like a nightly job. Skip this line if you did the open-source path.",
      },
    ],
  },
];

export const portfolioRules = [
  "Pin three flagships. Keep dev-journal private.",
  "README: pitch, image, live link, why, diagram, stack, five commands, tests, security, limits.",
  "Runs from the README on a clean machine. Tests green. No secrets in git.",
  "Feature branches and PRs even when you are alone.",
  "A seeded demo account and a two-minute recording.",
  "No tutorial clones, empty repos, or certificate screenshots.",
];

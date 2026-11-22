import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";

/**
 * The calendar date is the phone clock. It never marks work done.
 * Your place is the next step you have not finished (or a step you pinned).
 * Past rest days do not block you. Exams, gates, and study days do.
 */

export type StepKind = "work" | "rest" | "exam" | "gate";

export type PathStep = {
  id: string;
  date: string;
  credId: string;
  title: string;
  detail: string;
  kind: StepKind;
};

export type Track = {
  id: string;
  short: string;
  name: string;
  skill: string;
  issuer: string;
  next: string | null;
  /** One line under the node. */
  proof: string;
  branches: { name: string; when: string }[];
};

export const tracks: Track[] = [
  {
    id: "cs50p",
    short: "CS50P",
    name: "CS50’s Introduction to Programming with Python",
    skill: "Python",
    issuer: "Harvard",
    next: "hr-sql-int",
    proof: "Free Harvard certificate once every set and the final project are at 70%+.",
    branches: [],
  },
  {
    id: "hr-sql-int",
    short: "SQL",
    name: "SQL (Intermediate)",
    skill: "SQL",
    issuer: "HackerRank",
    next: "hr-rest",
    proof: "Free timed exam. Skip SQL Basic.",
    branches: [],
  },
  {
    id: "hr-rest",
    short: "REST",
    name: "REST API (Intermediate)",
    skill: "Backend",
    issuer: "HackerRank",
    next: "hr-intern",
    proof: "One attempt. Sit only after P3 is real.",
    branches: [
      { name: "SQL (Advanced)", when: "Only if Intermediate was clean" },
      { name: "Problem Solving (Intermediate)", when: "Around 75 problems, before G3" },
    ],
  },
  {
    id: "hr-intern",
    short: "Intern",
    name: "Software Engineer Intern",
    skill: "Interviews",
    issuer: "HackerRank",
    next: "hr-js",
    proof: "The line on the resume the week applications open.",
    branches: [],
  },
  {
    id: "hr-js",
    short: "JavaScript",
    name: "JavaScript (Intermediate)",
    skill: "JavaScript",
    issuer: "HackerRank",
    next: "hr-fe",
    proof: "After gate G4. Skip JavaScript Basic.",
    branches: [],
  },
  {
    id: "hr-fe",
    short: "React",
    name: "Frontend Developer (React)",
    skill: "React",
    issuer: "HackerRank",
    next: "anthropic",
    proof: "After gate G5. Do not also sit React Basic.",
    branches: [
      { name: "Full Stack Open record", when: "Only if the parts you did still unlock one. Do not add Node." },
    ],
  },
  {
    id: "anthropic",
    short: "RAG",
    name: "Anthropic Academy record",
    skill: "AI engineering",
    issuer: "Anthropic",
    next: "hr-swe",
    proof: "Claim only if the page still issues it free. P5’s numbers are the real proof.",
    branches: [],
  },
  {
    id: "hr-swe",
    short: "SWE",
    name: "Software Engineer",
    skill: "Interviews",
    issuer: "HackerRank",
    next: null,
    proof: "Campaign 2. Sit it when the mocks are already happening.",
    branches: [],
  },
];

type Raw = { title: string; detail: string; kind?: StepKind };

function kindOf(title: string): StepKind {
  if (title.startsWith("Gate ")) return "gate";
  if (title.startsWith("Sit ") || title.startsWith("Claim ")) return "exam";
  if (title.startsWith("Off")) return "rest";
  return "work";
}

function lay(credId: string, start: string, rows: Raw[]): PathStep[] {
  return rows.map((row, i) => {
    const date = format(addDays(parseISO(start), i), "yyyy-MM-dd");
    return {
      id: `path-${date}`,
      date,
      credId,
      title: row.title,
      detail: row.detail,
      kind: row.kind ?? kindOf(row.title),
    };
  });
}

function days(detail: string, titles: string[]): Raw[] {
  return titles.map((title) => ({ title, detail: explain(title, detail) }));
}

/** Course days keep the study rule. Anything else gets a reason, because it is not a lecture. */
function explain(title: string, course: string): string {
  if (/^(CS50P|Missing Semester|Pro Git|Helsinki|Full Stack open|The Odin Project|JavaScript\.info|React docs)/.test(title)) {
    return course;
  }
  if (title.startsWith("Off")) return "Nothing new. An off day is part of the plan. Skip it if you are resting, and do not use it to start the next lecture.";
  if (title.startsWith("Gate") || /^G\d/.test(title)) {
    return "A gate is a timed test you give yourself, not a course. When the time is up, you stop, even if it is unfinished, and you write what you missed.";
  }
  if (title.startsWith("Install Python")) {
    return "Not a lecture. Install Python, VS Code, and Git, make a GitHub account, and push a private repo named dev-journal from the terminal. The project card under this one says what each file is for. Do not open CS50P until that push exists.";
  }
  if (title.startsWith("Redo") || title.startsWith("Re-solve") || title.startsWith("Diagnostic")) {
    return "No new material. You redo something you already did, from a blank file, to see what actually stuck. Log the fumble. Do not watch the lecture again first.";
  }
  if (title.startsWith("CAE") || title.startsWith("End-sem") || title.startsWith("College")) {
    return "College comes first. If the paper needs the hour, this card is done by leaving it. Do not start a new topic to feel productive.";
  }
  if (title.startsWith("Claim")) {
    return "Only if you already passed their rule. The certificate page says the cutoff. Do not pay, and do not claim it to tick a box.";
  }
  if (/^P\d/.test(title) || title.startsWith("Final project")) {
    return "This is your project, not a lecture. The project card says what the piece is for. Build that piece, then stop. A tutorial clone does not count.";
  }
  return "Not a lecture. The title is the whole assignment. Do that thing on your own project or from a blank file, then stop. If you cannot say why you did it, it is not done.";
}

const rules = "Type it yourself. Predict the output. Three tries, then ask. Commit. Stop on time.";
const dsa = "Then one DSA problem: 25 minutes with no hint, then stop. State the Big-O.";
const cae = "CAE week. No new chapter. If the paper needs the hour, this card is done by leaving it.";
const endsem = "End-sems. One problem from blank, then college. Nothing new.";

const eve = lay("eve", "2026-11-22", [
  {
    title: "Do not start tonight.",
    detail:
      "The course does not start on this card. The next one is the install: Python, VS Code, Git, and a private repo. Skip this if you are already installing.",
  },
]);

const cs50p = lay(
  "cs50p",
  "2026-11-23",
  days(rules, [
    "Install Python, VS Code, and Git. Push dev-journal from the terminal",
    "CS50P lecture 0 and problem set 0",
    "CS50P lecture 1, conditionals, and problem set 1",
    "CS50P lecture 2, loops, and problem set 2",
    "Redo one problem set from a blank file. Log every fumble",
    "Diagnostic: timed, blank file, no notes",
    "Off — rest is part of the plan",
    "CS50P lecture 3, exceptions. Start problem set 3",
    "Finish problem set 3, with your own extra inputs",
    "CS50P lecture 4, libraries. Start problem set 4",
    "Finish problem set 4",
    "Missing Semester lecture 1, the shell. Type the commands",
    "Missing Semester lecture 2, shell tools. Then Big-O in your own words",
    "Off — ten minutes saying lectures 0–4 out loud, then stop",
    "CS50P lecture 5, unit tests. Start problem set 5. Record three minutes",
    "Finish problem set 5",
    "CS50P lecture 6, file I/O, and problem set 6",
    "CS50P lecture 7, regular expressions, and problem set 7",
    "Missing Semester lecture 3, editors. Then one arrays problem",
    "CS50P lecture 8, OOP. Start problem set 8. Then one two-pointers problem",
    "Finish problem set 8",
    "CS50P lecture 9. Write the final project in one paragraph before any code",
    "Final project, first half. Missing Semester lecture 4 when you get stuck",
    "Final project, second half. Pro Git chapters 1–2",
    "Missing Semester lecture 5, Git. Pro Git chapter 3",
    "P1 expense CLI: file I/O, validation, .gitignore, no secrets",
    "P1 tests and two katas. Then one stack problem",
    "Gate G1. 90 minutes, blank folder, docs allowed, no AI, then stop",
    "Classes and exceptions, from the official Python tutorial. Short day",
    "Files, JSON, and CSV. One script that reads a file you made",
    "Type hints, and run a checker on them",
    "Off — Christmas Eve. Logging notes only if you want ten minutes",
    "Off — Christmas",
    "pytest on P1. A few tests you can explain",
    "Ruff until P1 is quiet. Redo one DSA problem from blank",
    "HTTP from MDN: request, response, methods",
    "Status codes, headers, JSON. Record a 5-minute URL-to-page explanation",
    "P2 on paper: which public API, what it prints, what errors look like",
    "P2: fetch and parse. Short day",
    "Off — or one old DSA problem from blank",
    "P2: validation and error handling",
    "P2: pytest, aiming for eight tests. Then one DSA problem",
    "P2: the type check is clean. State the Big-O of one problem",
    "Fix what the tests found. Catch up toward 40 problems, 25 unaided",
    "Claim the free CS50P certificate if every set and the project are at 70%+",
    "Re-solve problems whose day-2 or day-7 redo is due",
    "P2 polish: README and a real commit. One 3-minute recording",
    "G2 rehearsal from a blank file, untimed, then stop",
    "Gate G2. Then stop. Classes are close",
  ]).map((row, i) => {
    if (row.title.startsWith("Off") || row.title.startsWith("Gate") || row.title.startsWith("Claim")) return row;
    if ([12, 18, 19, 26, 34, 41, 42, 43, 45].includes(i)) return { ...row, detail: `${row.detail} ${dsa}` };
    return row;
  }),
);

const sql = lay(
  "hr-sql-int",
  "2027-01-11",
  [
    ...days(`${rules} SQL before any ORM.`, [
      "SQLBolt 1–2. SELECT and WHERE. Type every query",
      "SQLBolt 3–4. Inner joins",
      "SQLBolt 5–6. Joins across more tables",
      "SQLBolt 7–8. Outer joins and NULL",
      "SQLBolt 9–10. Aggregates",
      "Redo three joins from blank. Log the ones you fumble",
      "Off — or a ten-minute recap in your own words",
    ]),
    ...days(`${rules} Aptitude is one short set this week, not a second track.`, [
      "SQLBolt 11–13. Nested queries",
      "Finish the remaining SQLBolt lessons",
      "PostgreSQL Exercises, the SELECT set. Aptitude: one short set",
      "PostgreSQL Exercises, joins",
      "PostgreSQL Exercises, aggregates",
      "Redo the ugliest query of the week from blank",
      "Off",
    ]),
    ...days(`${rules} ${dsa}`, [
      "PostgreSQL Exercises, harder joins. No solution tab until the third try",
      "NULLs, CASE, and dates, from the PostgreSQL tutorial",
      "Constraints and keys. Draw one schema by hand",
      "Transactions: begin, commit, rollback, on a local database",
      "EXPLAIN a slow query. Do not add an index yet",
      "Add one index. EXPLAIN again. Write the measured difference",
      "Off",
    ]),
    ...days(rules, [
      "PostgreSQL tutorial: only the chapters you have not touched",
      "Ten queries on a schema you create: two joins, one aggregate",
      "Those ten queries again, from blank, timed",
      "The SQL you still fear: one page in gaps.md, then drills",
      "A mixed set: joins, unions, subqueries",
      "The same mixed set, no notes",
      "Off",
    ]),
    ...days("No new SQL topic this week. Read the retake rule before you start.", [
      "Review only",
      "Review the queries you got wrong",
      "One timed SQL set, unaided",
      "Read the HackerRank SQL Intermediate page. Do not start it",
      "Light review, then sleep",
      "Sit SQL (Intermediate). Not SQL Basic",
      "Off — log the score. If it was messy, the fix is P3, not a second textbook",
    ]),
  ].flat(),
);

const rest = lay("hr-rest", "2027-02-15", [
  ...days(`${rules} ${dsa}`, [
    "FastAPI: a tiny app that runs. Path parameters you typed",
    "Query parameters and a request body",
    "A response model, and one wrong payload so you see the error",
    "One dependency you wrote, not copied",
    "Rebuild yesterday’s endpoint from a blank file",
    "One DSA problem, then stop",
    "Off — Sunday evening is off",
  ]),
  ...days(rules, [
    "SQLAlchemy 2.x: one model, one session, one query",
    "A second model and a relationship you can explain",
    "Alembic: the first migration, applied",
    "Alembic: a second migration, then undo it",
    "Pydantic models that match those tables",
    "CRUD by hand, with one pytest on a query",
    "Off",
  ]),
  ...days(`${rules} ${cae}`, [
    "REST on paper: resources, verbs, and status codes for P3",
    "Pagination you write yourself, on a list endpoint",
    "Validation errors a client can read",
    "pytest: the happy path and one failure",
    "DSA: sliding window, one problem, unaided first",
    "CAE has started. One review pass only if the paper allows it",
    "Off — college first",
  ]),
  ...days(cae, [
    "Reread one FastAPI page you already finished. No new chapter",
    "One old endpoint from a blank file",
    "College first. One DSA problem only if the paper is calm",
    "Redo one SQL join you still hesitate on",
    "One DSA problem you have seen before",
    "Say the IDOR rule out loud, once",
    "Off",
  ]),
  ...days(cae, [
    "CAE. Review only if the paper does not need the hour",
    "CAE. One old problem from blank, or skip coding",
    "CAE. No new topic",
    "CAE. No new topic",
    "CAE. Stop when the paper needs you",
    "Password hashing. A tiny example you type. Not JWT yet",
    "Off",
  ]),
  ...days(`${rules} Ownership is the point of this week.`, [
    "Pick JWT or sessions. Write one sentence on why",
    "Login, and a route that rejects a missing token",
    "Ownership on every object route",
    "P3 on paper: tables, then the first migration",
    "P3: create and list, with your own pagination",
    "P3: update, delete, and a test that a stranger is rejected",
    "Off",
  ]),
  ...days(rules, [
    "Docker Get Started, the first chapter only",
    "A container that runs your API",
    "Compose: API and PostgreSQL",
    "If the hour is gone, stop. No new chapter",
    "One DSA problem",
    "Missing Semester packaging, only if you still have an hour",
    "Off",
  ]),
  ...days(rules, [
    "Read one hosting page. Do not migrate yet",
    "Write what HTTPS means, in five lines",
    "Secrets in the environment. Nothing committed",
    "A ten-line deploy checklist",
    "One DSA problem, or skip",
    "Run P3’s tests. Fix one failure",
    "Off",
  ]),
  ...days(rules, [
    "Create the host and the database",
    "Deploy. The API must answer on HTTPS",
    "Migrations against the hosted database",
    "A smoke test you can run twice",
    "Write the public URL in the journal",
    "Fix one thing the smoke test found",
    "Off",
  ]),
  ...days(`${rules} Do not pay for an AI certificate.`, [
    "Claude API course, first section only",
    "One validated-JSON endpoint on P3",
    "One unpaid vendor-neutral lesson, one section",
    "Resume v0, one page",
    "LinkedIn matches that page",
    "Thirty company names. No applications yet",
    "Off",
  ]),
  ...days("Confirm the attempt rule on the test page the week you sit. Catalogues move.", [
    "Read the REST API (Intermediate) rules. One attempt. Do not start",
    "Sit REST API (Intermediate) only if P3 is deployed and you wrote the pagination",
    "Sit SQL (Advanced) only if Intermediate was clean. Otherwise drill one join",
    "One timed medium, unaided. Walk toward 75 problems",
    "A second timed problem. No new pattern",
    "Read Problem Solving (Intermediate): time, rules, retake. Do not start",
    "Off",
  ]),
  ...days(rules, [
    "Sit Problem Solving (Intermediate) if you are near 75 problems. Otherwise two timed problems you know",
    "Read the G3 checklist. No new topic",
    "One timed SQL task from blank",
    "One timed endpoint from blank, including the ownership check",
    "The API still comes up from Compose. Fix it if it does not",
    "A short G3 rehearsal, then stop",
    "Off",
  ]),
  ...days(rules, [
    "Review only. No new chapter",
    "One failed rehearsal item, from blank",
    "Tests green locally",
    "Deploy still answers. If it does not, that is the only job",
    "One DSA problem, timed",
    "Say the design of P3 out loud for three minutes. Record it",
    "Off — last night before the gate",
  ]),
  { title: "Gate G3. Blank work, no AI, then stop", detail: rules },
]);

const intern = lay("hr-intern", "2027-05-18", days(endsem, [
  "One DSA problem from blank",
  "One P3 route, explained on paper",
  "One DSA problem, including a redo if one is due",
  "One SQL query from blank",
  "Review only",
  "Off — Sunday",
  "One DSA problem",
  "Reread gaps.md. Do not open a new track",
  "One DSA problem",
  "Look at the deploy. Do not add a feature",
  "One DSA problem",
  "Read the Software Engineer Intern test page. Do not start",
  "Off — Sunday",
  "Sit the Software Engineer Intern test if G3 is passed. Otherwise leave it and do one problem",
  "Write the score, or the reason you waited",
  "One DSA problem. Vacation and HTML start tomorrow",
]));

const js = lay("hr-js", "2027-06-03", days(`${rules} Applications start because the API is deployed, not because you feel ready. DSA stays at about 6 hours this week, not a third course.`, [
  "Odin Foundations: HTML, and MDN when the course is thin. Campaign: list 10 roles",
  "Semantic HTML and one page you can resize",
  "CSS: the box model, on a page of your own",
  "Off — Sunday",
  "Flexbox. Build the layout twice",
  "CSS Grid, one layout",
  "Responsive, down to a phone width, in DevTools",
  "Accessibility: labels, contrast, keyboard. Campaign: 5–8 applications",
  "A small page that combines Flexbox and Grid",
  "Off — Sunday",
  "DevTools: find one bug in your own CSS and fix it",
  "Redo yesterday’s page from blank",
  "Forms that a keyboard can use",
  "JavaScript from Odin: functions and objects, typed by you",
  "Off — Sunday. Also the day you notice if the product problem is still vague",
  "javascript.info: closures. Predict three snippets before you run them",
  "The DOM, without a library",
  "Write the P4 problem in one paragraph. Five reachable users, no payments in v1",
  "Promises. Predict the order, then run it",
  "async and the event loop, three snippets you explain out loud",
  "Off — Sunday",
  "fetch against your own P3 API",
  "Loading and error states on that fetch",
  "One bug in that page, found in DevTools",
  "Redo the fetch page from a blank file",
  "A friend Q&A: explain a closure without notes",
  "Read the JavaScript (Intermediate) rules. Do not start",
  "Off — Sunday is the gate, so this Saturday is the rehearsal",
  "G4 rehearsal: one DOM task, timed, no tutorial",
  "Fix the one thing the rehearsal exposed",
  "Rest the hands. Reread the gate rules",
  "Gate G4. No AI, then stop",
  "Sit JavaScript (Intermediate). Skip JavaScript Basic",
]));

const reactTitles = [
  "Full Stack Open part 1. Pin the TypeScript version the course uses",
  "Part 1 exercises, submitted, not just watched",
  "Part 2, half. react.dev when the course and the docs disagree",
  "Part 2, the rest of the exercises",
  "Off — Sunday",
  "Part 5 login, adapted to your FastAPI JWT. Do not build their Node server",
  "Part 5 exercises against your API",
  "Part 9, the TypeScript half the plan keeps",
  "Part 9 exercises, submitted",
  "One-page PRD and a data model for P4",
  "Off — Sunday",
  "A React screen that lists data from P3",
  "Create and delete on that screen, with an error state",
  "Claim a Helsinki record only if parts 1, 2, 5, and 9 unlock it. Do not add Node",
  "P4 schema and the first migration, using P3’s patterns",
  "P4: auth copied from the pattern you already tested, not a new design",
  "P4: the main screen, empty states included",
  "Off — Sunday",
  "P4: one component test",
  "P4: deploy what you have. Ugly is fine",
  "Write the five people you will ask, by name",
  "Use it yourself for a real task. Log what broke",
  "Fix that break. No new feature",
  "Off — Sunday",
  "First user conversation. Write what they said, not what you hoped",
  "A second conversation",
  "One change that came from those two conversations",
  "Playwright: one path a user actually takes",
  "The path fails on purpose, then you fix the test or the bug",
  "Off — Sunday",
  "Third and fourth conversations",
  "Fifth conversation. Stop collecting and ship one change",
  "Ship that change to the deploy",
  "DSA: heaps, one problem, timed",
  "Aptitude, one set. It is two sessions a week now, not a new course",
  "Off — Sunday",
  "Backtracking, one problem",
  "Reread the PRD. Cut one feature you have not built",
  "Empty, loading, and error on every screen that talks to the API",
  "Ownership check, the same IDOR habit, on the new routes",
  "A friend uses it while you watch. Notes only",
  "Off — Sunday",
  "Fix what the friend hit",
  "README: how to run it, what it does not do",
  "Record a two-minute walkthrough",
  "Resume: one bullet that names P4 and the users",
  "DSA, one medium, timed",
  "Off — Sunday",
  "A week of only the feedback you already have. No new feature",
  "One user comes back. Write whether the change helped",
  "Heap or backtracking, one problem",
  "Aptitude, one set",
  "Read the Frontend Developer (React) rules. One sitting. Do not start",
  "Close a bug a user can still hit",
  "Off — Sunday",
  "G5 rehearsal: a small React feature, no tutorial, timed",
  "Fix the rehearsal",
  "Tests and the Playwright path, green",
  "Deploy matches local",
  "Say the data model out loud",
  "Off — night before the gate",
  "Gate G5. A React feature, no tutorial, then stop",
  "Sit Frontend Developer (React). Do not also sit React Basic",
];

const react = lay(
  "hr-fe",
  "2027-07-06",
  days("Full Stack Open parts 1, 2, 5, and 9 only. Then the product. The role exam waits until after G5.", reactTitles),
);

const ragTitles = [
  "Claude API course, the next section you have not done. Free only",
  "One notebook page: tokens, context, why the model invents",
  "Embeddings, in your own words, with one tiny example",
  "Chunking: two strategies on the same page of text. Write which was worse",
  "Off — Sunday",
  "A vendor-neutral RAG lesson, one section, unpaid",
  "P5 schema: documents, chunks, pgvector column",
  "Ingest one document you actually have",
  "Citations on the answer, or it does not count",
  "A 10-question eval set. Score it before you change anything",
  "Off — Sunday",
  "Grow the eval set toward 40. No tuning until the set exists",
  "Log cost and latency on one run",
  "Retrieval only, no generation. See what the search returns",
  "One bad chunk, fixed, then re-score the same questions",
  "Write the delta. If you did not measure it, it did not happen",
  "Off — Sunday",
  "Prompt-injection tries against your own bot, at least ten, written down",
  "A refusal or a filter for one of those tries",
  "Re-score the eval set. Third measured round if you already have two",
  "Skim the RAG chapter you assigned yourself. Notes, not a purchase",
  "Mock interview, or a booked date if you do not have a partner yet",
  "Off — Sunday",
  "10-minute talk outline: tokens, context, embeddings, chunking, hallucination",
  "Give the talk to a recording",
  "One graph problem, intro only",
  "1-D dynamic programming, one problem",
  "Eval set holes: questions the bot still misses",
  "Off — Sunday",
  "One change aimed at those misses. Measure",
  "Citations checked by hand on ten answers",
  "Cost of one full eval run, written down",
  "A failure you will say in an interview, drafted in five lines",
  "Second mock, or a second recording if you are still alone",
  "Off — Sunday",
  "Hardening you already know: secrets, auth, the IDOR check, on P5",
  "Deploy P5, or write down why it is still local",
  "README with the eval numbers, not adjectives",
  "One DSA problem",
  "Aptitude, one set",
  "Off — Sunday",
];

function ragRest(start: string): Raw[] {
  const base = days(
    "Numbers, not vibes. Three measured rounds on the eval set. Do not pay for a certificate.",
    ragTitles,
  );
  const extra = days("CAE if your department confirms these dates. Drop hours. No new chapter if the paper needs you.", [
    "CAE first. One eval question, re-scored, or skip",
    "CAE first. Read one miss from the eval set",
    "CAE first. No new course section",
    "CAE first. One DSA problem or skip",
    "CAE first. Citations on five old answers",
    "Off — CAE week",
    "CAE first. Fix one injection note",
    "CAE first. Nothing new",
    "CAE first. One problem from blank",
    "CAE first. Reread the talk outline",
    "CAE first. Stop when the paper needs you",
    "Off",
    "CAE first. Deploy check only",
  ]);
  const tail = days("Close the project. The gate is the last day of this stretch.", [
    "Eval set at 40 or an honest count of how short you are",
    "One last measured change",
    "The talk, once more, ten minutes",
    "Injection notes cleaned into a page",
    "README numbers match the last run",
    "G6 rehearsal, untimed, then stop",
    "Off — Sunday",
    "One DSA problem",
    "Reread gaps that touch this project",
    "A mock debrief, written in five lines",
    "Light review only",
    "One page: what P5 does not prove",
    "Claim an Anthropic record only if the page still issues one for free",
    "Gate G6. Then stop. End-sems next",
  ]);
  const rows = [...base, ...extra, ...tail];
  const n = differenceInCalendarDays(parseISO("2027-11-13"), parseISO(start)) + 1;
  if (rows.length !== n) {
    throw new Error(`RAG authored ${rows.length}, calendar wants ${n}`);
  }
  return rows;
}

const rag = lay("anthropic", "2027-09-07", ragRest("2027-09-07"));

function endsemDays(start: string, end: string): Raw[] {
  const work = [
    "One array or hashing problem from blank",
    "One two-pointers or sliding-window problem from blank",
    "One stack or binary-search problem from blank",
    "One linked-list problem from blank",
    "One tree or heap problem from blank",
    "One problem you failed, from blank",
  ];
  const rows: Raw[] = [];
  let d = parseISO(start);
  const last = parseISO(end);
  let i = 0;
  while (format(d, "yyyy-MM-dd") <= format(last, "yyyy-MM-dd")) {
    if (d.getDay() === 0) {
      rows.push({
        title: "Off — Sunday. One redo only if you missed a day",
        detail: endsem,
      });
    } else {
      rows.push({ title: work[i % work.length], detail: endsem });
      i += 1;
    }
    d = addDays(d, 1);
  }
  return rows;
}

const swe = lay("hr-swe", "2027-11-14", [
  ...endsemDays("2027-11-14", "2027-12-24"),
  { title: "Off — Christmas. College results matter more than a problem", detail: "No new topic." },
  ...days("Security and CI. Only PortSwigger and your own systems. No paid security exam.", [
    "OWASP Top 10:2025 as a checklist against P4 and P5. Write the gaps",
    "Fix one gap from that list",
    "PortSwigger Apprentice, server-side, labs you can explain",
    "More Apprentice labs. Notes in your own words",
    "GitHub Actions: lint, type-check, tests, build on a pull request",
    "Off — short day, then stop",
    "Protect main. Dependabot and secret scanning. Triage one report",
    "Gate G7. One-page threat model, one tested database restore, then stop",
  ]),
  ...days("Close the register. The role exam is one day, not a new course.", [
    "Every open gap: retest from blank, or write a new date on it",
    "NeetCode: the patterns you still refuse. One problem",
    "A second problem, timed",
    "Off — Sunday",
    "Mock interview. Debrief in writing",
    "A project walkthrough, recorded",
    "Five stories: bug, ownership, teamwork, failure, learning. Outlines only",
    "One full-length aptitude set, timed",
    "Off — Sunday",
    "Resume v2. Send it to one person",
    "The second reader’s notes, applied",
    "Two of three timed DSA mocks: both problems in 60 minutes, or log the miss",
    "A third mock, debriefed",
    "Second project walkthrough",
    "Read the Software Engineer role-test rules. Confirm the attempt",
    "Off — Sunday",
    "Sit the Software Engineer role certificate",
    "Campaign 2 list: companies and windows. Verify the dates before you trust them",
    "One open gap, from blank",
    "G8 rehearsal",
    "Gate G8",
  ]),
]);

const parts = [eve, cs50p, sql, rest, intern, js, react, rag, swe];

function assertChain(chunks: PathStep[][]) {
  const all = chunks.flat();
  for (let i = 1; i < all.length; i++) {
    const expect = format(addDays(parseISO(all[i - 1].date), 1), "yyyy-MM-dd");
    if (all[i].date !== expect) {
      throw new Error(`Path gap after ${all[i - 1].date}: got ${all[i].date}, wanted ${expect} (${all[i].credId})`);
    }
  }
  const end = all[all.length - 1]?.date;
  if (end !== "2028-01-23") throw new Error(`Path ends ${end}, wanted 2028-01-23 (${all.length} days)`);
  return all;
}

export const steps: PathStep[] = assertChain(parts);

const byDate = new Map(steps.map((s) => [s.date, s]));
const byId = new Map(steps.map((s) => [s.id, s]));

export function trackById(id: string) {
  return tracks.find((t) => t.id === id);
}

export function stepById(id: string) {
  return byId.get(id);
}

export function stepOn(iso: string) {
  return byDate.get(iso);
}

export function stepsFor(credId: string) {
  return steps.filter((s) => s.credId === credId);
}

export type WeekSlice = {
  index: number;
  start: string;
  end: string;
  steps: PathStep[];
};

export function weeksOf(credId: string): WeekSlice[] {
  const rows = stepsFor(credId);
  const out: WeekSlice[] = [];
  for (let i = 0; i < rows.length; i += 7) {
    const slice = rows.slice(i, i + 7);
    out.push({ index: out.length + 1, start: slice[0].date, end: slice[slice.length - 1].date, steps: slice });
  }
  return out;
}

export function isOwed(step: PathStep, todayIso: string, checks: Record<string, boolean>, skipped: Record<string, boolean>) {
  if (checks[step.id] || skipped[step.id]) return false;
  if (step.kind === "rest" && step.date < todayIso) return false;
  return true;
}

/** Next unfinished step. A pin keeps you on a later day without pretending the holes are done. */
export function placeOf(
  todayIso: string,
  checks: Record<string, boolean>,
  skipped: Record<string, boolean>,
  pin: string | null,
): PathStep | null {
  const open = steps.filter((s) => isOwed(s, todayIso, checks, skipped));
  if (open.length === 0) return null;
  if (pin) {
    const pinned = stepById(pin);
    if (pinned && isOwed(pinned, todayIso, checks, skipped)) {
      const pinAt = steps.findIndex((s) => s.id === pin);
      const forward = open.find((s) => steps.findIndex((x) => x.id === s.id) >= pinAt);
      if (forward) return forward;
    }
  }
  return open[0];
}

export function holesBefore(place: PathStep | null, todayIso: string, checks: Record<string, boolean>, skipped: Record<string, boolean>) {
  if (!place) return [];
  const at = steps.findIndex((s) => s.id === place.id);
  return steps.filter((s, i) => i < at && isOwed(s, todayIso, checks, skipped));
}

export type PaceState = "done" | "on" | "ahead" | "behind";

export function paceOf(place: PathStep | null, todayIso: string): { state: PaceState; days: number } {
  if (!place) return { state: "done", days: 0 };
  const delta = differenceInCalendarDays(parseISO(place.date), parseISO(todayIso));
  if (delta === 0) return { state: "on", days: 0 };
  if (delta > 0) return { state: "ahead", days: delta };
  return { state: "behind", days: -delta };
}

const STOP = new Set([
  "the", "and", "for", "with", "this", "that", "from", "just", "have", "done", "finished", "did",
  "was", "not", "but", "you", "day", "now", "still", "into", "then", "are", "was", "been",
]);

export function rankSteps(note: string): { step: PathStep; score: number; why: string }[] {
  const raw = note.toLowerCase();
  const words = raw
    .replace(/[^a-z0-9+ ]/g, " ")
    .split(/\s+/)
    .filter((w) => (w.length > 2 || /^\d+$/.test(w)) && !STOP.has(w));
  const phrases = raw.match(/lecture\s*\d+|problem set\s*\d+|week\s*\d+|gate\s*g?\d+/gi) ?? [];
  const finished = /(finished|claimed|earned|passed|done with|i'm done|im done)/i.test(note);
  const scored = steps.map((step) => {
    const track = trackById(step.credId);
    const hay = `${step.title} ${step.detail} ${track?.name ?? ""} ${track?.short ?? ""} ${track?.skill ?? ""} ${step.date}`.toLowerCase();
    let score = 0;
    for (const w of words) {
      if (hay.includes(w)) score += w.length > 5 ? 2 : 1;
    }
    for (const phrase of phrases) {
      const compact = phrase.toLowerCase().replace(/\s+/g, " ");
      if (hay.includes(compact)) score += 8;
    }
    let why = "";
    if (finished && track && (raw.includes(track.short.toLowerCase()) || raw.includes(track.skill.toLowerCase()))) {
      const last = stepsFor(step.credId).at(-1);
      if (last && step.id === last.id) {
        score += 8;
        why = `${track.short} is finished, so the place is its last day. Tick through, or set the next certificate.`;
      }
    }
    if (track?.next && finished) {
      const prev = tracks.find((t) => t.next === track.id);
      if (prev && (raw.includes(prev.short.toLowerCase()) || raw.includes(prev.skill.toLowerCase()))) {
        const first = stepsFor(step.credId)[0];
        if (first && step.id === first.id) {
          score += 12;
          why = `If ${prev.short} is really finished, your place is the first day of ${track.short}.`;
        }
      }
    }
    return { step, score, why };
  });
  return scored
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || a.step.date.localeCompare(b.step.date))
    .slice(0, 5);
}

export function doneCount(credId: string, checks: Record<string, boolean>) {
  const rows = stepsFor(credId);
  const done = rows.filter((s) => checks[s.id]).length;
  return { done, total: rows.length };
}

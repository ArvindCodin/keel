export type PhaseId = "eve" | "A" | "B" | "C" | "D" | "E" | "after";

export type Task = { id: string; text: string; detail?: string };

export type Block = {
  id: string;
  phase: PhaseId;
  start: string;
  end: string;
  kicker: string;
  title: string;
  hours: string;
  intent: string;
  tasks: Task[];
};

export type Gate = {
  id: string;
  code: string;
  title: string;
  by: string;
  sitting: string;
  summary: string;
  items: Task[];
};

export type SkillGroup = {
  id: string;
  tier: "A" | "B";
  title: string;
  note: string;
  items: Task[];
};

export type Project = {
  id: string;
  code: string;
  title: string;
  when: string;
  why: string;
  proves: string;
  items: Task[];
};

export type CredVerdict = "earn" | "conditional" | "skip";

export type Cred = {
  id: string;
  name: string;
  issuer: string;
  kind: "exam" | "course" | "artifact";
  verdict: CredVerdict;
  skill: string;
  phase: string;
  when: string;
  time: string;
  cost: string;
  url: string;
  urlLabel: string;
  why: string;
  proves: string;
  not: string;
  warning?: string;
};

export type Problem = {
  id: string;
  name: string;
  slug: string;
  premium?: boolean;
};

export type Pattern = {
  id: string;
  name: string;
  when: string;
  hint: string;
  problems: Problem[];
};

export type Gap = {
  id: string;
  date: string;
  topic: string;
  failed: string;
  why: string;
  fix: string;
  retest: string;
  passed: boolean;
};

export type JournalEntry = {
  id: string;
  date: string;
  did: string;
  stuck: string;
  tomorrow: string;
  /** Professional write-up. Absent on older entries. */
  written?: string;
};

export type Review = {
  id: string;
  week: string;
  planned: string;
  done: string;
  moved: string;
  opened: string;
  closed: string;
  canDo: string;
  cut: string;
  explain: boolean;
};

export type Application = {
  id: string;
  company: string;
  role: string;
  date: string;
  channel: string;
  status: string;
  next: string;
  learned: string;
};

export type CredProgress = {
  status: "queued" | "ready" | "earned";
  url: string;
  date: string;
};

export type DsaProgress = {
  solvedOn?: string;
  hints: boolean;
  redo2?: string;
  redo7?: string;
};

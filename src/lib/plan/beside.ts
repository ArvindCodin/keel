import { addDays, format, parseISO } from "date-fns";
import { patterns } from "./dsa.ts";
import { projects } from "./projects.ts";
import type { DsaProgress } from "./types.ts";

/**
 * The certificate is the primary track. DSA and one project run beside it.
 * They are not extra courses, and they do not start before the plan does.
 */

export type FlatProblem = {
  id: string;
  name: string;
  slug: string;
  premium?: boolean;
  pattern: string;
  hint: string;
};

export type DsaPlate =
  | { kind: "off"; text: string }
  | { kind: "hold"; text: string }
  | { kind: "problem"; problem: FlatProblem; note: string }
  | { kind: "redo"; problem: FlatProblem; which: "redo2" | "redo7"; note: string };

export type ProjectPlate =
  | { kind: "off"; text: string }
  | { kind: "item"; id: string; code: string; title: string; why: string; itemId: string; item: string; detail: string; left: number; total: number }
  | { kind: "clear"; code: string; title: string };

const windows: { id: string; start: string; end: string }[] = [
  { id: "p0", start: "2026-11-23", end: "2026-12-06" },
  { id: "p1", start: "2026-12-07", end: "2026-12-20" },
  { id: "p2", start: "2026-12-21", end: "2027-01-10" },
  { id: "p3", start: "2027-01-11", end: "2027-05-17" },
  { id: "pv", start: "2027-06-03", end: "2027-06-16" },
  { id: "p4", start: "2027-06-17", end: "2027-09-05" },
  { id: "p5", start: "2027-09-06", end: "2027-11-13" },
  { id: "ph", start: "2027-12-26", end: "2028-01-02" },
  { id: "p6", start: "2028-01-03", end: "2028-03-31" },
];

export function flatProblems(): FlatProblem[] {
  return patterns.flatMap((group) =>
    group.problems.map((problem) => ({
      id: problem.id,
      name: problem.name,
      slug: problem.slug,
      premium: problem.premium,
      pattern: group.name,
      hint: group.hint,
    })),
  );
}

export function neetCodeUrl(slug: string) {
  return `https://neetcode.io/problems/${slug}`;
}

function dueRedo(dsa: Record<string, DsaProgress>, iso: string) {
  for (const problem of flatProblems()) {
    const row = dsa[problem.id];
    if (!row?.solvedOn) continue;
    const day2 = format(addDays(parseISO(row.solvedOn), 2), "yyyy-MM-dd");
    const day7 = format(addDays(parseISO(row.solvedOn), 7), "yyyy-MM-dd");
    if (!row.redo2 && iso >= day2) return { problem, which: "redo2" as const };
    if (row.redo2 && !row.redo7 && iso >= day7) return { problem, which: "redo7" as const };
  }
  return null;
}

function nextOpen(dsa: Record<string, DsaProgress>) {
  return flatProblems().find((problem) => !dsa[problem.id]?.solvedOn) ?? null;
}

/** End-sem weeks in calendar.ts, where the weekly budget drops to 8 hours. */
function examWeek(iso: string) {
  return (iso >= "2027-05-18" && iso <= "2027-06-02") || (iso >= "2027-11-14" && iso <= "2027-12-24");
}

/** none = before the plan. quota = two sessions in the first fortnight. session = Mon–Fri. daily = exam week. hold = weekend, redo only. */
function duty(iso: string): "none" | "quota" | "session" | "daily" | "hold" {
  if (iso < "2026-11-23") return "none";
  if (iso <= "2026-12-06") return "quota";
  if (examWeek(iso)) return "daily";
  const dow = parseISO(iso).getDay();
  if (dow === 0 || dow === 6) return "hold";
  return "session";
}

export function dsaPlate(iso: string, dsa: Record<string, DsaProgress>): DsaPlate {
  const slot = duty(iso);
  if (slot === "none") {
    return {
      kind: "off",
      text: "Not tonight. Two sessions in the first fortnight with CS50P, then five a week from 7 December.",
    };
  }
  const redo = dueRedo(dsa, iso);
  if (redo && slot !== "quota") {
    return {
      kind: "redo",
      problem: redo.problem,
      which: redo.which,
      note: redo.which === "redo2" ? "Blank file. Two days ago." : "Blank file. A week ago.",
    };
  }
  if (slot === "hold") {
    return { kind: "hold", text: "No new problem today. Saturday is the build. A redo shows up here when one is due." };
  }
  const problem = nextOpen(dsa);
  if (!problem) return { kind: "hold", text: "The list is finished. Redos still count." };
  const solved = flatProblems().filter((row) => dsa[row.id]?.solvedOn).length;
  const premium = problem.premium ? " LeetCode Premium. Skip it if the page will not open." : "";
  if (slot === "quota") {
    return {
      kind: "problem",
      problem,
      note: `Two sessions before 7 Dec, not every day. ${solved} solved.${premium}`,
    };
  }
  if (slot === "daily") {
    return { kind: "problem", problem, note: `One problem. No new course topic. ${solved} solved.${premium}` };
  }
  return { kind: "problem", problem, note: `Twenty-five minutes before a hint. ${solved} solved.${premium}` };
}

export function projectPlate(iso: string, checks: Record<string, boolean>): ProjectPlate {
  if (iso < "2026-11-23") {
    return { kind: "off", text: "Starts on the install day: a private repo with a README, gaps, a problem log, and a parking lot. Not this card." };
  }
  if (examWeek(iso) && iso >= "2027-05-18") {
    return { kind: "off", text: "No new build. Exam weeks are one problem and review." };
  }
  const window = [...windows].reverse().find((row) => iso >= row.start && iso <= row.end);
  if (!window) return { kind: "off", text: "No build open." };
  const project = projects.find((row) => row.id === window.id);
  if (!project) return { kind: "off", text: "No build open." };
  const open = project.items.find((item) => !checks[item.id]);
  const left = project.items.filter((item) => !checks[item.id]).length;
  if (!open) return { kind: "clear", code: project.code, title: project.title };
  return {
    kind: "item",
    id: project.id,
    code: project.code,
    title: project.title,
    why: project.why,
    itemId: open.id,
    item: open.text,
    detail: open.detail ?? "",
    left,
    total: project.items.length,
  };
}

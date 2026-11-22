import { addDays, differenceInCalendarDays, format, parseISO, startOfWeek } from "date-fns";
import { blocks } from "./blocks";
import type { Block, PhaseId } from "./types";

const PLAN_START = parseISO("2026-11-23");

export function parseDay(iso: string) {
  return parseISO(iso);
}

export function inRange(day: Date, start: string, end: string) {
  const iso = format(day, "yyyy-MM-dd");
  return iso >= start && iso <= end;
}

export function activeBlock(day: Date): Block {
  const found = blocks.find((b) => inRange(day, b.start, b.end));
  if (found) return found;
  if (format(day, "yyyy-MM-dd") < blocks[0].start) return blocks[0];
  return blocks[blocks.length - 1];
}

export function phaseOf(day: Date): PhaseId {
  return activeBlock(day).phase;
}

export function weeklyHours(day: Date): number {
  const iso = format(day, "yyyy-MM-dd");
  if (iso < "2026-11-23") return 0;
  if (iso <= "2027-01-10") return 30;
  if (iso >= "2027-03-06" && iso <= "2027-03-19") return 12;
  if (iso >= "2027-03-29" && iso <= "2027-05-17") return 14;
  if (iso >= "2027-05-18" && iso <= "2027-06-02") return 8;
  if (iso >= "2027-06-03" && iso <= "2027-07-19") return 30;
  if (iso >= "2027-10-04" && iso <= "2027-10-16") return 12;
  if (iso >= "2027-11-14" && iso <= "2027-12-24") return 8;
  if (iso >= "2027-12-26" && iso <= "2028-01-02") return 30;
  if (iso >= "2028-01-03" && iso <= "2028-01-23") return 22;
  if (iso > "2028-01-23") return 16;
  return 22;
}

/** A day ceiling, not the weekly budget. */
export function dailyCap(day: Date): number {
  const week = weeklyHours(day);
  if (week >= 30) return 6;
  if (week >= 22) return 5;
  if (week >= 14) return 4;
  if (week >= 12) return 3;
  if (week >= 8) return 2;
  return 2;
}

export function weekDays(day: Date) {
  const start = startOfWeek(day, { weekStartsOn: 1 });
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function weekTarget(day: Date) {
  const days = weekDays(day);
  const total = days.reduce((n, d) => n + weeklyHours(d) / 7, 0);
  return Math.round(total);
}

export function daysUntil(day: Date, iso: string) {
  return differenceInCalendarDays(parseISO(iso), parseISO(format(day, "yyyy-MM-dd")));
}

export function formatDay(day: Date) {
  return format(day, "EEEE d MMMM yyyy");
}

export function formatShort(day: Date) {
  return format(day, "d MMM");
}

export const planStart = PLAN_START;

export function weekRhythm(phase: PhaseId) {
  if (phase === "C" || phase === "A" || phase === "eve") {
    return [
      { d: "Mon–Thu", h: "4 h", note: "Primary block, then DSA" },
      { d: "Fri", h: "4 h", note: "DSA and gaps" },
      { d: "Sat", h: "6 h", note: "Long build" },
      { d: "Sun", h: "4 h", note: "Review, then evening off" },
    ];
  }
  if (phase === "E") {
    return [
      { d: "Exam weeks", h: "8 h", note: "One problem a day. Nothing new." },
      { d: "26 Dec – 2 Jan", h: "30 h", note: "Security and CI" },
      { d: "January", h: "22 h", note: "Sem 6 has started" },
    ];
  }
  return [
    { d: "Mon–Thu", h: "3 h", note: "90 primary, 45 DSA, 30 review, 15 journal" },
    { d: "Fri", h: "2 h", note: "DSA and the gap register" },
    { d: "Sat", h: "5 h", note: "The long build" },
    { d: "Sun", h: "3 h", note: "Review. Sunday evening is off." },
  ];
}

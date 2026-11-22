import assert from "node:assert/strict";
import test from "node:test";
import { holesBefore, paceOf, placeOf, rankSteps, stepOn, steps, tracks } from "./path.ts";

test("one step per day from the eve through G8", () => {
  assert.equal(steps[0].date, "2026-11-22");
  assert.equal(steps.at(-1)?.date, "2028-01-23");
  assert.equal(steps.length, 428);
  const ids = new Set(steps.map((s) => s.id));
  assert.equal(ids.size, steps.length);
});

test("certificate tracks meet and do not overlap", () => {
  let prevEnd = "2026-11-22";
  for (const track of tracks) {
    const rows = steps.filter((s) => s.credId === track.id);
    assert.ok(rows.length > 0, track.id);
    assert.equal(rows[0].date > prevEnd, true, track.id);
    prevEnd = rows.at(-1)!.date;
  }
  assert.equal(prevEnd, "2028-01-23");
});

test("the clock does not complete work", () => {
  const today = "2026-12-02";
  const place = placeOf(today, {}, {}, null);
  assert.equal(place?.date, "2026-11-22");
  assert.deepEqual(paceOf(place, today), { state: "behind", days: 10 });
});

test("finishing a day moves your place, not the calendar", () => {
  const checks = { "path-2026-11-22": true };
  const place = placeOf("2026-11-22", checks, {}, null);
  assert.equal(place?.date, "2026-11-23");
  assert.deepEqual(paceOf(place, "2026-11-22"), { state: "ahead", days: 1 });
});

test("a pin lets you work ahead without erasing holes", () => {
  const pin = "path-2026-11-25";
  const place = placeOf("2026-11-23", {}, {}, pin);
  assert.equal(place?.id, pin);
  const holes = holesBefore(place, "2026-11-23", {}, {});
  assert.ok(holes.some((s) => s.date === "2026-11-23"));
  assert.ok(holes.some((s) => s.date === "2026-11-22"));
});

test("past rest days do not block the place", () => {
  const rest = steps.find((s) => s.date === "2026-11-29");
  assert.equal(rest?.kind, "rest");
  const checks: Record<string, boolean> = {};
  for (const step of steps) {
    if (step.date < "2026-11-29" && step.kind !== "rest") checks[step.id] = true;
  }
  const place = placeOf("2026-12-01", checks, {}, null);
  assert.notEqual(place?.date, "2026-11-29");
  assert.equal(place && place.date >= "2026-11-30", true);
});

test("a sentence can find the SQL exam without a network", () => {
  const hit = rankSteps("I want to sit the SQL intermediate exam");
  assert.equal(hit[0]?.step.date, "2027-02-13");
});

test("lecture numbers are not ignored", () => {
  const hit = rankSteps("I finished lecture 2");
  assert.match(hit[0]?.step.title ?? "", /lecture 2/i);
});

test("gate G1 is on the planned Sunday", () => {
  assert.equal(stepOn("2026-12-20")?.kind, "gate");
});

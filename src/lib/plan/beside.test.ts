import assert from "node:assert/strict";
import test from "node:test";
import { dsaPlate, projectPlate } from "./beside.ts";

test("the night before the plan has no DSA and no project", () => {
  assert.equal(dsaPlate("2026-11-22", {}).kind, "off");
  const project = projectPlate("2026-11-22", {});
  assert.equal(project.kind, "off");
  if (project.kind === "off") assert.equal(project.text.includes("tomorrow"), false);
});

test("the first fortnight shows the first NeetCode problem and the journal", () => {
  const dsa = dsaPlate("2026-11-23", {});
  assert.equal(dsa.kind, "problem");
  if (dsa.kind === "problem") assert.equal(dsa.problem.name, "Contains Duplicate");
  const project = projectPlate("2026-11-23", {});
  assert.equal(project.kind, "item");
  if (project.kind === "item") {
    assert.equal(project.code, "P0");
    assert.equal(project.detail.includes("Private"), true);
    assert.equal(project.why.includes("Not a course"), true);
  }
});

test("weekdays from 7 Dec are a session, Saturday is the build", () => {
  assert.equal(dsaPlate("2026-12-07", {}).kind, "problem");
  assert.equal(dsaPlate("2026-12-12", {}).kind, "hold");
  const project = projectPlate("2026-12-12", {});
  assert.equal(project.kind, "item");
  if (project.kind === "item") assert.equal(project.code, "P1");
});

test("a due redo replaces a new problem", () => {
  const plate = dsaPlate("2026-12-09", { "contains-duplicate": { solvedOn: "2026-12-07", hints: false } });
  assert.equal(plate.kind, "redo");
  if (plate.kind === "redo") {
    assert.equal(plate.problem.name, "Contains Duplicate");
    assert.equal(plate.which, "redo2");
  }
});

test("a solved problem is not offered again", () => {
  const plate = dsaPlate("2026-12-07", { "contains-duplicate": { solvedOn: "2026-12-07", hints: false, redo2: "2026-12-09", redo7: "2026-12-14" } });
  assert.equal(plate.kind, "problem");
  if (plate.kind === "problem") assert.equal(plate.problem.name, "Valid Anagram");
});

test("exam weeks still give one problem and pause the build", () => {
  assert.equal(dsaPlate("2027-05-23", {}).kind, "problem");
  assert.equal(projectPlate("2027-05-23", {}).kind, "off");
});

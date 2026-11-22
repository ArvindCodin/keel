import assert from "node:assert/strict";
import test from "node:test";
import { format } from "date-fns";
import { istIso, istWall } from "./ist.ts";

test("just after midnight IST is the 23rd, even if UTC is still the 22nd", () => {
  const instant = new Date("2026-11-22T18:32:00Z");
  assert.equal(istIso(instant), "2026-11-23");
  assert.equal(format(istWall(instant), "yyyy-MM-dd"), "2026-11-23");
  assert.equal(format(istWall(instant), "EEEE"), "Monday");
});

test("one minute earlier is still the 22nd in India", () => {
  assert.equal(istIso(new Date("2026-11-22T18:29:00Z")), "2026-11-22");
});
